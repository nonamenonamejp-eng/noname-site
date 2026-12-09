-- PROPOSAL ONLY — DO NOT APPLY TO ANY PROJECT WITHOUT OWNER APPROVAL.
-- Purpose: make tap_private.request_use idempotent when the browser loses
-- the HTTP response after the database has committed the request.
--
-- Existing function signature, return type, SECURITY DEFINER flag and grants
-- are preserved by CREATE OR REPLACE. Confirm the deployed definition and
-- owner/ACL again immediately before any approved migration.

create or replace function tap_private.request_use(
  p_issued uuid,
  p_holder_hash text,
  p_request_hash text
)
returns uuid
language plpgsql
set search_path to 'pg_catalog', 'tap_private'
as $function$
declare
  b tap_private.issued_benefits%rowtype;
  t timestamptz;
  result uuid;
begin
  if p_request_hash is null or p_request_hash !~ '^[0-9a-f]{64}$' then
    raise exception 'Invalid request';
  end if;

  select *
    into b
    from tap_private.issued_benefits
   where id = p_issued
     and holder_token_hash = p_holder_hash
   for update;

  if not found then
    raise exception 'Unavailable';
  end if;

  t := clock_timestamp();

  if b.used_at is not null
     or t < b.valid_from
     or (b.valid_until is not null and t >= b.valid_until) then
    raise exception 'Unavailable';
  end if;

  -- Expire old pending requests before deciding whether this token can resume.
  update tap_private.use_requests
     set status = 'expired'
   where issued_benefit_id = b.id
     and status = 'pending'
     and expires_at <= t;

  -- A retry using the same token returns the original request while it is
  -- still pending. The issued-benefit row lock serializes requests for this
  -- benefit, so this check and the insert cannot race for the same benefit.
  select id
    into result
    from tap_private.use_requests
   where issued_benefit_id = b.id
     and request_token_hash = p_request_hash
     and status = 'pending'
     and expires_at > t;

  if found then
    return result;
  end if;

  -- Request tokens are globally unique and must never be reused after
  -- cancellation, expiry, or confirmation, nor across another issued benefit.
  if exists (
    select 1
      from tap_private.use_requests
     where request_token_hash = p_request_hash
  ) then
    raise exception 'Invalid request';
  end if;

  insert into tap_private.use_requests (
    issued_benefit_id,
    store_id,
    request_token_hash,
    created_at,
    expires_at
  )
  values (
    b.id,
    b.store_id,
    p_request_hash,
    t,
    least(t + interval '5 minutes', b.valid_until)
  )
  returning id into result;

  return result;
end
$function$;

-- Review before applying:
-- 1. Verify the current function owner, SECURITY DEFINER, ACL and search_path.
-- 2. Confirm request_token_hash global uniqueness and one_pending_request index.
-- 3. Run only in a disposable DEV project with synthetic issued_benefits.
-- 4. Test same-token retry (same id), different-token concurrent request,
--    expired-token retry, cancelled-token replay, cross-benefit token replay,
--    and concurrent duplicate HTTP calls.
-- 5. Do not apply to production until all tests pass and approval is explicit.

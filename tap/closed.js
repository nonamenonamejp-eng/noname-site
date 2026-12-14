/* TAP 先行受注の終了表示(2026-12-01 00:00 JST に自動で切り替わる)
   確認用: ?closed=1 で終了後の表示、?closed=0 で通常表示に固定 */
(function () {
  var T = Date.UTC(2026, 10, 30, 15, 0, 0); /* 2026-12-01 00:00:00 JST */
  var Q = location.search;
  var F = /[?&]closed=1/.test(Q) ? 1 : /[?&]closed=0/.test(Q) ? 0 : -1;
  var H = document.documentElement, off = 0, state = false, timer = 0;
  var inTap = /\/tap\//.test(location.pathname);
  var scriptURL = document.currentScript.src;
  var page = (location.pathname.split('/').pop() || 'index.html');
  var LOCK = inTap && /^(personal|business|order|order-personal|order-business)\.html$/.test(page);

  var css = [
    '.tap-closed .nav-pre,.tap-closed .nav-pre-m,.tap-closed .pre{display:none!important}',
    '.tap-closed .end .btns a.pri{display:none!important}',
    '.tap-consult{display:none}',
    '.tap-closed .tap-consult{display:block}',
    '.tap-locked .site-content a:not(.tap-keep),.tap-locked .site-content button,.tap-locked .site-content input,.tap-locked .site-content select,.tap-locked .site-content textarea{pointer-events:none!important}',
    '#tap-stamp{position:fixed;left:0;right:0;top:0;bottom:0;display:flex;align-items:center;justify-content:center;pointer-events:none;z-index:9990}',
    '#tap-stamp svg{width:min(var(--sw,90vw),880px);height:auto;transform:rotate(-9deg);mix-blend-mode:multiply;opacity:.93;overflow:visible}',
    '#tap-stamp .shipping-stamp{width:min(var(--sw,90vw),880px);height:auto;opacity:.93}',
    '#tap-stamp.go .shipping-stamp,.tap-shipping-inline{animation:tapShippingStamp .5s cubic-bezier(.2,.9,.25,1) both}',
    '@keyframes tapShippingStamp{0%{transform:scale(3.6);opacity:0}45%{opacity:.95}62%{transform:scale(.93);opacity:.93}78%{transform:scale(1.025)}100%{transform:scale(1);opacity:.93}}',
    '#tap-stamp.go svg{animation:tapStamp .5s cubic-bezier(.2,.9,.25,1) both}',
    '@keyframes tapStamp{0%{transform:rotate(-9deg) scale(3.6);opacity:0}45%{opacity:.95}62%{transform:rotate(-9deg) scale(.93);opacity:.93}78%{transform:rotate(-9deg) scale(1.025)}100%{transform:rotate(-9deg) scale(1);opacity:.93}}',
    '.tap-bang .site-content,.tap-bang nav{animation:tapBang .26s linear .27s both}',
    '@keyframes tapBang{0%{transform:translate(0,0)}20%{transform:translate(-5px,4px)}40%{transform:translate(5px,-3px)}60%{transform:translate(-3px,2px)}80%{transform:translate(2px,-1px)}100%{transform:translate(0,0)}}',
    '@media(prefers-reduced-motion:reduce){#tap-stamp.go svg,#tap-stamp.go .shipping-stamp,.tap-shipping-inline,.tap-bang .site-content,.tap-bang nav{animation:none}}'
  ].join('\n');
  var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);

  function isClosed() { return F >= 0 ? F === 1 : Date.now() + off >= T; }
  function ready(fn) { if (document.body) fn(); else document.addEventListener('DOMContentLoaded', fn); }

  var STAMP = '<svg viewBox="0 0 900 600" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="PREORDER CLOSED 先行受注は終了しました">' +
    '<defs>' +
    '<filter id="tapRough" x="-6%" y="-6%" width="112%" height="112%">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.025" numOctaves="2" seed="4" result="w"/>' +
    '<feDisplacementMap in="SourceGraphic" in2="w" scale="6" result="d"/>' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="9" result="n"/>' +
    '<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -9 7.1" result="m"/>' +
    '<feComposite in="d" in2="m" operator="in"/></filter>' +
    '<filter id="tapRoughS" x="-6%" y="-20%" width="112%" height="140%">' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.04" numOctaves="2" seed="2" result="w"/>' +
    '<feDisplacementMap in="SourceGraphic" in2="w" scale="2.5" result="d"/>' +
    '<feTurbulence type="fractalNoise" baseFrequency="0.9" numOctaves="2" seed="9" result="n"/>' +
    '<feColorMatrix in="n" type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 -6 6.2" result="m"/>' +
    '<feComposite in="d" in2="m" operator="in"/></filter></defs>' +
    '<g filter="url(#tapRough)" fill="none" stroke="#C8102E">' +
    '<rect x="22" y="22" width="856" height="556" rx="26" stroke-width="16"/>' +
    '<rect x="50" y="50" width="800" height="500" rx="14" stroke-width="5"/></g>' +
    '<g filter="url(#tapRough)" fill="#C8102E" font-family="Impact,\'Arial Black\',\'Helvetica Neue\',Arial,sans-serif" font-weight="900" text-anchor="middle">' +
    '<text x="450" y="218" font-size="170" textLength="730" lengthAdjust="spacingAndGlyphs">PREORDER</text>' +
    '<text x="450" y="398" font-size="190" textLength="730" lengthAdjust="spacingAndGlyphs">CLOSED</text></g>' +
    '<g filter="url(#tapRoughS)" fill="#C8102E" font-family="\'Hiragino Kaku Gothic ProN\',\'Yu Gothic\',\'Noto Sans JP\',\'Noto Sans CJK JP\',sans-serif" font-weight="900" text-anchor="middle">' +
    '<text x="450" y="506" font-size="42" textLength="560" lengthAdjust="spacing">先行受注は終了しました</text></g></svg>';

  var changed = [];
  function lockEls(on) {
    var keep = document.querySelectorAll('.site-content .tap-consult a');
    for (var i = 0; i < keep.length; i++) keep[i].classList.toggle('tap-keep', on);
    var els = document.querySelectorAll('.site-content a:not(.tap-keep),.site-content button,.site-content input,.site-content select,.site-content textarea');
    if (on) {
      for (var j = 0; j < els.length; j++) {
        var e = els[j];
        if (e.closest('.tap-consult')) continue;
        changed.push([e, e.getAttribute('tabindex'), e.disabled]);
        e.setAttribute('tabindex', '-1'); e.setAttribute('aria-disabled', 'true');
        if ('disabled' in e) e.disabled = true;
      }
    } else {
      for (var k = 0; k < changed.length; k++) {
        var c = changed[k], el = c[0];
        if (c[1] === null) el.removeAttribute('tabindex'); else el.setAttribute('tabindex', c[1]);
        el.removeAttribute('aria-disabled');
        if ('disabled' in el) el.disabled = c[2];
      }
      changed = [];
    }
  }
  function blocker(ev) {
    if (!H.classList.contains('tap-locked')) return;
    var t = ev.target && ev.target.closest ? ev.target.closest('a,button,input,select,textarea,label') : null;
    if (!t || !t.closest('.site-content')) return;
    if (t.classList.contains('tap-keep') || t.closest('.tap-consult')) return;
    ev.preventDefault(); ev.stopPropagation();
  }
  document.addEventListener('click', blocker, true);
  document.addEventListener('submit', blocker, true);


  /* 特定商取引法ページ: 終了後は「引き渡し時期」の文言を切り替える */
  var legalDD = null, legalOrig = '';
  function legalSwap(c) {
    if (!inTap || page !== 'legal.html') return;
    ready(function () {
      if (!legalDD) {
        var rows = document.querySelectorAll('.lg-row');
        for (var i = 0; i < rows.length; i++) {
          var dt = rows[i].querySelector('dt');
          if (dt && dt.textContent.indexOf('商品の引き渡し時期') === 0) { legalDD = rows[i].querySelector('dd'); legalOrig = legalDD.innerHTML; }
        }
      }
      if (!legalDD) return;
      legalDD.innerHTML = c
        ? '先行受注（2026.11.18～2026.11.30）は、終了しました。<br>先行受注分は、2026.12.15より順次発送します。<br>行き先のURLを後からお送りいただく場合は、URLの確定後に発送します。<br>先行受注分は、2026.12.14までにご連絡いただいた分を、<br>2026.12.15より順次発送します。'
        : legalOrig;
    });
  }
  /* 左メニュー(PC)にかからないよう、メニューを除いた画面の左右中央に置く */
  function placeStamp() {
    var d = document.getElementById('tap-stamp'); if (!d) return;
    var nav = document.querySelector('nav.site-nav'), left = 0, top = 0;
    if (nav) { var r = nav.getBoundingClientRect(); if (r.height > window.innerHeight * 0.6 && r.width < window.innerWidth * 0.5) left = Math.round(r.right); }
    var hd = document.querySelector('.site-content header');
    if (hd) {
      var bottom = Math.round(hd.getBoundingClientRect().bottom);
      top = Math.max(0, bottom);
      if (page === 'order.html' && d.querySelector('.shipping-stamp')) {
        d.style.visibility = bottom > 0 ? '' : 'hidden';
      }
    }
    if (top > window.innerHeight * 0.6) top = 0;
    d.style.left = left + 'px'; d.style.top = top + 'px';
    var aw = window.innerWidth - left, ah = window.innerHeight - top;
    d.style.setProperty('--sw', Math.round(Math.min(aw * 0.92, ah * 0.76 * 1.5)) + 'px');
  }
  window.addEventListener('resize', placeStamp);
  window.addEventListener('scroll', placeStamp, { passive: true });
  function apply(c, anim) {
    if (c === state) return;
    state = c;
    legalSwap(c);
    H.classList.toggle('tap-closed', c);
    if (!LOCK) return;
    H.classList.toggle('tap-locked', c);
    ready(function () {
      var old = document.getElementById('tap-stamp');
      if (old) old.parentNode.removeChild(old);
      if (!c) { lockEls(false); document.body.classList.remove('tap-bang'); return; }
      lockEls(true);
      var d = document.createElement('div'); d.id = 'tap-stamp'; d.innerHTML = STAMP;
      var shipping = page === 'personal.html' || page === 'order.html';
      if (shipping) {
        d.textContent = '';
        var img = document.createElement('img');
        img.className = 'shipping-stamp';
        img.alt = '2026.12.15 NOW SHIPPING プレオーダー分 発送開始';
        img.onload = function () {
          if (!d.isConnected) return;
          d.replaceChildren(img);
          placeStamp();
          if (anim) return;
          d.classList.add('go');
          document.body.classList.add('tap-bang');
          setTimeout(function () { document.body.classList.remove('tap-bang'); }, 900);
        };
        img.onerror = function () { d.innerHTML = STAMP; };
        img.src = new URL('stamp-now-shipping.webp', scriptURL).href;
      }
      document.body.appendChild(d); placeStamp();
      if (anim) {
        d.className = 'go'; document.body.classList.add('tap-bang');
        setTimeout(function () { document.body.classList.remove('tap-bang'); }, 900);
      }
    });
  }

  /* 端末の時計がずれていても、サーバーの時刻で切り替える */
  function schedule() {
    clearTimeout(timer);
    if (F >= 0) return;
    var rest = T - (Date.now() + off);
    if (rest > 0 && rest < 2147483000) timer = setTimeout(function () { apply(isClosed(), true); }, rest + 30);
  }
  apply(isClosed(), false);
  schedule();
  if (F < 0 && window.fetch) {
    try {
      fetch(location.pathname, { method: 'HEAD', cache: 'no-store' }).then(function (r) {
        var d = r.headers.get('Date');
        if (d) { var s = Date.parse(d); if (!isNaN(s)) { off = s - Date.now(); apply(isClosed(), false); schedule(); } }
      }).catch(function () {});
    } catch (e) {}
  }
})();

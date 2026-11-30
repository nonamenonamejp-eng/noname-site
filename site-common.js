/* NO NAME™ 共通スクリプト（プレビュー用・新規）
 * - ハンバーガーメニューの開閉（Escapeで閉じる）
 * - スクロールに合わせた表示（IntersectionObserver）
 * 動きは待たせず、prefers-reduced-motion の時は即時表示。 */
(function () {
  var root = document.documentElement;
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  var toggle = document.querySelector(".menu-toggle");
  function setMenu(open) {
    document.body.classList.toggle("is-menu-open", open);
    document.documentElement.classList.toggle("is-menu-open", open);
    if (toggle) {
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
      toggle.setAttribute("aria-label", open ? "メニューを閉じる" : "メニューを開く");
    }
  }
  if (toggle) {
    toggle.addEventListener("click", function () {
      setMenu(!document.body.classList.contains("is-menu-open"));
    });
  }
  document.querySelectorAll(".site-menu a").forEach(function (a) {
    a.addEventListener("click", function () { setMenu(false); });
  });
  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") setMenu(false);
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth > 1024) setMenu(false);
  });


  // 2〜3文字ぶんの超過は文字サイズを微調整して1行に収める（超過が大きい場合は折り返す）
  function fitOne() {
    document.querySelectorAll("[data-fit]").forEach(function (el) {
      el.style.fontSize = "";
      el.style.whiteSpace = "nowrap";
      var base = parseFloat(getComputedStyle(el).fontSize);
      var par = el.parentElement;
      var pcs = getComputedStyle(par);
      var cw = par.clientWidth - parseFloat(pcs.paddingLeft) - parseFloat(pcs.paddingRight);
      var sw = el.scrollWidth;
      if (sw > cw + 1) {
        var r = cw / sw;
        if (r >= 0.9) el.style.fontSize = (base * r * 0.98).toFixed(2) + "px";
        else el.style.whiteSpace = "normal";
      }
    });
  }
  var fitTimer;
  window.addEventListener("resize", function () { clearTimeout(fitTimer); fitTimer = setTimeout(fitOne, 120); });
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitOne); else fitOne();

  // 表示演出：JSが動いた時だけ隠す（JSが無効なら全部見える）
  root.classList.add("js");
  var items = document.querySelectorAll("[data-reveal], .rule");
  if (reduce || !("IntersectionObserver" in window)) {
    items.forEach(function (el) { el.classList.add("is-in"); });
    return;
  }
  var io = new IntersectionObserver(function (entries) {
    entries.forEach(function (en) {
      if (en.isIntersecting) {
        en.target.classList.add("is-in");
        io.unobserve(en.target);
      }
    });
  }, { rootMargin: "0px 0px -8% 0px", threshold: 0.12 });
  items.forEach(function (el) { io.observe(el); });
})();

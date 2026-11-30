/* 00 TOP 専用スクリプト（プレビュー用）
 * - 外観写真のゆるやかな視差移動（スクロール連動）
 * - 見出しの出現（読み込み直後に一度だけ。操作は待たせない） */
(function () {
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // 視差移動（横長の内装は動かさず、縦長の外観のみ緩やかに）
  var par = [];
  document.querySelectorAll("[data-parallax]").forEach(function (el) {
    par.push({ el: el, k: parseFloat(el.getAttribute("data-parallax")) || 0.06 });
  });
  var ticking = false;
  function update() {
    ticking = false;
    par.forEach(function (p) {
      var r = p.el.getBoundingClientRect();
      var center = r.top + r.height / 2 - window.innerHeight / 2;
      p.el.style.transform = "translate3d(0," + (-center * p.k).toFixed(1) + "px,0)";
    });
  }
  if (!reduce && par.length) {
    window.addEventListener("scroll", function () {
      if (!ticking) { ticking = true; requestAnimationFrame(update); }
    }, { passive: true });
    window.addEventListener("resize", update);
    update();
  }

  // TO の T 右端を FROM の M 右端に揃える（実際に描画されるフォントで計測。CSSの値は計測できない場合の初期値）
  function alignTo() {
    var a = document.querySelector(".hero-title .ln-a > span");
    var b = document.querySelector(".hero-title .ln-b");
    var bs = document.querySelector(".hero-title .ln-b > span");
    if (!a || !b || !bs || !window.getComputedStyle) return;
    var cs = window.getComputedStyle(document.querySelector(".hero-title"));
    var c = document.createElement("canvas").getContext("2d");
    if (!c) return;
    c.font = cs.fontWeight + " " + cs.fontSize + " " + cs.fontFamily;
    var mRight = c.measureText("FROM").actualBoundingBoxRight;
    var tRight = c.measureText("T").actualBoundingBoxRight;
    b.style.left = "0px";
    var l0 = bs.getBoundingClientRect().left;
    var target = a.getBoundingClientRect().left + mRight - tRight + 0.5 * parseFloat(cs.fontSize); // 半角(0.5em)分だけ右へ
    b.style.left = (target - l0).toFixed(2) + "px";
  }
  alignTo();
  window.addEventListener("resize", alignTo);
  if (document.fonts && document.fonts.ready) { document.fonts.ready.then(alignTo); }

  // 見出しの出現（FROM IDEA / TO / REALITY. のみ。日本語コピーは対象外）
  var lines = document.querySelectorAll(".hero-title .ln > span");
  lines.forEach(function (s, i) {
    if (reduce) return;
    s.style.transform = "translateY(105%)";
    s.style.transition = "transform 1.2s cubic-bezier(.2,.7,.2,1) " + (0.15 + i * 0.14) + "s";
  });
  requestAnimationFrame(function () {
    requestAnimationFrame(function () {
      lines.forEach(function (s) { if (!reduce) s.style.transform = "translateY(0)"; });
    });
  });
})();

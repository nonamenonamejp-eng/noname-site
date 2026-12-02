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

/* スクランブルテキスト: ヘッダーの英字メニュー名=ホバー時（ホバーできない端末では動かさない）／ページ番号=表示と同時に1回。日本語・矢印・TAPロゴ・ロゴ下の文字は対象外 */
(function(){
  if(window.matchMedia&&matchMedia("(prefers-reduced-motion: reduce)").matches)return;
  var LAT="ABCDEFGHIJKLMNOPQRSTUVWXYZ",KANA="アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワ";
  function pool(s){if(/^[0-9]+$/.test(s))return "0123456789";return /[぀-ヿ一-鿿]/.test(s)?(s.replace(/[^぀-ヿ一-鿿]/g,"")+KANA):LAT}
  function prep(el){
    if(el._sc)return el._sc;
    var o=el.textContent,w=el.getBoundingClientRect().width;
    if(!o.trim()||!w)return null;
    el.style.display="inline-block";el.style.width=w+"px";el.style.whiteSpace="nowrap";
    el.style.textAlign=getComputedStyle(el).textAlign==="center"?"center":"left";
    return el._sc={o:o,p:pool(o),t:0};
  }
  function run(el,dur){
    var d=prep(el);if(!d)return;
    cancelAnimationFrame(d.t);el.classList.add("sc-on");var st=performance.now(),n=d.o.length,last=-99;dur=dur||640;
    (function f(now){
      if(now-last<40&&now-st<dur){d.t=requestAnimationFrame(f);return}last=now;
      var k=Math.min(1,(now-st)/dur),fix=Math.floor(k*n*1.15),out="";
      for(var i=0;i<n;i++){var c=d.o[i];out+=(c===" "||i<fix)?c:d.p[Math.floor(Math.random()*d.p.length)]}
      el.textContent=k>=1?d.o:out;if(k>=1)el.classList.remove("sc-on");
      if(k<1)d.t=requestAnimationFrame(f);
    })(st);
  }
  function init(){
    var canHover=!window.matchMedia||matchMedia("(hover: hover)").matches;
    if(canHover)document.querySelectorAll(".site-header .gi").forEach(function(a){
      if(!a.getAttribute("aria-label"))a.setAttribute("aria-label",a.textContent.replace(/\s+/g," ").trim());
      var ts=[];
      var en=a.querySelector(".en>span");if(en&&en.textContent.trim())ts.push(en);
      if(!ts.length)return;
      function go(){ts.forEach(function(t){run(t,640)})}
      a.addEventListener("mouseenter",go);a.addEventListener("focus",go);
    });
    var pn=document.querySelector(".page-no");
    if(pn)pn.querySelectorAll(".pn-n,.pn-t").forEach(function(t){run(t,1100)});
  }
  (document.fonts&&document.fonts.ready?document.fonts.ready:Promise.resolve()).then(init);
})();

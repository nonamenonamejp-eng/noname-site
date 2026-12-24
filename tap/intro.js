/* TAP intro — 開くたびにランダムで1つ再生（約3秒・タップでスキップ）
   使用素材: tap/intro/ （カード＝実際のカードデータ・角丸）。ロゴは TAP KNOCK™ 正式SVGをそのまま使用
   差し替え／追加: V 配列に { c:'dk|lt', ms:再生ms, img:[素材], h:HTML } を足すだけ。
   確認用: ?intro=1〜4 で指定表示 / ?intro=off で非表示 */
(function () {
  var q = location.search.match(/[?&]intro=([^&]+)/), force = q ? q[1] : null;
  if (force === 'off') return;
  if (!force) {
    try {
      if (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      if (location.hash.length > 1) return;
      if (document.referrer) {
        var u = new URL(document.referrer);
        if (u.host === location.host && /\/tap\//.test(u.pathname)) return;
      }
    } catch (e) { return; }
  }

  var P = 'intro/';
  function im(n, cls) { return '<img class="' + (cls || '') + '" src="' + P + n + '" alt="">'; }
  /* TAP KNOCK™ 正式ロゴ（白）。kT=TAP kN=KNO kC=C kK=K kM=TM */
  var LOGO = '<svg class="tl" viewBox="70 129.8 2728.15 421.2" fill="#fff" aria-hidden="true"><g class="kT"><path d="M90 219L364 219L364 307L270.5 307L270.5 531L183 531L183 307L90 307ZM446.5 219L531 219L656 531L563.5 531L488.2 329L460 405.5L500.5 405.5L524.5 469L435.5 469L409.3 531L320.5 531ZM675 219H830.5A106.25 106.25 0 0 1 830.5 431.5H762V531H675ZM762 294V356.5H824.6A31.25 31.25 0 0 0 824.6 294ZM944.84 211.46A161 161 0 0 1 944.84 439.14L927.52 421.82A136.5 136.5 0 0 0 927.52 228.78ZM975.6 180.7A204.5 204.5 0 0 1 975.6 469.9L958.28 452.58A180 180 0 0 0 958.28 198.02ZM1006.5 149.8A248.2 248.2 0 0 1 1006.5 500.8L988.97 483.27A223.4 223.4 0 0 0 988.97 167.33Z"/></g><g class="kN"><path d="M1142 219L1230 219L1230 308.73L1294 219L1406 219L1299.01 369L1414.56 531L1302.56 531L1230 429.27L1230 531L1142 531ZM1432.56 275.92L1524.68 404.94L1524.68 531L1432.56 531ZM1432.56 219L1511.61 219L1624.82 377.74L1624.82 219L1717.15 219L1717.15 531L1636.62 531L1432.56 244.93ZM2004.78 268.05A157 157 0 0 1 1783.05 489.79L1841.2 431.64A75 75 0 0 0 1946.64 326.2ZM1771.52 478.26A157 157 0 0 1 1993.26 256.53L1935.11 314.67A75 75 0 0 0 1829.67 420.11Z"/></g><path class="kC" class="c" d="M2332.42 272.24A157 157 0 1 0 2332.42 474.07L2269.61 421.37A75 75 0 1 1 2269.61 324.95Z"/><path class="kK" d="M2354.42 219L2442.42 219L2442.42 308.73L2506.42 219L2618.42 219L2511.43 369L2626.98 531L2514.98 531L2442.42 429.27L2442.42 531L2354.42 531Z"/><g class="kM"><path d="M2659.39 217.81L2658.99 217.86L2658.77 217.92L2658.45 218.05L2658.26 218.16L2657.98 218.37L2657.82 218.54L2657.61 218.81L2657.5 219.01L2657.37 219.32L2657.31 219.54L2657.26 219.94L2657.25 220.06L2657.25 229.14L2657.26 229.26L2657.31 229.66L2657.37 229.88L2657.5 230.19L2657.61 230.39L2657.82 230.66L2657.98 230.83L2658.26 231.04L2658.45 231.15L2658.77 231.28L2658.99 231.34L2659.39 231.39L2659.51 231.4L2674.45 231.4L2674.45 269.54L2674.46 269.66L2674.51 270.06L2674.57 270.28L2674.7 270.59L2674.81 270.79L2675.02 271.06L2675.18 271.23L2675.46 271.44L2675.65 271.55L2675.97 271.68L2676.19 271.74L2676.59 271.79L2676.71 271.8L2688.29 271.8L2688.4 271.79L2688.8 271.74L2689.02 271.68L2689.34 271.55L2689.54 271.44L2689.81 271.23L2689.97 271.06L2690.18 270.79L2690.3 270.59L2690.43 270.28L2690.49 270.06L2690.54 269.66L2690.55 269.54L2690.55 231.4L2705.69 231.4L2705.8 231.39L2706.2 231.34L2706.42 231.28L2706.74 231.15L2706.94 231.04L2707.21 230.83L2707.37 230.66L2707.58 230.39L2707.7 230.19L2707.83 229.88L2707.89 229.66L2707.94 229.26L2707.95 229.14L2707.95 220.06L2707.94 219.94L2707.89 219.54L2707.83 219.32L2707.7 219.01L2707.58 218.81L2707.37 218.54L2707.21 218.37L2706.94 218.16L2706.74 218.05L2706.42 217.92L2706.2 217.86L2705.8 217.81L2705.69 217.8L2659.51 217.8ZM2719.59 217.91L2719.19 217.96L2718.97 218.02L2718.65 218.15L2718.46 218.26L2718.18 218.47L2718.02 218.64L2717.81 218.91L2717.7 219.11L2717.57 219.42L2717.51 219.64L2717.46 220.04L2717.45 220.16L2717.45 269.54L2717.46 269.66L2717.51 270.06L2717.57 270.28L2717.7 270.59L2717.81 270.79L2718.02 271.06L2718.18 271.23L2718.46 271.44L2718.65 271.55L2718.97 271.68L2719.19 271.74L2719.59 271.79L2719.71 271.8L2730.69 271.8L2730.8 271.79L2731.2 271.74L2731.42 271.68L2731.74 271.55L2731.94 271.44L2732.21 271.23L2732.37 271.06L2732.58 270.79L2732.7 270.59L2732.83 270.28L2732.89 270.06L2732.94 269.66L2732.95 269.54L2732.95 242.4L2745.86 259.79L2745.93 259.88L2746.22 260.17L2746.4 260.31L2746.7 260.49L2746.91 260.58L2747.25 260.67L2747.48 260.71L2747.83 260.71L2748.06 260.68L2748.39 260.59L2748.61 260.5L2748.91 260.32L2749.09 260.18L2749.38 259.89L2749.45 259.8L2762.55 242.4L2762.55 269.54L2762.56 269.66L2762.61 270.06L2762.67 270.28L2762.8 270.59L2762.91 270.79L2763.12 271.06L2763.28 271.23L2763.56 271.44L2763.75 271.55L2764.07 271.68L2764.29 271.74L2764.69 271.79L2764.81 271.8L2775.89 271.8L2776 271.79L2776.4 271.74L2776.62 271.68L2776.94 271.55L2777.14 271.44L2777.41 271.23L2777.57 271.06L2777.78 270.79L2777.9 270.59L2778.03 270.28L2778.09 270.06L2778.14 269.66L2778.15 269.54L2778.15 220.16L2778.14 220.04L2778.09 219.64L2778.03 219.42L2777.9 219.11L2777.78 218.91L2777.57 218.64L2777.41 218.47L2777.14 218.26L2776.94 218.15L2776.62 218.02L2776.4 217.96L2776 217.91L2775.89 217.9L2764.41 217.9L2764.31 217.91L2763.95 217.95L2763.75 218L2763.47 218.1L2763.28 218.2L2763.03 218.37L2762.87 218.5L2762.62 218.76L2762.56 218.84L2747.65 239.2L2732.74 218.84L2732.67 218.76L2732.43 218.5L2732.27 218.37L2732.01 218.2L2731.83 218.1L2731.54 218L2731.34 217.95L2730.98 217.91L2730.88 217.9L2719.71 217.9Z"/></g></svg>';

  var V = [
    /* 1 ピッ — 波紋が広がり、TAP KNOCKロゴが立ち上がって、Cが2回ノックする（黒） */
    { c: 'dk', ms: 3400, img: [], h:
      '<div class="v1"><i></i><i></i><i></i><u></u>' +
      '<div class="v1w">' + LOGO +
      '<small>つなぐ時間を、話す時間に。</small></div></div>' },
    /* 2 フリップ — 実際のカード（NO NAME面）が落ちてきて、裏返るとTAP KNOCK面（白） */
    { c: 'lt', ms: 3600, img: ['c-noname.webp', 'c-tap-knock.webp'], h:
      '<div class="v2"><div class="tf"><div class="tfr">' + im('c-noname.webp') + '</div>' +
      '<div class="tbk">' + im('c-tap-knock.webp') + '</div></div></div>' },
    /* 3 ファン — 実際のカード5枚が扇状に広がる（白） */
    { c: 'lt', ms: 3600, img: ['c-yellow.webp', 'c-green.webp', 'c-pink.webp', 'c-grad.webp', 'c-tap-knock.webp'], h:
      '<div class="v3">' +
      '<span style="--i:0;--r:-24deg;--x:-30%;--y:3%">' + im('c-yellow.webp') + '</span>' +
      '<span style="--i:1;--r:-12deg;--x:-15%;--y:1%">' + im('c-green.webp') + '</span>' +
      '<span style="--i:2;--r:12deg;--x:15%;--y:1%">' + im('c-pink.webp') + '</span>' +
      '<span style="--i:3;--r:24deg;--x:30%;--y:3%">' + im('c-grad.webp') + '</span>' +
      '<span class="ttop" style="--i:4;--r:0deg;--x:0%;--y:-2%">' + im('c-tap-knock.webp') + '</span></div>' },
    /* 4 スライドイン — TAP・KNO・CKが3方向から入り、最後にTM・Cが2回ノックする（黒） */
    { c: 'dk', ms: 3400, img: [], h:
      '<div class="v4">' + LOGO +
      '<small>アプリ不要。かざすだけで、つながる。</small></div>' }
  ];

  var n = V.length, i;
  if (force && /^[1-9]$/.test(force) && +force <= n) i = +force - 1;
  else {
    var last = -1;
    try { last = +localStorage.getItem('ti-last'); } catch (e) {}
    i = Math.floor(Math.random() * n);
    if (i === last && n > 1) i = (i + 1 + Math.floor(Math.random() * (n - 1))) % n;
    try { localStorage.setItem('ti-last', String(i)); } catch (e) {}
  }
  var v = V[i];

  var css = [
    '#ti{position:fixed;left:0;top:0;right:0;bottom:0;z-index:2147483000;display:flex;align-items:center;justify-content:center;overflow:hidden;font-family:Arial,"Helvetica Neue",sans-serif;cursor:pointer;opacity:1;transition:opacity .5s ease;-webkit-tap-highlight-color:transparent}',
    '#ti.out{opacity:0;pointer-events:none}',
    '#ti.dk{background:#111;color:#fff}#ti.lt{background:#efefef;color:#111}',
    '#ti .sk{position:absolute;left:0;right:0;bottom:calc(22px + env(safe-area-inset-bottom,0px));text-align:center;font-size:10px;letter-spacing:.3em;opacity:0;animation:tiSk .5s ease .6s forwards}',
    '@keyframes tiSk{to{opacity:.45}}',
    '#ti small{font-family:"Yu Gothic","Hiragino Kaku Gothic ProN",sans-serif;font-size:12px;letter-spacing:.2em;opacity:0}',
    '#ti img{display:block;-webkit-user-drag:none;user-select:none;pointer-events:none}',
    '#ti .tl{display:block;width:min(86vw,760px);height:auto;overflow:visible}',
    '@keyframes tiKnock{0%{opacity:.08}24%{opacity:1}54%{opacity:.08}78%,100%{opacity:1}}',
    '@keyframes tiPop{0%{opacity:0;transform:scale(.6)}100%{opacity:1;transform:scale(1)}}',
    '@keyframes tiUp{0%{opacity:0;transform:translateY(12px)}100%{opacity:.8;transform:none}}',
    '.v1{position:relative;width:100%;height:100%;display:flex;align-items:center;justify-content:center}',
    '.v1 i{position:absolute;left:50%;top:50%;width:30vmin;height:30vmin;margin:-15vmin 0 0 -15vmin;border:2px solid #fff;border-radius:50%;opacity:0;animation:tiRing 1.6s cubic-bezier(.2,.6,.3,1) forwards}',
    '.v1 i:nth-child(2){animation-delay:.22s}.v1 i:nth-child(3){animation-delay:.44s}',
    '.v1 u{position:absolute;left:50%;top:50%;width:14px;height:14px;margin:-7px 0 0 -7px;background:#fff;border-radius:50%;animation:tiDot 1.1s ease forwards}',
    '@keyframes tiRing{0%{transform:scale(.15);opacity:.95}100%{transform:scale(3.4);opacity:0}}',
    '@keyframes tiDot{0%{transform:scale(0)}25%{transform:scale(1.4)}60%{transform:scale(1)}100%{transform:scale(0);opacity:0}}',
    '.v1w{position:relative;display:flex;flex-direction:column;align-items:center;gap:18px}',
    '.v1 .tl{opacity:0;animation:tiPop .8s cubic-bezier(.2,1.3,.4,1) 1s forwards}',
    '.v1 .kC{animation:tiKnock .68s steps(1,end) 1.8s}',
    '.v1w small{animation:tiUp .7s ease 2.35s forwards}',
    '.v2{perspective:1100px}',
    '.v2 .tf{position:relative;width:min(80vw,460px);aspect-ratio:900/568;transform-style:preserve-3d;animation:tiFlip 3.2s ease-in-out forwards}',
    '.v2 .tfr,.v2 .tbk{position:absolute;left:0;top:0;width:100%;height:100%}',
    '.v2 img{width:100%;height:100%;filter:drop-shadow(0 8px 22px rgba(0,0,0,.22))}',
    '.v2 .tfr{animation:tiFr 3.2s steps(1,end) forwards}.v2 .tbk{transform:rotateY(180deg);opacity:0;animation:tiBk 3.2s steps(1,end) forwards}',
    '@keyframes tiFr{0%{opacity:1}65%{opacity:0}100%{opacity:0}}@keyframes tiBk{0%{opacity:0}65%{opacity:1}100%{opacity:1}}',
    '@keyframes tiFlip{0%{transform:translateY(-115vh) rotate(-16deg) rotateY(0deg) scale(1)}28%{transform:translateY(0) rotate(0deg) rotateY(0deg) scale(1)}34%{transform:translateY(-28px) rotate(0deg) rotateY(0deg) scale(1)}40%{transform:translateY(0) rotate(0deg) rotateY(0deg) scale(1)}50%{transform:translateY(0) rotate(0deg) rotateY(0deg) scale(1)}80%{transform:translateY(0) rotate(0deg) rotateY(180deg) scale(1)}100%{transform:translateY(0) rotate(0deg) rotateY(180deg) scale(1.05)}}',
    '.v3{position:relative;width:min(52vw,300px);aspect-ratio:900/568}',
    '.v3 span{position:absolute;left:0;top:0;width:100%;height:100%;opacity:0;transform:translateY(60vh) scale(.8);animation:tiFan 1s cubic-bezier(.2,.9,.3,1.08) forwards;animation-delay:calc(.1s + var(--i)*.2s)}',
    '.v3 img{width:100%;height:100%;filter:drop-shadow(0 6px 16px rgba(0,0,0,.22))}',
    '@keyframes tiFan{0%{opacity:0;transform:translateY(60vh) scale(.8) rotate(0)}100%{opacity:1;transform:translate(var(--x),var(--y)) rotate(var(--r)) scale(1)}}',
    '.v4{display:flex;flex-direction:column;align-items:center;gap:20px}',
    '.v4 .kT,.v4 .kN,.v4 .kC,.v4 .kK,.v4 .kM{opacity:0;transform-box:view-box}',
    '.v4 .kT{animation:tiL .8s cubic-bezier(.2,1.15,.4,1) .15s forwards}.v4 .kN{animation:tiT .8s cubic-bezier(.2,1.15,.4,1) .45s forwards}.v4 .kC{animation:tiR .8s cubic-bezier(.2,1.15,.4,1) .75s forwards,tiKnock .68s steps(1,end) 1.85s}.v4 .kK{animation:tiR .8s cubic-bezier(.2,1.15,.4,1) .75s forwards}',
    '.v4 .kM{animation:tiFade .5s ease 1.6s forwards}@keyframes tiFade{to{opacity:1}}',
    '.v4 small{animation:tiUp .7s ease 2.5s forwards}',
    '@keyframes tiL{0%{opacity:0;transform:translateX(-2400px)}100%{opacity:1;transform:none}}',
    '@keyframes tiT{0%{opacity:0;transform:translateY(-2400px)}100%{opacity:1;transform:none}}',
    '@keyframes tiR{0%{opacity:0;transform:translateX(2400px)}100%{opacity:1;transform:none}}'
  ].join('');

  var st = document.createElement('style');
  st.id = 'ti-css';
  st.appendChild(document.createTextNode(css));
  document.head.appendChild(st);

  var el = document.createElement('div');
  el.id = 'ti';
  el.className = v.c;
  el.setAttribute('aria-hidden', 'true');
  el.innerHTML = '<div class="sk">TAP TO SKIP</div>';
  document.body.insertBefore(el, document.body.firstChild);
  document.documentElement.style.overflow = 'hidden';

  var done = false, started = false;
  function end() {
    if (done) return;
    done = true;
    el.classList.add('out');
    document.documentElement.style.overflow = '';
    setTimeout(function () {
      if (el.parentNode) el.parentNode.removeChild(el);
      if (st.parentNode) st.parentNode.removeChild(st);
    }, 560);
  }
  el.addEventListener('click', end);
  el.addEventListener('touchstart', end, { passive: true });

  /* 素材を読み込んでから再生開始（画像の読み込み待ちで、途中から始まらないように） */
  function start() {
    if (started || done) return;
    started = true;
    el.insertAdjacentHTML('afterbegin', v.h);
    setTimeout(end, v.ms);
  }
  var left = v.img.length;
  if (!left) start();
  v.img.forEach(function (f) {
    var t = new Image();
    t.onload = t.onerror = function () { if (--left === 0) start(); };
    t.src = P + f;
  });
  setTimeout(start, 1800);   /* 読み込みが遅い場合も、1.8秒で開始 */
  setTimeout(end, 6500);     /* 安全装置 */
})();

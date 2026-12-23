/* NO NAME™ 12/24-25 限定TOP(2026)。index.html の期間判定から読み込まれる。終了後は index.html の判定ごと削除してよい。
   C 見る角度 → A 名の雪 → B 切れ目の光 を、訪問ごとに順番で1つだけ再生する。 */
(()=>{
const cfg=window.nnXmasCfg||{},opt=Object.assign({ray:640,dpr:0},cfg);
const body=document.body,hero=document.querySelector('.hero'),img=document.querySelector('#hero-title img'),head=document.querySelector('.header');
const here=document.currentScript.src.replace(/[^/]*$/,'');
const LW=1107,LH=178,END={a:8.6,b:8.6,c:7.5},ORDER='cab';
const calm=matchMedia('(prefers-reduced-motion:reduce)');
const css=document.createElement('style');css.textContent=`
.hero>.xm-cv{position:absolute;inset:0;width:100%;height:100%;z-index:0;pointer-events:none}
.xmas .hero-inner{position:relative;z-index:1}.xmas .hero-index{z-index:1}
.xmas:not(.xmas-wait) :is(.tagline,.hero-line,.hero-message,.hero-sub){transition:opacity 1s}.xmas:not(.xmas-wait) :is(.header-inner,.hero-index){transition:opacity .9s}
.xmas-wait :is(.header-inner,.hero-index,#hero-title,.tagline,.hero-line,.hero-message,.hero-sub){opacity:0}
.xmas-wait .hero,.xmas-wait .header,.xmas-night .hero{background:#000}.xmas-wait .header{border-color:#000}
.xmas-wait .hero-index{pointer-events:none}
.xmas-night .hero,.xmas-night :is(.hero-sub,.hero-index small){color:#fff}
.xmas-night :is(.hero-index,.hero-index a+a){border-color:#fff}.xmas-night .hero-line{background:#fff}
.xmas-night #hero-title img{filter:invert(1)}
.xmas-night.xmas-top .header,.xmas-night.xmas-top :is(.menu-toggle,#primary-nav){background:#000;color:#fff}
.xmas-night.xmas-top .header,.xmas-night.xmas-top :is(#primary-nav,#primary-nav a){border-color:#333}
.xmas-night.xmas-top.xmas-wait .header{border-color:#000}
.xmas-night.xmas-top .header-logo{filter:invert(1)}
@media(prefers-reduced-motion:reduce){.xmas *{transition:none!important}}`;document.head.append(css);
const cv=document.createElement('canvas');cv.className='xm-cv';cv.setAttribute('aria-hidden','true');
let gl=null,k='c',t0=0,W=1,H=1,box,rs=[1,1],fb,fbt,done=false,raf=0,last=0,P={},tex,S={},ready=false,seen=true;
const ring=new Image();ring.src=here+'xmas-2026-o.png';
const ss=(a,b,x)=>(x=Math.max(0,Math.min(1,(x-a)/(b-a))),x*x*(3-2*x));
const rnd=(s=>()=>((s=Math.imul(s^s>>>15,s|1)+0x6D2B79F5|0)>>>0)/4294967296)(20261224);
const V='#version 300 es\nprecision highp float;uniform vec2 R;uniform vec4 B;uniform float t;';
const quad=V+'in vec2 p;void main(){gl_Position=vec4(p,0,1);}';
const ease='float E(float a,float b,float x){return smoothstep(a,b,x);}';
// A：雪面の高さ(下から上へ)。雪面より下では白黒が反転する
const ground=`float G(float x){float u=smoothstep(5.2,8.4,t);float w=sin(x*.0042+t*.22)*.5+sin(x*.0101-t*.17+1.7)*.28+sin(x*.0023+4.)*.6;return -90.+u*(R.y+240.)+w*46.*sin(3.1416*min(u*1.05,1.));}`;
const SRC={
aG:[quad,V+ground+`out vec4 o;void main(){vec2 g=gl_FragCoord.xy*R.x/B.w;float c=smoothstep(-.8,.8,G(g.x)-g.y);o=vec4(vec3(c),1);}`],
// 破片：正式ロゴを三角形に割ったもの
aL:[V+`in vec2 p;in vec2 c;in vec4 r;out vec2 uv;out float a;void main(){
 float d=2.6+2.2*r.x,land=2.3+3.1*((1.-c.y/178.)*.72+r.y*.28),u=clamp((t-land+d)/d,0.,1.),q=1.-u;
 float e=1.-pow(q,1.5),big=r.z>.94?9.:1.+3.*r.z*r.z;
 vec2 v=(p-c);float an=(r.w-.5)*14.*q;v=mat2(cos(an),sin(an),-sin(an),cos(an))*v;v.x*=mix(1.,cos((r.x*9.+3.)*q),step(.0001,q));
 v*=mix(big,1.,smoothstep(0.,1.,u));
 vec2 s=B.xy+(c+v)*B.z;s.y-=(R.y*.95+120.)*(1.-e);s.x+=sin(t*(.6+r.x)+r.w*6.28)*(26.+60.*r.y)*q+(r.w-.5)*R.x*1.5*q;
 a=step(.0001,u);uv=p/vec2(1107.,178.);gl_Position=vec4(s/R*vec2(2,-2)+vec2(-1,1),0,1);}`,
 V+ground+`uniform sampler2D m;uniform float hide;in vec2 uv;in float a;out vec4 o;void main(){vec2 g=gl_FragCoord.xy*R.x/B.w;float k=texture(m,uv).a*a*hide;float c=smoothstep(-.8,.8,G(g.x)-g.y);o=vec4(vec3(1.-c)*k,k);}`],
aS:[V+`in vec2 p;in vec4 r;out float a;void main(){float z=pow(r.x,16.),sz=mix(1.3,20.,z)*mix(1.,.6,smoothstep(8.4,10.,t));float y=fract(r.y+t*(.035+.05*r.z+.05*z));
 float an=t*(r.w-.5)*1.6+r.w*20.;vec2 v=mat2(cos(an),sin(an),-sin(an),cos(an))*p;v.x*=cos(t*(.4+r.z)+r.w*9.);
 float n=smoothstep(8.4,10.,t);a=step(r.z,mix(1.,.45,n))*smoothstep(0.,1.4,t);
 vec2 s=vec2(fract(r.w*7.13+r.z)*R.x+sin(t*(.3+r.z*.5)+r.w*6.28)*34.,y*(R.y+80.)-40.)+v*sz;a*=mix(1.,smoothstep(.8,1.15,length((s-B.xy-vec2(500.,300.)*B.z)/(vec2(620.,430.)*B.z))),n);gl_Position=vec4(s/R*vec2(2,-2)+vec2(-1,1),0,1);}`,
 V+ground+`in float a;out vec4 o;void main(){vec2 g=gl_FragCoord.xy*R.x/B.w;float c=smoothstep(-.8,.8,G(g.x)-g.y);o=vec4(vec3(1.-c)*a,a);}`],
// B：ロゴの切れ目を窓に見立て、裏側の光源から光を通す
bR:[quad,V+ease+`uniform sampler2D m;uniform vec2 rs;out vec4 o;const vec2 O=vec2(241.,89.);
float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.55);}
float ap(vec2 s,float lod){vec2 l=(s-B.xy)/B.z;float w1=1.-E(3.7,4.7,t);float v=0.;
 if(w1>0.){float an=.7854-6.2832*E(.9,4.5,t);vec2 d=l-O;vec2 q=vec2(d.x*cos(an)-d.y*sin(an),d.x*sin(an)+d.y*cos(an));
  float op=E(.25,1.3,t);float bl=.8+lod*2.;v=w1*(1.-smoothstep(5.-bl*.5,5.+bl,abs(q.y)))*(1.-smoothstep(80.*op-1.,80.*op+bl,abs(q.x)))*step(.01,op);}
 float w2=E(3.7,6.6,t);if(w2>0.&&l.x>0.&&l.x<1107.&&l.y>0.&&l.y<178.){float r=length(l-O);v=max(v,textureLod(m,l/vec2(1107.,178.),lod).a*(1.-smoothstep(w2*1250.-260.,w2*1250.,r)));}
 return v;}
void main(){vec2 p=vec2(gl_FragCoord.x/rs.x,1.-gl_FragCoord.y/rs.y)*R;
 vec2 Oc=B.xy+O*B.z,mid=B.xy+vec2(500.,89.)*B.z;
 float go=E(4.2,8.,t);vec2 L=mix(Oc,mid,go)+vec2(sin(3.1416*go)*B.z*330.,-sin(3.1416*go)*B.z*150.)+go*vec2(sin(t*.23)*90.*B.z,sin(t*.31)*26.*B.z);
 float j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))),acc=0.,w=0.;const int N=80;
 for(int i=0;i<N;i++){float f=(float(i)+j)/float(N);float g=exp(-f*1.5);acc+=ap(mix(p,L,f*.97),2.)*g;w+=g;}
 acc/=w;float dist=length(p-L)/R.x;float I=acc*mix(3.4,1.15,go)*exp(-dist*mix(1.15,2.2,go));I*=mix(1.,.62+.1*sin(t*.7),E(7.6,9.4,t));
 o=vec4(vec3(sqrt(clamp(I/3.4,0.,1.))+(j-.5)/255.),1.);}`],
b:[quad,V+ease+`uniform sampler2D m,ray;uniform vec2 rs;out vec4 o;const vec2 O=vec2(241.,89.);
float h(vec2 p){return fract(sin(dot(p,vec2(12.99,78.23)))*43758.55);}
float ap(vec2 s,float lod){vec2 l=(s-B.xy)/B.z;float w1=1.-E(3.7,4.7,t);float v=0.;
 if(w1>0.){float an=.7854-6.2832*E(.9,4.5,t);vec2 d=l-O;vec2 q=vec2(d.x*cos(an)-d.y*sin(an),d.x*sin(an)+d.y*cos(an));
  float op=E(.25,1.3,t);float bl=.8+lod*2.;v=w1*(1.-smoothstep(5.-bl*.5,5.+bl,abs(q.y)))*(1.-smoothstep(80.*op-1.,80.*op+bl,abs(q.x)))*step(.01,op);}
 float w2=E(3.7,6.6,t);if(w2>0.&&l.x>0.&&l.x<1107.&&l.y>0.&&l.y<178.){float r=length(l-O);v=max(v,textureLod(m,l/vec2(1107.,178.),lod).a*(1.-smoothstep(w2*1250.-260.,w2*1250.,r)));}
 return v;}
float S(vec2 u){float v=texture(ray,u).r;return v*v*3.4;}
void main(){vec2 u=vec2(gl_FragCoord.x/B.w,gl_FragCoord.y*R.x/(B.w*R.y)),e=1./rs;vec2 p=vec2(u.x,1.-u.y)*R;
 float I=(S(u)*2.+S(u+e)+S(u-e)+S(u+vec2(e.x,-e.y))+S(u+vec2(-e.x,e.y)))/6.;
 float sn=0.;for(int i=0;i<3;i++){float z=34.+float(i)*26.;vec2 q=p/z+vec2(sin(t*.2+float(i)*2.)*.5,-t*(.55-.1*float(i)));vec2 c=floor(q);float r=h(c+float(i)*17.);vec2 of=vec2(h(c+3.1),h(c+7.7))*.7+.15;float d=length(fract(q)-of)*z;sn+=step(.45,r)*(1.-smoothstep(.5,1.4+float(i)*.7,d));}
 vec3 c=mix(vec3(1.,.9,.76),vec3(1.),smoothstep(.1,.7,I))*I+vec3(sn*min(I*3.2,1.)*.9);
 c=mix(c,vec3(1.),ap(p,0.));o=vec4(c+(h(gl_FragCoord.xy)-.5)/200.,1);}`],
// C：正式ロゴを奥行きだけずらした一つの立体。上から見ると木、正面から見るとロゴ
c:[V+ease+`uniform float dpr;in vec3 p;in vec4 r;out float a;out float y;void main(){
 float q=E(3.6,7.6,t);q=q*q*(3.-2.*q);float th=mix(1.43,0.,q);
 float ph=(sin(t*.55-.6)*.42)*(1.-E(3.2,6.8,t));
 vec3 v=p;float cp=cos(ph),sp=sin(ph);v.xy=mat2(cp,sp,-sp,cp)*v.xy;
 float c=cos(th),s=sin(th);v=vec3(v.x,v.y*c-v.z*s,v.y*s+v.z*c);
 float D=2600.,k=D/(D-v.z);float fit=min(R.x*.80/1000.,R.y*.76/1000.);float S=mix(fit,B.z,q);
 vec2 C=mix(R*vec2(.5,.5),B.xy+vec2(501.,89.)*B.z,q);float ka=D/(D-556.*c),need=556.*s*ka*S+16.+max(20.,R.y*.045),h=clamp(.5+(need-C.y)/80.,0.,1.);C.y=mix(C.y,need,h)+40.*h*(1.-h);
 vec2 z=C+v.xy*k*S;
 float lev=(p.z+500.)/1000.;float on=E(0.,.5,t-.5-lev*2.1-r.x*.5);
 float tw=mix(.35+.65*pow(.5+.5*sin(t*(1.+2.*r.y)+r.z*40.),2.),1.,q);
 y=step(.5,r.w)*(1.-E(5.7,6.35,t));a=on*mix(tw*(.6+.4*r.y),1.,q)*(r.w>.2&&r.w<.4?E(.985,1.,q):1.);
 float ps=mix(1.3+1.9*r.y*r.y*r.y,3.1*B.z+.5,q);gl_PointSize=max(ps,step(.01,y)*(R.x<700.?27.:32.))*dpr;if(y>.01)a=E(.1,.7,t);gl_Position=vec4(z/R*vec2(2,-2)+vec2(-1,1),0,1);}`,
 V+`uniform float hide;uniform sampler2D ring;in float a;in float y;out vec4 o;void main(){float k=a*hide;if(y>.01){float n=t*.7854;vec2 q=mat2(cos(n),-sin(n),sin(n),cos(n))*(gl_PointCoord-.5)*1.06+.5;k*=y*texture(ring,q).a*step(length(q-.5),.502);o=vec4(vec3(1.,.941,0.)*k,k);return;}o=vec4(vec3(k),k);}`]
};
function prog(n){const g=gl.createProgram();SRC[n].forEach((s,i)=>{const h=gl.createShader(i?gl.FRAGMENT_SHADER:gl.VERTEX_SHADER);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(n+gl.getShaderInfoLog(h));gl.attachShader(g,h)});gl.linkProgram(g);
 const u={};for(const x of['R','B','t','m','hide','dpr','ring','ray','rs'])u[x]=gl.getUniformLocation(g,x);return P[n]={g,u}}
function geo(n,data,attrs){const a=gl.createVertexArray();gl.bindVertexArray(a);gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(data),gl.STATIC_DRAW);const st=attrs.reduce((s,x)=>s+x[1],0);let o=0;for(const[x,c]of attrs){const l=gl.getAttribLocation(P[n].g,x);if(l>=0){gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,c,gl.FLOAT,false,st*4,o*4)}o+=c}P[n].v=a;P[n].n=data.length/st}
function setup(){
 const c=document.createElement('canvas');c.width=LW;c.height=LH;const x=c.getContext('2d',{willReadFrequently:true});x.drawImage(img,0,0,LW,LH);const px=x.getImageData(0,0,LW,LH).data,ink=(a,b)=>a>=0&&b>=0&&a<LW&&b<LH&&px[((b|0)*LW+(a|0))*4+3]>127;
 tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,c);gl.generateMipmap(gl.TEXTURE_2D);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);
 const rt=gl.createTexture();gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,rt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,ring);gl.generateMipmap(gl.TEXTURE_2D);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.activeTexture(gl.TEXTURE0);
 Object.keys(SRC).forEach(prog);const Q=[-1,-1,3,-1,-1,3];geo('aG',Q,[['p',2]]);geo('b',Q,[['p',2]]);geo('bR',Q,[['p',2]]);
 fbt=gl.createTexture();gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,fbt);for(const[a,b]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_2D,a,b);gl.activeTexture(gl.TEXTURE0);fb=gl.createFramebuffer();
 // 破片
 const nx=92,ny=15,g=[],d=[];for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++)g.push([i/nx*LW+(i%nx?(rnd()-.5)*8:0),j/ny*LH+(j%ny?(rnd()-.5)*8:0)]);
 const tri=(...v)=>{const cx=(v[0][0]+v[1][0]+v[2][0])/3,cy=(v[0][1]+v[1][1]+v[2][1])/3;let hit=0;for(let i=0;i<=6;i++)for(let j=0;j<=6-i;j++)hit|=ink((v[0][0]*i+v[1][0]*j+v[2][0]*(6-i-j))/6,(v[0][1]*i+v[1][1]*j+v[2][1]*(6-i-j))/6);if(!hit)return;const r=[rnd(),rnd(),rnd(),rnd()];v.forEach(p=>d.push(...p,cx,cy,...r))};
 for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const a=g[j*(nx+1)+i],b=g[j*(nx+1)+i+1],e=g[(j+1)*(nx+1)+i],f=g[(j+1)*(nx+1)+i+1];rnd()<.5?(tri(a,b,e),tri(b,f,e)):(tri(a,b,f),tri(a,f,e))}
 geo('aL',d,[['p',2],['c',2],['r',4]]);
 const s=[];for(let i=0;i<520;i++){const r=[rnd(),rnd(),rnd(),rnd()],o=rnd()*6;for(let q=0;q<3;q++){const an=o+q*2.09+(rnd()-.5);s.push(Math.cos(an),Math.sin(an),...r)}}geo('aS',s,[['p',2],['r',4]]);
 // 立体：各点の奥行きを木の輪郭の中から選ぶ。遠近の補正込みなので正面では正式ロゴと一致
 const T=17,pt=[];for(let y=1;y<LH;y+=2.5)for(let i=1;i<LW;i+=2.5){if(!ink(i,y))continue;const X=i-501,Y=y-89,m=Math.max(1,Math.floor((1-Math.min(1,Math.abs(X)/540))*T));let l=Math.floor(rnd()*m);const z=l/(T-1)*1000-500,f=(2600-z)/2600;pt.push(X*f,Y*f,z,rnd(),rnd(),rnd(),X>505?.3:0)}
 pt.push(0,0,556,0,1,0,1);geo('c',pt,[['p',3],['r',4]]);
}
function fit(){const h=hero.getBoundingClientRect(),l=img.getBoundingClientRect();W=h.width;H=h.height;S.d=Math.min(devicePixelRatio||1,opt.dpr||2);cv.width=Math.round(W*S.d);cv.height=Math.round(H*S.d);box=[l.left-h.left,l.top-h.top,l.width/LW,cv.width];const f=opt.ray/Math.max(W,H);rs=[Math.round(W*f),Math.round(H*f)];if(fbt){gl.activeTexture(gl.TEXTURE2);gl.bindTexture(gl.TEXTURE_2D,fbt);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA8,rs[0],rs[1],0,gl.RGBA,gl.UNSIGNED_BYTE,null);gl.activeTexture(gl.TEXTURE0);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,fbt,0);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}}
function use(n,t,hide){const p=P[n];gl.useProgram(p.g);gl.bindVertexArray(p.v);gl.uniform2f(p.u.R,W,H);gl.uniform4f(p.u.B,...box);gl.uniform1f(p.u.t,t);p.u.hide&&gl.uniform1f(p.u.hide,hide);p.u.ring&&gl.uniform1i(p.u.ring,1);p.u.dpr&&gl.uniform1f(p.u.dpr,S.d);p.u.ray&&gl.uniform1i(p.u.ray,2);p.u.rs&&gl.uniform2f(p.u.rs,...rs);return p.n}
function draw(t){if(k==='b'){gl.disable(gl.BLEND);gl.bindFramebuffer(gl.FRAMEBUFFER,fb);gl.viewport(0,0,...rs);gl.drawArrays(gl.TRIANGLES,0,use('bR',t));gl.bindFramebuffer(gl.FRAMEBUFFER,null)}gl.viewport(0,0,cv.width,cv.height);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);const hide=t<END[k]+.3?1:0;gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA);
 if(k==='a'){gl.drawArrays(gl.TRIANGLES,0,use('aG',t));gl.drawArrays(gl.TRIANGLES,0,use('aS',t));if(hide)gl.drawArrays(gl.TRIANGLES,0,use('aL',t,1))}
 else if(k==='b')gl.drawArrays(gl.TRIANGLES,0,use('b',t));
 else if(hide)gl.drawArrays(gl.POINTS,0,use('c',t,1-ss(7.1,7.3,t)))}

const EL=[['.tagline',.5],['.hero-line',.8],['.hero-message',1.1],['.hero-sub',1.6],['.hero-index',2.3],['.header-inner',2.3]].map(([q,d])=>[document.querySelector(q),d]);
const h1=img.parentNode;
function stage(t){const e=t-END[k];done=e>=0;body.classList.toggle('xmas-wait',!done);
 h1.style.opacity=done?1:k==='c'?ss(6.98,7.2,t):0;EL.forEach(([x,d])=>x.style.opacity=e>=d?1:0)}
function settle(){done=true;body.classList.remove('xmas-wait');h1.style.opacity='';EL.forEach(([x])=>x.style.opacity='')}
function skip(){if(!done)t0=performance.now()-END[k]*1000-(calm.matches?5000:0)}
function frame(n){raf=0;const t=(n-t0)/1000,rest=t>END[k]+3.5;
 if(!rest)stage(t);else if(!S.set){S.set=1;settle()}
 if(rest&&k==='c'){cv.style.visibility='hidden';return}
 if(calm.matches&&rest){draw(t);return}          // 静止画面では描画を止める
 if(!rest||n-last>=30){last=n;draw(t)}
 if(seen&&!document.hidden)raf=requestAnimationFrame(frame)}
const run=()=>{if(ready&&!raf&&!S.hold&&seen&&!document.hidden)raf=requestAnimationFrame(frame)};
function play(x,quiet){k=x;S.set=0;cv.style.visibility='';body.classList.toggle('xmas-night',k!=='a');fit();t0=performance.now()-(quiet?(END[k]+4)*1000:0);if(quiet)settle();run()}
function plain(){body.classList.remove('xmas-wait','xmas-night');settle()}
function start(){
 let n=0,again=false;
 try{again=sessionStorage.getItem('nn-xmas')!==null;n=again?+sessionStorage.getItem('nn-xmas'):+(localStorage.getItem('nn-xmas-n')||0)%3;if(!again){sessionStorage.setItem('nn-xmas',n);localStorage.setItem('nn-xmas-n',n+1)}}catch{}
 gl=cv.getContext('webgl2',{alpha:false,antialias:true});if(!gl)return plain();
 hero.prepend(cv);try{setup()}catch(e){cv.remove();return plain()}
 ready=true;cv.addEventListener('webglcontextlost',()=>{ready=false;cv.remove();plain()});
 new ResizeObserver(()=>{fit();if(!raf)draw((performance.now()-t0)/1000)}).observe(hero);
 new IntersectionObserver(([e])=>{seen=e.isIntersecting;run()}).observe(hero);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)skip();run()});
 calm.addEventListener('change',()=>{skip();run()});
 const top=()=>body.classList.toggle('xmas-top',hero.getBoundingClientRect().bottom>head.offsetHeight);top();
 addEventListener('scroll',()=>{top();if(scrollY>16)skip()},{passive:true});
 hero.addEventListener('click',skip);head.addEventListener('focusin',skip);
 play(ORDER[n%3],again||calm.matches||!!location.hash||scrollY>16||document.hidden);
}
window.nnXmas={play:x=>play(x),seek:(x,t)=>{if(k!==x||!S.hold){S.hold=1;cancelAnimationFrame(raf);k=x;body.classList.toggle('xmas-night',k!=='a');fit()}stage(t);draw(t)}};
Promise.all([img.decode(),ring.decode()]).then(start).catch(plain);
})();

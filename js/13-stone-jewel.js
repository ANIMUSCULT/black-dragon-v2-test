/* Black Dragon II · 13-stone-jewel.js: the stones as gems, the stone jewel, sand in glass, glitter in the keys, the board takes the stone's colour.
   A plain script, loaded after 12-vigil-mixer-layout.js; every file shares one global scope (see js/README.md). */

/* ================= THE STONES AS GEMS =================
   'they don't need to be as long... little gems, each with a light pulsating inside; when you click one it pops up and makes
   the sound that spreads you out into the synth.' Each stone is now a cut gem in its own colour with a slow light breathing in
   its heart (each at its own pace), set beside its name with no panel behind it. Pressing one makes the gem jump, throws a ring
   of its light outward, and plays 'the bloom': a soft chord on the board's carrier (root, fifth, octave, twelfth) that swells
   for about a second and drifts apart from the middle to both sides, under a low-passed breath, then fades in about three
   seconds into the stone's own sound. Only on a press, never by itself. Phones keep their tiles; the gem and the bloom are the
   same there (opacity and transform only). */
{const css=document.createElement('style');css.textContent=`
  .stone i{position:relative;width:20px!important;height:20px!important;border-radius:50%;opacity:1!important;flex:none;
    background:radial-gradient(circle at 33% 27%,rgba(255,255,255,.95) 0 5%,rgba(255,255,255,.35) 12%,transparent 26%),
      conic-gradient(from 25deg,color-mix(in srgb,var(--c) 45%,#000),var(--c),color-mix(in srgb,var(--c) 55%,#fff),color-mix(in srgb,var(--c) 70%,#000),var(--c),color-mix(in srgb,var(--c) 35%,#000),color-mix(in srgb,var(--c) 75%,#fff),color-mix(in srgb,var(--c) 45%,#000))!important;
    box-shadow:0 0 0 1px rgba(0,0,0,.9),0 0 0 2px rgba(200,190,175,.28),inset 0 -3px 4px rgba(0,0,0,.55),0 2px 4px rgba(0,0,0,.7)!important;filter:saturate(.8) brightness(.8)}
  .stone i::after{content:"";position:absolute;inset:16%;border-radius:50%;pointer-events:none;
    background:radial-gradient(circle,#fff 0,color-mix(in srgb,var(--c) 60%,#fff) 30%,color-mix(in srgb,var(--c) 40%,transparent) 55%,transparent 72%);
    opacity:.15;transform:scale(.7);animation:gemBreath var(--gd,5.5s) ease-in-out var(--gdl,0s) infinite}
  @keyframes gemBreath{0%,100%{opacity:.12;transform:scale(.62)}50%{opacity:.8;transform:scale(1.04)}}
  .stone i::before{content:"";position:absolute;inset:-1px;border-radius:50%;border:2px solid var(--c);opacity:0;pointer-events:none}
  .stone.pop i{animation:gemPop .62s cubic-bezier(.3,1.6,.5,1)!important}
  .stone.pop i::before{animation:gemRing 1.1s ease-out}
  @keyframes gemPop{0%{transform:scale(1)}35%{transform:scale(1.5) translateY(-3px)}70%{transform:scale(.94)}100%{transform:scale(1)}}
  @keyframes gemRing{0%{opacity:.95;transform:scale(1)}100%{opacity:0;transform:scale(3.4)}}
  .stone.on i,.stone.lit i{filter:saturate(1.25) brightness(calc(1.05 + var(--lv,0) * 1.4))!important}
  .stone.on i::after{animation-duration:2.8s}
  .stone:hover i{filter:saturate(1.1) brightness(1.05)}
  @media (min-width:1001px){
    #stones{display:flex!important;flex-wrap:wrap;justify-content:center;align-content:center;gap:4px 6px!important}
    .stone{width:auto!important;flex:none;height:28px!important;padding:0 12px 0 5px!important;gap:8px!important;border-radius:15px!important;overflow:visible!important;
      background:transparent!important;border:1px solid transparent!important;box-shadow:none!important;font-size:11px!important;letter-spacing:.05em!important;color:rgba(245,238,230,.92)}
    .stone::before,.stone::after{display:none!important}
    .stone span{overflow:visible!important}
    .stone:hover{background:rgba(255,255,255,.05)!important;border-color:rgba(255,255,255,.08)!important;filter:none!important}
    .stone.on{background:radial-gradient(120% 140% at 12% 50%,color-mix(in srgb,var(--c) 26%,transparent),transparent 70%)!important;border-color:color-mix(in srgb,var(--c) 35%,transparent)!important;color:#fff;box-shadow:none!important}
    .stone:active{transform:none!important}
  }`;document.head.appendChild(css);
  const pace=()=>document.querySelectorAll('#stones .stone').forEach((s,i)=>{if(s.dataset.gem)return;s.dataset.gem=1;
    s.style.setProperty('--gd',(4.2+((i*37)%29)/10).toFixed(2)+'s');s.style.setProperty('--gdl',(-((i*53)%61)/10).toFixed(2)+'s')});
  pace();EVERY('the stones as gems · pace',2000,pace);
  let noise=null;
  const bloom=()=>{if(!A||!A.ctx||A.ctx.state!=='running'||!A.master)return;const c=A.ctx,t=c.currentTime;
    let r=+S.fc||136;while(r>220)r/=2;while(r<90)r*=2;
    const out=c.createGain();out.gain.value=window.BLOOMLV==null?1:window.BLOOMLV;out.connect(A.master);if(A.verb){const v=c.createGain();v.gain.value=.55;out.connect(v);v.connect(A.verb)}
    const lp=c.createBiquadFilter();lp.type='lowpass';lp.Q.value=.5;lp.frequency.setValueAtTime(420,t);lp.frequency.exponentialRampToValueAtTime(2100,t+1.1);lp.frequency.exponentialRampToValueAtTime(700,t+3.2);lp.connect(out);
    const parts=[[1,.5,0,'sine'],[1.5,.32,.55,'triangle'],[2,.3,-.6,'sine'],[3,.13,.85,'sine'],[4,.06,-.85,'sine']];
    parts.forEach(([m,a,pan,w],k)=>{const o=c.createOscillator();o.type=w;o.frequency.value=r*m;o.detune.setValueAtTime(-8,t);o.detune.linearRampToValueAtTime(3,t+2.5);
      const g=c.createGain(),p=c.createStereoPanner();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a*.05,t+.35+k*.06);g.gain.setTargetAtTime(0,t+1.1,.75);
      p.pan.setValueAtTime(0,t);p.pan.linearRampToValueAtTime(pan,t+1.8);o.connect(g);g.connect(p);p.connect(lp);o.start(t);o.stop(t+4.6)});
    if(!noise){const n=c.sampleRate*2,b=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let y=0;for(let i=0;i<n;i++){y=.97*y+.03*(Math.random()*2-1);d[i]=y*3}}noise=b}
    const ns=c.createBufferSource();ns.buffer=noise;const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.setValueAtTime(500,t);bp.frequency.exponentialRampToValueAtTime(1500,t+1.2);bp.Q.value=.7;
    const ng=c.createGain();ng.gain.setValueAtTime(0,t);ng.gain.linearRampToValueAtTime(.018,t+.5);ng.gain.setTargetAtTime(0,t+.9,.6);ns.connect(bp);bp.connect(ng);ng.connect(lp);ns.start(t);ns.stop(t+4)};
  window.BLOOM=bloom;
  document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('#stones .stone');if(!s)return;
    s.classList.remove('pop');void s.offsetWidth;s.classList.add('pop');setTimeout(()=>s.classList.remove('pop'),1150);
    if(!s.classList.contains('on'))setTimeout(()=>{if(s.classList.contains('on'))bloom()},30)},true)}

/* ================= THE PROOF'S WAVE TAKES THE STONE'S COLOUR =================
   The liquid wave and spectrum in the Proof (table.js, #spec) drifted through the whole rainbow; now their hue sits on the
   chosen stone's colour, swaying a little either side. With no stone chosen they keep the rainbow. */
{let key='',hue=null;window.STONEHUE=()=>{const s=document.querySelector('#stones .stone.on');if(!s)return null;const c=s.style.getPropertyValue('--c').trim();
  if(c!==key){key=c;const m=/^#?([0-9a-f]{6})$/i.exec(c);if(!m){hue=null;return null}const n=parseInt(m[1],16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
    let h=0;if(d){h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360}hue=h}return hue}}


/* ================= THE STONE JEWEL =================
   Made after HEY GOD's sun in The Pearl: round glass cut into glittering cells, a faceted triangle inside, the stone's film in
   a round window. On computers it takes the place of the stone row and the stone sounds panel: it sits under the Proof, and
   pressing it pops, throws sparks and opens the stones page (all 18 stones as small jewels, the chosen stone large, its sounds
   with a level each, the stone level, its groove, Umbra on Universe). It moves with the real sound (a reader on A.master):
   cells glitter on peaks, the light follows the level, it sleeps in silence. Every sound that is on lights its own cells.
   Choosing a stone turns it like a coin. Eight stones have their own cut. Phones and Vigil keep the stone row as it was.
   The page chooses a stone by pressing the real .stone, so STONESET, the stone film, realm keys and the bloom all still run. */
{if(!MOBILE){
  const $i=id=>document.getElementById(id),body=document.body;
  const desk=()=>matchMedia('(min-width:1001px)').matches&&!body.classList.contains('vigil');
  const ENVC={};const JCOL=id=>{if(!id)return'#c8c8d6';if(ENVC[id])return ENVC[id];const e=(typeof ENVS!=='undefined')&&ENVS.find(x=>x.id===id);return ENVC[id]=e?e.col:'#c8c8d6'};
  const JNAME=id=>{const b=document.querySelector(`#stones .stone[data-id="${id}"] span`);return b?b.textContent:id};
  const css=document.createElement('style');css.textContent=`
  body.jwOn #stones{display:none!important}
  #jwBox{display:none}
  body.jwOn #jwBox{display:flex;flex-direction:column;align-items:center;grid-column:3;grid-row:3/5;align-self:end;position:relative;z-index:3;margin-bottom:18px;pointer-events:none}
  #jwBox canvas{width:var(--jw,250px);height:var(--jw,250px);margin:calc(var(--jw,250px)*-.16) 0 calc(var(--jw,250px)*-.17);pointer-events:none}
  /* only the jewel itself takes a press: its glow overlaps the Proof's buttons (the cymatics button opened the stones page) */
  #jwHit{position:absolute;left:50%;top:calc(var(--jw,250px)*.5 - var(--jw,250px)*.16);width:calc(var(--jw,250px)*.64);height:calc(var(--jw,250px)*.64);transform:translate(-50%,-50%);border-radius:50%;cursor:pointer;pointer-events:auto}
  #jwBox h3{font-family:'Grenze Gotisch',serif;font-weight:600;font-size:24px;margin:0;color:var(--jc,#eee);text-shadow:0 1px 8px rgba(0,0,0,.8);pointer-events:auto;cursor:pointer}
  #jwBox p{margin:0;font-size:11px;opacity:.6;text-shadow:0 1px 4px #000}
  #jwPage{position:fixed;inset:44px 64px 40px;z-index:80;border-radius:22px;background:linear-gradient(180deg,rgba(18,12,20,.93),rgba(8,6,10,.96));
    box-shadow:inset 0 0 0 1px rgba(255,255,255,.1),0 30px 80px rgba(0,0,0,.6);display:none;grid-template-rows:auto auto minmax(0,1fr);padding:16px 26px 20px;gap:8px}
  #jwPage.on{display:grid}
  #jwPage header{display:flex;align-items:center;gap:14px}
  #jwPage h2{font-family:'Grenze Gotisch',serif;font-weight:600;font-size:34px;margin:0}
  #jwPage header span{opacity:.55;font-size:13px}
  #jwX{margin-left:auto;width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.08);color:#f2ece4;font-size:20px;cursor:pointer}
  #jwGems{width:100%;height:214px;cursor:pointer}
  #jwDet{display:grid;grid-template-columns:260px minmax(0,1fr);gap:24px;min-height:0}
  #jwSide{display:flex;flex-direction:column;align-items:center;gap:8px}
  #jwBig{width:230px;height:230px}
  #jwSide h3{font-family:'Grenze Gotisch',serif;font-weight:600;font-size:30px;margin:-8px 0 0;color:var(--jc,#eee)}
  #jwSide .jwRow{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:10px;width:100%;font-size:13px}
  #jwSide .jwRow output{font-family:Michroma,sans-serif;font-size:11px;opacity:.7;min-width:28px;text-align:right}
  #jwPage input[type=range]{accent-color:var(--jc,#ccc)}
  #jwPads{min-height:0;overflow:auto;padding-right:6px}
  #jwPads>#pads{display:block!important;position:static!important;height:auto!important;max-height:none!important;margin:0!important;padding:0!important;background:none!important;border:0!important;box-shadow:none!important;overflow:visible!important;width:auto!important;grid-column:auto!important;grid-row:auto!important}
  #jwPads>#pads>h3,#jwPads>#pads>p.vh{display:none!important}
  #jwPads>#pads .rlmG{display:none!important}
  #jwPads>#pads .padg{display:grid!important;grid-template-columns:repeat(3,150px minmax(60px,1fr))!important;grid-auto-rows:auto!important;gap:8px 12px!important;height:auto!important;align-items:center}
  #jwPads>#pads .pad{height:30px!important;min-height:0!important;font-size:13px!important;text-align:left;padding:0 12px!important;border-radius:999px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #jwPads>#pads .pad.on{background:linear-gradient(180deg,color-mix(in srgb,var(--jc) 70%,#fff 10%),color-mix(in srgb,var(--jc) 45%,#000))!important;color:#fff!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.3),0 0 12px color-mix(in srgb,var(--jc) 60%,transparent)!important}
  #jwPads .jwLv{width:100%;opacity:.3}#jwPads .jwLv.on{opacity:1}
  #jwPads>#pads>button:not(.pad):not(.rlmG){width:100%!important;margin:0 0 10px!important;height:auto!important;padding:8px!important;font-family:'Grenze Gotisch',serif!important;font-size:22px!important;letter-spacing:.04em}
  `;document.head.appendChild(css);

  /* ---------- the drawing (the same code as the mockup) ---------- */
  const hex=h=>{h=(h||'#c8c8d6').trim();if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]};
  const mix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k));
  const rgba=(c,a)=>`rgba(${c[0]},${c[1]},${c[2]},${Math.max(0,a).toFixed(3)})`;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
  function pal(id){let c=hex(JCOL(id));const L=(c[0]*.3+c[1]*.59+c[2]*.11)/255;const lightSrc=L<.2?[176,150,214]:c;
    return{c:L<.2?[70,52,96]:c,hi:mix(lightSrc,[255,255,255],.55),lit:mix(lightSrc,[255,255,255],.18),glass:mix(c,[0,0,0],.8),glass2:mix(c,[0,0,0],.66),facet:mix(lightSrc,[255,255,255],.2),
      m1:mix(lightSrc,[255,255,255],.78),m2:mix(lightSrc,[255,255,255],.15),m3:mix(c,[0,0,0],.62),m4:mix(lightSrc,[255,255,255],.5)}}
  function star(g,x,y,s,rot,a,c){if(a<=.01)return;g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha=Math.min(1,a);g.fillStyle=c;g.beginPath();
  for(let k=0;k<8;k++){const r=k%2?s*.16:s,an=k/8*6.283;k?g.lineTo(Math.cos(an)*r,Math.sin(an)*r):g.moveTo(r,0)}g.closePath();g.fill();g.restore()}



/* Raw's colours: red-leaning magenta and baby blue, with an iridescent run through violet, aqua and pink between them.
   RAWIRI(t) gives the colour at t round the cycle (any real number). */
window.RAWPAL=[[227,36,122],[176,84,226],[143,211,244],[128,228,222],[255,128,186]];
window.RAWIRI=t=>{const P=window.RAWPAL,n=P.length,u=((t%1)+1)%1*n,i=Math.floor(u),f=u-i,a=P[i],b=P[(i+1)%n],e=f*f*(3-2*f);return[0,1,2].map(k=>Math.round(a[k]+(b[k]-a[k])*e))};
/* Lucidity's glass: neon pink turning through magenta to violet and back */
window.EMERPAL=[[255,56,196],[206,46,236],[255,112,226],[150,40,230],[240,78,255],[226,30,160]];
window.EMERI=t=>{const P=window.EMERPAL,n=P.length,u=((t%1)+1)%1*n,i=Math.floor(u),f=u-i,a=P[i],b=P[(i+1)%n],e=f*f*(3-2*f);return[0,1,2].map(k=>Math.round(a[k]+(b[k]-a[k])*e))};
/* The stones' palettes, for the board: [colour, second hue, deep shade, ruby, [the Monad's five]]. Raw and Temple set theirs where the board
   takes the stone's colour. */
window.STONEPAL={
  dream:['hsl(326 72% 72%)','hsl(268 74% 82%)','hsl(318 48% 22%)','hsl(334 62% 52%)',['hsl(326 80% 72%)','hsl(268 70% 76%)','hsl(24 90% 78%)','hsl(200 80% 80%)','hsl(342 70% 64%)']],
  nature:['hsl(148 52% 54%)','hsl(82 62% 70%)','hsl(162 56% 15%)','hsl(348 58% 46%)',['hsl(148 56% 50%)','hsl(84 64% 62%)','hsl(108 36% 36%)','hsl(174 54% 48%)','hsl(348 62% 62%)']],
  blood:['hsl(352 84% 48%)','hsl(354 34% 80%)','hsl(350 86% 12%)','hsl(350 82% 36%)',['hsl(352 86% 46%)','hsl(338 66% 30%)','hsl(4 80% 58%)','hsl(354 30% 76%)','hsl(346 90% 18%)']],
  breath:['hsl(202 82% 70%)','hsl(212 46% 88%)','hsl(216 52% 18%)','hsl(208 62% 50%)',['hsl(200 84% 70%)','hsl(212 40% 86%)','hsl(258 56% 76%)','hsl(166 54% 74%)','hsl(220 62% 40%)']],
  magnetism:['hsl(252 92% 70%)','hsl(198 92% 72%)','hsl(256 62% 16%)','hsl(356 78% 52%)',['hsl(252 90% 68%)','hsl(200 92% 64%)','hsl(356 80% 60%)','hsl(236 70% 42%)','hsl(186 86% 66%)']],
  heat:['hsl(10 94% 54%)','hsl(42 100% 64%)','hsl(6 86% 16%)','hsl(2 84% 40%)',['hsl(10 94% 54%)','hsl(40 100% 60%)','hsl(354 86% 44%)','hsl(26 100% 58%)','hsl(4 80% 22%)']],
  wet:['hsl(182 80% 46%)','hsl(166 70% 78%)','hsl(206 76% 15%)','hsl(196 70% 36%)',['hsl(182 80% 46%)','hsl(164 66% 72%)','hsl(212 76% 40%)','hsl(190 90% 62%)','hsl(206 30% 80%)']],
  universe:['hsl(230 100% 68%)','hsl(46 92% 70%)','hsl(240 62% 15%)','hsl(262 72% 52%)',['hsl(230 100% 66%)','hsl(266 80% 66%)','hsl(46 92% 64%)','hsl(190 90% 62%)','hsl(312 74% 62%)']],
  lust:['hsl(340 100% 60%)','hsl(16 76% 80%)','hsl(330 72% 16%)','hsl(344 84% 42%)',['hsl(340 100% 60%)','hsl(300 50% 40%)','hsl(354 90% 52%)','hsl(16 80% 76%)','hsl(322 90% 66%)']],
  celestial:['hsl(276 72% 64%)','hsl(262 92% 86%)','hsl(282 62% 14%)','hsl(292 70% 44%)',['hsl(276 74% 60%)','hsl(262 90% 82%)','hsl(304 76% 58%)','hsl(88 72% 58%)','hsl(268 60% 30%)']],
  dragon:['hsl(26 100% 56%)','hsl(44 100% 68%)','hsl(16 72% 13%)','hsl(10 84% 42%)',['hsl(26 100% 56%)','hsl(44 100% 62%)','hsl(8 84% 46%)','hsl(34 90% 40%)','hsl(140 52% 46%)']],
  magic:['hsl(272 62% 60%)','hsl(290 62% 76%)','hsl(276 52% 11%)','hsl(354 76% 40%)',['hsl(272 64% 56%)','hsl(354 80% 44%)','hsl(222 76% 52%)','hsl(300 66% 56%)','hsl(270 50% 16%)']],
  wyrm:['hsl(78 46% 48%)','hsl(46 54% 72%)','hsl(92 42% 13%)','hsl(356 70% 42%)',['hsl(80 48% 46%)','hsl(150 44% 38%)','hsl(46 70% 58%)','hsl(356 72% 48%)','hsl(96 40% 20%)']],
  sand:['hsl(36 68% 66%)','hsl(42 82% 84%)','hsl(28 52% 18%)','hsl(14 58% 44%)',['hsl(36 70% 64%)','hsl(16 56% 52%)','hsl(46 90% 64%)','hsl(214 42% 52%)','hsl(350 46% 62%)']]};
/* Temple's colours: an eclipse. Dark red, deep violet, deep blue, an oil-slick blue and black, run round like oil on black glass.
   TEMPLEIRI(t) gives the colour at t round the cycle. */
window.TEMPLEPAL=[[150,14,30],[84,18,96],[34,48,186],[26,96,176],[10,10,24]];
window.TEMPLEIRI=t=>{const P=window.TEMPLEPAL,n=P.length,u=((t%1)+1)%1*n,i=Math.floor(u),f=u-i,a=P[i],b=P[(i+1)%n],e=f*f*(3-2*f);return[0,1,2].map(k=>Math.round(a[k]+(b[k]-a[k])*e))};
/* the same jewel in any colour, for gems that are not stones (the Fornax planets) */
window.JEWELDRAW=(g,cx,cy,R,col,src,T,o)=>{ENVC['~'+col]=col;return jewel(g,cx,cy,R,'~'+col,src,T,o)};
/* the jewel: HEY GOD's sun, in the stone's colour, each stone with its own cut */
function jewel(g,cx,cy,R,id,src,T,o={}){
  const P=pal(id),lvl=o.lvl??.5,kick=o.kick||0,sleep=lvl<.04,ck=o.clk??T,pop=o.pop||0,cells=o.cells||1,ph=o.ph||0;
  const br=sleep?.1+.06*Math.sin(T*.8+ph):clamp(.22+lvl*.6*(.75+.25*Math.sin(T*1.6+ph))+kick*.45,0,1.3);
  const cut=id;R*=1+pop*.12;
  g.save();
  if(o.sx!=null){g.translate(cx,0);g.scale(Math.max(.03,Math.abs(o.sx)),1);g.translate(-cx,0)}
  g.globalCompositeOperation='lighter';{const q=g.createRadialGradient(cx,cy,R*.8,cx,cy,R*(1.3+br*.45+pop*.4));q.addColorStop(0,rgba(P.c,.12+br*.42+pop*.3));q.addColorStop(1,rgba(P.c,0));g.fillStyle=q;g.beginPath();g.arc(cx,cy,R*1.9,0,6.283);g.fill()}
  g.globalCompositeOperation='source-over';
  g.save();g.beginPath();g.arc(cx,cy,R,0,6.283);g.clip();
  /* Dragon's face in the dial is black glass you can see through */
  const blk=cut==='dragon'&&!!o.ring;
  if(blk)g.clearRect(cx-R,cy-R,R*2,R*2);/* inside the face only (the clip): the glow painted under it would tint it */
  g.fillStyle=blk?'rgba(4,2,6,.62)':'#07040a';g.fillRect(cx-R,cy-R,R*2,R*2);
  const ready=src&&(src.readyState>=2||(src.complete&&src.naturalWidth));
  if(blk){const s=g.createRadialGradient(cx-R*.25,cy-R*.3,R*.05,cx,cy,R);s.addColorStop(0,'rgba(255,255,255,.06)');s.addColorStop(.6,'rgba(0,0,0,.18)');s.addColorStop(1,rgba(P.m3,.55));g.fillStyle=s;g.fillRect(cx-R,cy-R,R*2,R*2)}
  else{
  if(ready&&cut!=='universe'){g.globalAlpha=.42;const w=src.videoWidth||src.naturalWidth||1,h=src.videoHeight||src.naturalHeight||1,s=Math.min(w,h);try{g.drawImage(src,(w-s)/2,(h-s)/2,s,s,cx-R,cy-R,R*2,R*2)}catch(e){}g.globalAlpha=1}
  {const s=g.createRadialGradient(cx-R*.25,cy-R*.3,R*.05,cx,cy,R);const k=cut==='universe'?.35:1;s.addColorStop(0,rgba(P.hi,.34*k));s.addColorStop(.5,rgba(P.c,.28*k));s.addColorStop(.85,rgba(P.c,.4*k));s.addColorStop(1,rgba(P.m3,.75));g.fillStyle=s;g.fillRect(cx-R,cy-R,R*2,R*2)}}
  /* Temple: the face is an eclipse. The film darkened; a black disc with an oil-slick sheen turning on it, a corona of deep blue and
     dark red streamers that turn slowly and leap with the sound, a thin red rim of the hidden sun on its lower edge */
  if(cut==='freeze'&&!blk){g.fillStyle='rgba(2,3,12,.55)';g.fillRect(cx-R,cy-R,R*2,R*2);const er=R*.4,tq=T*.05;
    {const q=g.createRadialGradient(cx,cy,er*.9,cx,cy,R*.98);q.addColorStop(0,`rgba(170,190,255,${(.55+kick*.3).toFixed(3)})`);q.addColorStop(.12,'rgba(60,84,220,.42)');q.addColorStop(.45,'rgba(120,16,40,.26)');q.addColorStop(1,'rgba(10,6,20,0)');g.fillStyle=q;g.beginPath();g.arc(cx,cy,R,0,6.283);g.fill()}
    for(let k=0;k<22;k++){const an=k/22*6.283+tq+Math.sin(T*.3+k*1.3)*.05,len=er*(1.35+.35*Math.sin(T*(.5+k*.05)+k*2.3)+.6*kick+.25*hash(k,3)),wd=.05+.03*hash(k,7),c=TEMPLEIRI(k/22+T*.02);
      const q=g.createLinearGradient(cx+Math.cos(an)*er,cy+Math.sin(an)*er,cx+Math.cos(an)*len,cy+Math.sin(an)*len);q.addColorStop(0,`rgba(${c.map(v=>Math.round(v+(255-v)*.35)).join(',')},.6)`);q.addColorStop(1,`rgba(${c.join(',')},0)`);g.fillStyle=q;
      g.beginPath();g.moveTo(cx+Math.cos(an-wd)*er,cy+Math.sin(an-wd)*er);g.lineTo(cx+Math.cos(an)*len,cy+Math.sin(an)*len);g.lineTo(cx+Math.cos(an+wd)*er,cy+Math.sin(an+wd)*er);g.closePath();g.fill()}
    g.fillStyle='rgb(3,4,9)';g.beginPath();g.arc(cx,cy,er,0,6.283);g.fill();
    if(g.createConicGradient){const q=g.createConicGradient(tq*3,cx,cy);for(let k=0;k<=10;k++){const c=TEMPLEIRI(k/10*2);q.addColorStop(k/10,`rgba(${c.join(',')},.22)`)}g.save();g.beginPath();g.arc(cx,cy,er,0,6.283);g.clip();g.fillStyle=q;g.fillRect(cx-er,cy-er,er*2,er*2);
      const d=g.createRadialGradient(cx,cy,0,cx,cy,er);d.addColorStop(0,'rgba(2,2,6,.9)');d.addColorStop(.7,'rgba(2,2,6,.5)');d.addColorStop(1,'rgba(2,2,6,0)');g.fillStyle=d;g.fillRect(cx-er,cy-er,er*2,er*2);g.restore()}
    g.lineWidth=Math.max(1,R*.014);g.strokeStyle=`rgba(200,24,44,${(.75+kick*.25).toFixed(3)})`;g.beginPath();g.arc(cx,cy,er*1.01,.1,1.5);g.stroke();
    g.lineWidth=Math.max(.6,R*.007);g.strokeStyle='rgba(150,170,255,.55)';g.beginPath();g.arc(cx,cy,er*1.02,1.6,6.35);g.stroke()}
  /* Raw: the face is leaded glass panels in baby blue that glitter, a slow band of light crossing them */
  if(cut==='animal'&&!blk){g.fillStyle='rgba(4,6,22,.7)';g.fillRect(cx-R,cy-R,R*2,R*2);
    if(ready){g.globalAlpha=.75;const w=src.videoWidth||src.naturalWidth||1,h=src.videoHeight||src.naturalHeight||1,s=Math.min(w,h);try{g.drawImage(src,(w-s)/2,(h-s)/2,s,s,cx-R,cy-R,R*2,R*2)}catch(e){}g.globalAlpha=1}
    const s=R*.21,h=s*.866,rows=Math.ceil(R*2/h)+1,tw=ck*1.2,band=((T*.11)%1)*2.6-1.3;g.lineWidth=Math.max(.6,R*.008);
    for(let ry=0;ry<rows;ry++){const y1=cy-R+ry*h,y2=y1+h,fy=(y1+y2)/2,km=Math.ceil(R/(s*.5))+1;
      for(let k=-km;k<=km;k++){const x=cx+k*s*.5,upT=((k+ry)&1)===0,rn=hash(k+40,ry+17),cxp=x,cyp=fy+(upT?h*.17:-h*.17);
        if(Math.hypot(cxp-cx,cyp-cy)>R*1.02)continue;
        g.beginPath();if(upT){g.moveTo(x,y1);g.lineTo(x+s*.5,y2);g.lineTo(x-s*.5,y2)}else{g.moveTo(x-s*.5,y1);g.lineTo(x+s*.5,y1);g.lineTo(x,y2)}g.closePath();
        const base=rn<.45?[30,62,204]:rn<.75?[18,40,160]:rn<.9?[46,92,232]:[64,52,190];
        const q=g.createLinearGradient(x-s*.5,y1,x+s*.5,y2);q.addColorStop(0,rgba(base.map(v=>Math.min(255,v+50)),.74));q.addColorStop(.5,rgba(base,.68));q.addColorStop(1,rgba(base.map(v=>v*.7|0),.74));g.fillStyle=q;g.fill();
        const lit=Math.sin(k*9.17+ry*31.7+Math.floor(tw+rn*8)*2.9)>(.7-kick*.12-lvl*.06),bd=Math.max(0,1-Math.abs((cxp-cx)/R*.7+(cyp-cy)/R*.7-band)/.22);
        if(lit||bd>.02){g.globalCompositeOperation='lighter';g.fillStyle=`rgba(110,150,255,${Math.min(.75,(lit?.45+br*.3:0)+bd*.4).toFixed(3)})`;g.fill();g.globalCompositeOperation='source-over'}
        if(lit&&!sleep){g.globalCompositeOperation='lighter';g.fillStyle=`rgba(236,248,255,${(.5+.4*br).toFixed(3)})`;g.beginPath();g.arc(cxp,cyp,R*.012,0,6.283);g.fill();g.globalCompositeOperation='source-over'}
        g.strokeStyle='rgba(4,8,30,.75)';g.beginPath();if(upT){g.moveTo(x,y1);g.lineTo(x+s*.5,y2);g.lineTo(x-s*.5,y2)}else{g.moveTo(x-s*.5,y1);g.lineTo(x+s*.5,y1);g.lineTo(x,y2)}g.closePath();g.stroke()}}
    const v=g.createRadialGradient(cx,cy,R*.6,cx,cy,R);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(4,20,70,.3)');g.fillStyle=v;g.fillRect(cx-R,cy-R,R*2,R*2)}
  /* Lucidity: the face is neon pink and violet glass under the honeycomb, a bright sheen turning slowly across it */
  if(cut==='celestial'&&!blk){g.fillStyle='rgba(20,2,22,.72)';g.fillRect(cx-R,cy-R,R*2,R*2);
    if(ready){g.globalAlpha=.3;const w=src.videoWidth||src.naturalWidth||1,h=src.videoHeight||src.naturalHeight||1,s=Math.min(w,h);try{g.drawImage(src,(w-s)/2,(h-s)/2,s,s,cx-R,cy-R,R*2,R*2)}catch(e){}g.globalAlpha=1}
    {const q=g.createRadialGradient(cx-R*.25,cy-R*.3,R*.05,cx,cy,R);q.addColorStop(0,'rgba(255,90,210,.4)');q.addColorStop(.55,'rgba(150,30,170,.32)');q.addColorStop(1,'rgba(40,4,50,.7)');g.fillStyle=q;g.fillRect(cx-R,cy-R,R*2,R*2)}
    {const a=T*.07,q=g.createLinearGradient(cx+Math.cos(a)*R,cy+Math.sin(a)*R,cx-Math.cos(a)*R,cy-Math.sin(a)*R);q.addColorStop(0,'rgba(255,110,230,0)');q.addColorStop(.42,'rgba(255,110,230,.2)');q.addColorStop(.52,'rgba(255,180,240,.32)');q.addColorStop(.64,'rgba(255,110,230,0)');g.globalCompositeOperation='lighter';g.fillStyle=q;g.fillRect(cx-R,cy-R,R*2,R*2);g.globalCompositeOperation='source-over'}}
  /* lights: every sound that is on keeps its own cluster of cells lit, as bright as its level */
  const L=(o.lights||[]).map(({i,a})=>{const an=hash(i,7)*6.283,d=o.ring?R*(o.ring[0]+(o.ring[1]-o.ring[0])*hash(i,3)):R*(.5+.4*hash(i,3));return{x:Math.cos(an)*d,y:Math.sin(an)*d,a}});
  /* the glass cells; with o.ring [inner,outer] (in R) they leave the face and sit on a ring round it */
  const cellsF=(rIn,rOut)=>{const hx=R*.085*cells,tw=ck*1.3,sw=ck*.55,n=Math.ceil(rOut/(R*.085*cells))+1,gw=.86;g.lineWidth=Math.max(.5,R*.007);
    const hb=(()=>{const p=(T*1)%1;return p<.5?p/.5:2})(),hbR=hb*R*1.1;
    for(let ry=-n;ry<=n;ry++)for(let rx=-n;rx<=n;rx++){let fx=(rx+(ry&1)*.5)*hx*1.74,fy=ry*hx*1.5;
      if(cut==='wet'){fx+=Math.sin(fy/R*9+ck*2)*hx*.12;fy+=Math.cos(fx/R*9+ck*1.7)*hx*.12}
      const fd=Math.hypot(fx,fy);if(fd>rOut||fd<rIn)continue;
      let lit=Math.sin(rx*12.9898+ry*78.233+Math.floor(tw+((rx*7+ry*13)&7)/8)*3.7)>(.86-kick*.13-lvl*.03);
      let col=P.c,amp=1;
      if(cut==='heat'){const f=hash(rx+Math.floor(ck*5+hash(rx,ry)*9),ry);lit=f>.83-kick*.1;const r=hash(rx,ry);col=r<.4?[255,70,24]:r<.8?[255,150,40]:[255,226,130];amp=.6+.4*f}
      if(cut==='wet'){const w=.5+.5*Math.sin(fd/R*14-ck*3);lit=lit||w>.94;amp=.5+.5*w}
      if(cut==='nature'){lit=Math.sin(fx/R*5+ck*.7)*Math.sin(fy/R*4-ck*.5)>.62-kick*.1||lit&&hash(rx,ry)<.3}
      if(cut==='freeze'){col=TEMPLEIRI(Math.atan2(fy,fx)/6.283+fd/R*.35+ck*.04);amp=Math.max(amp,.75)}
      if(cut==='animal'){col=RAWIRI(Math.atan2(fy,fx)/6.283+fd/R*.35+ck*.04)}
      if(cut==='celestial'){col=EMERI(Math.atan2(fy,fx)/6.283+fd/R*.35+ck*.04)}
      if(cut==='blood'&&hb<1){const d=Math.abs(fd-hbR);if(d<hx*1.4){lit=true;amp=1-d/(hx*1.4)}}
      const gl=Math.max(0,Math.cos(Math.atan2(fy,fx)-sw)-gw)/(1-gw)*(fd/R),gl2=Math.max(0,1-Math.abs(fx*.7+fy*.7-(((ck*.13)%1.6)-.8)*R*1.5)/(R*.13))*.5;
      let la=0;for(const l of L){const d=Math.hypot(fx-l.x,fy-l.y);if(d<hx*2.2)la=Math.max(la,(1-d/(hx*2.2))*(.35+.65*l.a))}
      if(sleep){lit=lit&&hash(rx,ry)<.25;amp*=.4}
      if(cut==='universe'){
        /* soft points of the stone's own blue, no twinkling stars */
        if(lit||la>.05){g.fillStyle=rgba(P.c,Math.min(.8,(lit?.45*amp:0)+la*.7));g.beginPath();g.arc(cx+fx,cy+fy,hx*(.28+.18*Math.max(amp*(lit?1:0),la)),0,6.283);g.fill()}
        if(gl>.05){g.fillStyle=rgba(P.hi,gl*.2);g.beginPath();g.arc(cx+fx,cy+fy,hx*.5,0,6.283);g.fill()}
        continue}
      g.beginPath();for(let k=0;k<6;k++){const a=k/6*6.283+.5236,px=cx+fx+Math.cos(a)*hx,py=cy+fy+Math.sin(a)*hx;k?g.lineTo(px,py):g.moveTo(px,py)}g.closePath();
      if(cut==='celestial'){const rn=hash(rx+3,ry+5);g.fillStyle=rgba(rn<.5?[200,40,170]:rn<.8?[130,28,170]:[240,70,220],(.26+rn*.2)*(sleep?.6:1));g.fill();const sh=g.createLinearGradient(cx+fx-hx,cy+fy-hx,cx+fx+hx*.4,cy+fy+hx*.4);sh.addColorStop(0,'rgba(255,190,240,.3)');sh.addColorStop(.5,'rgba(255,190,240,0)');g.fillStyle=sh;g.fill()}
      if(la>.03){g.fillStyle=rgba(cut==='celestial'?[230,50,200]:P.c,Math.min(.9,la*(.8+kick*.3)));g.fill();g.globalCompositeOperation='lighter';g.fillStyle=rgba(P.c,la*.22+kick*la*.18);g.fill();g.globalCompositeOperation='source-over'}
      if(lit||gl>.02||gl2>.03){g.fillStyle=rgba(col,Math.min(.92,((lit?.8:0)+gl*.6+gl2*.6)*amp));g.fill();g.globalCompositeOperation='lighter';g.fillStyle=rgba(cut==='celestial'?[255,90,220]:P.c,Math.min(cut==='celestial'?.6:.45,((lit?.06+br*.18+pop*.22:0)+gl*.18+gl2*.18)*amp));g.fill();g.globalCompositeOperation='source-over'}/* the glitter stays in the stone's colour: no white flash */
      g.strokeStyle=cut==='celestial'?'rgba(30,0,34,.65)':rgba(P.m3,.4);g.stroke();
      g.strokeStyle=cut==='celestial'?'rgba(255,200,245,.48)':'rgba(255,255,255,.22)';g.beginPath();g.moveTo(cx+fx+Math.cos(3.665)*hx,cy+fy+Math.sin(3.665)*hx);g.lineTo(cx+fx+Math.cos(4.712)*hx,cy+fy+Math.sin(4.712)*hx);g.lineTo(cx+fx+Math.cos(5.76)*hx,cy+fy+Math.sin(5.76)*hx);g.stroke()}};
  if(!o.ring||cut==='celestial')cellsF(0,R*1.04);
  /* frost creeping in from the rim (kept for a cold stone; Temple has its eclipse) */
  if(cut==='frost'){g.strokeStyle=`rgba(236,248,255,${.42+kick*.2})`;g.lineWidth=Math.max(.6,R*.006);
    for(let b=0;b<7;b++){let a=hash(b,11)*6.283,x=Math.cos(a)*R,y=Math.sin(a)*R,dir=a+Math.PI,len=R*.16;g.beginPath();g.moveTo(cx+x,cy+y);
      for(let s=0;s<5;s++){dir+=(hash(b,s)-.5)*.9;const nx=x+Math.cos(dir)*len,ny=y+Math.sin(dir)*len;g.lineTo(cx+nx,cy+ny);
        const sd=dir+(hash(s,b)<.5?.8:-.8);g.moveTo(cx+nx,cy+ny);g.lineTo(cx+nx+Math.cos(sd)*len*.5,cy+ny+Math.sin(sd)*len*.5);g.moveTo(cx+nx,cy+ny);x=nx;y=ny;len*=.82}g.stroke()}}
  /* the triangle: point down, sides drawn in like blades, the top dipped like a brow */
  /* Lucidity's triangle and window are mirror blue, the honeycomb round them neon pink */
  const TP=cut==='celestial'?{c:[40,110,240],hi:[170,210,255],glass:[3,12,44],glass2:[10,34,104],facet:[120,180,255],m1:[226,240,255],m2:[90,150,245],m3:[8,28,90],m4:[160,206,255]}:P;
  const RX=R*.8,up=R*.46,A=[cx-RX,cy-up],B=[cx+RX,cy-up],D=[cx,cy+R*.88],CT=[cx,cy-up+R*.04],CR=[cx+R*.38,cy+R*.19],CL=[cx-R*.38,cy+R*.19];
  const lid=()=>{g.beginPath();g.moveTo(A[0],A[1]);g.quadraticCurveTo(CT[0],CT[1],B[0],B[1]);g.quadraticCurveTo(CR[0],CR[1],D[0],D[1]);g.quadraticCurveTo(CL[0],CL[1],A[0],A[1]);g.closePath()};
  const ir=R*.34,ix=cx,iy=cy-R*.04;
  lid();g.save();g.clip();
  {const q=g.createLinearGradient(0,cy-up,0,D[1]);q.addColorStop(0,rgba(TP.glass2,1));q.addColorStop(.5,rgba(TP.glass,1));q.addColorStop(1,rgba(TP.glass2,1));g.fillStyle=q;g.fillRect(cx-RX,cy-R*1.3,RX*2,R*2.8)}
  /* its band of light runs down once every four beats */
  {const s=R*.118*cells,h=s*.866,yT=cy-up,H=D[1]-yT,rows=Math.ceil(H/h),tw=ck*1.1,band=yT+((o.band??((T/3.3)%1))*1.5-.25)*H,bw=R*.2*(sleep?.5:1);g.lineWidth=Math.max(.5,R*.005);
    for(let ry=0;ry<rows;ry++){const y1=yT+ry*h,y2=y1+h,fy=(y1+y2)/2,km=Math.ceil((RX*Math.max(0,1-(ry+.5)*h/H)+s)/(s*.5)),gl=Math.max(0,1-Math.abs(fy-band)/bw)*(sleep?.3:1);
      for(let k=-km;k<=km;k++){const x=cx+k*s*.5,upT=((k+ry)&1)===0,rn=hash(k,ry),far=clamp((Math.hypot(x-ix,fy-iy)-ir)/(R*.5),0,1),lit=!sleep&&Math.sin(k*9.17+ry*31.7+Math.floor(tw+rn*8)*2.9)>.78-kick*.1;
        g.beginPath();if(upT){g.moveTo(x,y1);g.lineTo(x+s*.5,y2);g.lineTo(x-s*.5,y2)}else{g.moveTo(x-s*.5,y1);g.lineTo(x+s*.5,y1);g.lineTo(x,y2)}g.closePath();
        g.fillStyle=rgba(upT?TP.facet:TP.c,(.1+rn*.25)*(.3+.7*far)+(upT?.05:0));g.fill();
        if(lit||gl>.03){g.globalCompositeOperation='lighter';g.fillStyle=rgba(TP.hi,Math.min(.8,((lit?.55+br*.2:0)+gl*(upT?.6:.32))*(.4+.6*far)));g.fill();g.globalCompositeOperation='source-over'}
        g.strokeStyle='rgba(0,0,0,.5)';g.stroke()}}}
  /* Lucidity: the blue is a mirror, the film caught faintly in it and two hard streaks of light slanting across */
  if(cut==='celestial'){g.save();g.globalCompositeOperation='screen';
    if(ready){const w=src.videoWidth||src.naturalWidth||1,h=src.videoHeight||src.naturalHeight||1;g.globalAlpha=.22;g.translate(cx,cy);g.scale(-1,1);try{g.drawImage(src,0,0,w,h,-RX,-up,RX*2,up+R*.88)}catch(e){}g.setTransform(g.getTransform());g.restore();g.save();g.globalCompositeOperation='screen'}
    const sh=(T*.05)%1*2.4-1.2;[[sh,.13,.5],[sh+.34,.05,.32]].forEach(([o0,w0,a0])=>{const q=g.createLinearGradient(cx-RX,cy-up,cx+RX*.6,D[1]);const m=clamp(.5+o0*.5,0,1);
      q.addColorStop(clamp(m-w0,0,1),'rgba(150,200,255,0)');q.addColorStop(m,`rgba(200,228,255,${a0+br*.15})`);q.addColorStop(clamp(m+w0*.3,0,1),'rgba(150,200,255,0)');g.fillStyle=q;g.fillRect(cx-RX,cy-R*1.3,RX*2,R*2.8)});
    g.restore()}
  /* Black Magic: a sigil burned faintly into the triangle */
  if(cut==='magic'){g.save();g.globalCompositeOperation='lighter';g.strokeStyle=`rgba(200,160,255,${.32+br*.22+kick*.25})`;g.lineWidth=Math.max(.7,R*.008);
    const sr=ir*1.42;g.beginPath();g.arc(ix,iy,sr,0,6.283);g.stroke();g.beginPath();for(let k=0;k<=7;k++){const a=-1.5708+k*3/7*6.283;k?g.lineTo(ix+Math.cos(a)*sr,iy+Math.sin(a)*sr):g.moveTo(ix+Math.cos(a)*sr,iy+Math.sin(a)*sr)}g.stroke();
    for(let k=0;k<7;k++){const a=-1.5708+k/7*6.283;g.beginPath();g.arc(ix+Math.cos(a)*sr,iy+Math.sin(a)*sr,R*.018,0,6.283);g.stroke()}g.restore()}
  /* the brow's shade falls on the triangle, not on the window, so the window is as bright as the Monad's and the gem's */
  {const q=g.createLinearGradient(0,cy-up,0,cy-R*.1);q.addColorStop(0,'rgba(0,0,0,.4)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(cx-RX,cy-R*1.3,RX*2,R*1.5)}
  /* the window: the stone's film, swaying */
  g.save();g.beginPath();g.arc(ix,iy,ir,0,6.283);g.clip();g.fillStyle='#040205';g.fillRect(ix-ir,iy-ir,ir*2,ir*2);
  if(ready){const w=src.videoWidth||src.naturalWidth||1,h=src.videoHeight||src.naturalHeight||1,s=Math.min(w,h),z=ir*2.25*(1+kick*.05+pop*.15);g.save();g.translate(ix,iy);g.rotate(Math.sin(T*.17)*.22);g.globalAlpha=sleep?.55:1;try{g.drawImage(src,(w-s)/2,(h-s)/2,s,s,-z/2,-z/2,z,z)}catch(e){}g.restore()}
  {const q=g.createRadialGradient(ix,iy,ir*.5,ix,iy,ir);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.8,rgba(TP.m3,.4));q.addColorStop(1,'rgba(4,2,5,.95)');g.fillStyle=q;g.fillRect(ix-ir,iy-ir,ir*2,ir*2)}
  g.restore();
  g.strokeStyle=`rgba(255,248,238,${.55+br*.35})`;g.lineWidth=Math.max(1,ir*.025);g.shadowColor=rgba(TP.hi,.9);g.shadowBlur=ir*(.08+br*.15);g.beginPath();g.arc(ix,iy,ir,0,6.283);g.stroke();g.shadowBlur=0;
  g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.arc(ix-ir*.4,iy-ir*.35,ir*.055,0,6.283);g.fill();
  g.restore();
  /* its frame: metal in the stone's colour */
  lid();g.lineJoin='miter';g.strokeStyle='#0c0608';g.lineWidth=R*.062;g.stroke();
  {const fr=g.createLinearGradient(cx-RX,cy-up,cx+RX*.4,D[1]);fr.addColorStop(0,rgba(TP.m1,1));fr.addColorStop(.3,rgba(TP.m2,1));fr.addColorStop(.62,rgba(TP.m3,1));fr.addColorStop(1,rgba(TP.m4,1));g.strokeStyle=fr;g.lineWidth=R*.036;g.stroke()}
  g.strokeStyle='rgba(255,240,226,.6)';g.lineWidth=Math.max(.7,R*.006);g.stroke();
  g.restore();
  g.strokeStyle='rgba(255,248,238,.85)';g.lineWidth=Math.max(1,R*.012);g.beginPath();g.arc(cx,cy,R,0,6.283);g.stroke();
  g.globalCompositeOperation='lighter';g.strokeStyle=rgba(P.c,.2+br*.45+pop*.3);g.lineWidth=R*.02;g.stroke();
  if(o.ring){g.save();g.globalCompositeOperation='source-over';g.beginPath();g.arc(cx,cy,R*o.ring[1],0,6.283);g.arc(cx,cy,R*o.ring[0],0,6.283,true);g.clip();cellsF(R*o.ring[0]-R*.1,R*o.ring[1]+R*.1);g.restore()}
  /* glitter stars that come and go on its face, more of them on the beat */
  /* none on the stone in the dial */
  /* no white sparkle flares on any circle, the stones page included */
  if(false)for(let j=0;j<9;j++){const a=j*2.4+Math.floor(T*.5+j*.37)*1.7,d=R*(.2+.7*((j*37%10)/10)),tw=Math.pow(Math.abs(Math.sin(T*(1.3+j*.4)+j*2.1)),10)*(.6+kick*.6);star(g,cx+Math.cos(a)*d,cy+Math.sin(a)*d,R*(.06+.12*tw),T*.3+j,tw,'#fff')}
  g.restore();
}

function burst(g,cx,cy,R,id){const P=pal(id),sp=g._sp||(g._sp=[]);for(let i=0;i<46;i++){const a=Math.random()*6.283,v=R*(1.2+Math.random()*2.6);sp.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,l:.6+Math.random()*.9,s:R*(.03+Math.random()*.07),c:Math.random()<.5?'#fff':rgba(P.hi,1)})}sp.push({ring:1,x:cx,y:cy,t:0,l:.9,R,c:rgba(P.c,1)})}
function drawSparks(g,dt){const sp=g._sp;if(!sp)return;for(let i=sp.length-1;i>=0;i--){const s=sp[i];s.t+=dt;const f=1-s.t/s.l;if(f<=0){sp.splice(i,1);continue}
  if(s.ring){g.save();g.globalCompositeOperation='lighter';g.strokeStyle=s.c;g.globalAlpha=f*.8;g.lineWidth=s.R*.03*f+1;g.beginPath();g.arc(s.x,s.y,s.R*(1+(1-f)*1.1),0,6.283);g.stroke();g.restore();continue}
  /* the flying star sparks are gone; the soft ring wave stays */
  sp.splice(i,1)}}



  /* ---------- the real sound: level and peaks from A.master ---------- */
  let an=null,buf=null,eF=0,eS=0,lvl=0,kick=0;
  const hear=dt=>{if(!A.ctx||A.ctx.state!=='running'){lvl=Math.max(0,lvl-dt);kick=0;return}
    if(!an){try{an=A.ctx.createAnalyser();an.fftSize=1024;buf=new Float32Array(1024);A.master.connect(an)}catch(e){an=null;return}}
    an.getFloatTimeDomainData(buf);let s=0;for(let i=0;i<buf.length;i+=2)s+=buf[i]*buf[i];const r=Math.sqrt(s/(buf.length/2));
    eF+=(r-eF)*Math.min(1,dt*18);eS+=(r-eS)*Math.min(1,dt*1.5);lvl=clamp(eS/.09,0,1);kick=r<.004?0:clamp((eF-eS*1.12)/(eS+.01)*2.2,0,1)};
  let clk=0;

  /* ---------- the pieces on the page ---------- */
  const box=document.createElement('div');box.id='jwBox';box.innerHTML='<canvas id="jwC"></canvas><i id="jwHit"></i><h3 id="jwName"></h3><p>press to open the stones</p>';
  const page=document.createElement('div');page.id='jwPage';page.innerHTML=`<header><h2>Stones</h2><span>Each stone sets your environment. Explore your realm.</span><button id="jwX" title="close">×</button></header>
    <canvas id="jwGems"></canvas><div id="jwDet"><div id="jwSide"><canvas id="jwBig"></canvas><h3 id="jwSName"></h3>
    <div class="jwRow"><label>stones</label><input id="jwStLv" type="range" min="0" max="1" step=".01"><output></output></div><div id="jwGroove"></div></div><div id="jwPads"></div></div>`;
  document.body.appendChild(page);
  const place=()=>{const hud=(window.JWHOME&&JWHOME())||document.querySelector('.hud');if(hud&&box.parentNode!==hud)hud.appendChild(box)};
  const jc=box.querySelector('canvas'),jg=jc.getContext('2d'),bc=$i('jwBig'),bg=bc.getContext('2d'),gc=$i('jwGems'),gg=gc.getContext('2d');jg._n='h';bg._n='b';
  const veil=$i('veil'),hv=document.createElement('video');hv.crossOrigin='anonymous';hv.muted=true;hv.loop=true;hv.playsInline=true;
  const stills={},still=id=>{if(!id||!window.STONEFILM||!STONEFILM[id])return null;if(!stills[id]){const im=new Image();im.src='media/jewel/'+STONEFILM[id]+'.jpg';stills[id]=im}return stills[id]};
  const ids=()=>[...document.querySelectorAll('#stones .stone')].map(b=>b.dataset.id);
  const cur=()=>typeof ENV==='string'?ENV:null;
  const lightsOf=id=>id?Object.keys(S.layers).filter(k=>k.startsWith('e:'+id+':')).map(k=>({i:+k.split(':')[2],a:S.layers[k]})):[];
  const springPop=(t0,T)=>{const t=T-t0;return t<0||t>1.2?0:Math.sin(Math.min(1,t/.12)*1.5708)*Math.exp(-t*4.5)*Math.cos(t*14)};
  let popH=-9,popG={},open=false,flip=null,last=null,hover=null,gemPos=[];
  /* the film in the window: the one on screen, or the stone's still while it loads */
  const srcFor=id=>veil&&veil.readyState>=2&&!veil.paused?veil:still(id);
  function drawJ(g,cx,cy,R,T,o){let id=cur(),src=srcFor(id),sx=null;
    if(flip){const t=(T-flip.t0)/.8;if(t>=1)flip=null;else{sx=Math.cos(t*Math.PI);if(t<.5){id=flip.from;src=still(flip.from)}else if(!flip.mid[g._n]){flip.mid[g._n]=1;burst(g,cx,cy,R,id)}}}
    jewel(g,cx,cy,R,id,src,T,Object.assign({lvl,kick,clk,lights:lightsOf(id),sx,band:(T/3.3)%1},o))}
  const paintName=()=>{const id=cur(),n=id?JNAME(id):'Stones';box.querySelector('h3').textContent=n;$i('jwSName').textContent=n;const c=pal(id).c;const h='#'+c.map(v=>v.toString(16).padStart(2,'0')).join('');box.style.setProperty('--jc',h);page.style.setProperty('--jc',h)};
  /* the size fits the room between the Proof and the keys */
  const fit=()=>{const pr=$i('proof'),dk=document.querySelector('.deck');if(!pr||!dk||!pr.offsetParent)return;const tx=box.offsetHeight-box.querySelector('canvas').offsetHeight*.67,room=dk.getBoundingClientRect().top-pr.getBoundingClientRect().bottom-26-tx;
    const w=window.JWFIT&&JWFIT()||clamp(Math.round(room/.67),120,270);box.style.setProperty('--jw',w+'px');const d=Math.min(2,devicePixelRatio||1);if(jc.width!==Math.round(w*d)){jc.width=jc.height=Math.round(w*d)}};
  const sizePage=()=>{const d=Math.min(2,devicePixelRatio||1);const r=gc.getBoundingClientRect();gc.width=r.width*d;gc.height=r.height*d;bc.width=bc.height=230*d};
  /* every sound gets a level slider beside it */
  const deco=()=>{const p=$i('pads');if(!p||p.parentNode!==$i('jwPads'))return;p.querySelectorAll('.pad').forEach(b=>{let s=b.nextElementSibling;if(!s||!s.classList.contains('jwLv')){s=document.createElement('input');s.type='range';s.min=0;s.max=1;s.step=.01;s.className='jwLv';s.dataset.id=b.dataset.id;b.after(s)}
      const v=S.layers[b.dataset.id];s.classList.toggle('on',v!=null);if(document.activeElement!==s)s.value=v==null?.5:v});
    const gr=p.querySelector('.rlmG'),gh=$i('jwGroove');if(gr&&gh){let c=gh.firstChild;if(!c){c=document.createElement('button');c.className='pill';gh.appendChild(c);/* press whatever groove button the panel has now: the panel rebuilds it when the stone changes, and the old one, out of the page, played the wrong groove */c.onclick=()=>{const g=$i('pads')&&$i('pads').querySelector('.rlmG');if(g)g.click()}}c.textContent=gr.textContent;c.className=gr.className.replace('rlmG','')+' pill';c.style.display=getComputedStyle(gr).display==='none'&&!gr.textContent?'none':''}
    else if(gh)gh.innerHTML='';
    const sl=$i('jwStLv');if(document.activeElement!==sl){sl.value=MIX.world;sl.nextElementSibling.value=Math.round(MIX.world*100)}};
  $i('jwPads').addEventListener('input',e=>{const s=e.target.closest('.jwLv');if(!s)return;setLayer(s.dataset.id,+s.value);if(typeof paintPads==='function')paintPads()});
  $i('jwStLv').oninput=e=>{MIX.world=+e.target.value;applyMix();e.target.nextElementSibling.value=Math.round(MIX.world*100);const m=document.querySelector('#mixer input[data-k=world]');if(m)m.value=MIX.world};
  const openPage=()=>{open=true;page.classList.add('on');sizePage();deco()},closePage=()=>{open=false;page.classList.remove('on');hover=null;hv.pause()};
  box.querySelector('#jwHit').onclick=box.querySelector('h3').onclick=()=>{popH=performance.now()/1000;const r=parseFloat(getComputedStyle(box).getPropertyValue('--jw'))||250;burst(jg,r/2,r/2,r*.31,cur());setTimeout(openPage,480)};
  $i('jwX').onclick=closePage;addEventListener('keydown',e=>{if(e.key==='Escape'&&open)closePage()});
  page.addEventListener('pointerdown',e=>e.stopPropagation());
  document.addEventListener('pointerdown',e=>{if(open&&!page.contains(e.target)&&!box.contains(e.target))closePage()});
  const gemAt=e=>{const r=gc.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;return gemPos.find(p=>Math.hypot(x-p.x,y-p.y)<p.r*1.25)};
  gc.onclick=e=>{const p=gemAt(e);if(!p)return;popG[p.id]=performance.now()/1000;if(p.id!==cur()){const b=document.querySelector(`#stones .stone[data-id="${p.id}"]`);if(b)b.click()}};
  /* the small jewels play their own film while the mouse rests on them */
  gc.onmousemove=e=>{const p=gemAt(e),id=p&&p.id!==cur()?p.id:null;if(id!==hover){hover=id;if(id&&STONEFILM[id]){hv.src=FILMBASE+STONEFILM[id]+'.mp4';hv.play().catch(()=>{})}else hv.pause()}};
  gc.onmouseleave=()=>{hover=null;hv.pause()};
  addEventListener('resize',()=>{if(open)sizePage()});
  window.JEWEL={on:()=>body.classList.contains('jwOn'),open:openPage,close:closePage};
  let tPrev=performance.now()/1000;
  const loop=()=>{requestAnimationFrame(loop);const T=performance.now()/1000,dt=Math.min(.05,T-tPrev);tPrev=T;
    const want=desk();if(want!==body.classList.contains('jwOn')){body.classList.toggle('jwOn',want);if(!want)closePage();if(window.DECKFIT)DECKFIT()}
    if(!document.hidden)hear(dt);window.HEAR={lvl,kick};
    if(!want||document.hidden)return;place();
    const id=cur();if(id!==last){if(last&&id)flip={from:last,t0:T,mid:{}};last=id;paintName()}
    clk+=dt*(.35+lvl*1.1);
    if(!open){fit();const w=jc.width/(Math.min(2,devicePixelRatio||1)),d=jc.width/w;jg.setTransform(d,0,0,d,0,0);jg.clearRect(0,0,w,w);drawJ(jg,w/2,w/2,w*.31,T,{pop:springPop(popH,T),ring:window.JWRING&&JWRING()});drawSparks(jg,dt);return}
    deco();
    {const d=bc.width/230;bg.setTransform(d,0,0,d,0,0);bg.clearRect(0,0,230,230);drawJ(bg,115,115,80,T,{pop:springPop(popG[id]||-9,T)});drawSparks(bg,dt)}
    const dd=Math.min(2,devicePixelRatio||1),W=gc.width/dd,H=gc.height/dd;gg.setTransform(dd,0,0,dd,0,0);gg.clearRect(0,0,W,H);const all=ids(),per=Math.ceil(all.length/2),step=W/per,r=Math.min(step*.28,H*.15,32);gemPos=[];
    gg.font='12px Texturina, serif';gg.textAlign='center';
    all.forEach((s,i)=>{const x=step*(i%per+.5),y=H*(i<per?.21:.69),sel=s===id,hov=s===hover;gemPos.push({id:s,x,y,r});
      const src=sel?srcFor(s):(hov&&hv.readyState>=2?hv:still(s));
      jewel(gg,x,y,r*(sel?1.18:hov?1.1:1),s,src,T,{small:true,cells:1.9,ph:i*.7,pop:springPop(popG[s]||-9,T),lvl:sel?lvl:hov?.7:.3,kick:sel?kick:0,clk:T*(hov?1.2:.6)+i,lights:sel?lightsOf(s):[],band:(T/3.3+i*.13)%1});
      gg.fillStyle=sel?'#fff':hov?'rgba(255,255,255,.95)':'rgba(242,236,228,.75)';gg.fillText(JNAME(s),x,y+r*1.3+12)})};
  setTimeout(()=>{paintName();loop()},600);
}}


/* ================= THE SAND IN GLASS =================
   The sand plate itself is untouched (table.js, the WebGL grains and their fifteen visions). Around it and over it, on a
   canvas of its own laid on the plate: a ring of glass cells in the stone's colour that glitter with the sound, as on the
   stone jewel; a faint point-down triangle of light inscribed in the plate that brightens on peaks; sparkles that catch on the
   grains wherever the sand is gathered thickest (read from the plate a few times a second); a soft halo that breathes with the
   level; a burst of motes on a strong peak. Computers only (phones keep their light drawing). Level and peaks come from the
   jewel's reader on A.master (window.HEAR). */
{if(!MOBILE){
  const cv=document.createElement('canvas');cv.id='cymGlass';cv.style.cssText='pointer-events:none;z-index:4;border-radius:50%';const g=cv.getContext('2d');
  const smp=document.createElement('canvas');smp.width=smp.height=40;const sg=smp.getContext('2d',{willReadFrequently:true});
  const hex=h=>{h=(h||'#e8c27a').trim();if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]};
  const mix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k)),rgba=(c,a)=>`rgba(${c[0]},${c[1]},${c[2]},${Math.max(0,Math.min(1,a)).toFixed(3)})`;
  const star=(x,y,s,rot,a,c)=>{if(a<=.01)return;g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha=Math.min(1,a);g.fillStyle=c;g.beginPath();for(let k=0;k<8;k++){const r=k%2?s*.16:s,an=k/8*6.283;k?g.lineTo(Math.cos(an)*r,Math.sin(an)*r):g.moveTo(r,0)}g.closePath();g.fill();g.restore()};
  const glint=[],motes=[];let bright=[],fr=0,lastK=0,tP=performance.now()/1000;
  const desk=()=>matchMedia('(min-width:1001px)').matches;
  const seat=c=>{const pos=getComputedStyle(c).position,M=.22;if(cv.parentNode!==c.parentNode||cv.previousSibling!==c)c.after(cv);
    let L,T,W,H;if(pos==='fixed'){const r=c.getBoundingClientRect();L=r.left;T=r.top;W=r.width;H=r.height;cv.style.position='fixed'}else{L=c.offsetLeft;T=c.offsetTop;W=c.offsetWidth;H=c.offsetHeight;cv.style.position='absolute'}
    const m=W*M;cv.style.left=(L-m)+'px';cv.style.top=(T-m)+'px';cv.style.width=(W+m*2)+'px';cv.style.height=(H+m*2)+'px';cv.style.borderRadius='0';
    const d=Math.min(2,devicePixelRatio||1),px=Math.round((W+m*2)*d);if(cv.width!==px){cv.width=cv.height=px}return{S:W+m*2,R:W/2,d}};
  const loop=()=>{requestAnimationFrame(loop);const T=performance.now()/1000,dt=Math.min(.05,T-tP);tP=T;
    const c=document.getElementById('cym'),on=document.body.classList.contains('cymIn')&&desk()&&c&&!c.hidden&&c.offsetWidth>20;
    if(!on||document.hidden){if(cv.parentNode&&!on){cv.remove();glint.length=0;motes.length=0}return}
    const {S,R,d}=seat(c),cx=S/2,cy=S/2,H=window.HEAR||{lvl:.3,kick:0},lv=H.lvl,kk=H.kick,sleep=lv<.03;
    const col=hex(window.ENVCOL||'#e8c27a'),hi=mix(col,[255,255,255],.55),lit=mix(col,[255,255,255],.2),dk=mix(col,[0,0,0],.6);
    g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,S,S);
    /* the halo breathes with the level */
    g.globalCompositeOperation='lighter';{const br=sleep?.08:.12+lv*.35+kk*.3,q=g.createRadialGradient(cx,cy,R*.95,cx,cy,R*1.42);q.addColorStop(0,rgba(col,br));q.addColorStop(1,rgba(col,0));g.fillStyle=q;g.beginPath();g.arc(cx,cy,R*1.45,0,6.283);g.fill()}
    /* a ring of glass cells round the plate, glittering like the stone jewel */
    {const hx=R*.055,r0=R*1.0,r1=R*1.2,tw=T*1.3,sw=T*.5;g.lineWidth=Math.max(.5,R*.006);const n=Math.ceil(r1/(hx*1.5))+1;
      for(let ry=-n;ry<=n;ry++)for(let rx=-n;rx<=n;rx++){const fx=(rx+(ry&1)*.5)*hx*1.74,fy=ry*hx*1.5,fd=Math.hypot(fx,fy);if(fd<r0+hx*.4||fd>r1)continue;
        const edge=Math.min(1,(r1-fd)/(hx*1.6)),litC=!sleep&&Math.sin(rx*12.9898+ry*78.233+Math.floor(tw+((rx*7+ry*13)&7)/8)*3.7)>.8-kk*.14,gl=Math.max(0,Math.cos(Math.atan2(fy,fx)-sw)-.84)/.16;
        g.beginPath();for(let k=0;k<6;k++){const a=k/6*6.283+.5236,px=cx+fx+Math.cos(a)*hx,py=cy+fy+Math.sin(a)*hx;k?g.lineTo(px,py):g.moveTo(px,py)}g.closePath();
        g.globalCompositeOperation='source-over';g.fillStyle=rgba(dk,.32*edge);g.fill();
        if(litC||gl>.03){g.globalCompositeOperation='lighter';g.fillStyle=rgba(lit,((litC?.7:0)+gl*.55)*edge);g.fill();g.fillStyle=rgba([255,250,236],((litC?.12+kk*.35:0)+gl*.25)*edge);g.fill()}
        g.globalCompositeOperation='source-over';g.strokeStyle=rgba(hi,.22*edge);g.stroke()}}
    g.globalCompositeOperation='source-over';g.strokeStyle='rgba(255,248,238,.7)';g.lineWidth=Math.max(1,R*.012);g.beginPath();g.arc(cx,cy,R*1.0,0,6.283);g.stroke();
    g.globalCompositeOperation='lighter';g.strokeStyle=rgba(col,.3+lv*.3+kk*.3);g.lineWidth=R*.018;g.stroke();
    /* a faint triangle of light, point down, inscribed in the plate; it brightens on peaks */
    {const a0=-Math.PI/2+Math.PI,pts=[0,1,2].map(k=>[cx+Math.cos(a0+k*2.094)*R*.97,cy+Math.sin(a0+k*2.094)*R*.97]);g.beginPath();g.moveTo(...pts[0]);g.lineTo(...pts[1]);g.lineTo(...pts[2]);g.closePath();
      g.strokeStyle=rgba(hi,(sleep?.05:.09+lv*.08)+kk*.35);g.lineWidth=Math.max(.7,R*.008);g.shadowColor=rgba(hi,.9);g.shadowBlur=R*.04*(1+kk*2);g.stroke();g.shadowBlur=0;
      /* no white stars on its corners */}
    /* sparkles catch on the grains where the sand lies thickest */
    if(++fr%5===0){try{sg.clearRect(0,0,40,40);sg.drawImage(c,0,0,40,40);const px=sg.getImageData(0,0,40,40).data;bright=[];
      for(let i=0;i<1600;i++){const l=px[i*4]*.3+px[i*4+1]*.59+px[i*4+2]*.11;if(px[i*4+3]>60&&l>150)bright.push(i)}}catch(e){bright=[]}}
    if(false&&bright.length&&!sleep){const want=Math.min(70,6+bright.length*.05+kk*25);const spawn=Math.min(6,Math.ceil((want-glint.length)*dt*6));
      for(let k=0;k<spawn;k++){const i=bright[Math.floor(Math.random()*bright.length)],x=(i%40+Math.random())/40,y=(Math.floor(i/40)+Math.random())/40;
        glint.push({x:cx-R+x*R*2,y:cy-R+y*R*2,t:0,l:.35+Math.random()*.6,s:R*(.03+Math.random()*.05),r:Math.random()*3,c:Math.random()<.6?'#fff':rgba(hi,1)})}}
    for(let i=glint.length-1;i>=0;i--){const o=glint[i];o.t+=dt;const f=o.t/o.l;if(f>=1){glint.splice(i,1);continue}/* sparkles off */}
    /* a strong peak throws a ring of motes out from the plate */
    if(false&&kk>.55&&T-lastK>.35){lastK=T;for(let k=0;k<22;k++){const a=Math.random()*6.283,v=R*(.5+Math.random()*1.1);motes.push({x:cx+Math.cos(a)*R*.9,y:cy+Math.sin(a)*R*.9,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,l:.5+Math.random()*.6,s:R*(.02+Math.random()*.035)})}}
    for(let i=motes.length-1;i>=0;i--){const o=motes[i];o.t+=dt;const f=1-o.t/o.l;if(f<=0){motes.splice(i,1);continue}o.x+=o.vx*dt;o.y+=o.vy*dt;o.vx*=.95;o.vy*=.95;star(o.x,o.y,o.s*(.5+f),o.t*3,f,Math.random()<.5?'#fff':rgba(hi,1))}
    g.globalCompositeOperation='source-over'};
  setTimeout(loop,800);
}}

/* ================= GLITTER IN THE KEYS =================
   Computers only. A canvas laid over the keys (a sibling of #keys, so the keys' own children and their order stay untouched)
   draws a little glitter inside each key: flecks that drift and twinkle faintly at rest; when a key sounds its glitter stirs
   up, swirls and brightens, then settles again. The flecks take the stone's colour, mixed toward white. Sand's keys hold sand instead. */
{if(!MOBILE){
  const cv=document.createElement('canvas');cv.id='keyGlit';cv.style.cssText='position:absolute;pointer-events:none;z-index:3';const g=cv.getContext('2d');
  const hex=h=>{h=(h||'#e8c27a').trim();if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]};
  const P=[],stir=[],was=[];const FL=26;
  /* Breath's keys hold mist, not glitter: a low haze lies in each key; a press fills it with fog that rolls up and churns while
     held; let go, a wind blows it out sideways in thinning wisps */
  const FOG=[],fogSp=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);
    q.addColorStop(0,'rgba(226,234,248,.95)');q.addColorStop(.4,'rgba(214,224,242,.5)');q.addColorStop(1,'rgba(200,212,236,0)');x.fillStyle=q;x.fillRect(0,0,64,64);return c})();
  const puff=(y,up)=>({x:Math.random(),y,r:.32+Math.random()*.3,vx:(Math.random()-.5)*.06,vy:up?-(.25+Math.random()*.35):-(Math.random()*.02),t:0,life:up?2.5+Math.random()*2:4+Math.random()*3,blow:0,ph:Math.random()*6.283});
  /* Sand's keys hold sand: grains lying in a low drift on the key's floor, each with its own resting place */
  const PSN=[];
  /* a bolt: a jagged line from the top of the key down to the floor (or a short far one), with a few forks */
  const LTN=[],bolt=(big,far)=>{const p=[];let x=.2+Math.random()*.6,y=far?.04+Math.random()*.2:0;const end=far?y+.25+Math.random()*.25:.97,n=far?6:12+Math.floor(Math.random()*5);p.push([x,y]);
    for(let k=1;k<=n;k++){y+=(end-(far?p[0][1]:0))/n;x=Math.max(.08,Math.min(.92,x+(Math.random()-.5)*(far?.18:.32)));p.push([x,y])}
    const br=[];for(let k=0;k<(far?0:1+Math.floor(Math.random()*(big?3:2)));k++){const j=2+Math.floor(Math.random()*(p.length-4));let [bx,by]=p[j];const d=Math.random()<.5?-1:1,b=[[bx,by]];
      for(let m=0;m<3+Math.floor(Math.random()*3);m++){bx=Math.max(.05,Math.min(.95,bx+d*(.05+Math.random()*.12)));by+=.05+Math.random()*.07;b.push([bx,by])}br.push(b)}
    return {p,br,t:0,life:far?.22:big?.42:.3,a:far?.45:1,s:Math.random()*9,c:Math.random(),far:!!far}};
  const SNOW=[],snf=init=>({x:.05+Math.random()*.9,y:init?Math.random()*.85:-.02-Math.random()*.1,vx:0,vy:.06+Math.random()*.05,z:Math.random(),r:1+Math.random()*1.6,k:Math.random()<.35,rot:Math.random()*6.283,spin:(Math.random()-.5)*1.6,tw:1.5+Math.random()*3,ph:Math.random()*6.283});
  const SAND=[],SCOL=['226,190,130','204,160,100','242,214,162','176,130,80','214,176,112'];
  const sgr=()=>{const x=.06+Math.random()*.88;return {x,rx:x,y:.955,vx:0,vy:0,h:.02+Math.random()*.05,c:Math.floor(Math.random()*5),s:1.1+Math.random()*.9}};
  /* a flake rests on the floor of its key; it has a facet tone, a size, a spin */
  const mk=()=>({x:Math.random(),y:.86+Math.random()*.12,vx:0,vy:0,rot:Math.random()*6.283,sp:0,s:1.6+Math.random()*1.8,t:Math.random()<.5,ph:Math.random()*6.283});
  let tP=performance.now()/1000;
  const loop=()=>{requestAnimationFrame(loop);const T=performance.now()/1000,dt=Math.min(.05,T-tP);tP=T;
    const ks=document.getElementById('keys'),wide=matchMedia('(min-width:1001px)').matches;
    if(!ks||!wide||document.hidden||!ks.offsetWidth||document.body.classList.contains('vigil')){if(cv.parentNode&&(!ks||!ks.offsetWidth||!wide))cv.remove();return}
    if(cv.parentNode!==ks.parentNode||cv.previousSibling!==ks)ks.after(cv);
    const op=ks.offsetParent;if(op&&getComputedStyle(op).position==='static')op.style.position='relative';
    const W=ks.offsetWidth,H=ks.offsetHeight,d=Math.min(2,devicePixelRatio||1);cv.style.left=ks.offsetLeft+'px';cv.style.top=ks.offsetTop+'px';cv.style.width=W+'px';cv.style.height=H+'px';
    if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}
    g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);
    const c=hex(window.ENVCOL||'#e8c27a'),hi=c.map(v=>Math.round(v+(255-v)*.6)),keys=[...ks.querySelectorAll('.key')];
    g.globalCompositeOperation='lighter';const evil=typeof ENV!=='undefined'&&ENV==='magic',raw=typeof ENV!=='undefined'&&ENV==='animal';
    keys.forEach((k,i)=>{if(!P[i])P[i]=Array.from({length:FL},mk);const on=k.classList.contains('on');if(on&&!was[i])stir[i]=1;was[i]=on;
      /* a press throws the flakes up through the liquid; holding keeps a gentle upwelling */
      if(on&&stir[i]===1){for(const f of P[i]){f.vy=-(.7+Math.random()*1.1)*(1.1-f.y*.2);f.vx=(Math.random()-.5)*.7;f.sp=(Math.random()-.5)*14}stir[i]=.5}
      if(!on)stir[i]=0;const st=on?.25:0;
      const x0=k.offsetLeft-ks.offsetLeft+3,y0=k.offsetTop-ks.offsetTop+3,kw=k.offsetWidth-6,kh=k.offsetHeight-6;if(kw<4||kh<4)return;
      g.save();g.beginPath();g.rect(x0,y0,kw,kh);g.clip();
      if(typeof ENV!=='undefined'&&ENV==='freeze'){const Lq=LTN[i]||(LTN[i]={b:[],nx:T+1+Math.random()*5,gl:0,on:false,fx:.5,fy:.3});
        /* Temple's keys hold a storm: a dark key that now and then flickers with far-off lightning; a press strikes a bolt from top to
           floor that branches and flickers, and while held it strikes again and again, lighting the key in deep blue and dark red */
        if(on&&!Lq.on){Lq.b.push(bolt(true));Lq.gl=1;Lq.nx=T+.12+Math.random()*.3}
        if(on&&T>Lq.nx){Lq.b.push(bolt(Math.random()<.6));Lq.gl=Math.max(Lq.gl,.75);Lq.nx=T+.15+Math.random()*.45}
        if(!on&&T>Lq.nx){Lq.b.push(bolt(false,true));Lq.gl=Math.max(Lq.gl,.22);Lq.nx=T+2.5+Math.random()*6}
        Lq.on=on;Lq.gl*=Math.exp(-dt*(on?4:6));
        g.globalCompositeOperation='source-over';
        {const q=g.createLinearGradient(0,y0,0,y0+kh);q.addColorStop(0,'rgba(8,10,34,.55)');q.addColorStop(1,'rgba(30,6,16,.5)');g.fillStyle=q;g.fillRect(x0,y0,kw,kh)}
        g.globalCompositeOperation='lighter';
        const last=Lq.b[Lq.b.length-1];if(last){Lq.fx=last.p[0][0];Lq.fy=.25}
        if(Lq.gl>.01){const q=g.createRadialGradient(x0+kw*Lq.fx,y0+kh*.3,0,x0+kw*Lq.fx,y0+kh*.45,kh*.8);q.addColorStop(0,`rgba(60,80,230,${(.45*Lq.gl).toFixed(3)})`);q.addColorStop(.5,`rgba(120,12,40,${(.28*Lq.gl).toFixed(3)})`);q.addColorStop(1,'rgba(20,4,20,0)');g.fillStyle=q;g.fillRect(x0,y0,kw,kh)}
        for(let k=Lq.b.length-1;k>=0;k--){const B=Lq.b[k];B.t+=dt;if(B.t>B.life){Lq.b.splice(k,1);continue}
          const u=B.t/B.life,fl=(Math.sin(B.t*70+B.s)>-.2?1:.25)*(1-u*u)*B.a,c=TEMPLEIRI(B.c+T*.05);
          const path=pts=>{g.beginPath();pts.forEach(([x,y],j)=>j?g.lineTo(x0+x*kw,y0+y*kh):g.moveTo(x0+x*kw,y0+y*kh))};
          g.lineJoin='round';g.lineCap='round';
          for(const [pts,wd] of [[B.p,1],...B.br.map(b=>[b,.55])]){
            path(pts);g.strokeStyle=`rgba(${c.join(',')},${(.5*fl).toFixed(3)})`;g.lineWidth=5*wd;g.stroke();
            g.strokeStyle=`rgba(${c.map(v=>Math.round(v+(255-v)*.35)).join(',')},${(.7*fl).toFixed(3)})`;g.lineWidth=2.2*wd;g.stroke();
            g.globalCompositeOperation='source-over';g.strokeStyle=`rgba(196,204,255,${(.9*fl).toFixed(3)})`;g.lineWidth=.9*wd;g.stroke();g.globalCompositeOperation='lighter'}
          /* where it lands it flares dark red on the floor */
          if(!B.far){const [lx,ly]=B.p[B.p.length-1],q=g.createRadialGradient(x0+lx*kw,y0+ly*kh,0,x0+lx*kw,y0+ly*kh,kw*.45);q.addColorStop(0,`rgba(200,20,44,${(.5*fl).toFixed(3)})`);q.addColorStop(1,'rgba(120,10,30,0)');g.fillStyle=q;g.fillRect(x0,y0,kw,kh)}}
        if(Lq.b.length>8)Lq.b.splice(0,Lq.b.length-8);
        g.restore();return}
      if(typeof ENV!=='undefined'&&ENV==='snow'){const SW=SNOW[i]||(SNOW[i]={f:Array.from({length:70},()=>snf(true)),d:new Float32Array(16).fill(.05),on:false,sw:0,wd:(Math.random()-.5)});
        /* snow (kept for a cold stone): flakes drift down and settle into a drift on the key's floor, glinting as they turn; a press
           throws the drift up into a swirling flurry that keeps spinning while held; let go, the snow falls and the drift builds again */
        if(on&&!SW.on){SW.sw=1;SW.wd=(Math.random()-.5)*2;for(const q of SW.f){q.vy=-(.35+Math.random()*.9);q.vx=(Math.random()-.5)*.9}for(let k=0;k<16;k++)SW.d[k]*=.45}
        SW.on=on;SW.sw=on?Math.min(1,SW.sw+dt):SW.sw*Math.exp(-dt*1.6);const NB=16;
        g.globalCompositeOperation='source-over';
        /* cold light in the key, brighter while it sounds */
        {const q=g.createLinearGradient(0,y0,0,y0+kh);q.addColorStop(0,`rgba(150,200,240,${(.05+.1*SW.sw).toFixed(3)})`);q.addColorStop(1,`rgba(190,226,255,${(.1+.12*SW.sw).toFixed(3)})`);g.fillStyle=q;g.fillRect(x0,y0,kw,kh)}
        /* frost on the walls */
        {const q=g.createLinearGradient(x0,0,x0+kw*.18,0);q.addColorStop(0,'rgba(220,238,255,.22)');q.addColorStop(1,'rgba(220,238,255,0)');g.fillStyle=q;g.fillRect(x0,y0,kw*.18,kh);
         const r=g.createLinearGradient(x0+kw,0,x0+kw*.82,0);r.addColorStop(0,'rgba(220,238,255,.22)');r.addColorStop(1,'rgba(220,238,255,0)');g.fillStyle=r;g.fillRect(x0+kw*.82,y0,kw*.18,kh)}
        const dH=x=>{const u=Math.max(0,Math.min(NB-1.001,x*(NB-1))),k=Math.floor(u),t=u-k;return SW.d[k]*(1-t)+SW.d[k+1]*t};
        for(const q of SW.f){
          if(SW.sw>.05){const cx=.5,cy=.55,dx=q.x-cx,dy=(q.y-cy)*kh/kw,rr=Math.hypot(dx,dy)+.05,sp=SW.sw*(on?1.6:.8);q.vx+=(-dy/rr*sp+SW.wd*.15*SW.sw)*dt*2.2;q.vy+=(dx/rr*sp*kw/kh)*dt*2.2-(on?.25:0)*dt}
          q.vy+=(.09+q.z*.06-q.vy)*dt*(SW.sw>.05?.7:1.4);q.vx+=(Math.sin(T*.7+q.ph)*.05-q.vx)*dt*.9;
          q.x+=q.vx*dt;q.y+=q.vy*dt;q.rot+=q.spin*dt*(1+SW.sw*3);
          if(q.x<.03){q.x=.03;q.vx=Math.abs(q.vx)*.5}if(q.x>.97){q.x=.97;q.vx=-Math.abs(q.vx)*.5}if(q.y<.02){q.y=.02;q.vy=Math.abs(q.vy)*.4}
          const fl=1-dH(q.x)-.012;if(q.y>=fl&&q.vy>=0){const k=Math.round(q.x*(NB-1));SW.d[k]=Math.min(.24,SW.d[k]+.0035*q.r);Object.assign(q,snf(false))}}
        /* the drift slowly evens and sinks a little, so it never fills the key */
        for(let k=0;k<NB;k++){const l=SW.d[Math.max(0,k-1)],r=SW.d[Math.min(NB-1,k+1)];SW.d[k]+=((l+r)/2-SW.d[k])*dt*.6;SW.d[k]=Math.max(.035,SW.d[k]-dt*.004)}
        /* the drift */
        g.beginPath();g.moveTo(x0,y0+kh);for(let x=0;x<=kw;x+=2)g.lineTo(x0+x,y0+kh*(1-dH(x/kw)));g.lineTo(x0+kw,y0+kh);g.closePath();
        {const yt=y0+kh*(1-.24),q=g.createLinearGradient(0,yt,0,y0+kh);q.addColorStop(0,'rgba(236,246,255,.92)');q.addColorStop(.5,'rgba(206,228,250,.88)');q.addColorStop(1,'rgba(150,190,230,.85)');g.fillStyle=q}g.fill();
        g.beginPath();for(let x=0;x<=kw;x+=2){const y=y0+kh*(1-dH(x/kw));x?g.lineTo(x0+x,y):g.moveTo(x0+x,y)}g.strokeStyle='rgba(170,210,245,.55)';g.lineWidth=1;g.stroke();
        /* glints on the drift's crust */
        for(let k=0;k<9;k++){const u=((k*.618+i*.37)%1)*.9+.05,tw=Math.sin(T*(2.1+k*.37)+k*1.7+i);if(tw<.55)continue;const gx=x0+u*kw,gy=y0+kh*(1-dH(u))+1.5+(k%3);const a=(tw-.55)/.45*(.7+.3*SW.sw),z=1.1+a*1.6;
          g.fillStyle=`rgba(196,232,255,${a.toFixed(3)})`;g.beginPath();g.moveTo(gx,gy-z);g.lineTo(gx+z*.45,gy);g.lineTo(gx,gy+z);g.lineTo(gx-z*.45,gy);g.closePath();g.fill()}
        /* the flakes: soft dots near and far, and turning six-armed crystals that glint */
        for(const q of SW.f){const px=x0+q.x*kw,py=y0+q.y*kh,tw=Math.sin(T*q.tw+q.ph),gl=tw>.8?(tw-.8)/.2:0,a=(.42+.38*q.z)*(1+.3*SW.sw);
          if(q.k){const R=q.r*1.25;g.save();g.translate(px,py);g.rotate(q.rot);g.strokeStyle=`rgba(${gl?'214,238,255':'226,240,255'},${Math.min(.95,a+gl*.4).toFixed(3)})`;g.lineWidth=.7;g.beginPath();
            for(let m=0;m<6;m++){const an=m*Math.PI/3,cx=Math.cos(an),sy=Math.sin(an);g.moveTo(0,0);g.lineTo(cx*R,sy*R);const bx=cx*R*.55,by=sy*R*.55,b1=an+.7,b2=an-.7;g.moveTo(bx,by);g.lineTo(bx+Math.cos(b1)*R*.32,by+Math.sin(b1)*R*.32);g.moveTo(bx,by);g.lineTo(bx+Math.cos(b2)*R*.32,by+Math.sin(b2)*R*.32)}g.stroke();g.restore()}
          else{g.fillStyle=`rgba(232,244,255,${Math.min(.9,a).toFixed(3)})`;g.beginPath();g.arc(px,py,q.r*(.5+.25*q.z),0,6.283);g.fill()}
          if(gl>0){const z=1.2+gl*2.2;g.fillStyle=`rgba(190,228,255,${(gl*.85).toFixed(3)})`;g.beginPath();g.moveTo(px,py-z);g.lineTo(px+z*.35,py);g.lineTo(px,py+z);g.lineTo(px-z*.35,py);g.closePath();g.fill();g.beginPath();g.moveTo(px-z*.8,py);g.lineTo(px,py+z*.22);g.lineTo(px+z*.8,py);g.lineTo(px,py-z*.22);g.closePath();g.fill()}}
        g.globalCompositeOperation='lighter';g.restore();return}
      if(typeof ENV!=='undefined'&&ENV==='celestial'){const Q=PSN[i]||(PSN[i]={L:.07,v:0,hi:.07,sl:0,ph:Math.random()*6.283,b:[],dr:[],film:0,on:false});
        /* Celestial's keys hold poison: a thick purple liquid lies low in each key; a press makes it surge up and fill the key, sloshing
           heavily, slow bubbles climbing through it; let go, it drains down slowly and leaves a film on the walls that runs in drips */
        if(on&&!Q.on){Q.v+=1.6;Q.sl=1}if(!on&&Q.on){Q.film=1;Q.dr=[];for(let k=0;k<2+Math.floor(Math.random()*3);k++)Q.dr.push({x:.12+Math.random()*.76,y:1-Q.L,len:0,sp:.05+Math.random()*.06})}Q.on=on;
        const tg=on?.86:.07,K=on?20:2.6,C=on?6.5:4.2;Q.v+=((tg-Q.L)*K-Q.v*C)*dt;Q.L=Math.max(.03,Math.min(.97,Q.L+Q.v*dt));Q.hi=Math.max(Q.L,on?Q.L:Q.hi-dt*.05);
        Q.sl*=Math.exp(-dt*1.4);Q.ph+=dt*(1.1+Q.sl*3);Q.film*=Math.exp(-dt*.35);
        const ys=y0+kh*(1-Q.L),sY=x=>{const u=x/kw;return ys+Math.sin(u*3.1+Q.ph)*(1.6+4.2*Q.sl)+Math.sin(u*6.3-Q.ph*.7)*(.9+1.6*Q.sl)-Math.pow(Math.max(0,Math.sin(u*Math.PI*2+Q.ph*.4)),3)*1.8-(Math.max(0,1-u*7)+Math.max(0,1-(1-u)*7))*4};
        g.globalCompositeOperation='source-over';
        /* the film left on the walls above it, and its drips */
        if(Q.film>.02&&Q.hi>Q.L+.02){const yt=y0+kh*(1-Q.hi),q=g.createLinearGradient(0,yt,0,ys);q.addColorStop(0,`rgba(150,50,210,${(.32*Q.film).toFixed(3)})`);q.addColorStop(1,`rgba(110,30,170,${(.12*Q.film).toFixed(3)})`);g.fillStyle=q;
          g.fillRect(x0,yt,kw*.09,ys-yt);g.fillRect(x0+kw*.91,yt,kw*.09,ys-yt);g.fillStyle=`rgba(130,40,190,${(.14*Q.film).toFixed(3)})`;g.fillRect(x0,yt,kw,Math.min(3,ys-yt))}
        for(const d of Q.dr){d.y+=d.sp*dt;d.len=Math.min(.12,d.len+dt*.05);const dx=x0+d.x*kw,dyB=y0+kh*d.y,top2=dyB-kh*d.len;if(dyB>=ys-1)continue;const a=Math.min(.9,.4+Q.film);
          const q=g.createLinearGradient(0,top2,0,dyB);q.addColorStop(0,'rgba(120,30,180,0)');q.addColorStop(1,`rgba(160,60,225,${a.toFixed(3)})`);g.fillStyle=q;g.fillRect(dx-.9,top2,1.8,dyB-top2);
          g.fillStyle=`rgba(170,70,235,${a.toFixed(3)})`;g.beginPath();g.ellipse(dx,dyB,1.7,2.2,0,0,6.283);g.fill();g.fillStyle=`rgba(230,190,255,${(.5*a).toFixed(3)})`;g.beginPath();g.arc(dx-.5,dyB-.6,.55,0,6.283);g.fill()}
        /* the liquid */
        g.beginPath();g.moveTo(x0,y0+kh);for(let x=0;x<=kw;x+=2)g.lineTo(x0+x,sY(x));g.lineTo(x0+kw,sY(kw));g.lineTo(x0+kw,y0+kh);g.closePath();
        {const q=g.createLinearGradient(0,ys-4,0,y0+kh);q.addColorStop(0,'rgba(186,82,248,.92)');q.addColorStop(.18,'rgba(124,30,196,.95)');q.addColorStop(.6,'rgba(70,10,120,.97)');q.addColorStop(1,'rgba(28,2,48,.98)');g.fillStyle=q}g.fill();
        g.save();g.clip();
        /* light deep inside it, a gloss down one side, slow bubbles */
        g.globalCompositeOperation='lighter';
        {const q=g.createRadialGradient(x0+kw*.5,y0+kh*.92,0,x0+kw*.5,y0+kh*.92,kw*.9);q.addColorStop(0,`rgba(150,50,255,${(.2+.25*(on?1:0)).toFixed(3)})`);q.addColorStop(1,'rgba(150,50,255,0)');g.fillStyle=q;g.fillRect(x0,y0,kw,kh)}
        {const q=g.createLinearGradient(x0+kw*.1,0,x0+kw*.32,0);q.addColorStop(0,'rgba(240,200,255,0)');q.addColorStop(.5,'rgba(240,200,255,.14)');q.addColorStop(1,'rgba(240,200,255,0)');g.fillStyle=q;g.fillRect(x0,ys,kw,y0+kh-ys)}
        /* slow dark marbling turning inside it */
        g.globalCompositeOperation='source-over';
        for(let m=0;m<3;m++){const yy=ys+(y0+kh-ys)*(.25+m*.25);g.beginPath();for(let x=0;x<=kw;x+=2){const y=yy+Math.sin(x/kw*5+T*(.35+m*.12)+m*2+Q.ph*.3)*(3+m)+Math.sin(x/kw*11-T*.5+m)*1.2;x?g.lineTo(x0+x,y):g.moveTo(x0+x,y)}
          g.strokeStyle=m%2?'rgba(210,120,255,.16)':'rgba(20,0,36,.32)';g.lineWidth=2.4+m;g.stroke()}
        g.globalCompositeOperation='lighter';
        if(Q.L>.12&&Math.random()<dt*(on?5:.6))Q.b.push({x:.15+Math.random()*.7,y:.98,r:.8+Math.random()*1.8,ph:Math.random()*6.283});
        for(let k=Q.b.length-1;k>=0;k--){const u=Q.b[k];u.y-=dt*(.05+u.r*.025);const bx=x0+kw*u.x+Math.sin(T*1.6+u.ph)*1.2,by=y0+kh*u.y;if(by<sY(bx-x0)+u.r){Q.b.splice(k,1);continue}
          g.strokeStyle='rgba(220,160,255,.38)';g.lineWidth=.6;g.beginPath();g.arc(bx,by,u.r,0,6.283);g.stroke();g.fillStyle='rgba(235,200,255,.35)';g.beginPath();g.arc(bx-u.r*.35,by-u.r*.35,u.r*.3,0,6.283);g.fill()}
        if(Q.b.length>24)Q.b.splice(0,Q.b.length-24);
        g.restore();g.globalCompositeOperation='source-over';
        /* the surface: a bright skin with the meniscus climbing the walls */
        g.beginPath();for(let x=0;x<=kw;x+=2){const y=sY(x);x?g.lineTo(x0+x,y):g.moveTo(x0+x,y)}g.strokeStyle='rgba(120,30,180,.9)';g.lineWidth=3;g.stroke();g.strokeStyle='rgba(226,168,255,.85)';g.lineWidth=1.1;g.stroke();
        g.beginPath();for(let x=0;x<=kw;x+=2){const y=sY(x)+2.2;x?g.lineTo(x0+x,y):g.moveTo(x0+x,y)}g.strokeStyle='rgba(200,120,255,.25)';g.lineWidth=1.4;g.stroke();
        g.globalCompositeOperation='lighter';g.restore();return}
      if(typeof ENV!=='undefined'&&ENV==='sand'){const SN=SAND[i]||(SAND[i]={g:Array.from({length:70},()=>sgr()),on:false,m:2+(i%4)});
        /* a press sets the key ringing: the sand leaps, then hops and walks to the still lines of the key (as on a plate), heaping
           there while it is held; let go, the heaps hold and slowly slump flat again */
        if(on&&!SN.on)for(const q of SN.g){q.vy=-(.5+Math.random()*.9);q.vx=(Math.random()-.5)*.5}
        SN.on=on;const m=SN.m;g.globalCompositeOperation='source-over';
        /* grains heap: the floor under a grain rises with how many grains lie near it */
        const NB=28,bins=new Float32Array(NB);for(const q of SN.g){const bi=Math.max(0,Math.min(NB-1,Math.floor(q.x*NB)));bins[bi]+=1;if(bi>0)bins[bi-1]+=.5;if(bi<NB-1)bins[bi+1]+=.5}
        for(const q of SN.g){const bi=Math.max(0,Math.min(NB-1,Math.floor(q.x*NB))),fl=.962-Math.min(.3,bins[bi]*.0085*q.h*20);
          if(on&&q.y>=fl-.002&&Math.random()<dt*(3+5*Math.random())){q.vy=-(.15+Math.random()*.45);const nd=(Math.round(q.x*m-.5)+.5)/m+(Math.random()-.5)*.09;q.vx=(nd-q.x)*(1.5+Math.random()*2)+(Math.random()-.5)*.12}
          if(!on&&q.y>=fl-.002){q.x+=(q.rx-q.x)*Math.min(1,dt*.18)}
          if(q.y<fl-.002||q.vy<0){q.vy+=3.2*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=Math.exp(-dt*1.5);if(q.y>=fl){q.y=fl;q.vy=0;q.vx=0}}else q.y+=(fl-q.y)*Math.min(1,dt*5);
          if(q.x<.05){q.x=.05;q.vx=Math.abs(q.vx)*.3}if(q.x>.95){q.x=.95;q.vx=-Math.abs(q.vx)*.3}
          const air=q.y<fl-.01,col=SCOL[q.c];g.fillStyle=`rgba(${col},${(air?.9:.75).toFixed(2)})`;const S=q.s;g.fillRect(x0+q.x*kw-S/2,y0+q.y*kh-S/2,S,S)}
        g.globalCompositeOperation='lighter';g.restore();return}
      if(typeof ENV!=='undefined'&&ENV==='breath'){const F=FOG[i]||(FOG[i]={p:[],on:false});
        if(on&&!F.on)for(let k=0;k<9;k++)F.p.push(puff(.85+Math.random()*.15,true));
        if(!on&&F.on){const gust=.9+Math.random()*.6;for(const q of F.p){q.blow=gust*(.7+Math.random()*.6);q.vx+=q.blow*.8;q.vy-=.1+Math.random()*.15;q.life=Math.min(q.life,q.t+1.1+Math.random()*.6)}}F.on=on;
        if(on&&Math.random()<dt*7)F.p.push(puff(.8+Math.random()*.2,true));
        if(!on&&F.p.filter(q=>!q.blow).length<3&&Math.random()<dt*1.2)F.p.push(puff(.78+Math.random()*.2,false));
        g.globalCompositeOperation='source-over';
        for(let j=F.p.length-1;j>=0;j--){const q=F.p[j];q.t+=dt;
          if(q.blow){q.vx+=q.blow*dt*2.6;q.vy*=Math.exp(-dt*2);q.r+=dt*.12}else{q.vy+=(on?-.02:.01)*dt;q.vy*=Math.exp(-dt*.9);q.vx=q.vx*Math.exp(-dt*.6)+Math.sin(T*.8+q.ph)*.05*dt;q.r+=dt*.05}
          q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.y<.12){q.y=.12;q.vy=Math.abs(q.vy)*.2}
          if(q.t>q.life||q.x>1.6){F.p.splice(j,1);continue}
          const f=q.t/q.life,a=Math.min(1,q.t*3)*(1-f)*(q.blow?.16:on?.2:.09),rr=q.r*kw,px=x0+q.x*kw,py=y0+q.y*kh,st2=1+Math.min(.8,Math.abs(q.vx)*.35);
          g.save();g.globalAlpha=a;g.translate(px,py);g.scale(st2,1/Math.sqrt(st2));g.drawImage(fogSp,-rr,-rr,rr*2,rr*2);g.restore();
          if(q.blow&&a>.04&&q.ph<2.1){g.globalAlpha=a*1.4;g.strokeStyle='rgba(232,240,252,1)';g.lineWidth=.5;g.beginPath();g.moveTo(px-rr*st2*.9,py+Math.sin(q.ph)*rr*.3);g.quadraticCurveTo(px,py-rr*.2,px+rr*st2*.6,py+Math.cos(q.ph)*rr*.25);g.stroke()}}
        if(F.p.length>40)F.p.splice(0,F.p.length-40);g.globalAlpha=1;g.globalCompositeOperation='lighter';g.restore();return}
      for(const f of P[i]){/* thick liquid: strong drag, slow sinking, the spin dies away; on the floor they lie still */
        const rest=f.y>=.86&&Math.abs(f.vy)<.02&&Math.abs(f.vx)<.02&&!st;
        if(!rest){f.vy+=(.16-st*.3)*dt;const dr=Math.exp(-dt*2.6);f.vx*=dr;f.vy*=dr;f.sp*=Math.exp(-dt*1.4);f.x+=f.vx*dt;f.y+=f.vy*dt;f.rot+=f.sp*dt;
          if(f.x<.04){f.x=.04;f.vx=Math.abs(f.vx)*.3}if(f.x>.96){f.x=.96;f.vx=-Math.abs(f.vx)*.3}if(f.y<.04){f.y=.04;f.vy=Math.abs(f.vy)*.3}
          if(f.y>f.ph/6.283*.12+.86){f.y=f.ph/6.283*.12+.86;f.vy=0;f.vx*=.3;f.sp=0}}
        /* it shines like the stone's facets, but softer: a face catches the light as it turns */
        const face=Math.abs(Math.cos(f.rot*1.3+f.ph)),moving=Math.min(1,Math.hypot(f.vx,f.vy)*3+Math.abs(f.sp)*.05),flash=Math.pow(face,10)*moving;
        const a=rest?.07+.05*face:.1+.14*face+flash*.4,px=x0+f.x*kw,py=y0+f.y*kh,S=f.s;
        /* Black Magic's keys: long sharp slivers in
           blood red, cold blue and black; the black ones are drawn dark over the key, and nothing flashes white */
        if(evil){if(f.m==null)f.m=Math.random();const k=f.m<.36?0:f.m<.68?1:2,col=k===0?[176,8,22]:k===1?[28,64,214]:null;
          g.save();g.translate(px,py);g.rotate(f.rot);g.beginPath();g.moveTo(0,-S*1.15);g.lineTo(S*.32,S*.55);g.lineTo(-S*.22,S*.3);g.closePath();
          if(!col){g.globalCompositeOperation='source-over';g.fillStyle=`rgba(3,1,5,${Math.min(.92,.45+a*2.4).toFixed(3)})`;g.fill();g.globalCompositeOperation='lighter'}
          else{g.fillStyle=`rgba(${col.join(',')},${Math.min(.9,a*2.6+.12).toFixed(3)})`;g.fill();if(flash>.15){g.fillStyle=`rgba(${col.map(v=>Math.min(255,v+60)).join(',')},${Math.min(.5,flash*.5).toFixed(3)})`;g.fill()}}
          g.restore();continue}
        g.save();g.translate(px,py);g.rotate(f.rot);g.beginPath();g.moveTo(0,-S*.6);g.lineTo(S*.55,S*.35);g.lineTo(-S*.55,S*.35);g.closePath();
        {const rc=raw?RAWIRI((f.m==null?(f.m=Math.random()):f.m)+T*.04):null,cc=raw?(f.t?rc.map(v=>Math.round(v+(255-v)*.45)):rc):(f.t?hi:c);g.fillStyle=`rgba(${cc.join(',')},${Math.min(.75,a).toFixed(3)})`}g.fill();
        if(flash>.15){g.fillStyle=`rgba(255,250,240,${Math.min(.6,flash*.55).toFixed(3)})`;g.fill()}
        g.restore()}
      g.restore()});
    g.globalCompositeOperation='source-over'};
  setTimeout(loop,900);
}}

/* ================= THE BOARD TAKES THE STONE'S COLOUR =================
   When a stone is chosen, the accent that was always red follows its colour: lit buttons, the lit state, the keys bar and the
   pills' glow (--amber, --ruby, --gold, --b and a theme set --th, --thL, --thD, --thInk), and the oil-slick film on the Monad
   turns in the stone's own family of hues instead of the full rainbow. A near-black stone (Black Magic) uses violet; a pale
   stone gets dark text on its lit buttons. With no stone the old red comes back. Plain CSS colours: nothing animated. */
{const R=document.documentElement,css=document.createElement('style');css.textContent=`
  body.thOn .pill.on,body.thOn .vb.on,body.thOn .seg button.on{background:linear-gradient(180deg,var(--thL),var(--thD))!important;color:var(--thInk)!important;text-shadow:none!important;
    box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 3px 0 color-mix(in srgb,var(--th) 35%,#000),0 0 20px color-mix(in srgb,var(--th) 45%,transparent)!important}
  body.thOn .st.on{background:radial-gradient(70% 110% at 50% 50%,color-mix(in srgb,var(--th) 75%,transparent),color-mix(in srgb,var(--th) 20%,transparent) 78%),linear-gradient(180deg,rgba(255,255,255,.35),rgba(255,255,255,.05))!important;background-size:260% 260%,100% 100%!important}
  body.thOn .monSwirl{background:conic-gradient(from var(--mr,0deg) at 46% 44%,var(--m1),var(--m2),var(--m3),var(--m4),var(--m5),var(--m1)),conic-gradient(from calc(var(--mr,0deg) * -1.7) at 58% 62%,var(--m3),var(--m5),var(--m2),var(--m4),var(--m3))!important;background-blend-mode:screen!important}
  `;document.head.appendChild(css);
  const hex=h=>{h=(h||'').trim();if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]};
  const hsl=([r,g,b])=>{r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;let h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360}return[h,s*100,l*100]};
  const VARS=['--th','--thL','--thD','--thInk','--amber','--ruby','--gold','--b','--m1','--m2','--m3','--m4','--m5'];
  let key='';
  const paint=()=>{const c=window.ENVCOL||'';if(c===key)return;key=c;
    if(!c){VARS.forEach(v=>R.style.removeProperty(v));document.body.classList.remove('thOn');return}
    let rgb=hex(c);let [h,s,l]=hsl(rgb);if(l<18){h=268;s=42;l=56}/* near-black: violet */
    const L=Math.max(38,Math.min(72,l)),S=Math.max(35,Math.min(92,s)),th=`hsl(${h} ${S}% ${L}%)`;
    const set={'--th':th,'--thL':`hsl(${h} ${S}% ${Math.min(86,L+16)}%)`,'--thD':`hsl(${h} ${Math.min(95,S+5)}% ${Math.max(18,L-24)}%)`,'--thInk':L>66?'#1a1018':'#fff8f4',
      '--amber':th,'--ruby':`hsl(${h} ${S}% ${Math.max(30,L-10)}%)`,'--gold':th,'--b':th};
    [[-34,0],[-14,8],[0,14],[16,4],[36,-4]].forEach(([dh,dl],i)=>set['--m'+(i+1)]=`hsl(${(h+dh+360)%360} ${Math.min(100,S+10)}% ${Math.max(30,Math.min(78,L+dl))}%)`);
    /* each stone's own palette: its colour, a second hue for rims and highlights, a deep shade, and the Monad's five swirl colours */
    const PAL=typeof ENV!=='undefined'&&window.STONEPAL&&STONEPAL[ENV];
    if(PAL){const [th,tl,td,ru,ms]=PAL;Object.assign(set,{'--th':th,'--thL':tl,'--thD':td,'--ruby':ru,'--amber':th,'--gold':th,'--b':th,'--thInk':(+th.match(/(\d+)%\)$/)[1])>66?'#1a1018':'#fff8f4'});ms.forEach((v,i)=>set['--m'+(i+1)]=v)}
    if(typeof ENV!=='undefined'&&ENV==='freeze'){Object.assign(set,{'--th':'hsl(228 70% 50%)','--thL':'hsl(352 76% 48%)','--thD':'hsl(234 70% 12%)','--ruby':'hsl(352 80% 32%)','--amber':'hsl(228 70% 50%)','--gold':'hsl(228 70% 50%)','--b':'hsl(228 70% 50%)','--thInk':'#f4f2ff'});
      ['hsl(352 80% 36%)','hsl(288 62% 28%)','hsl(228 76% 46%)','hsl(206 72% 38%)','hsl(240 50% 9%)'].forEach((v,i)=>set['--m'+(i+1)]=v)}
    if(typeof ENV!=='undefined'&&ENV==='animal'){Object.assign(set,{'--thL':'hsl(199 80% 76%)','--thD':'hsl(338 82% 30%)','--ruby':'hsl(336 78% 42%)'});
      ['hsl(332 82% 58%)','hsl(278 70% 66%)','hsl(199 80% 76%)','hsl(174 62% 70%)','hsl(330 100% 74%)'].forEach((v,i)=>set['--m'+(i+1)]=v)}
    for(const k in set)R.style.setProperty(k,set[k]);document.body.classList.add('thOn')};
  EVERY('the board takes the stone’s colour · paint',300,paint);setTimeout(paint,800)}

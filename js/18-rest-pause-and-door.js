/* Black Dragon · 18-rest-pause-and-door.js: the two windows, the pearl, the board rests, the twins see the transmutation, the glittering pause, songs only, no loops, the panel rims, the front door.
   A plain script, loaded after 17-dials-keys-and-readout.js; every file shares one global scope (see js/README.md). */

/* ================= THE TWO WINDOWS =================
   Computers, outside Vigil, while the vision dials sit in their box. A small box under Theta holds two windows: the films and the
   transmute machines. Each shows its number large with the name under it; a press on its upper half goes up one, on its lower half down
   one; the wheel and the arrow keys do the same. The film window shows the film itself behind the number, the transmute window a live
   trace of the sound. The film stepper, the eye and the transmute dial in the vision box are taken out, since these and the pearl do their work. */
{if(!MOBILE){
  const css=document.createElement('style');css.textContent=`
  #vxBox{position:fixed;z-index:31;display:none;gap:7px;padding:6px;border-radius:12px;box-sizing:border-box;
    background:linear-gradient(180deg,rgba(20,14,22,.72),rgba(6,4,8,.78));border:1px solid rgba(255,255,255,.08);box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 8px 24px rgba(0,0,0,.45)}
  body.vgDock:not(.vigil) #vxBox{display:grid;grid-template-columns:1fr 1fr}
  body.vgDock:not(.vigil) #visDock .vdB,body.vgDock:not(.vigil) #visDock .vdF,body.vgDock:not(.vigil) #visDock .vdH,body.vgDock:not(.vigil) #visDock .knob.kTrans{display:none!important}
  body.idle #vxBox,body.hidePanels #vxBox{opacity:0;pointer-events:none}
  body.vxJoin:not(.vigil) #vxBox{border-radius:12px 12px 0 0;border-bottom-color:rgba(255,255,255,.04)}
  body.vxJoin:not(.vigil) #vxBox>.thRim{border-radius:12px}
  body.vxJoin:not(.vigil) #visDock{background:rgba(6,4,8,.78);border:1px solid rgba(255,255,255,.08);border-top:0;border-radius:0 0 12px 12px;box-shadow:0 8px 24px rgba(0,0,0,.45);box-sizing:border-box}
  #vxBox .vxW{position:relative;height:76px;border-radius:9px;overflow:hidden;cursor:pointer;outline:none;background:#050307;
    border:1px solid color-mix(in srgb,var(--th,#c80) 35%,transparent);box-shadow:inset 0 0 18px rgba(0,0,0,.9),0 0 10px color-mix(in srgb,var(--th,#c80) 14%,transparent);transition:box-shadow .25s,border-color .25s}
  #vxBox .vxW:hover,#vxBox .vxW:focus-visible{border-color:color-mix(in srgb,var(--thL,#fc8) 60%,transparent);box-shadow:inset 0 0 18px rgba(0,0,0,.9),0 0 16px color-mix(in srgb,var(--th,#c80) 30%,transparent)}
  #vxBox canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
  #vxBox .vxL{position:absolute;left:8px;top:5px;font:9px Texturina,serif;letter-spacing:.14em;color:color-mix(in srgb,var(--thL,#fc8) 80%,#fff);opacity:.8;text-transform:lowercase}
  #vxBox .vxN{position:absolute;left:0;right:14px;top:17px;text-align:center;font:400 22px Michroma,sans-serif;color:#fff;
    text-shadow:0 0 10px var(--th,#c80),0 0 2px #000,0 1px 2px #000}
  #vxBox .vxN.roll{animation:vxRoll .32s cubic-bezier(.2,.7,.2,1)}#vxBox .vxN.rollD{animation:vxRollD .32s cubic-bezier(.2,.7,.2,1)}
  @keyframes vxRoll{from{transform:translateY(40%);opacity:0;filter:blur(2px)}to{transform:none;opacity:1;filter:none}}
  @keyframes vxRollD{from{transform:translateY(-40%);opacity:0;filter:blur(2px)}to{transform:none;opacity:1;filter:none}}
  #vxBox .vxT{position:absolute;left:6px;right:16px;bottom:5px;text-align:center;font:11px/1.2 Texturina,serif;color:#f3e9ff;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 2px #000}
  #vxBox .vxA{position:absolute;right:4px;width:10px;height:10px;opacity:.35;transition:opacity .15s}
  #vxBox .vxA.u{top:18px}#vxBox .vxA.d{bottom:22px}
  #vxBox .vxA svg{width:10px;height:10px;display:block;fill:var(--thL,#fc8)}
  #vxBox .vxW.hu .vxA.u,#vxBox .vxW.hd .vxA.d{opacity:1}
  #vxBox .vxW.flash{animation:vxFl .35s}@keyframes vxFl{0%{filter:brightness(1.9) saturate(1.4)}100%{filter:none}}
  @media (prefers-reduced-motion:reduce){#vxBox .vxN.roll,#vxBox .vxN.rollD,#vxBox .vxW.flash{animation:none}}`;
  document.head.appendChild(css);
  const box=document.createElement('div');box.id='vxBox';box.setAttribute('role','group');box.setAttribute('aria-label','films and transmute machines');
  const up='<svg viewBox="0 0 10 10"><path d="M5 1L9.5 8H.5z"/></svg>',dn='<svg viewBox="0 0 10 10"><path d="M5 9L.5 2h9z"/></svg>';
  const mkW=(lab,aria)=>{const w=document.createElement('div');w.className='vxW';w.tabIndex=0;w.setAttribute('role','spinbutton');w.setAttribute('aria-label',aria);
    w.innerHTML=`<canvas></canvas><span class="vxL">${lab}</span><span class="vxN"></span><span class="vxT"></span><span class="vxA u">${up}</span><span class="vxA d">${dn}</span>`;box.appendChild(w);return w};
  const wf=mkW('vision','film'),wt=mkW('transmute','transmute machine');
  (document.querySelector('.hud')||document.body).appendChild(box);
  const nice=f=>String(f||'').replace(/^(film|gate)-(\d+-)?/,'').replace(/-/g,' ');
  const TK=()=>document.querySelector('.knob.kTrans'),TN=()=>(window.TRANS&&TRANS.names?TRANS.names.length:16);
  let tStep=0;{const k=TK();if(k)tStep=Math.round((parseFloat(k.style.getPropertyValue('--v'))||0)*TN())}
  addEventListener('bd-transmute',e=>{const was=tStep;tStep=+e.detail||0;if(was!==tStep)paint(wt,tStep>was?1:-1)});
  /* until the chosen film is on screen its name reads 'loading' */
  const fNow=()=>({n:film+1,of:FILMS.length,name:(window.FILMON===undefined||FILMON===film)?nice(FILMS[film]):'loading…'});
  const tNow=()=>({n:tStep,of:TN(),name:tStep?(TRANS.names[tStep-1]||''):'off'});
  const paint=(w,dir)=>{const s=w===wf?fNow():tNow(),N=w.querySelector('.vxN'),T=w.querySelector('.vxT');
    if(N.textContent!==String(s.n)){N.textContent=s.n;if(dir){N.classList.remove('roll','rollD');void N.offsetWidth;N.classList.add(dir>0?'roll':'rollD');w.classList.remove('flash');void w.offsetWidth;w.classList.add('flash')}}
    T.textContent=s.name;w.setAttribute('aria-valuenow',s.n);w.setAttribute('aria-valuetext',s.n+' of '+s.of+', '+s.name)};
  const stepF=d=>{setFilm(film+d);say('vision '+(film+1)+' / '+FILMS.length+' · '+nice(FILMS[film]));paint(wf,d)};
  /* past the last machine it comes round to 1; down from off it goes to the last */
  /* the wheel stops at the ends (off and the last machine): it comes round only on a new turn of the wheel, so a scroll
     that runs on past off does not land on the last machine */
  const stepT=(d,run)=>{const k=TK(),n=TN();let to=tStep+d;if(run&&(to>n||to<0))return;if(to>n)to=1;if(to<0)to=n;if(!k||!k._set||to===tStep)return;k._set(to/n);tStep=to;paint(wt,d);
    say(to?'transmute '+to+' / '+n+' · '+TRANS.names[to-1]:'transmute · off')};
  const wire=(w,step)=>{
    w.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();e.stopPropagation();const r=w.getBoundingClientRect();step(e.clientY<r.top+r.height/2?1:-1)});
    w.addEventListener('pointermove',e=>{const r=w.getBoundingClientRect(),u=e.clientY<r.top+r.height/2;w.classList.toggle('hu',u);w.classList.toggle('hd',!u)});
    w.addEventListener('pointerleave',()=>w.classList.remove('hu','hd'));
    w.addEventListener('click',e=>e.stopPropagation());
    w.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();const now=performance.now(),run=now-(w._we||0)<450;w._we=now;if(Math.abs(e.deltaY)<4)return;if(now-(w._wt||0)<140)return;w._wt=now;step(e.deltaY<0?1:-1,run)},{passive:false});
    w.addEventListener('keydown',e=>{const u=e.key==='ArrowUp'||e.key==='ArrowRight',d=e.key==='ArrowDown'||e.key==='ArrowLeft';if(!u&&!d)return;e.preventDefault();e.stopPropagation();step(u?1:-1)})};
  wire(wf,stepF);wire(wt,stepT);
  addEventListener('bd-film',()=>paint(wf));
  /* the windows sit on top of the vision dials, as wide as them, so the two read as one panel; the panel rim runs round both.
     Without the dials it sits under Theta, as wide as Theta. */
  const place=()=>{const B=document.body,on=B.classList.contains('vgDock')&&!B.classList.contains('vigil');if(!on)return;
    const dk=document.getElementById('visDock'),d=dk&&dk.classList.contains('on')?dk.getBoundingClientRect():null,rim=box.querySelector(':scope>.thRim');
    if(d&&d.width){/* the dock's drawn place, less any lift both share while the board rests */
      const tr=getComputedStyle(dk).translate,ty=tr&&tr!=='none'?parseFloat(tr.split(' ')[1]||0)||0:0;
      B.classList.add('vxJoin');box.style.left=Math.floor(d.left)+'px';box.style.width=Math.ceil(d.right)-Math.floor(d.left)+'px';box.style.top=Math.round(d.top-ty-box.offsetHeight)+'px';
      if(rim)rim.style.bottom=-Math.round(d.height)+'px'}
    else{const rd=document.getElementById('rdBox'),r=rd&&rd.getBoundingClientRect();if(!r||!r.width)return;
      B.classList.remove('vxJoin');box.style.left=Math.round(r.left)+'px';box.style.width=Math.round(r.width)+'px';box.style.top=Math.round(r.bottom+8)+'px';if(rim)rim.style.bottom=''}
    paint(wf);paint(wt)};
  EVERY('the two windows · place',500,place);place();
  /* the live pictures: the film itself in the film window, a trace of the sound in the transmute window */
  const veil=document.getElementById('veil');let an=null,buf=null,lastD=0;
  const draw=now=>{requestAnimationFrame(draw);if(document.hidden||getComputedStyle(box).display==='none'||now-lastD<33)return;lastD=now;
    const cs=getComputedStyle(document.body),th=cs.getPropertyValue('--th').trim()||'#c80',thL=cs.getPropertyValue('--thL').trim()||'#fc8';
    for(const w of [wf,wt]){const c=w.querySelector('canvas'),W=Math.round(c.clientWidth*2),H=Math.round(c.clientHeight*2);if(!W||!H)continue;if(c.width!==W||c.height!==H){c.width=W;c.height=H}
      const g=c.getContext('2d');g.clearRect(0,0,W,H);
      if(w===wf){if(veil&&veil.readyState>=2&&veil.videoWidth){const vw=veil.videoWidth,vh=veil.videoHeight,s=Math.max(W/vw,H/vh);g.globalAlpha=.55;g.drawImage(veil,(W-vw*s)/2,(H-vh*s)/2,vw*s,vh*s);g.globalAlpha=1}}
      else{if(!an&&A.ctx&&A.out){an=A.ctx.createAnalyser();an.fftSize=512;buf=new Float32Array(512);A.out.connect(an)}
        if(an){an.getFloatTimeDomainData(buf);g.lineWidth=2;g.strokeStyle=th;g.globalAlpha=tStep?.75:.35;g.shadowColor=thL;g.shadowBlur=8;g.beginPath();
          for(let i=0;i<256;i++){const x=i/255*W,y=H*.5+buf[i*2]*H*1.6;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.shadowBlur=0;g.globalAlpha=1}}
      /* a dark wash for the numbers, scan lines and a glass sheen */
      const sh=g.createLinearGradient(0,0,0,H);sh.addColorStop(0,'rgba(0,0,0,.25)');sh.addColorStop(.5,'rgba(0,0,0,.45)');sh.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=sh;g.fillRect(0,0,W,H);
      g.fillStyle='rgba(0,0,0,.22)';for(let y=0;y<H;y+=4)g.fillRect(0,y,W,1.4);
      const gl=g.createLinearGradient(0,0,0,H*.5);gl.addColorStop(0,'rgba(255,255,255,.09)');gl.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gl;g.fillRect(0,0,W,H*.5)}};
  requestAnimationFrame(draw)}}

/* ================= THE PEARL =================
   Computers, outside Vigil. Where the transmute dial sat in the vision box, a pearl of glitter in the stone's glitter: a press clears the
   board away and leaves the picture (the same as hide panels); a touch anywhere brings the panels back. */
{if(!MOBILE){
  const css=document.createElement('style');css.textContent=`
  .vxPearl{display:none}
  body.vgDock:not(.vigil) #visDock .vxPearl{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:7px;width:64px;padding-top:4px;margin:0 auto;cursor:pointer;background:none;border:0;outline:none}
  .vxPearl .pl{position:relative;width:46px;height:46px;border-radius:50%;overflow:hidden;
    background:#050307;
    box-shadow:0 0 0 1px rgba(255,255,255,.18),0 0 0 3px rgba(0,0,0,.55),0 0 0 4px color-mix(in srgb,var(--thL,#fc8) 45%,transparent),0 6px 14px rgba(0,0,0,.6),0 0 16px color-mix(in srgb,var(--th,#c80) 22%,transparent);
    transition:transform .2s,box-shadow .25s}
  .vxPearl .pl canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
  .vxPearl .pl i{position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 -5px 9px rgba(0,0,0,.45),inset 0 1px 2px rgba(255,255,255,.25)}
  .vxPearl:hover .pl,.vxPearl:focus-visible .pl{transform:scale(1.06);box-shadow:0 0 0 1px rgba(255,255,255,.3),0 0 0 3px rgba(0,0,0,.55),0 0 0 4px color-mix(in srgb,var(--thL,#fc8) 80%,transparent),0 6px 14px rgba(0,0,0,.6),0 0 24px color-mix(in srgb,var(--th,#c80) 45%,transparent)}
  .vxPearl:active .pl{transform:scale(.94)}
  .vxPearl .plT{font:9px Texturina,serif;letter-spacing:.16em;color:color-mix(in srgb,var(--thL,#fc8) 75%,#fff);opacity:.8;text-transform:lowercase}
  `;document.head.appendChild(css);
  const p=document.createElement('button');p.className='vxPearl';p.type='button';p.title='Clear the board and see the picture. A touch brings it back.';p.setAttribute('aria-label','clear the board');
  p.innerHTML='<span class="pl"><canvas></canvas><i></i></span><span class="plT">clear</span>';
  p.addEventListener('pointerdown',e=>e.stopPropagation(),true);
  p.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const h=document.getElementById('bHide');if(h)h.click()});
  const seat=()=>{const d=document.getElementById('visDock'),k=document.querySelector('.knob.kTrans');if(!d||!k)return;if(k.parentNode===d){if(p.previousElementSibling!==k)k.after(p)}};
  EVERY('the pearl · seat',500,seat);seat();
  /* the pearl is a ball of glitter in the chosen stone's glitter: its colour toward white, Black Magic's blood red, cold blue and black,
     Sand's grains. The flakes sit over the ball and turn slowly with it; each catches the light now and then. */
  const cv=p.querySelector('canvas'),g=cv.getContext('2d'),D=2,SZ=46;cv.width=cv.height=SZ*D;
  const hex=h=>{h=(h||'#e8c27a').trim();if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]};
  const FL=Array.from({length:230},()=>{const u=Math.random()*2-1,a=Math.random()*6.283;return{lat:Math.asin(u),lon:a,s:.9+Math.random()*1.5,ph:Math.random()*6.283,rt:.6+Math.random()*2.2,m:Math.random(),rot:Math.random()*3.14}});
  let an=null,buf=null,lv=0,lastD=0;
  const draw=now=>{requestAnimationFrame(draw);if(document.hidden||!p.offsetWidth||now-lastD<33)return;lastD=now;const T=now/1000;
    if(!an&&window.A&&A.ctx&&A.out){an=A.ctx.createAnalyser();an.fftSize=256;buf=new Float32Array(256);A.out.connect(an)}
    if(an){an.getFloatTimeDomainData(buf);let q=0;for(const x of buf)q+=x*x;lv+=(Math.min(1,Math.sqrt(q/256)*6)-lv)*.2}
    const E=typeof ENV!=='undefined'?ENV:'',c=hex(window.ENVCOL||'#e8c27a'),hi=c.map(v=>Math.round(v+(255-v)*.55)),R=SZ/2,cx=R,cy=R;
    const pal=E==='magic'?[[176,8,22],[28,64,214],null]:E==='animal'?[0,.15,.3,.45,.6,.75,.9].map(t=>RAWIRI(t+T*.03)):E==='freeze'?[0,.15,.3,.45,.6,.75,.9].map(t=>TEMPLEIRI(t+T*.03).map(v=>Math.round(v+(255-v)*.12))):E==='sand'?[[226,190,130],[204,160,100],[242,214,162],[176,130,80]]:[c,hi,c.map(v=>Math.round(v*.7))];
    g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,SZ,SZ);g.save();g.beginPath();g.arc(cx,cy,R,0,6.283);g.clip();
    /* the ball under the flakes: deep in the stone's colour, darker at the rim */
    const base=E==='magic'?[30,6,16]:c.map(v=>Math.round(v*.28)),bg=g.createRadialGradient(cx-R*.3,cy-R*.35,R*.1,cx,cy,R);
    bg.addColorStop(0,`rgb(${base.map(v=>Math.min(255,v*2.2|0)).join(',')})`);bg.addColorStop(.7,`rgb(${base.join(',')})`);bg.addColorStop(1,'rgb(4,3,6)');g.fillStyle=bg;g.fillRect(0,0,SZ,SZ);
    const spin=T*.35;
    for(const f of FL){const lon=f.lon+spin,x=Math.cos(f.lat)*Math.sin(lon),y=Math.sin(f.lat),z=Math.cos(f.lat)*Math.cos(lon);if(z<0)continue;
      const px=cx+x*R*.97,py=cy-y*R*.97,lim=Math.pow(z,.6),tw=Math.pow(.5+.5*Math.sin(T*f.rt*2.4+f.ph),6),lit=.25+.75*tw*(.7+.6*lv),k=Math.floor(f.m*pal.length),col=pal[Math.min(pal.length-1,k)];
      const S=f.s*(.55+.45*z);g.save();g.translate(px,py);g.rotate(f.rot+lon*.5);g.beginPath();g.moveTo(-S,0);g.lineTo(0,-S*.6);g.lineTo(S,0);g.lineTo(0,S*.6);g.closePath();
      if(!col){g.globalCompositeOperation='source-over';g.fillStyle=`rgba(2,1,4,${(.6+.3*lim).toFixed(3)})`;g.fill()}
      else{g.globalCompositeOperation='lighter';g.fillStyle=`rgba(${col.join(',')},${(lit*lim).toFixed(3)})`;g.fill()}
      g.restore()}
    g.globalCompositeOperation='source-over';
    /* a soft sheen in the stone's light colour, and the rim falling dark */
    const sh=g.createRadialGradient(cx-R*.38,cy-R*.42,0,cx-R*.38,cy-R*.42,R*.55);sh.addColorStop(0,`rgba(${hi.join(',')},.35)`);sh.addColorStop(1,`rgba(${hi.join(',')},0)`);g.fillStyle=sh;g.fillRect(0,0,SZ,SZ);
    const rim=g.createRadialGradient(cx,cy,R*.6,cx,cy,R);rim.addColorStop(0,'rgba(0,0,0,0)');rim.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=rim;g.fillRect(0,0,SZ,SZ);g.restore()};
  requestAnimationFrame(draw)}}

/* ================= THE BOARD RESTS =================
   Computers, the instrument (Vigil has its own). After 20 seconds untouched the panels fade away and leave the picture, as hide panels
   does; the film and the transmute machine play on and the keys can still be played from the keyboard without waking them. Moving the
   mouse does not bring them back: a click does, and that click only wakes, it presses nothing underneath. Not while a drawer, card or
   the Dreamachine is open, or a rite is running (its words are on the board). */
{if(!MOBILE){const B=document.body,IDLE=29000;let t=0,eat=false;
  const busy=()=>!!document.querySelector('.drawer:not([hidden]),#fxCard:not([hidden]),#door:not([hidden]),#dream:not([hidden]),.pCard')||(typeof RUN!=='undefined'&&!!RUN&&RUN.kind==='rite');
  const fire=()=>{if(!A.ctx||B.classList.contains('vigil')||document.hidden||busy()){arm();return}hidePanels=true;B.classList.add('idle')};
  const arm=()=>{clearTimeout(t);t=setTimeout(fire,IDLE)};
  const music=e=>e.type==='keydown'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&(KEYMAP+UPMAP+LOMAP+'-=90').includes(String(e.key).toLowerCase());
  ['pointermove','wheel','keydown'].forEach(ev=>addEventListener(ev,e=>{if(B.classList.contains('idle')||music(e))return;arm()},{capture:true,passive:true}));
  /* a waking press swallows only its own click: a press that never became a click (a drag) does not leave the next one swallowed */
  addEventListener('pointerdown',e=>{eat=false;if(window.PEEKHOLD&&PEEKHOLD(e))return;if(B.classList.contains('idle')&&!B.classList.contains('vigil')){e.preventDefault();e.stopImmediatePropagation();eat=true;wakeUI();arm();return}arm()},true);
  addEventListener('click',e=>{if(eat){eat=false;e.preventDefault();e.stopImmediatePropagation()}},true);
  arm()}}


/* ================= THE TWINS SEE THE TRANSMUTATION =================
   Computers. While a transmute machine is on, the Monad's centre and the song gem's centre show the transmuted picture instead of the
   plain film; the beat dial's centre keeps the film. The machine copies each finished frame into a small canvas (TRANSTAP, called
   from its draw in table.js while the picture is still in its buffer) and the two centres read that copy (TWINSRC). */
{if(!MOBILE){const snap=document.createElement('canvas'),sg=snap.getContext('2d');let at=0;
  window.TRANSTAP=c=>{if(!c.width||!c.height)return;const W=360,H=Math.max(1,Math.round(W*c.height/c.width));if(snap.width!==W||snap.height!==H){snap.width=W;snap.height=H}
    sg.drawImage(c,0,0,W,H);at=performance.now()};
  window.TWINSRC=v=>(window.TRANS&&TRANS.on&&performance.now()-at<250)?{src:snap,w:snap.width,h:snap.height}:{src:v,w:v.videoWidth||1,h:v.videoHeight||1}}}


/* ================= A NEW STONE, A CLEAN PICTURE =================
   Choosing a different stone (the stone row, the stones page, the dial's ring) turns the transmute machine off and puts the vision dials
   (trails, exposure, speed, twist, mirrors, warp, colour, and the hidden effect) back to their starting places. The stone's own film comes
   with the stone as before. Presets and reset are not touched here. */
{const VK=['vision','trails','veil','speed','twist','mirrors','warp','hue'];
  const clean=()=>{if(typeof S==='undefined'||typeof DEF==='undefined')return;VK.forEach(k=>{if(k in DEF)S[k]=DEF[k]});
    /* the plain film: no tunnel, twist or water from the picture's shape, and the dice's thrown shape put away */
    S.rot=0;window.VMODE=null;S.lens=.5;S.split=.3;S.grain=.4;
    const kt=document.querySelector('.knob.kTrans');if(kt&&kt._set)kt._set(0);
    try{paintKnobs();applyAll()}catch(_){}const v=document.getElementById('veil');if(v)v.style.opacity=S.veil};
  document.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest||!t.closest('#stones,#jwPage'))return;const was=ENV;
    setTimeout(()=>{if(ENV&&ENV!==was)clean()},0)},true)
  /* A new film comes the same way: the film alone, transmute off and the vision dials at their starting places, with no shape
     on the picture. The dice is left alone: it throws its own dials and machine. */
  const HAND='#vxBox .vxW:first-of-type,.kFilm,#bFilm,.visRow [data-v],.vdB,.vdF';let hand=0,held=false;
  const mark=e=>{const t=e.target;if(t&&t.closest&&t.closest(HAND)){hand=performance.now();if(e.type==='pointerdown')held=true}};
  ['pointerdown','click','keydown','wheel'].forEach(ev=>addEventListener(ev,mark,{capture:true,passive:true}));
  addEventListener('pointerup',()=>{if(held)hand=performance.now();held=false},true);
  /* every new film, however it was chosen, comes clean; only the dice keeps what it threw */
  let dice=0;addEventListener('click',e=>{const t=e.target;if(t&&t.closest&&t.closest('#bDice,#cDice'))dice=performance.now()},true);
  /* the picture is put back when the new film reaches the screen, not while the old one is still showing */
  const sf=setFilm;setFilm=function(){const was=film,r=sf.apply(this,arguments);
    if(film!==was&&performance.now()-dice>1500){const w=film;if(window.FILMON===w)clean();
      else{const h=e=>{if(e.detail===w){removeEventListener('bd-film',h);clean()}else if(film!==w)removeEventListener('bd-film',h)};addEventListener('bd-film',h)}}
    return r}}

/* ================= THE STATES REST UNDER THE SONG =================
   A state is lit only while it sounds (its beat tone or its body chord above zero). A song rests both, so on entry,
   when the first song starts, every state shows off. Pressing a state while a song plays brings that state's beat tone
   and body chord in under the music at the levels they had before the song (or the start-up levels); the song keeps
   playing. Pressing it again turns it off as before. */
{const sts=()=>[...document.querySelectorAll('.st')];
  const sync=()=>{if(typeof S==='undefined')return;const sounding=S.tone>0||S.body>0,lit=sts().some(b=>b.classList.contains('on'));
    if(!sounding&&lit)sts().forEach(b=>b.classList.remove('on'));
    else if(sounding&&!lit&&S.state!=null){const b=sts()[S.state];if(b)b.classList.add('on')}};
  EVERY('the states rest under the song · sync',300,sync);
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.st');if(!b)return;
    const wasLit=b.classList.contains('on');
    setTimeout(()=>{if(wasLit||!window.SONG||!SONG.on||!b.classList.contains('on'))return;
      if(S.tone>0||S.body>0)return;const p=SONG.SG&&SONG.SG.prev;
      S.tone=(p&&p.tone>0)?p.tone:DEF.tone;S.body=DEF.body>0?DEF.body:.3;paintKnobs();applyAll();
      try{say(STATES[S.state].name.toLowerCase()+' · under the song')}catch(_){}},0)},true)}

/* ================= ROOM ABOVE THE KEYS =================
   Computers, the instrument (body.rowEven): the bottom row is 214 px tall (it was set by its dials, about 192), so the
   keys bar and its two stones sit clear above 'sounding now', and the chips clear the keys. The keys stay at the foot. */
{if(!MOBILE){const st=document.createElement('style');st.textContent='body.rowEven .deck{min-height:214px}';document.head.appendChild(st)}}

/* ================= THE GLITTERING PAUSE =================
   Computers outside Vigil: the pause button stands where codex stood in the top row (codex moves one place right) and is
   a glass pill with glitter in the stone's colours turning behind its word (a canvas behind the button, in the top bar;
   the button's own text changes between 'pause' and 'sound on', so nothing is put inside it). Paused, the glitter slows
   to a stop and the pill glows in the stone's colour. No white. */
{if(!MOBILE){const $i=id=>document.getElementById(id),body=document.body;
  const css=document.createElement('style');css.textContent=`
  body.gPause #bSilence{position:relative;z-index:2;background:linear-gradient(180deg,rgba(255,255,255,.10),rgba(255,255,255,.02) 46%,rgba(0,0,0,.28))!important;
    border:1px solid color-mix(in srgb,var(--thL,#c9a2ff) 55%,transparent)!important;color:#fff!important;letter-spacing:.14em;
    text-shadow:0 0 6px var(--th,#a070ff),0 1px 1px #000;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 -1px 0 rgba(0,0,0,.5),0 0 12px color-mix(in srgb,var(--th,#a070ff) 45%,transparent)!important;
    border-radius:999px!important;padding:0 18px!important;min-width:92px}
  body.gPause #bSilence:hover{box-shadow:inset 0 1px 0 rgba(255,255,255,.34),0 0 18px color-mix(in srgb,var(--th,#a070ff) 70%,transparent)!important}
  body.gPause #bSilence.on{box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 0 22px var(--th,#a070ff),0 0 6px var(--thL,#c9a2ff)!important;border-color:var(--thL,#c9a2ff)!important}
  #gpCv{position:absolute;z-index:1;pointer-events:none;border-radius:999px;display:none}
  body.gPause #gpCv{display:block}`;document.head.appendChild(css);
  const cv=document.createElement('canvas');cv.id='gpCv';const g=cv.getContext('2d');
  const on=()=>matchMedia('(min-width:1001px)').matches&&!body.classList.contains('vigil');
  const P=[];for(let i=0;i<70;i++)P.push({x:Math.random(),y:Math.random(),s:.6+Math.random()*1.6,ph:Math.random()*6.283,sp:.6+Math.random()*1.8,c:Math.random()});
  const rgb=v=>{const m=String(v).match(/\d+(\.\d+)?/g);if(!m)return[180,140,255];if(/hsl/.test(v)){const h=+m[0]/360,s=+m[1]/100,l=+m[2]/100,f=n=>{const k=(n+h*12)%12,a=s*Math.min(l,1-l);return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))))};return[f(0),f(8),f(4)]}return m.slice(0,3).map(Number)};
  let cols=[[180,140,255],[220,200,255]],ck='',run=0,last=performance.now(),W=0,H=0;
  const place=()=>{const b=$i('bSilence'),cx=$i('bCodex'),top=document.querySelector('header.top');if(!b||!top)return;
    const want=on();body.classList.toggle('gPause',want);if(!want)return;
    if(cx&&cx.parentNode===top&&b.nextElementSibling!==cx)cx.before(b);
    if(cv.parentNode!==top)top.appendChild(cv);
    const r=b.getBoundingClientRect(),t=top.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);
    cv.style.left=(r.left-t.left)+'px';cv.style.top=(r.top-t.top)+'px';cv.style.width=r.width+'px';cv.style.height=r.height+'px';
    if(W!==Math.round(r.width*d)||H!==Math.round(r.height*d)){W=cv.width=Math.round(r.width*d);H=cv.height=Math.round(r.height*d)}
    const cs=getComputedStyle(document.documentElement),th=cs.getPropertyValue('--th').trim(),tl=cs.getPropertyValue('--thL').trim(),k=th+tl+(window.ENV||'');
    if(k!==ck){ck=k;cols=window.ENV==='animal'&&window.RAWPAL?RAWPAL:window.ENV==='freeze'&&window.TEMPLEPAL?TEMPLEPAL.slice(0,4):[rgb(th),rgb(tl),rgb(th).map((v,i)=>Math.round(v*.6+rgb(tl)[i]*.4))]}};
  EVERY('the glittering pause · place',500,place);setTimeout(place,1500);addEventListener('resize',place);
  const draw=now=>{requestAnimationFrame(draw);if(!body.classList.contains('gPause')||document.hidden||!W)return;
    const dt=Math.min(.1,(now-last)/1000);last=now;const b=$i('bSilence'),paused=b&&b.classList.contains('on');run+=dt*(paused?.08:1);
    const lv=window.HEAR?Math.min(1,(HEAR.lvl||0)*1.5):0;
    g.clearRect(0,0,W,H);g.save();const rr=H/2;g.beginPath();g.roundRect(0,0,W,H,rr);g.clip();
    const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,`rgba(${cols[0]},.30)`);bg.addColorStop(.55,`rgba(${cols[0].map(v=>v*.35|0)},.55)`);bg.addColorStop(1,'rgba(6,3,10,.75)');g.fillStyle=bg;g.fillRect(0,0,W,H);
    const sw=((run*.18)%1.6)-.3;{const q=g.createLinearGradient(W*(sw-.25),0,W*(sw+.25),H);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.5,`rgba(${cols[1]},.22)`);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,W,H)}
    for(const p of P){const tw=Math.max(0,Math.sin(run*p.sp*2.2+p.ph)),a=(.15+.85*tw*tw)*(paused?.9:.75+.25*lv),x=(p.x*W+run*6*p.sp)%W,y=p.y*H,s=p.s*(H/36)*(1+tw*.6);
      const c=cols[Math.floor(p.c*cols.length)%cols.length];g.fillStyle=`rgba(${c},${a.toFixed(3)})`;
      g.beginPath();g.moveTo(x,y-s*1.6);g.lineTo(x+s*.5,y);g.lineTo(x,y+s*1.6);g.lineTo(x-s*.5,y);g.closePath();g.fill();
}
    g.restore()};
  requestAnimationFrame(draw)}}

/* ================= SONGS ONLY =================
   Every stone plays a song now; the grooves made by the synth are no longer offered (the Loops drawer's groove section is hidden).
   The recorded loops stay. */
{const st=document.createElement('style');st.textContent='#loops .grooves{display:none!important}';document.head.appendChild(st)}

/* ================= NO LOOPS =================
   The recorded loops are not offered on any device: the Loops button and drawer are hidden, and a loop left playing is stopped.
   LOOPS.cur also names the song while one plays, so only a loop that is not the song is stopped. The loop player stays in the code. */
{const st=document.createElement('style');st.textContent='#bLoops,#loops{display:none!important}';document.head.appendChild(st);
  const off=()=>{try{const L=window.LOOPS,S=window.SONG;if(L&&L.cur&&L.stop&&!(S&&S.on))L.stop()}catch(_){}};setTimeout(off,1500);EVERY('no loops · off',4000,off)}

/* ================= THE PANELS TAKE THE STONE'S TWO COLOURS =================
   Computers, the instrument. The states, the Proof and the two windows get a fine rim that runs from the stone's second hue at the top
   left, through clear glass, to its colour at the bottom right: a layer laid inside each panel (pointer-events none), so nothing in
   the panels moves. */
{if(!MOBILE){
  const css=document.createElement('style');css.textContent=`
  .thRim{display:none}
  body.thOn:not(.vigil) .thRim{display:block;position:absolute;inset:0;border-radius:inherit;padding:1px;pointer-events:none;z-index:2;
    background:linear-gradient(135deg,var(--thL) 0%,color-mix(in srgb,var(--thL) 30%,transparent) 22%,transparent 45%,transparent 62%,color-mix(in srgb,var(--th) 40%,transparent) 82%,var(--th) 100%);
    -webkit-mask:linear-gradient(#000 0 0) content-box,linear-gradient(#000 0 0);-webkit-mask-composite:xor;mask-composite:exclude;opacity:.6}
  @media (max-width:1000px){.thRim{display:none!important}}`;
  document.head.appendChild(css);
  const put=()=>{for(const id of ['states','proof','vxBox']){const e=document.getElementById(id);if(e&&!e.querySelector(':scope>.thRim')){const r=document.createElement('i');r.className='thRim';r.setAttribute('aria-hidden','true');e.appendChild(r)}}};
  put();EVERY('the panels take the stone’s two colours · put',1000,put)}}

/* ================= THE KEY DIALS IN TWO ROWS =================
   Computers, the instrument. The keys' dials (volume, attack, length, tone, notes, the octave over two places, oscillation,
   space, echo) sit five to a row, so they take two rows like the ambience dials and the bottom row keeps its height: the keys
   bar stays right above the keys on every tab. */
{if(!MOBILE){const css=document.createElement('style');css.textContent=`
  @media (min-width:1001px){
    body:not(.vigil) #knobs[data-b=k]{grid-template-columns:repeat(5,1fr)!important}
    body:not(.vigil) #knobs[data-b=k]>#keyCtl{grid-column:auto/span 2!important}}`;document.head.appendChild(css)}}

/* ================= THE FRONT DOOR =================
   Just after you enter: two ways in, the synth (every key, dial and sound) or the vigil (the simple version: set it and let it
   play). The last one chosen is lit; on a phone, the vigil is lit until a choice is kept, with a line saying it is the better way
   in there. A press outside keeps the way you are in. Not on shared links. Fornax opens from the Rituals menu ('fornax'). */
{const door=document.createElement('div');door.id='door';door.hidden=true;door.setAttribute('role','dialog');door.setAttribute('aria-label','Choose the way in');
  door.innerHTML=`<div class="drIn"><h3>Black Dragon</h3><p class="drSub">Choose the way in.</p>
    <div class="drGo"><button class="drB" data-m="instrument"><b>the synth</b><span>Every key, dial and sound.</span></button>
    <button class="drB" data-m="vigil"><b>the vigil</b><span>The simple version. Set it and let it play.</span></button></div>
    ${MOBILE?'<p class="drPh">On a phone, the vigil is best.</p>':''}</div>`;
  document.body.appendChild(door);
  const css=document.createElement('style');css.textContent=`
  #door{position:fixed;inset:0;z-index:56;display:grid;place-items:center;background:radial-gradient(closest-side,rgba(8,3,10,.55),rgba(4,2,6,.25));animation:drIn .6s ease}
  #door[hidden]{display:none}
  #door .drIn{width:min(520px,92vw);box-sizing:border-box;text-align:center;padding:26px 24px 24px;border-radius:18px;background:rgba(12,7,14,.86);
    border:1px solid color-mix(in srgb,var(--thL,#ffb08a) 45%,transparent);box-shadow:0 30px 80px rgba(0,0,0,.6),inset 0 1px 0 rgba(255,255,255,.08)}
  #door h3{margin:0;font:40px/1 "Pirata One",serif;color:#fff;letter-spacing:.01em}
  #door .drSub{margin:6px 0 18px;font:14px var(--body);opacity:.75}
  #door .drGo{display:grid;grid-template-columns:1fr 1fr;gap:12px}
  #door .drB{all:unset;box-sizing:border-box;cursor:pointer;display:flex;flex-direction:column;gap:6px;align-items:center;justify-content:center;min-height:104px;padding:14px 12px;border-radius:14px;
    background:linear-gradient(180deg,rgba(255,255,255,.07),rgba(0,0,0,.25));border:1px solid rgba(255,255,255,.16);transition:border-color .2s,transform .2s,background .2s}
  #door .drB b{font:28px/1 "Grenze Gotisch",serif;color:#fff}
  #door .drB span{font:13px/1.35 var(--body);opacity:.8}
  #door .drB:hover{transform:translateY(-2px);border-color:color-mix(in srgb,var(--th,#f2455c) 70%,#fff)}
  #door .drB.on{border-color:var(--th,#f2455c);background:linear-gradient(180deg,color-mix(in srgb,var(--th,#f2455c) 30%,transparent),rgba(0,0,0,.3));box-shadow:0 0 22px color-mix(in srgb,var(--th,#f2455c) 45%,transparent)}
  #door .drB:focus-visible{outline:1px solid rgba(255,255,255,.6);outline-offset:3px}
  #door .drPh{margin:14px 0 0;font:13px/1.4 var(--body);opacity:.75}
  @keyframes drIn{from{opacity:0}to{opacity:1}}
  @media (max-width:1000px){#door .drIn{background:rgba(10,6,12,.97)}}
  @media (max-width:560px){#door .drGo{grid-template-columns:1fr}#door .drB{min-height:84px}#door h3{font-size:34px}}`;
  document.head.appendChild(css);
  const close=()=>{door.hidden=true};
  const lit=()=>{let kept=null;try{kept=localStorage.getItem('bd-mode')}catch(_){}const v=kept?kept==='vigil':MOBILE?true:!!(window.VIGIL&&VIGIL.on);
    door.querySelectorAll('.drB').forEach(b=>b.classList.toggle('on',(b.dataset.m==='vigil')===v))};
  door.querySelectorAll('.drB').forEach(b=>b.onclick=e=>{e.stopPropagation();close();const v=b.dataset.m==='vigil';if(window.VIGIL)VIGIL.set(v);say(v?'the vigil':'the synth is yours')});
  door.addEventListener('click',e=>{if(e.target===door)close()});
  door.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape')close()});door.addEventListener('keyup',e=>e.stopPropagation());
  const show=()=>{if(location.hash.startsWith('#b=')||TEST==='nocard')return;lit();door.hidden=false;if(!MOBILE)setTimeout(()=>{const o=door.querySelector('.drB.on');o&&o.focus({preventScroll:true})},80)};
  const w=setInterval(()=>{if(!A.ctx||A.ctx.state!=='running')return;clearInterval(w);setTimeout(show,1400)},300);
  window.DOOR={show,close};
  /* the Rituals menu's forge button opens Fornax */
  const fb=()=>{const b=document.getElementById('bForge');if(!b||!window.FORNAXCARD)return false;b.textContent='fornax';b.title='Fornax, the furnace of seals: write what you want, forge its seal on a planet\'s square, sound it, charge it';
    b.onclick=e=>{e.stopPropagation();document.querySelectorAll('.drawer').forEach(d=>{if(!d.hidden&&d.id!=='forge')d.hidden=true});FORNAXCARD.show()};return true};
  if(!fb()){const t=setInterval(()=>{if(fb())clearInterval(t)},500)}}

/* ══ THE MUSIC BUTTON ON PHONES ══
   Phones, home screen, the instrument and the vigil: back, play and next for the music. Play starts the chosen stone's
   song alone (the board rests under it) and the songs then run on back to back, the last into the first, until it is
   pressed again. A bar over the readout line under the volume, placed by the board's clock; hidden in any other tab,
   while resting, and before entering (the readout shows again then). */
{
  if(MOBILE){
    const st=document.createElement('style');st.textContent=`
#mzBtn{position:fixed;z-index:40;display:none;flex-direction:row;align-items:center;gap:8px;padding:2px 6px;border-radius:22px;box-sizing:border-box;pointer-events:auto;
  -webkit-tap-highlight-color:transparent;color:#fff;text-shadow:0 1px 3px #000;
  background:linear-gradient(#280a0c,#0e0305);border:1px solid rgba(255,214,170,.35);box-shadow:0 4px 12px rgba(0,0,0,.6)}
#mzBtn.show{display:flex}
#mzBtn button{-webkit-tap-highlight-color:transparent;cursor:pointer;padding:0;color:#fff}
#mzBtn .mzO{border-radius:50%;border:1px solid rgba(255,214,170,.55);display:flex;align-items:center;justify-content:center;flex:none;
  background:radial-gradient(circle at 38% 30%,rgba(255,230,200,.35),rgba(120,30,20,.55) 45%,rgba(20,4,6,.85) 80%);box-shadow:0 0 0 3px rgba(0,0,0,.5),0 6px 16px rgba(0,0,0,.7),inset 0 1px 0 rgba(255,255,255,.3);transition:transform .12s;position:relative}
#mzBtn.on .mzO{border-color:var(--thL,#ffd6aa);background:radial-gradient(circle at 38% 30%,rgba(255,240,220,.45),var(--th,#c0402a) 48%,rgba(20,4,6,.85) 82%)}
#mzBtn .mzS{border-radius:50%;border:1px solid rgba(255,214,170,.4);flex:none;display:flex;align-items:center;justify-content:center;
  background:radial-gradient(circle at 40% 30%,rgba(255,230,200,.22),rgba(30,8,10,.85) 75%);box-shadow:0 0 0 2px rgba(0,0,0,.45),0 3px 8px rgba(0,0,0,.6);transition:transform .12s}
#mzBtn button:active{transform:scale(.92)}
#mzBtn svg{fill:#fff;display:block}
#mzBtn .mzO svg{position:absolute;transition:opacity .2s,transform .2s}
#mzBtn .mzP{opacity:0;transform:scale(.6)}
#mzBtn.on .mzP{opacity:1;transform:none}
#mzBtn.on .mzT{opacity:0;transform:scale(.6)}
#mzBtn .mzW{font:600 13px/1 Texturina,serif;letter-spacing:.08em;text-transform:lowercase;white-space:nowrap}
#mzBtn .mzN{font:12px/1.1 Texturina,serif;color:rgba(255,236,214,.88);white-space:nowrap;overflow:hidden;text-overflow:ellipsis;max-width:100%}
#mzBtn .mzRow{display:contents}
#mzBtn .mzO{width:36px;height:36px;order:2}#mzBtn .mzO svg{width:19px;height:19px}
#mzBtn .mzS{width:30px;height:30px}#mzBtn .mzS svg{width:15px;height:15px}
#mzBtn .mzL{order:1}#mzBtn .mzR{order:4}
#mzBtn .mzTx{order:3;flex:1;min-width:0;display:flex;flex-direction:column;gap:3px}`;
    document.head.appendChild(st);
    const b=document.createElement('div');b.id='mzBtn';
    b.innerHTML=`<div class="mzRow"><button type="button" class="mzS mzL" aria-label="previous song"><svg viewBox="0 0 24 24"><path d="M6 5h2.5v14H6zM20 5v14L9 12z"/></svg></button>
      <button class="mzO" type="button" aria-label="play music"><svg class="mzT" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg><svg class="mzP" viewBox="0 0 24 24"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg></button>
      <button type="button" class="mzS mzR" aria-label="next song"><svg viewBox="0 0 24 24"><path d="M15.5 5H18v14h-2.5zM4 5v14l11-7z"/></svg></button></div>
      <div class="mzTx"><b class="mzW">play music</b><span class="mzN"></span></div>`;
    document.body.appendChild(b);
    const o=b.querySelector('.mzO'),w=b.querySelector('.mzW'),nm=b.querySelector('.mzN');
    const stop=e=>{e.stopPropagation()};
    b.addEventListener('click',stop);b.addEventListener('pointerdown',stop);
    o.onclick=()=>{if(window.SONG)SONG.toggle();paint()};
    b.querySelector('.mzL').onclick=()=>{if(window.SONG)SONG.prev();paint()};
    b.querySelector('.mzR').onclick=()=>{if(window.SONG)SONG.next();paint()};
    const paint=()=>{if(!window.SONG)return;const on=SONG.on;b.classList.toggle('on',on);const t=on?'music on':'play music';if(w.textContent!==t)w.textContent=t;
      o.setAttribute('aria-label',on?'stop the music':'play music');const n=SONG.nameFor?SONG.nameFor():'';if(nm.textContent!==n)nm.textContent=n};
    EVERY('the music button on phones · place',300,()=>{
      const m=document.getElementById('monad'),hud=document.querySelector('.hud'),tab=hud&&hud.dataset.tab;
      const gate=document.getElementById('gate'),door=document.getElementById('door');
      const r=m&&m.getBoundingClientRect();
      const ok=r&&r.width>40&&(!tab||tab==='play')&&!document.body.classList.contains('idle')&&!(gate&&!gate.classList.contains('gone'))&&!(door&&!door.hidden&&door.offsetParent)&&getComputedStyle(m).visibility!=='hidden'&&+getComputedStyle(hud).opacity>.2;
      b.classList.toggle('show',!!ok);if(!ok)return;paint();
      const lcd=document.getElementById('lcd'),lr=lcd&&lcd.getBoundingClientRect();if(!lr||!lr.width){b.classList.remove('show');return}
      b.style.width=lr.width+'px';b.style.left=lr.left+'px';b.style.top=(lr.top+lr.height/2-b.offsetHeight/2)+'px'});
  }
}

/* ================= THE VISION DICE =================
   Computers, the instrument, while the vision dials sit in their box under Theta: the dice gem under the box (THE CORNER STONES)
   throws the picture at once: a new film, the vision dials (the board's own dice, #bDice) and a transmute machine, off one time in three. */
{
  const css=document.createElement('style');css.textContent=`@media (min-width:1001px){
  body:not(.vigil) #visDock .vdHead button.vdD{height:22px;min-height:0;padding:0 14px 0 10px;display:inline-flex;align-items:center;gap:7px;font:13px/20px Texturina,serif}
  body:not(.vigil) #visDock .vdHead button.vdD svg{width:13px;height:13px;fill:none;stroke:currentColor;stroke-width:1.2;opacity:.85;transition:transform .45s cubic-bezier(.3,1.6,.5,1)}
  body:not(.vigil) #visDock .vdHead button.vdD svg circle{fill:currentColor;stroke:none}
  body:not(.vigil) #visDock .vdHead button.vdD:hover svg{opacity:1}
  body:not(.vigil) #visDock .vdHead button.vdD.thrown svg{transform:rotate(200deg) scale(.9)}
  body.vigil #visDock .vdD{display:none}}`;document.head.appendChild(css);
  const throwT=()=>{const k=document.querySelector('.knob.kTrans'),n=window.TRANS&&TRANS.names?TRANS.names.length:16;if(!k||!k._set)return;
    k._set(Math.random()<1/3?0:(1+Math.floor(Math.random()*n))/n)};
  /* after a throw each vision dial shows what it was set to, 0 to 100, for four seconds, and the readout names the film and machine */
  const vc=document.createElement('style');vc.textContent=`.vdVal{position:fixed;z-index:61;pointer-events:none;transform:translate(-50%,-50%);padding:1px 6px;border-radius:7px;
    background:rgba(8,4,10,.78);border:1px solid rgba(255,207,138,.45);font:400 10px/14px Michroma,sans-serif;color:#ffcf8a;opacity:0;transition:opacity .25s}
    .vdVal.on{opacity:1}`;document.head.appendChild(vc);
  let vals=[],vT=0;
  const showVals=()=>{vals.forEach(t=>t.remove());vals=[];clearTimeout(vT);
    const dk=document.getElementById('visDock'),seen=dk&&parseFloat(getComputedStyle(dk).opacity)>.5;
    for(const k of document.querySelectorAll('#visDock .knob')){if(!seen||!k.offsetParent||k.matches('.kTrans,.kHide,.kFilm,.kGone'))continue;const r=k.getBoundingClientRect();if(!r.width)continue;
      const v=parseFloat(k.style.getPropertyValue('--v')||getComputedStyle(k).getPropertyValue('--v'));if(!isFinite(v))continue;const t=document.createElement('div');t.className='vdVal';t.textContent=Math.round(v*100);
      const f=k.querySelector('.kFace,.face')||k,fr=f.getBoundingClientRect();t.style.left=(fr.left+fr.width/2)+'px';t.style.top=(fr.top+fr.height/2)+'px';document.body.appendChild(t);vals.push(t)}
    requestAnimationFrame(()=>vals.forEach(t=>t.classList.add('on')));
    vT=setTimeout(()=>{vals.forEach(t=>t.classList.remove('on'));const o=vals;vals=[];setTimeout(()=>o.forEach(t=>t.remove()),300)},4000);
    const T=window.TRANS,i=T&&T.on&&typeof T.cur==='number'?T.cur:-1;
    if(typeof say==='function')setTimeout(()=>{const nm=String(FILMS[film]).replace(/^(film|gate)-\d+-/,'').replace(/-/g,' ');
      const tk=document.querySelector('#vxBox .vxW:last-of-type .vxN'),tn=document.querySelector('#vxBox .vxW:last-of-type .vxT');
      say('dice · vision '+(film+1)+' · '+nm+' · transmute '+(tk?tk.textContent:'')+(tn&&tn.textContent&&tn.textContent!=='off'?' · '+tn.textContent:' · off'))},600)};
  addEventListener('pointerdown',e=>{if(vals.length&&e.target.closest&&e.target.closest('#visDock .knob')){vals.forEach(t=>t.remove());vals=[]}},true);
  /* the dice is the gem under the vision dials (THE CORNER STONES); the head keeps no dice pill */
  window.VISDICE=()=>{const d=document.getElementById('bDice');if(d)d.click();throwT();setTimeout(showVals,120)};
}


/* ================= THE CORNER STONES =================
   Computers. Two small stones side by side in the bottom right corner of the screen, the dice and the dials, each a round window
   with a thin faint rim. Both stay there on the board and while it rests; a press on one does not bring the panels back.
   With the board hidden the picture shows the visualizer's glass sphere. The dials stone steps through three looks: a press lays the
   beat dial, the Monad and the song gem over the picture as an altar, the sphere still in the dial's glass (body.dialPeek), with the vision windows and dials beside them; all of them work as usual without waking the board; a press anywhere outside
   them brings the whole board back. The next press takes them and the sphere away, leaving the bare picture (body.bare). The next
   brings the sphere back. Hidden on the entrance page and in Vigil. */
{if(!MOBILE){
  const $i=id=>document.getElementById(id),B=document.body;
  const css=document.createElement('style');css.textContent=`
  .cStone{position:fixed;bottom:4px;width:38px;height:38px;padding:0;border:0;background:none;border-radius:50%;cursor:pointer;z-index:60;opacity:.82;transition:opacity .3s,transform .2s}
  #cDial{right:4px}#cDice{right:46px}#cDice3{right:88px}#cDice2{right:130px}#cDice1{right:172px}
  #gate:not(.gone)~.cStone,body.vigil .cStone{display:none}
  /* the stones show only while the board rests or is cleared */
  body:not(.idle) .cStone{opacity:0;pointer-events:none;transition:opacity .3s}
  /* both gems stay in the corner on the board as well */
  body:not(.idle) .cStone{opacity:.82;pointer-events:auto}body:not(.idle) .cStone:hover{opacity:1}
  body.cFade .cStone{opacity:0;transition:opacity 2s}
  .cStone:hover{opacity:1;transform:scale(1.08)}
  .cStone:active{transform:scale(.94)}
  .cStone canvas{width:38px;height:38px;display:block}
  .cStone:focus-visible{outline:1px solid rgba(255,230,200,.5);outline-offset:3px}
  body.idle.dialPeek .hud{opacity:1!important;transition:opacity .4s!important}
  body.idle.dialPeek .hud>:not(#core):not(#vxBox):not(#visDock){opacity:0!important;pointer-events:none!important;transition:none!important}
  body.idle.dialPeek #vxBox,body.idle.dialPeek #visDock{opacity:1!important;pointer-events:auto!important}
  body.idle.bare .hud{opacity:0!important;transition:none!important}
  @media (max-width:1000px){.cStone{display:none}}`;document.head.appendChild(css);
  const peekOn=()=>B.classList.contains('dialPeek')&&B.classList.contains('idle');
  /* a press on a corner stone, or on the three dials while they show alone, never wakes the board */
  window.PEEKHOLD=e=>{const t=e.target;if(!t||!t.closest)return false;if(t.closest('.cStone'))return true;return peekOn()&&!!t.closest('#core,#vxBox,#visDock')};
  /* the sphere rests only while the bare picture shows (the altar keeps it, the beat dial's glass sits in it); both end when the board comes back */
  window.NOORB=()=>B.classList.contains('idle')&&B.classList.contains('bare');
  new MutationObserver(()=>{if(!B.classList.contains('idle')&&(B.classList.contains('dialPeek')||B.classList.contains('bare')))B.classList.remove('dialPeek','bare')}).observe(B,{attributes:true,attributeFilter:['class']});
  const stones=[];
  const stone=(id,label,title,mark,act)=>{const b=document.createElement('button');b.id=id;b.className='cStone';b.type='button';b.setAttribute('aria-label',label);b.title=title;
    const c=document.createElement('canvas');c.width=c.height=76;b.appendChild(c);document.body.appendChild(b);
    const st={b,c,src:mark,kick:0,num:''};b.addEventListener('pointerdown',e=>e.stopPropagation());
    b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();st.kick=1;act(st)});stones.push(st);return st};
  stone('cDice','dice: a random picture','Dice: a new film, new vision dials and a transmute machine','screen',()=>{if(window.VISDICE)VISDICE()});
  /* the three numbered dice: 1 a new film alone (it comes clean, transmute off), 2 a new transmute machine over the film as it is,
     3 both: a new film, then a machine over it */
  const tN=()=>window.TRANS&&TRANS.names?TRANS.names.length:0;
  let tNow=-1;addEventListener('bd-transmute',e=>{tNow=e.detail-1});
  const rollT=()=>{const k=document.querySelector('.knob.kTrans'),n=tN();if(!k||!k._set||!n)return;
    const cur=TRANS.on?tNow:-1;let i;do{i=Math.floor(Math.random()*n)}while(n>1&&i===cur);k._set((i+1)/n)};
  const newFilm=()=>{const n=FILMS.length;if(n<2)return film;let i;do{i=Math.floor(Math.random()*n)}while(i===film);setFilm(i);return i};
  const onShow=(w,fn)=>{if(window.FILMON===w){setTimeout(fn,30);return}
    const h=e=>{if(e.detail===w){removeEventListener('bd-film',h);setTimeout(fn,30)}else if(film!==w)removeEventListener('bd-film',h)};addEventListener('bd-film',h)};
  const nm=()=>String(FILMS[film]).replace(/^(film|gate)-\d+-/,'').replace(/-/g,' ');
  const sayF=n=>{if(typeof say==='function')say('dice '+n+' · vision '+(film+1)+' · '+nm())};
  stone('cDice1','dice 1: a new film','Dice 1: a new film, transmute off','film',()=>{const w=newFilm();onShow(w,()=>sayF(1))}).num='1';
  stone('cDice2','dice 2: a new transmute machine','Dice 2: a new transmute machine over the film as it is','screen',()=>rollT()).num='2';
  stone('cDice3','dice 3: a new film and a new transmute machine','Dice 3: a new film and a new transmute machine','screen',()=>{const w=newFilm();onShow(w,rollT)}).num='3';
  stone('cDial','the dials over the picture','Dials: steps from the sphere to the beat dial, the Monad and the song gem over the picture, then to the bare picture, then back. A press outside the dials brings the whole board back.','film',
    ()=>{const idle=B.classList.contains('idle');if(idle&&B.classList.contains('dialPeek')){B.classList.remove('dialPeek');B.classList.add('bare');return}
      if(idle&&B.classList.contains('bare')){B.classList.remove('bare');return}hidePanels=true;B.classList.add('idle','dialPeek')});
  /* the two fade after 30 seconds without the mouse moving, and come back when it moves */
  let lastMove=performance.now();['pointermove','pointerdown'].forEach(ev=>addEventListener(ev,()=>{lastMove=performance.now();if(B.classList.contains('cFade'))B.classList.remove('cFade')},{capture:true,passive:true}));
  /* the 30 seconds count from the later of the last mouse move and the board going to rest, so the stones stay a while after they appear */
  let wasIdle=false;
  EVERY('the corner stones · fade',1000,()=>{const id=B.classList.contains('idle');if(id&&!wasIdle){lastMove=performance.now();B.classList.remove('cFade')}wasIdle=id;/* the stones stay up while the picture shows */B.classList.remove('cFade')});
  /* the two keep the bottom right corner, the dice on the left */
  EVERY('the corner stones · place',500,()=>{const on=false,r=null;
    for(const st of stones){const b=st.b;if(!on){b.style.left=b.style.top='';b.style.right=b.style.bottom='';continue}
      const cx=r.left+r.width/2+(b.id==='cDice'?-23:23),top=Math.min(innerHeight-40,r.bottom+2);b.style.right='auto';b.style.bottom='auto';b.style.left=Math.round(cx-19)+'px';b.style.top=Math.round(top)+'px'}});
  const cssv=(n,f)=>getComputedStyle(B).getPropertyValue(n).trim()||getComputedStyle(document.documentElement).getPropertyValue(n).trim()||f;
  const draw=()=>{requestAnimationFrame(draw);if(document.hidden||B.classList.contains('cFade'))return;const T=performance.now()/1000,vl=$i('veil'),ok=vl&&vl.readyState>=2;
    stones.forEach((st,i)=>{if(!st.b.getClientRects().length)return;const g=st.c.getContext('2d'),C=38,R=24;st.kick*=.92;
      g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,76,76);
      g.save();g.beginPath();g.arc(C,C,R,0,6.283);g.clip();g.fillStyle='#040205';g.fillRect(0,0,76,76);
      let S0=ok?{src:vl,w:vl.videoWidth||1,h:vl.videoHeight||1}:null;
      /* the dice shows the screen as it is: the transmuted copy while a machine is on, else the visualizer's canvas */
      if(st.src==='screen'){const t=ok&&window.TWINSRC?TWINSRC(vl):null,fld=$i('field');if(t&&t.src!==vl)S0=t;else if(fld&&fld.width>1&&!document.documentElement.classList.contains('nogl'))S0={src:fld,w:fld.width,h:fld.height}}
      if(S0){const sq=Math.min(S0.w,S0.h),zz=R*2*1.08;try{g.drawImage(S0.src,(S0.w-sq)/2,(S0.h-sq)/2,sq,sq,C-zz/2,C-zz/2,zz,zz)}catch(_){}}
      const vg=g.createRadialGradient(C,C,0,C,C,R);vg.addColorStop(.55,'rgba(0,0,0,0)');vg.addColorStop(.85,'rgba(30,10,20,.4)');vg.addColorStop(1,'rgba(4,2,5,.95)');g.fillStyle=vg;g.fillRect(0,0,76,76);g.restore();
      g.lineWidth=1;g.strokeStyle='rgba(255,248,238,.4)';g.beginPath();g.arc(C,C,R,0,6.283);g.stroke();
      g.fillStyle='rgba(255,255,255,.8)';g.beginPath();g.ellipse(C-9.5,C-8.6,2.5,2.2,0,0,6.283);g.fill();
      if(st.num){g.font='14px Michroma,sans-serif';g.textAlign='center';g.textBaseline='middle';g.lineWidth=3;g.strokeStyle='rgba(4,2,5,.75)';g.strokeText(st.num,C,C+14);g.fillStyle='rgba(255,246,232,.85)';g.fillText(st.num,C,C+14)}
      })};
  draw();
}}

/* ---------- THE VISION PANELS STAY ON CLEAR ----------
   Clearing the screen (the pearl, or hide panels) leaves the vision box (the film and transmute windows) and the vision
   dials up over the picture, so the picture can still be changed; every other panel goes. They fade 20 seconds after
   they were last touched; a press or a turn of the wheel where they stood brings both back (also after the board went to rest
   on its own), and a press anywhere else brings the whole board back as before. Computers, the instrument,
   while the vision dials are docked. */
{if(!MOBILE){const B=document.body,HOLD=20000,FADE=1800;let last=0,drag=false,ft=0,gone=null;
  const css=document.createElement('style');css.textContent=`
  body.idle.visKeep .hud{opacity:1!important;transition:opacity .4s!important}
  body.idle.visKeep .hud>:not(#vxBox):not(#visDock){opacity:0!important;pointer-events:none!important;transition:none!important}
  /* lifted about a centimetre while they stay, clear of the corner stone */
  body.idle.visKeep #vxBox,body.idle.visKeep #visDock{opacity:1;pointer-events:auto;translate:0 -38px;transition:opacity .4s,translate .4s ease}
  #vxBox,#visDock{transition:opacity .35s,translate .4s ease}
  body.visCut .hud,body.visCut .hud>*{transition:none!important}
  body.idle.visKeep.visFade #vxBox,body.idle.visKeep.visFade #visDock{opacity:0!important;transition:opacity ${FADE/1000}s ease!important}`;
  document.head.appendChild(css);
  const keepOn=()=>B.classList.contains('visKeep')&&B.classList.contains('idle');
  const inside=t=>!!(t&&t.closest&&t.closest('#vxBox,#visDock'));
  const off=()=>{clearTimeout(ft);B.classList.remove('visKeep','visFade')};
  const touch=()=>{last=performance.now();if(B.classList.contains('visFade')){clearTimeout(ft);B.classList.remove('visFade')}};
  /* clear screen keeps them, once the board has been laid to rest */
  const hb=document.getElementById('bHide');
  /* while they stay, nothing on them brings the whole board back; a press on the bare picture does */
  if(hb)hb.addEventListener('click',()=>{if(keepOn())return;if(!B.classList.contains('vgDock')||B.classList.contains('vigil'))return;
    setTimeout(()=>{if(!B.classList.contains('idle'))return;B.classList.remove('dialPeek','bare');B.classList.add('visKeep');touch()},0)});
  /* the dock's placer measures it where it is drawn, so it is told the lift too and leaves the dock's own place alone */
  {const v0=window.VDTOP;if(v0)window.VDTOP=()=>{const t=v0();if(t==null)return t;const d=document.getElementById('visDock'),tr=d?getComputedStyle(d).translate:'';
    const y=tr&&tr!=='none'?parseFloat(tr.split(' ')[1]||0)||0:0;return t+y}}
  /* presses and keys on them change the picture without waking the board */
  /* once they have faded, a press where they stood brings both back (the windows and the dials) without waking the rest */
  /* where they stand now, measured live (they keep their places while hidden) */
  const live=()=>['vxBox','visDock'].map(id=>{const e=document.getElementById(id);return e&&e.offsetParent!==null?e.getBoundingClientRect():null}).filter(r=>r&&r.width);
  const where=e=>B.classList.contains('idle')&&!B.classList.contains('dialPeek')&&!B.classList.contains('bare')&&B.classList.contains('vgDock')&&!B.classList.contains('vigil')&&e&&e.clientX!=null&&
    (gone||[]).concat(live()).some(r=>e.clientX>=r.left-6&&e.clientX<=r.right+6&&e.clientY>=r.top-44&&e.clientY<=r.bottom+6);
  /* the pearl (clear) pressed while they stay keeps them and leaves the board asleep */
  addEventListener('click',e=>{const t=e.target;if(!(t&&t.closest&&t.closest('.vxPearl')))return;if(!B.classList.contains('idle')||B.classList.contains('vigil'))return;
    e.stopImmediatePropagation();e.preventDefault();B.classList.remove('visFade','visCut');B.classList.add('visKeep');touch()},true);
  const p0=window.PEEKHOLD;window.PEEKHOLD=e=>(p0?p0(e):false)||(keepOn()&&!B.classList.contains('visFade')&&inside(e.target))||where(e);
  addEventListener('pointerdown',e=>{if(e.button!==0||!where(e)||(keepOn()&&!B.classList.contains('visFade')))return;e.stopPropagation();e.preventDefault();gone=null;B.classList.add('visKeep');touch();
    const eat=c=>{c.stopPropagation();c.preventDefault()};addEventListener('click',eat,{capture:true,once:true});setTimeout(()=>removeEventListener('click',eat,true),600)},true);
  ['pointerdown','pointermove','wheel','keydown'].forEach(ev=>addEventListener(ev,e=>{if(!keepOn())return;
    if(ev==='pointerdown'){drag=inside(e.target);if(drag)touch();return}
    if(inside(e.target)||(drag&&ev==='pointermove'&&e.buttons))touch()},{capture:true,passive:true}));
  addEventListener('pointerup',()=>{drag=false},true);
  EVERY('the vision panels stay · fade',500,()=>{if(!keepOn()||B.classList.contains('visFade'))return;
    if(drag||document.querySelector('.kHeld,.kGrip'))return touch();
    if(performance.now()-last>HOLD){B.classList.add('visFade');ft=setTimeout(()=>{if(!B.classList.contains('visFade'))return;/* the rest of the board is already gone, so the hud drops to nothing at once rather than fading the hidden panels back through */gone=['vxBox','visDock'].map(id=>{const e=document.getElementById(id);return e?e.getBoundingClientRect():null}).filter(r=>r&&r.width);B.classList.add('visCut');B.classList.remove('visKeep','visFade');requestAnimationFrame(()=>requestAnimationFrame(()=>B.classList.remove('visCut')))},FADE+100)}});
  /* they go with the board, and give way to the altar or the bare picture */
  new MutationObserver(()=>{if(!B.classList.contains('idle')||B.classList.contains('dialPeek')||B.classList.contains('bare')){gone=null;if(B.classList.contains('visKeep'))off();return}
    /* the board went to rest on its own: the vision panels went with it, and their places are kept the same way */
    if(!gone&&!B.classList.contains('visKeep')&&B.classList.contains('vgDock')&&!B.classList.contains('vigil')){
      const rs=['vxBox','visDock'].map(id=>{const e=document.getElementById(id);return e&&e.getBoundingClientRect()}).filter(r=>r&&r.width);if(rs.length)gone=rs}}).observe(B,{attributes:true,attributeFilter:['class']});
  /* a turn of the wheel where they stood brings them back too, without waking the rest */
  addEventListener('wheel',e=>{if(!where(e)||(keepOn()&&!B.classList.contains('visFade')))return;e.stopPropagation();e.preventDefault();gone=null;B.classList.remove('visCut');B.classList.add('visKeep');touch()},{capture:true,passive:false});
}}

/* ---------- THE ALTAR STEPS THE STONES ----------
   At the altar (the beat dial, the Monad and the song gem over the picture), a press on the left or right of the dial's ring, or the
   left and right arrow keys, goes to the previous or next stone: its film, its colours on the altar and its clean picture come with it,
   and the board stays hidden. The song playing is kept; the song gem changes songs. Computers. */
{if(!MOBILE){const B=document.body;
  const altar=()=>B.classList.contains('idle')&&B.classList.contains('dialPeek')&&!B.classList.contains('vigil');
  window.SONGKEEP=altar;
  const arrow=e=>e.type==='keydown'&&(e.key==='ArrowLeft'||e.key==='ArrowRight')&&!(e.target&&e.target.closest&&e.target.closest('input,textarea,select,[role=spinbutton],.songGem,.knob'));
  const p0=window.PEEKHOLD;window.PEEKHOLD=e=>(p0?p0(e):false)||(altar()&&((e.clientX!=null&&window.DLZONE&&DLZONE(e)!==0)||arrow(e)));
  addEventListener('keydown',e=>{if(!altar()||!arrow(e)||!window.DLSTEP)return;e.preventDefault();DLSTEP(e.key==='ArrowRight'?1:-1)},true);
}}


/* ================= THE VIGIL, COMING SOON =================
   The vigil is not open yet. The front door shows it greyed with 'Coming soon.' and the synth lit; a press on it does nothing.
   The vigil pill in the top row is hidden, and a visit that kept the vigil starts in the synth. The vigil's code stays;
   deleting this block opens it again. */
{const css=document.createElement('style');css.textContent=`
  #bMode{display:none!important}
  #door .drB.drSoon{cursor:default;background:rgba(0,0,0,.25);border-color:rgba(255,255,255,.08)}
  #door .drB.drSoon:hover{transform:none;border-color:rgba(255,255,255,.08)}
  #door .drB.drSoon b{opacity:.4}
  #door .drB.drSoon span{opacity:1;font:italic 15px/1.35 var(--body);letter-spacing:.06em;color:color-mix(in srgb,var(--thL,#ffb08a) 70%,#fff)}
  #door .drPh{display:none}`;document.head.appendChild(css);
  const door=document.getElementById('door');
  if(door){const vb=door.querySelector('.drB[data-m=vigil]');
    if(vb){vb.classList.add('drSoon');vb.setAttribute('aria-disabled','true');vb.tabIndex=-1;vb.title='Coming soon';
      const sp=vb.querySelector('span');if(sp)sp.textContent='Coming soon.';
      vb.onclick=e=>{e.stopPropagation();e.preventDefault()}}
    const lit=()=>door.querySelectorAll('.drB').forEach(b=>b.classList.toggle('on',b.dataset.m!=='vigil'));
    if(window.DOOR){const sh=DOOR.show;DOOR.show=function(){const r=sh.apply(this,arguments);lit();return r}}
    new MutationObserver(()=>{if(!door.hidden)lit()}).observe(door,{attributes:true,attributeFilter:['hidden']})}
  if(window.VIGIL&&VIGIL.on)VIGIL.set(false)}


/* ================= THE GEM POINTER =================
   Computers. The mouse pointer is a small gem like the corner stones: a round window holding the still of the film on screen,
   a thin rim and a glint. Over anything that can be pressed or turned its rim brightens and it takes a soft pale glow. Text boxes
   keep the text cursor. The picture is redrawn when the film changes. */
{if(!MOBILE){
  const st=document.createElement('style');document.head.appendChild(st);
  const img=new Image();let key='',col='';
  const cssv=n=>getComputedStyle(document.body).getPropertyValue(n).trim()||getComputedStyle(document.documentElement).getPropertyValue(n).trim();
  const make=(lit,sc)=>{const S=32*sc,c=document.createElement('canvas');c.width=c.height=S;const g=c.getContext('2d'),C=S/2,R=10.5*sc;
    if(lit){const gl=g.createRadialGradient(C,C,R*.8,C,C,R*1.5);gl.addColorStop(0,'rgba(235,228,240,.5)');gl.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=.4;g.fillStyle=gl;g.beginPath();g.arc(C,C,R*1.5,0,6.283);g.fill();g.globalAlpha=1}
    g.save();g.beginPath();g.arc(C,C,R,0,6.283);g.clip();g.fillStyle='#050207';g.fillRect(0,0,S,S);
    if(img.complete&&img.naturalWidth){const w=img.naturalWidth,h=img.naturalHeight,sq=Math.min(w,h),z=R*2.16;g.drawImage(img,(w-sq)/2,(h-sq)/2,sq,sq,C-z/2,C-z/2,z,z)}
    const vg=g.createRadialGradient(C,C,0,C,C,R);vg.addColorStop(.5,'rgba(0,0,0,0)');vg.addColorStop(.85,'rgba(30,10,20,.45)');vg.addColorStop(1,'rgba(4,2,5,.95)');g.fillStyle=vg;g.fillRect(0,0,S,S);g.restore();
    g.lineWidth=(lit?1.6:1.1)*sc;g.strokeStyle=lit?'rgba(250,246,252,.95)':'rgba(255,248,238,.55)';g.beginPath();g.arc(C,C,R,0,6.283);g.stroke();
    g.lineWidth=.8*sc;g.strokeStyle='rgba(0,0,0,.7)';g.beginPath();g.arc(C,C,R+1.1*sc,0,6.283);g.stroke();
    g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.ellipse(C-R*.4,C-R*.38,1.7*sc,1.4*sc,0,0,6.283);g.fill();
    return c.toDataURL('image/png')};
  const paint=()=>{const a1=make(false,1),a2=make(false,2),b1=make(true,1),b2=make(true,2);
    const cur=(x,y)=>`url(${x}) 16 16, auto`,set=(x,y,f)=>`cursor:${cur(x)}!important;cursor:-webkit-image-set(url(${x}) 1x,url(${y}) 2x) 16 16,${f}!important`;
    st.textContent=`@media (min-width:1001px) and (pointer:fine){
      html,html *{${set(a1,a2,'auto')}}
      html :is(button,a,label,select,summary,[role=button],[role=slider],[role=tab],[tabindex]:not([tabindex="-1"]),.knob,.key,.pad,.stone,input[type=range],input[type=checkbox],input[type=radio]),
      html :is(button,a,label,[role=button],[role=slider],.knob,.key,.pad,.stone) *{${set(b1,b2,'pointer')}}
      html :is(input[type=text],input[type=search],input[type=number],input:not([type]),textarea,[contenteditable=true]){cursor:text!important}}`};
  const look=()=>{const f=window.FILMON!=null?FILMS[FILMON]:(typeof film==='number'?FILMS[film]:''),c=cssv('--th')||cssv('--thL');
    if(f&&f!==key){key=f;img.onload=paint;img.src='media/jewel/'+f+'.jpg'}else if(c!==col){col=c;paint()}};
  addEventListener('bd-film',()=>setTimeout(look,60));paint();look();EVERY('the gem pointer',1500,look)}}


/* ================= THE RITE'S WORDS OVER THE STONE =================
   Computers. While a rite runs, its words sit in the beat dial's glass (#rhud). The stone in the dial was drawn over them; now the
   words come to the front and the stone fades back, as the dial did before the stone moved into it. */
{if(!MOBILE){const st=document.createElement('style');st.textContent=`
  body.dialStone #rhud:not([hidden]){z-index:5}
  body.dialStone #rhud:not([hidden]) :is(#rBig,#rHint,#rCnt){text-shadow:0 0 10px rgba(0,0,0,.9),0 0 3px rgba(0,0,0,.9)}
  body.dialStone #jwBox{transition:opacity .8s}
  body.dialStone #core:has(#rhud:not([hidden])) #jwBox{opacity:.28}`;document.head.appendChild(st)}}

/* ================= THE WHOLE SCREEN =================
   Computers. When the browser window is made full screen (its own full screen still shows the address bar), the next press
   on the page asks for the page's own full screen, which shows nothing but Black Dragon. Esc leaves it and the page does not
   ask again until the window has left full screen and come back. */
{if(!MOBILE&&document.documentElement.requestFullscreen){
  const big=()=>Math.abs(outerWidth-screen.width)<3&&Math.abs(outerHeight-screen.height)<3;let no=false;
  addEventListener('resize',()=>{if(!big()&&!document.fullscreenElement)no=false});
  document.addEventListener('fullscreenchange',()=>{if(!document.fullscreenElement&&big())no=true});
  addEventListener('pointerdown',()=>{if(no||document.fullscreenElement||!big())return;
    document.documentElement.requestFullscreen({navigationUI:'hide'}).catch(()=>{})},{capture:true,passive:true});
}}

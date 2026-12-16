/* Black Dragon · 17-dials-keys-and-readout.js: Black Magic in black, the vision dials, analog dials, Theta, the furnace flame, the transmute dial, taller keys, the bottom row, sounding now, slower films, the readout.
   A plain script, loaded after 16-zippers.js; every file shares one global scope (see js/README.md). */

/* ================= BLACK MAGIC IN BLACK =================
   While Black Magic is the stone (`body.bmDark`): the beat dial's chrome and its film rings, every small dial, and the Monad's and the song gem's bezels
   turn black glass; the panels (top rows, states, Proof, Theta, the bottom deck) are dimmed on computers (a still filter; phones skip it, the iPhone rule).
   The film and the visualizer are not touched. Delete this block to undo. */
{const css=document.createElement('style');css.textContent=`
  body.bmDark #gChrome stop:nth-child(1){stop-color:#3a3942}body.bmDark #gChrome stop:nth-child(2){stop-color:#121117}body.bmDark #gChrome stop:nth-child(3){stop-color:#000}body.bmDark #gChrome stop:nth-child(4){stop-color:#2a2932}
  body.bmDark #gFilm stop{stop-color:#09080c}body.bmDark #gFilm stop:nth-child(2){stop-color:#241a33}body.bmDark #gFilm stop:nth-child(5){stop-color:#1a1322}
  body.bmDark .knob i{background-image:radial-gradient(circle,transparent 0 60%,rgba(0,0,0,.55) 61% 64%,transparent 65%),conic-gradient(from 30deg,#070709,#2a2930,#050506,#1c1b21,#070709)!important;box-shadow:0 7px 12px rgba(0,0,0,.85),0 0 0 1px #000,inset 0 1px 0 rgba(255,255,255,.12)!important}
  body.bmDark.twinOn #core>.monad,body.bmDark.twinOn #core>.songGem{box-shadow:0 0 0 1px #000,0 0 0 4px #050407,0 0 0 5px rgba(110,100,130,.32),0 10px 30px rgba(0,0,0,.85)!important}
  @media (min-width:1001px){body.bmDark .hud>.top,body.bmDark #row2,body.bmDark #shellL,body.bmDark #shellR,body.bmDark .hud>.deck,body.bmDark #rdBox{filter:brightness(.7) saturate(.85)}}`;document.head.appendChild(css);
  let was=null;EVERY('black magic in black',400,()=>{const on=typeof ENV!=='undefined'&&ENV==='magic';if(on!==was){was=on;document.body.classList.toggle('bmDark',on)}})}

/* ================= THE VISION DIALS GET ROOM =================
   Thirteen dials share two rows of seven in a 374 px panel, so full-size faces (46 px, a 60 px ring) touched. On computers the vision tab's dials
   are 38 px with a 50 px ring, a shorter pointer and 9 px labels on one line; ambiance and key dials are unchanged. */
{const css=document.createElement('style');css.textContent=`@media (min-width:1001px){
  #knobs[data-b=v]{grid-template-columns:repeat(7,50px)!important;gap:10px 3px!important}#knobs[data-b=v] .knob{width:50px}
  #knobs[data-b=v] .knob i{width:38px!important;height:38px!important;margin:0 auto 5px!important}
  #knobs[data-b=v] .knob::before{width:50px!important;height:50px!important;left:calc(50% - 25px)!important;top:-6px!important}
  #knobs[data-b=v] .knob i::after{height:11px!important}
  #knobs[data-b=v] .knob span{font-size:9px!important;letter-spacing:.02em;white-space:nowrap}}`;document.head.appendChild(css)}

/* ================= ANALOG DIALS =================
   Computers only. The dial names leave the row under each dial and are engraved round its foot, in the gap of the value ring,
   so the faces grow in the same panel: ambiance and key dials sit four to a row at 58 px, the vision dials seven to a row at
   43 px (their scale shows while one is turned). Each face is machined metal with a knurled grip, a brushed cap and an engraved pointer; the light on it stays still
   while the face turns, a scale of ticks sits round it, and the dial eases to its value like a weighted knob. The dial being
   turned lights its name (and the vision dials show their scale); dials keep their size. */
{if(window.CSS&&CSS.registerProperty){try{CSS.registerProperty({name:'--v',syntax:'<number>',inherits:true,initialValue:'0.5'})}catch(_){}}
  const css=document.createElement('style');css.textContent=`@media (min-width:1001px) and (pointer:fine){
  body:not(.vigil) #knobs{--kf:58px;--kr:68px}
  body:not(.vigil) #knobs[data-b=v]{--kf:43px;--kr:50px}
  body:not(.vigil) #knobs[data-b=s],body:not(.vigil) #knobs[data-b=k]{grid-template-columns:repeat(4,1fr)!important;gap:4px 0!important;justify-items:center}
  body:not(.vigil) #knobs[data-b=v]{grid-template-columns:repeat(7,52px)!important;gap:6px 0!important;justify-items:center}
  body:not(.vigil) :is(#knobs,#visDock) .knob{width:var(--kr)!important;height:calc(var(--kf)/2 + var(--kr)*.7)!important;margin-top:calc((var(--kr) - var(--kf))/2);
    transition:--v .16s cubic-bezier(.2,.75,.3,1),opacity .25s ease,filter .25s ease;z-index:1;opacity:.8;filter:brightness(.82)}
  body:not(.vigil) :is(#knobs,#visDock) .knob:hover{opacity:.9;filter:brightness(.92)}
  body:not(.vigil) :is(#knobs,#visDock) .knob:is(.kHeld,:focus-visible){opacity:1;filter:none}
  body:not(.vigil) :is(#knobs,#visDock) .knob>span{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;white-space:nowrap}
  body:not(.vigil) :is(#knobs,#visDock) .knob::before{width:var(--kr)!important;height:var(--kr)!important;left:calc(50% - var(--kr)/2)!important;top:calc((var(--kf) - var(--kr))/2)!important;
    -webkit-mask:radial-gradient(circle closest-side,transparent 0 calc(100% - 4px),#000 calc(100% - 3.5px) calc(100% - .5px),transparent 100%)!important;
    mask:radial-gradient(circle closest-side,transparent 0 calc(100% - 4px),#000 calc(100% - 3.5px) calc(100% - .5px),transparent 100%)!important}
  body:not(.vigil) :is(#knobs,#visDock) .knob:not(.kHide) i{width:var(--kf)!important;height:var(--kf)!important;margin:0 auto!important;
    background:radial-gradient(circle,transparent 0 63%,rgba(0,0,0,.7) 64% 66%,rgba(255,255,255,.12) 67%,transparent 68%),
      repeating-radial-gradient(circle,rgba(255,255,255,.055) 0 .6px,rgba(0,0,0,.07) .9px 1.6px),
      radial-gradient(circle,#55585f 0,#3b3e44 45%,#26282c 64.5%,transparent 65%),
      repeating-conic-gradient(#121315 0 3.5deg,#4e5259 4.5deg 6.5deg,#121315 7.5deg 10deg)!important;
    box-shadow:0 6px 10px rgba(0,0,0,.8),0 2px 3px rgba(0,0,0,.9),0 0 0 1px #000!important}
  body:not(.vigil) :is(#knobs,#visDock) .knob:not(.kHide) i::after{left:50%!important;top:9%!important;width:2px!important;height:30%!important;margin:0 0 0 -1px!important;border-radius:1px!important;
    background:linear-gradient(#fff6ea,rgba(255,240,226,.55))!important;box-shadow:0 0 3px rgba(255,220,190,.55),0 1px 0 rgba(0,0,0,.8)!important}
  body:not(.vigil) :is(#knobs,#visDock) .knob .kGl{position:absolute;left:calc(50% - var(--kf)/2);top:0;width:var(--kf);height:var(--kf);border-radius:50%;pointer-events:none;
    background:radial-gradient(ellipse 46% 30% at 38% 24%,rgba(255,255,255,.34),transparent 70%),radial-gradient(circle at 50% 120%,rgba(0,0,0,.45),transparent 55%),
      conic-gradient(from 200deg,transparent,rgba(255,255,255,.1) 40deg,transparent 80deg,transparent 200deg,rgba(255,255,255,.06) 240deg,transparent 280deg)}
  body:not(.vigil) :is(#knobs,#visDock) .knob.kHide .kGl{display:none}
  body:not(.vigil) :is(#knobs,#visDock) .knob .kSv{position:absolute;width:calc(var(--kr)*1.36);height:calc(var(--kr)*1.36);left:calc(50% - var(--kr)*.68);top:calc(var(--kf)/2 - var(--kr)*.68);
    pointer-events:none;overflow:visible}
  body:not(.vigil) :is(#knobs,#visDock) .knob .kSv text{font-family:'Texturina',serif;font-size:var(--kt,15px);letter-spacing:.06em;fill:rgba(255,240,226,.78);paint-order:stroke;stroke:rgba(0,0,0,.75);stroke-width:2.5px}
  body:not(.vigil) :is(#knobs[data-b=v],#visDock) .knob .kSv text{--kt:16px}
  body:not(.vigil) :is(#knobs,#visDock) .knob .kSv line{stroke:rgba(255,240,226,.38);stroke-width:1.3;stroke-linecap:round}
  body:not(.vigil) :is(#knobs,#visDock) .knob .kSv line.mj{stroke:rgba(255,240,226,.6);stroke-width:1.8}
  body:not(.vigil) :is(#knobs,#visDock) .knob.kHeld .kSv text{fill:#fff6ea}
  body:not(.vigil) :is(#knobs,#visDock) .knob.kHide i{width:var(--kf)!important;height:var(--kf)!important;margin:0 auto!important}
  body:not(.vigil) :is(#knobs,#visDock) .knob.kHide .kSv line{display:none}
  body:not(.vigil) :is(#knobs,#visDock) .knob.kHide::before{display:none!important}
  body:not(.vigil) :is(#knobs[data-b=v],#visDock) .knob:not(.kHeld) .kSv line{display:none}
  }`;document.head.appendChild(css);
  const NS='http://www.w3.org/2000/svg',C=68;
  /* the scale (270 degrees from lower left over the top to lower right) and the name along the foot */
  const deco=k=>{const sp=k.querySelector(':scope>span');if(!sp)return;let sv=k.querySelector(':scope>.kSv');
    if(!sv){const gl=document.createElement('b');gl.className='kGl';k.appendChild(gl);
      sv=document.createElementNS(NS,'svg');sv.setAttribute('class','kSv');sv.setAttribute('viewBox','0 0 136 136');sv.setAttribute('aria-hidden','true');
      let h='';for(let t=0;t<=10;t++){const a=(135+t*27)*Math.PI/180,r1=52,r2=t%5?55.5:57.5;
        h+=`<line${t%5?'':' class="mj"'} x1="${(C+Math.cos(a)*r1).toFixed(2)}" y1="${(C+Math.sin(a)*r1).toFixed(2)}" x2="${(C+Math.cos(a)*r2).toFixed(2)}" y2="${(C+Math.sin(a)*r2).toFixed(2)}"/>`}
      const id='kp'+Math.random().toString(36).slice(2,8),R=62,a1=150*Math.PI/180,a2=30*Math.PI/180;
      h+=`<path id="${id}" fill="none" d="M${(C+Math.cos(a1)*R).toFixed(2)} ${(C+Math.sin(a1)*R).toFixed(2)} A${R} ${R} 0 0 0 ${(C+Math.cos(a2)*R).toFixed(2)} ${(C+Math.sin(a2)*R).toFixed(2)}"/>`+
        `<text text-anchor="middle"><textPath href="#${id}" startOffset="50%"></textPath></text>`;
      sv.innerHTML=h;k.appendChild(sv)}
    const tp=sv.querySelector('textPath'),w=sp.textContent.trim();if(tp.textContent!==w)tp.textContent=w};
  const run=()=>{if(MOBILE)return;document.querySelectorAll('#knobs .knob,#visDock .knob').forEach(deco)};run();EVERY('analog dials · run',1000,run);
  /* the dial in hand is marked */
  let held=null,tm=0;const let_go=()=>{if(!held)return;const k=held;held=null;clearTimeout(tm);tm=setTimeout(()=>k.classList.remove('kHeld'),120)};
  document.addEventListener('pointerdown',e=>{if(MOBILE||e.pointerType==='touch')return;const k=e.target.closest&&e.target.closest('#knobs .knob,#visDock .knob');if(!k||k.classList.contains('kHide'))return;
    if(held&&held!==k)held.classList.remove('kHeld');clearTimeout(tm);held=k;k.classList.add('kHeld')},true);
  addEventListener('pointerup',let_go,true);addEventListener('pointercancel',let_go,true);addEventListener('blur',let_go);
  document.addEventListener('pointermove',e=>{if(held&&!e.buttons&&e.pointerType==='mouse')let_go()},true)}

/* ================= THETA UNDER THE PROOF =================
   Computers, outside Vigil. The Proof's three readings (left ear, right ear, difference) sit closer, and the band panel
   (Theta, Delta...) is held directly under the Proof, however tall the Proof is. */
{const css=document.createElement('style');css.textContent=`@media (min-width:1001px) and (pointer:fine){
  body:not(.vigil) #proof dl.read{margin:4px 0 4px!important}
  body:not(.vigil) #proof dl.read>*{padding-top:1px!important;padding-bottom:1px!important}
  body:not(.vigil) #proof dl.read dd{font-size:15px!important;line-height:1.2!important}}`;document.head.appendChild(css);
  const fit=()=>{const rd=document.getElementById('rdBox'),pr=document.getElementById('proof');if(!rd||!pr)return;
    if(MOBILE||innerWidth<=1000||document.body.classList.contains('vigil')||!pr.offsetParent||!rd.offsetParent){if(rd.style.marginBottom)rd.style.removeProperty('margin-bottom');return}
    const d=rd.getBoundingClientRect().top-(pr.getBoundingClientRect().bottom+8);if(Math.abs(d)<1.5)return;
    rd.style.setProperty('margin-bottom',Math.max(0,parseFloat(getComputedStyle(rd).marginBottom)+d)+'px','important')};
  EVERY('theta under the proof · fit',500,fit);addEventListener('resize',()=>setTimeout(fit,50))}

/* ================= THE VISION DIALS UNDER THETA =================
   Computers, outside Vigil. The vision dials leave the dial panel (its 'vision dials' tab goes) and sit in the right column
   under the band panel, five to a row at 47 px. They keep every behaviour: the readout names
   it, the eye hides the panels. Below 1001 px they go back to the dial panel. */
{const dock=document.createElement('div');dock.id='visDock';dock.className='jelly';dock.setAttribute('role','group');dock.setAttribute('aria-label','Vision dials');
  const css=document.createElement('style');css.textContent=`#visDock{display:none}
  @media (min-width:1001px) and (pointer:fine){
  body.vgDock:not(.vigil) #bHide{display:none!important}
  body:not(.vigil) .ktabs #bgSound.kSnd{margin-left:auto;font-family:Texturina,serif;font-size:11px;min-height:26px;padding:4px 14px!important}
  body:not(.vigil) #visDock .vdHead{grid-column:1/-1;justify-self:stretch;display:flex;justify-content:center;align-items:center;gap:5px;margin:0 0 1px}
  body:not(.vigil) #visDock .vdHead button.vdF{height:22px;min-height:0;padding:0 14px;font-size:13px;line-height:20px;min-width:46%;font-family:Texturina,serif}
  body:not(.vigil) #visDock .vdHead button.vdF b{font-family:Michroma,sans-serif;font-weight:400;font-size:10.5px;letter-spacing:.04em;margin-left:6px}
  body:not(.vigil) #visDock .vdHead button.vdB{height:22px;width:26px;min-height:0;padding:0;font-size:14px;line-height:20px}
  body.vgDock #visDock .kFilm{display:none!important}
  body:not(.vigil) #visDock.on{display:grid;position:absolute;z-index:4;grid-template-columns:repeat(5,1fr);justify-items:center;gap:2px 0;padding:4px 4px 0;box-sizing:border-box;
    --kf:47px;--kr:56px;background:none;border:0;box-shadow:none}
  body.vgDock .ktabs .pill[data-b=v]{display:none!important}}`;document.head.appendChild(css);
  const hud=document.querySelector('.hud')||document.body;hud.appendChild(dock);
  const kn=()=>document.getElementById('knobs'),wide=()=>!MOBILE&&innerWidth>1000&&!document.body.classList.contains('vigil');
  /* the readout names the dial being turned, as in the panel */
  const read=e=>{const k=e.target.closest&&e.target.closest('.knob');if(!k)return;const ent=Object.entries(knobEls).find(([,el])=>el===k);if(!ent)return;
    const it=KN.find(x=>x[0]===ent[0]);if(it)requestAnimationFrame(()=>say(it[1]+' · '+Math.round((S[ent[0]]||0)*100)))};
  dock.addEventListener('pointermove',e=>{if(e.buttons)read(e)});dock.addEventListener('keydown',read);
  let ready=false;
  const move=()=>{const K=kn();if(!K)return;
    if(!ready){if(!K.querySelector('.knob.kHide'))return;ready=true}
    if(wide()){const vs=[...K.querySelectorAll(':scope>.knob[data-b=v]')];if(vs.length){vs.forEach(k=>dock.appendChild(k));
        if(K.dataset.b==='v'){const sb=document.querySelector('.ktabs .pill[data-b=s]');if(sb)sb.click()}}
      dock.classList.add('on');document.body.classList.add('vgDock')}
    else if(dock.querySelector('.knob')){[...dock.querySelectorAll(':scope>.knob')].forEach(k=>K.appendChild(k));dock.classList.remove('on');document.body.classList.remove('vgDock')}
    else{dock.classList.remove('on');document.body.classList.remove('vgDock')}};
  /* the Vision menu button leaves the top bar for the head of this box */
  const head=document.createElement('div');head.className='vdHead';dock.prepend(head);
  /* the head steps through the films: the big button goes to the next, the small one back; each film shows its number */
  const fBack=document.createElement('button'),fNext=document.createElement('button');fBack.className='pill vdB';fNext.className='pill vdF';
  fBack.textContent='‹';fBack.title='The film before';fBack.setAttribute('aria-label','previous film');fNext.title='The next film';
  const fPaint=()=>{if(typeof FILMS==='undefined')return;const t=`vision<b>${film+1} / ${FILMS.length}</b>`;if(fNext.innerHTML!==t){fNext.innerHTML=t;fNext.setAttribute('aria-label','next film, now '+(film+1)+' of '+FILMS.length)}};
  const fStep=d=>e=>{e.stopPropagation();setFilm(film+d);say('film · '+(film+1)+' of '+FILMS.length);fPaint()};
  /* the Vision menu button waits out of sight while the head steps films (older code forces it visible, so it is parked, not hidden) */
  const park=document.createElement('div');park.hidden=true;park.style.display='none';dock.appendChild(park);
    fBack.onclick=fStep(-1);fNext.onclick=fStep(1);head.append(fBack,fNext);fPaint();EVERY('the vision dials under theta · fPaint',700,fPaint);
  const vbtn=()=>{const b=document.getElementById('bgVision');if(!b)return;const want=dock.classList.contains('on');
    if(want&&b.parentNode!==park)park.appendChild(b);
    const r=document.querySelector('.grpRow');
    if(!want&&b.parentNode===park&&r)r.insertBefore(b,document.getElementById('bgRituals'));
    /* the Sound menu button leaves the top bar too: it sits after the dial tabs as 'sounds' */
    const sb=document.getElementById('bgSound'),kt=document.querySelector('.knobwrap .ktabs');if(!sb||!kt||!r)return;
    if(want&&sb.parentNode!==kt){kt.appendChild(sb);sb.textContent='sounds';sb.classList.add('kSnd')}
    if(!want&&sb.parentNode===kt){r.insertBefore(sb,r.firstChild);sb.textContent='Sound';sb.classList.remove('kSnd')}};
  /* the Proof and the band panel above match the dials' width */
  /* measured on screen, since these panels are both zoomed and scaled: width and left are corrected toward the dials' column */
  const fitTo=(e,L,W)=>{if(!e)return;const r=e.getBoundingClientRect(),cw=parseFloat(getComputedStyle(e).width)||1,f=r.width/cw;if(!f)return;
    e.style.setProperty('box-sizing','border-box','important');e.style.setProperty('width',(W/f).toFixed(1)+'px','important');
    const z=parseFloat(getComputedStyle(e).zoom)||1,ml=parseFloat(e.style.marginLeft)||0,dl=(L-(r.left+(r.width-W)/2))/z;if(Math.abs(dl)>.4)e.style.setProperty('margin-left',(ml+dl).toFixed(1)+'px','important')};
  const widen=on=>{const pr=document.getElementById('proof'),rd=document.getElementById('rdBox'),sr=document.getElementById('shellR');
    if(!on||!sr){[pr,rd].forEach(e=>{if(e){e.style.removeProperty('width');e.style.removeProperty('margin-left');e.style.removeProperty('box-sizing')}});return}
    const b=sr.getBoundingClientRect();fitTo(pr,b.left,b.width);fitTo(rd,b.left,b.width)};
  /* held under the band panel, at the right column's left edge and width */
  const place=()=>{move();vbtn();widen(dock.classList.contains('on'));if(!dock.classList.contains('on'))return;const rd=document.getElementById('rdBox'),sr=document.getElementById('shellR');if(!sr)return;
    const R=sr.getBoundingClientRect(),top=window.VDTOP&&VDTOP()!=null?VDTOP():rd&&rd.offsetParent?rd.getBoundingClientRect().bottom+5:R.top;
    /* as wide as the sound dials' block on the left (the row reads dials | keys | dials), right edge under the Proof */
    const kw=document.querySelector('.knobwrap'),W=Math.max(R.width,kw&&kw.offsetParent?kw.getBoundingClientRect().width:0),LX=R.right-W;
    dock.style.width=W+'px';const D=dock.getBoundingClientRect(),dl=LX-D.left,dt=top-D.top;
    if(Math.abs(dl)>1)dock.style.left=(parseFloat(dock.style.left)||0)+dl+'px';if(Math.abs(dt)>1)dock.style.top=(parseFloat(dock.style.top)||0)+dt+'px'};
  EVERY('the vision dials under theta · place',500,place);addEventListener('resize',()=>setTimeout(place,60))}

/* ================= THE FURNACE, ALIVE =================
   Computers only. The Fornax card's fire is a living flame (rising tongues of light, a white-gold core, sparks that drift up and
   fade, a glow that breathes on the bowl and the card); it roars when the mouse is on it and flares when a seal is forged.
   The seven planets are cut like the stone jewels, each in its own colour with its film in the window, glittering with the sound.
   The card's ground is the film on screen, darkened to deep red, with slow smoke turning over it and the fire's glow rising
   from below. One drawing loop, running only while the card is open. */
{if(!MOBILE){
  const card=document.getElementById('fxCard');if(card){
  const inn=card.querySelector('.fxIn'),fire=card.querySelector('.fxFire'),veil=document.getElementById('veil');
  const css=document.createElement('style');css.textContent=`
  #fxCard .fxIn{background:#0a0204!important;isolation:isolate;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;
    border-color:rgba(255,120,90,.28)!important;box-shadow:0 18px 60px rgba(0,0,0,.75),0 0 50px rgba(150,10,10,.35),inset 0 1px 0 rgba(255,220,200,.14)!important}
  #fxCard .fxBg{position:absolute;inset:0;width:100%;height:100%;z-index:-1;border-radius:inherit;pointer-events:none}
  #fxCard .fxFire .fl,#fxCard .fxFire .em{display:none}
  #fxCard .fxFlame{position:absolute;left:50%;bottom:28px;width:110px;height:150px;margin-left:-55px;pointer-events:none}
  #fxCard .fxFire::before{z-index:1}
  #fxCard .fxP i{background:none!important;box-shadow:none!important;overflow:visible!important;color:transparent!important;text-shadow:none!important}
  #fxCard .fxP i::before,#fxCard .fxP i::after{display:none!important}
  #fxCard .fxP i canvas{position:absolute;left:50%;top:50%;width:66px;height:66px;margin:-33px 0 0 -33px;pointer-events:none}
  #fxCard .fxP.on i,#fxCard .fxP:hover i{box-shadow:none!important}`;document.head.appendChild(css);
  /* the ground */
  const bg=document.createElement('canvas');bg.className='fxBg';inn.prepend(bg);const bgx=bg.getContext('2d');
  /* the flame */
  const fc=document.createElement('canvas');fc.className='fxFlame';fire.prepend(fc);const fx=fc.getContext('2d');
  /* the planets */
  const pls=[...card.querySelectorAll('.fxP')].map(b=>{const i=b.querySelector('i'),c=document.createElement('canvas');i.appendChild(c);
    const m=/url\(['"]?([^'")]+)/.exec(b.style.getPropertyValue('--pim')||''),im=new Image();if(m)im.src=m[1];
    return{b,c,g:c.getContext('2d'),im,col:b.style.getPropertyValue('--pc').trim()||'#c8c8d6',seed:Math.random()*100}});
  /* a soft round sprite for the fire */
  const spr=document.createElement('canvas');spr.width=spr.height=64;{const g=spr.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);
    q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.35,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)}
  const tint={};const sprite=(r,gg,b)=>{const k=r+','+gg+','+b;if(tint[k])return tint[k];const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
    g.drawImage(spr,0,0);g.globalCompositeOperation='source-in';g.fillStyle=`rgb(${k})`;g.fillRect(0,0,64,64);return tint[k]=c};
  /* the fire's colour by age: white-gold at the root, amber, orange, deep red, then gone */
  const RAMP=[[255,250,225],[255,214,120],[255,150,50],[240,80,20],[170,24,8],[90,6,4]];
  const rampAt=t=>{const x=Math.min(.999,Math.max(0,t))*(RAMP.length-1),i=x|0,f=x-i,a=RAMP[i],b=RAMP[i+1];return[0,1,2].map(k=>Math.round((a[k]+(b[k]-a[k])*f)/16)*16)};
  const P=[],E=[];let heat=.6,hover=false,flare=0,tL=0,acc=0,fk=0;
  fire.addEventListener('pointerenter',()=>hover=true);fire.addEventListener('pointerleave',()=>hover=false);
  fire.addEventListener('click',()=>setTimeout(()=>{if(card.classList.contains('flare'))flare=1},40));
  /* smoke for the ground */
  const SM=Array.from({length:7},(_,i)=>({x:Math.random(),y:Math.random(),r:.35+Math.random()*.4,vx:(Math.random()-.5)*.012,vy:-.006-Math.random()*.01,ph:Math.random()*6.28,c:i%3}));
  const fit=(c,w,h)=>{const d=Math.min(2,devicePixelRatio||1),W=Math.round(w*d),H=Math.round(h*d);if(c.width!==W||c.height!==H){c.width=W;c.height=H}return d};
  const frame=now=>{requestAnimationFrame(frame);if(card.hidden||document.hidden)return;const T=now/1000,dt=Math.min(.05,T-(tL||T));tL=T;
    const H=window.HEAR||{lvl:0,kick:0},lv=Math.min(1,H.lvl||0),charging=card.classList.contains('charging');
    const want=(hover?1:.62)+(charging?.6:0)+lv*.25;heat+=(want-heat)*Math.min(1,dt*3);flare=Math.max(0,flare-dt*.9);
    const flick=.5+.5*Math.sin(T*9.3)*Math.sin(T*5.7+1)*Math.sin(T*2.3+2);
    /* ---- the ground: the film, darkened to deep red, slow smoke, the fire's glow ---- */
    {const r=inn.getBoundingClientRect(),w=r.width,h=inn.clientHeight||r.height,d=fit(bg,w,h);bgx.setTransform(d,0,0,d,0,0);
      bgx.globalCompositeOperation='source-over';bgx.fillStyle='#0b0204';bgx.fillRect(0,0,w,h);
      if(veil&&veil.readyState>=2){const vw=veil.videoWidth||16,vh=veil.videoHeight||9,k=Math.max(w/vw,h/vh)*(1.12+.05*Math.sin(T*.11)),dw=vw*k,dh=vh*k;
        bgx.globalAlpha=.5;try{bgx.drawImage(veil,(w-dw)/2+Math.sin(T*.07)*w*.03,(h-dh)/2+Math.cos(T*.05)*h*.02,dw,dh)}catch(_){}bgx.globalAlpha=1}
      bgx.globalCompositeOperation='multiply';bgx.fillStyle='#7a1016';bgx.fillRect(0,0,w,h);
      bgx.globalCompositeOperation='lighter';
      for(const s of SM){s.x+=s.vx*dt;s.y+=s.vy*dt;s.ph+=dt*.3;if(s.y<-.4){s.y=1.3;s.x=Math.random()}if(s.x<-.4)s.x=1.3;if(s.x>1.4)s.x=-.3;
        const R=s.r*Math.max(w,h)*(1+.1*Math.sin(s.ph)),col=s.c===0?[120,14,12]:s.c===1?[90,8,20]:[140,40,10],q=bgx.createRadialGradient(s.x*w,s.y*h,0,s.x*w,s.y*h,R);
        q.addColorStop(0,`rgba(${col},${.16+.06*Math.sin(s.ph*1.7)})`);q.addColorStop(1,`rgba(${col},0)`);bgx.fillStyle=q;bgx.fillRect(0,0,w,h)}
      /* the fire lights the card from below */
      {const fr=fire.getBoundingClientRect(),fx0=fr.left+fr.width/2-r.left,fy0=fr.top+fr.height*.55-r.top+inn.scrollTop,gr=h*(.55+.12*heat+.25*flare),q=bgx.createRadialGradient(fx0,fy0,0,fx0,fy0,gr);
        q.addColorStop(0,`rgba(255,110,40,${.16+.1*flick*heat+.25*flare})`);q.addColorStop(.4,`rgba(180,30,10,${.08+.05*heat})`);q.addColorStop(1,'rgba(120,10,6,0)');bgx.fillStyle=q;bgx.fillRect(0,0,w,h)}
      bgx.globalCompositeOperation='source-over';
      {const q=bgx.createRadialGradient(w/2,h*.45,Math.min(w,h)*.35,w/2,h*.5,Math.max(w,h)*.75);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(4,0,2,.7)');bgx.fillStyle=q;bgx.fillRect(0,0,w,h)}
      bgx.fillStyle='rgba(6,1,3,.28)';bgx.fillRect(0,0,w,h)}
    /* ---- the flame ---- */
    {const w=110,h=150,d=fit(fc,w,h);fx.setTransform(d,0,0,d,0,0);fx.clearRect(0,0,w,h);const bx=w/2,by=h-8;
      acc+=(40+40*heat+200*flare)*dt;const n=acc|0;acc-=n;for(let k=0;k<n;k++){const a=Math.random()*6.283,rr=Math.random()*(12+6*heat);
        P.push({x:bx+Math.cos(a)*rr,y:by-2+Math.random()*3,vx:(Math.random()-.5)*10,vy:-(44+Math.random()*50)*(.75+.45*heat+.9*flare),age:0,life:.7+Math.random()*.7*(.7+.5*heat),s:5+Math.random()*6+4*flare,sd:Math.random()*100,tg:Math.floor(Math.random()*5)})}
      if(Math.random()<dt*(3+5*heat+20*flare))E.push({x:bx+(Math.random()-.5)*16,y:by-10,vx:(Math.random()-.5)*16,vy:-(40+Math.random()*50)*(1+flare),age:0,life:1+Math.random()*1.4,sd:Math.random()*100});
      /* the glow on the bowl */
      {const q=fx.createRadialGradient(bx,by-6,0,bx,by-6,30+10*heat+14*flare);q.addColorStop(0,`rgba(255,150,60,${.35+.2*flick})`);q.addColorStop(1,'rgba(255,60,10,0)');fx.fillStyle=q;fx.fillRect(0,0,w,h)}
      fx.globalCompositeOperation='lighter';
      /* the body: tongues in three layers, deep red outside, orange, gold; each tongue's tip sways on its own clock */
      const tongue=(ox,wd,ht,sw,c0,c1,a)=>{const tx=bx+ox+sw,ty=by-ht,q=fx.createLinearGradient(0,by,0,ty);q.addColorStop(0,`rgba(${c0},${a})`);q.addColorStop(.55,`rgba(${c1},${a*.75})`);q.addColorStop(1,`rgba(${c1},0)`);
        fx.fillStyle=q;fx.beginPath();fx.moveTo(bx+ox-wd,by);fx.bezierCurveTo(bx+ox-wd*1.05,by-ht*.42,tx-wd*.35-sw*.3,by-ht*.72,tx,ty);fx.bezierCurveTo(tx+wd*.35-sw*.3,by-ht*.72,bx+ox+wd*1.05,by-ht*.42,bx+ox+wd,by);
        fx.quadraticCurveTo(bx+ox,by+wd*.5,bx+ox-wd,by);fx.fill()};
      const nz=(k,sp)=>Math.sin(T*sp+k*1.7)*.6+Math.sin(T*sp*2.13+k*3.1)*.3+Math.sin(T*sp*4.7+k*.9)*.1;
      const HB=(56+26*heat+34*flare)*(.92+.12*flick);
      fx.filter='blur(2.5px)';
      for(let k=0;k<5;k++){const ox=(k-2)*5.2,ht=HB*(k===2?1:k===1||k===3?.78:.55)*(1+.18*nz(k,3.3)),sw=nz(k+7,2.4)*(8+6*heat)*(ht/HB);tongue(ox*1.35,13-Math.abs(k-2)*2,ht,sw,'220,40,10','150,10,4',.55)}
      fx.filter='blur(1.6px)';
      for(let k=0;k<3;k++){const ox=(k-1)*4,ht=HB*(k===1?.78:.55)*(1+.16*nz(k+3,4.1)),sw=nz(k+11,3)*(6+4*heat)*(ht/HB);tongue(ox*1.3,10-Math.abs(k-1)*2,ht,sw,'255,150,40','240,70,12',.7)}
      fx.filter='blur(1.2px)';
      {const ht=HB*.5*(1+.15*nz(21,5)),sw=nz(23,3.6)*4;tongue(0,7,ht,sw,'255,236,170','255,170,60',.85)}
      fx.filter='blur(2px)';{const q=fx.createRadialGradient(bx,by-6,0,bx,by-6,7);q.addColorStop(0,`rgba(255,252,236,${.7+.2*flick})`);q.addColorStop(1,'rgba(255,220,150,0)');fx.fillStyle=q;fx.beginPath();fx.ellipse(bx,by-7,6,10,0,0,6.283);fx.fill()}
      fx.filter='none';
      /* licks: loose flames that break off the tips and fade as they rise */
      for(let i=P.length-1;i>=0;i--){const p=P[i];p.age+=dt;const t=p.age/p.life;if(t>=1){P.splice(i,1);continue}
        const lean=Math.sin(T*(2.3+p.tg*.7)+p.tg*1.9+p.y*.06)*(14+8*heat);p.vx+=((bx-p.x)*2.4+lean)*dt;p.vy-=18*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
        if(p.y>by-HB*.35)continue;const c=rampAt(.35+t*.65),sz=p.s*(1-t*.5),al=Math.sin(Math.PI*t)*.3;fx.globalAlpha=al;fx.drawImage(sprite(...c),p.x-sz*.8,p.y-sz*1.8,sz*1.6,sz*3.6)}
      fx.globalAlpha=1;
      for(let i=E.length-1;i>=0;i--){const e=E[i];e.age+=dt;const t=e.age/e.life;if(t>=1||e.y<0){E.splice(i,1);continue}
        e.vx+=Math.sin(T*2+e.sd)*30*dt;e.vy+=8*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;const tw=.6+.4*Math.sin(T*22+e.sd);
        fx.globalAlpha=(1-t)*tw;fx.fillStyle=t<.4?'#ffe2a0':'#ff8a3a';fx.beginPath();fx.arc(e.x,e.y,1.1*(1-t*.5),0,6.283);fx.fill()}
      fx.globalAlpha=1;fx.globalCompositeOperation='source-over';if(P.length>420)P.splice(0,P.length-420)}
    /* ---- the planets, cut like the stones ---- */
    fk^=1;if(window.JEWELDRAW&&fk){for(const q of pls){const on=q.b.classList.contains('on'),hv=q.b.matches(':hover'),w=66,d=fit(q.c,w,w);
      q.g.setTransform(d,0,0,d,0,0);q.g.clearRect(0,0,w,w);
      try{JEWELDRAW(q.g,w/2,w/2,w*(on?.27:.24),q.col,q.im,T+q.seed,{lvl:on?Math.max(.45,lv):hv?.38:.2+lv*.3,kick:on?(H.kick||0):0,cells:1.1})}catch(_){}}}
    };
  requestAnimationFrame(frame)}}}


/* ================= THE TRANSMUTE DIAL CLICKS =================
   Computers only. The transmute dial is notched: one notch for off and one for each machine round its scale, always shown,
   the chosen one lit. The pointer snaps notch to notch, the face knocks in a little on each step, a ring of light
   flashes and the machine's number and name show above the dial for a moment. Nothing sounds. */
{if(!MOBILE){
  const css=document.createElement('style');css.textContent=`@media (min-width:1001px){
  body:not(.vigil) .knob.kTrans{transition:--v .09s ease-out,opacity .25s ease,filter .25s ease!important}
  body:not(.vigil) .knob.kTrans .kSv line{display:none!important}
  body:not(.vigil) .knob.kTrans .kSv circle.nt{fill:rgba(255,240,226,.5);transition:fill .2s,r .2s}
  body:not(.vigil) .knob.kTrans .kSv circle.nt.on{fill:#ffcf8a;filter:drop-shadow(0 0 3px #ff9a3a)}
  body:not(.vigil) .knob.kTrans .kSv circle.nt.off{fill:rgba(255,240,226,.55)}
  body:not(.vigil) .knob.kTrans i{transition:transform .2s cubic-bezier(.3,1.6,.5,1)}
  body:not(.vigil) .knob.kTrans.kKnock i{transform:scale(.965)}
  body:not(.vigil) .knob.kTrans .kRing{position:absolute;left:calc(50% - var(--kf)/2 - 3px);top:-3px;width:calc(var(--kf) + 6px);height:calc(var(--kf) + 6px);border-radius:50%;pointer-events:none;
    box-shadow:0 0 0 1.5px rgba(255,190,110,.9),0 0 12px rgba(255,140,50,.7);opacity:0}
  body:not(.vigil) .knob.kTrans.kKnock .kRing{animation:kRing .45s ease-out}
  @keyframes kRing{0%{opacity:1;transform:scale(.96)}100%{opacity:0;transform:scale(1.22)}}
  body:not(.vigil) .kTag{position:fixed;z-index:60;pointer-events:none;transform:translate(-50%,-100%);padding:3px 10px;border-radius:9px;white-space:nowrap;
    background:rgba(12,5,6,.88);border:1px solid rgba(255,190,110,.45);color:#fff2e2;font:13px Texturina,serif;box-shadow:0 4px 14px rgba(0,0,0,.6);opacity:0;transition:opacity .25s}
  body:not(.vigil) .kTag.on{opacity:1}
  body:not(.vigil) .kTag b{font:400 10px Michroma,sans-serif;color:#ffcf8a;margin-right:7px}}`;document.head.appendChild(css);
  const NS='http://www.w3.org/2000/svg',C=68;
  const tag=document.createElement('div');tag.className='kTag';document.body.appendChild(tag);let tagT=0,knT=0;
  /* notches: from lower left over the top to lower right, like the dial's own scale */
  const notch=()=>{const k=document.querySelector('.knob.kTrans'),sv=k&&k.querySelector(':scope>.kSv'),n=window.TRANS?TRANS.names.length:0;if(!sv||!n)return null;
    if(!k.querySelector(':scope>.kRing')){const r=document.createElement('b');r.className='kRing';k.appendChild(r)}
    let g=sv.querySelector('g.nts');if(!g||g.childElementCount!==n+1){if(g)g.remove();g=document.createElementNS(NS,'g');g.setAttribute('class','nts');let h='';
      for(let t=0;t<=n;t++){const a=(135+t*270/n)*Math.PI/180,r=55.5;h+=`<circle class="nt${t?'':' off'}" cx="${(C+Math.cos(a)*r).toFixed(2)}" cy="${(C+Math.sin(a)*r).toFixed(2)}" r="${t?2.4:2.9}"/>`}
      g.innerHTML=h;sv.appendChild(g)}return{k,g,n}};
  const light=st=>{const o=notch();if(!o)return;[...o.g.children].forEach((c,i)=>c.classList.toggle('on',i===st))};
  EVERY('the transmute dial clicks',1000,()=>{const o=notch();if(o&&!o.g.querySelector('.on')){const v=parseFloat(getComputedStyle(o.k).getPropertyValue('--v'))||0;light(Math.round(v*o.n))}});
  addEventListener('bd-transmute',e=>{const st=e.detail,o=notch();if(!o)return;light(st);
    o.k.classList.remove('kKnock');void o.k.offsetWidth;o.k.classList.add('kKnock');clearTimeout(knT);knT=setTimeout(()=>o.k.classList.remove('kKnock'),460);
    const r=o.k.getBoundingClientRect();tag.style.left=(r.left+r.width/2)+'px';tag.style.top=(r.top-6)+'px';
    tag.innerHTML=st?`<b>${st} / ${o.n}</b>${TRANS.names[st-1]}`:'<b>0</b>off';tag.classList.add('on');clearTimeout(tagT);tagT=setTimeout(()=>tag.classList.remove('on'),1300)})}}


/* ================= THREE VISION DIALS TAKEN OUT =================
   rotate, split and grain have no dial. Split (the colour split) and grain keep their starting values, .3 and .4, as part of the
   picture; lens stays as a dial: it sets how much the sphere magnifies what lies under it, which swells the mirrors' copies round
   and inside it. A saved board from the days these were held at zero starts on the old values again. */
{const css=document.createElement('style');css.textContent=`.knob.kGone{display:none!important}
  @media (min-width:1001px){body.vgDock:not(.vigil) #visDock.on{--kf:56px;--kr:66px;row-gap:6px}
    /* with the lens dial back the box holds nine places, five to a row, so it stays two rows; the box is as wide as the sound dials' block, so the dials keep full size */
    html body.vgDock:not(.vigil) #visDock.on{grid-template-columns:repeat(5,1fr)!important;--kf:56px;--kr:66px}}`;document.head.appendChild(css);
  const GONE=['rotate','split','grain'];
  const tag=()=>{document.querySelectorAll('.knob[data-b=v]').forEach(k=>{const sp=k.querySelector(':scope>span'),w=(k.getAttribute('aria-label')||(sp&&sp.textContent)||'').trim();k.classList.toggle('kGone',GONE.includes(w))})};
  let once=false;const back=()=>{if(once||typeof S==='undefined')return;once=true;if(!S.split)S.split=.3;if(!S.grain)S.grain=.4;if(!S.lens)S.lens=.5};
  tag();back();EVERY('three vision dials taken out',1000,tag)}

/* ================= TALLER KEYS =================
   Computers outside Vigil. The keys are taller (124 px, sounding now moves up to make room) and built like real keys:
   dark smoked glass with a polished top, lit edges, a bevelled front lip and a gap shadow between them. A press sinks the
   key, folds its lip in and lets the stone's colour glow up through the glass. Where you press sets how hard: near the top
   of a key plays soft, the lower half plays full. Typed keys play full. */
{if(!MOBILE){
  const css=document.createElement('style');css.textContent=`@media (min-width:1001px){
  body:not(.vigil) .deck #keys{height:124px!important;gap:3px!important}
  body:not(.vigil) .deck #live{margin-bottom:134px!important}
  body:not(.vigil) .deck #keys .key{height:124px!important;border-radius:3px 3px 7px 7px!important;border:0!important;overflow:hidden;
    background:linear-gradient(180deg,color-mix(in srgb,var(--th,#f2455c) 10%,#1d1519) 0%,#130d10 38%,#0b0709 78%,#060405 100%)!important;
    box-shadow:inset 1px 0 0 rgba(255,236,220,.12),inset -1px 0 0 rgba(0,0,0,.7),inset 0 1px 0 rgba(255,240,226,.16),0 7px 10px rgba(0,0,0,.7),0 1px 0 rgba(0,0,0,.9)!important;
    transition:transform .07s ease-out,box-shadow .12s ease-out,background .12s!important}
  /* the polished top: a long soft reflection */
  body:not(.vigil) .deck #keys .key::before{content:"";position:absolute;left:12%;right:12%;top:4px;height:44%;border-radius:2px 2px 40% 40%/2px 2px 18px 18px;pointer-events:none;
    background:linear-gradient(180deg,rgba(255,244,232,.16),rgba(255,244,232,.03) 70%,transparent);transition:opacity .12s}
  /* the front lip */
  body:not(.vigil) .deck #keys .key::after{content:""!important;display:block!important;position:absolute!important;left:0!important;right:0!important;top:auto!important;bottom:0!important;width:auto!important;height:11px!important;border-radius:0 0 7px 7px!important;filter:none!important;pointer-events:none;
    background:linear-gradient(180deg,rgba(255,236,220,.2),rgba(255,236,220,.06) 30%,#050304 100%)!important;box-shadow:inset 0 1px 0 rgba(255,240,226,.22);transform-origin:50% 100%;transition:transform .07s ease-out}
  body:not(.vigil) .deck #keys .key kbd{bottom:17px!important;font-family:Texturina,serif!important;font-size:12px!important;letter-spacing:.06em;color:rgba(255,236,220,.55);text-shadow:0 -1px 0 rgba(0,0,0,.9),0 1px 0 rgba(255,255,255,.06)}
  /* pressed: it sinks, the lip folds under, the far end goes into shadow and the stone's colour glows up through it */
  body:not(.vigil) .deck #keys .key.on{transform:translateY(4px)!important;
    background:linear-gradient(180deg,#050304 0%,color-mix(in srgb,var(--th,#f2455c) 22%,#140c0f) 40%,color-mix(in srgb,var(--th,#f2455c) 38%,#1a0e12) 100%)!important;
    box-shadow:inset 0 14px 16px -6px rgba(0,0,0,.85),inset 0 -30px 34px -16px color-mix(in srgb,var(--th,#f2455c) 70%,transparent),inset 1px 0 0 rgba(255,236,220,.1),0 2px 3px rgba(0,0,0,.8),0 0 18px color-mix(in srgb,var(--th,#f2455c) 35%,transparent)!important}
  body:not(.vigil) .deck #keys .key.on::after{transform:scaleY(.35)}
  body:not(.vigil) .deck #keys .key.on::before{opacity:.35}
  body:not(.vigil) .deck #keys .key.on kbd{color:#fff2e2}
  body:not(.vigil) .deck #keys .key:hover:not(.on){background:linear-gradient(180deg,color-mix(in srgb,var(--th,#f2455c) 16%,#231a1e) 0%,#160f12 38%,#0c080a 78%,#060405 100%)!important}}`;document.head.appendChild(css);
  /* how hard: from where the key is pressed */
  const keysEl=document.getElementById('keys');let vNext=null;
  if(keysEl)keysEl.addEventListener('pointerdown',e=>{const k=e.target.closest('.key');if(!k||document.body.classList.contains('vigil')||innerWidth<1001){vNext=null;return}
    const r=k.getBoundingClientRect(),f=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));vNext=Math.min(1,.45+1.1*f)},true);
  const on0=noteOn;noteOn=function(id,i,vel){if(vNext!=null&&typeof id==='string'&&id[0]==='p'&&/^p\d+$/.test(id)){const v=vNext;vNext=null;return on0.call(this,id,i,(vel==null?1:vel)*v)}return on0.apply(this,arguments)}}}

/* ================= THE VISION DIALS TURN TRUE =================
   Computers outside Vigil, the dials in the vision box under Theta. The 'hide panels' eye leaves the dials for a small eye
   button in the box's head beside the film stepper, so eight dials sit four to a row with room between them. Turning them
   is calmer: a press alone never moves a dial (it waits for 4 px of movement), a full turn takes 280 px of mouse travel
   instead of 160, a held dial follows the hand with no easing (kGrip), and the transmute dial has firm notches: one machine
   every 26 px, holding its notch until the hand is well past halfway, so it never flickers between two. */
{if(!MOBILE){
  const css=document.createElement('style');css.textContent=`@media (min-width:1001px){
  body.vgDock:not(.vigil) #visDock.on{grid-template-columns:repeat(4,1fr)!important;--kf:54px;--kr:64px;row-gap:12px!important;padding:5px 8px 2px!important}
  body.vgDock:not(.vigil) #visDock .knob.kHide{display:none!important}
  body:not(.vigil) #visDock .vdHead button.vdH{height:22px;width:30px;min-height:0;padding:0;display:inline-flex;align-items:center;justify-content:center}
  body:not(.vigil) #visDock .vdHead button.vdH svg{width:17px;height:11px;fill:none;stroke:currentColor;stroke-width:1.3;opacity:.85}
  body:not(.vigil) #visDock .vdHead button.vdH:hover svg{opacity:1}}`;document.head.appendChild(css);
  /* the eye in the head */
  const addEye=()=>{const hd=document.querySelector('#visDock .vdHead');if(!hd){setTimeout(addEye,500);return}if(hd.querySelector('.vdH'))return;
    const b=document.createElement('button');b.className='pill vdH';b.title='Hide the panels and see the picture. A touch brings them back.';b.setAttribute('aria-label','hide panels');
    b.innerHTML='<svg viewBox="0 0 17 11"><path d="M1 5.5C3.5 1.8 6 .8 8.5 .8s5 1 7.5 4.7c-2.5 3.7-5 4.7-7.5 4.7S3.5 9.2 1 5.5z"/><circle cx="8.5" cy="5.5" r="2.2"/></svg>';
    b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();const h=document.getElementById('bHide');if(h)h.click()});
    hd.appendChild(b)};
  addEye();
  /* calmer turning: this takes the drag over from the dial's own handler */
  const RANGE=280,DEAD=4,STEP=26,HYS=.18;let D=null;
  const inDock=k=>k&&k.closest('#visDock')&&!k.classList.contains('kHide')&&document.body.classList.contains('vgDock')&&!document.body.classList.contains('vigil');
  document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button!==0)return;const k=e.target.closest&&e.target.closest('.knob');if(!inDock(k)||typeof k._set!=='function')return;
    e.stopPropagation();try{k.setPointerCapture(e.pointerId)}catch(_){}
    D={k,id:e.pointerId,y0:e.clientY,v0:parseFloat(k.style.getPropertyValue('--v'))||0,live:false};try{k.focus({preventScroll:true})}catch(_){}},true);
  document.addEventListener('pointermove',e=>{if(!D||e.pointerId!==D.id)return;e.stopPropagation();if(!e.buttons){D.k.classList.remove('kGrip');D=null;return}
    const dy=D.y0-e.clientY;if(!D.live){if(Math.abs(dy)<DEAD)return;D.live=true;D.k.classList.add('kGrip')}
    /* the transmute dial has firm notches: one machine every STEP px, and it holds its notch until the hand is well past halfway */
    if(D.k.classList.contains('kTrans')&&window.TRANS){const n=TRANS.names.length;if(D.st==null)D.st=Math.round(D.v0*n);
      const p=D.v0*n+(dy-Math.sign(dy)*DEAD)/STEP;if(Math.abs(p-D.st)>.5+HYS){const ns=Math.max(0,Math.min(n,Math.round(p)));if(ns!==D.st){D.st=ns;D.k._set(ns/n)}}}
    else D.k._set(Math.max(0,Math.min(1,D.v0+(dy-Math.sign(dy)*DEAD)/RANGE)));
    /* the readout names the dial, as before */
    const ent=typeof knobEls==='object'&&Object.entries(knobEls).find(([,el])=>el===D.k),it=ent&&KN.find(x=>x[0]===ent[0]);
    if(it){const nm=(D.k.querySelector(':scope>span')||{}).textContent||it[1];say(nm+' · '+Math.round((S[ent[0]]||0)*100))}},true);
  const end=e=>{if(D&&(!e||e.pointerId===D.id)){D.k.classList.remove('kGrip');D=null}};
  ['pointerup','pointercancel','lostpointercapture'].forEach(t=>document.addEventListener(t,end,true));addEventListener('blur',()=>{D=null})}}

/* ================= THE KEYS' GOLD VOLUME =================
   The keys' level dial (MIX.keys, first of the key dials) reads 'volume' and is cut in gold: a brushed gold face with a gold
   knurled grip, a dark engraved pointer and gold lettering, so it stands apart from the steel dials around it. */
{const lv=()=>document.querySelector('#knobs .knob[aria-label="keys level"]');
  const name=()=>{const k=lv();if(!k){setTimeout(name,500);return}k.classList.add('kGold');k.title='Volume of the keys';const s=k.querySelector(':scope>span');if(s&&s.textContent!=='volume')s.textContent='volume'};
  name();EVERY('the keys’ gold volume · name',1500,name);
  const css=document.createElement('style');css.textContent=`
  body:not(.vigil) #knobs .knob.kGold i{background:radial-gradient(circle,transparent 0 63%,rgba(60,32,0,.75) 64% 66%,rgba(255,240,190,.35) 67%,transparent 68%),
      repeating-radial-gradient(circle,rgba(255,246,210,.09) 0 .6px,rgba(70,40,0,.1) .9px 1.6px),
      radial-gradient(circle,#f3d27a 0,#c99a3c 45%,#8a6320 64.5%,transparent 65%),
      repeating-conic-gradient(#4a3008 0 3.5deg,#d9ad55 4.5deg 6.5deg,#4a3008 7.5deg 10deg)!important;
    box-shadow:0 6px 10px rgba(0,0,0,.8),0 2px 3px rgba(0,0,0,.9),0 0 0 1px #2a1a02,0 0 10px rgba(240,190,90,.18)!important}
  body:not(.vigil) #knobs .knob.kGold i::after{background:linear-gradient(#2a1804,rgba(42,24,4,.75))!important;box-shadow:0 1px 0 rgba(255,240,200,.45)!important}
  body:not(.vigil) #knobs .knob.kGold .kSv text{fill:#e8c06a!important}
  body:not(.vigil) #knobs .knob.kGold .kSv line{stroke:#c99a3c!important}
  #knobs .knob.kGold>span{color:#e8c06a}
  #knobs .knob.kGold{--kGoldOn:1}`;document.head.appendChild(css)}


/* ================= THE BOTTOM ROW EVENED =================
   Computers outside Vigil, while the vision dials are docked. The vision dials come down to the bottom right, level with the
   key dials on the left, so the row reads dials | keys | dials. The keys bar, sounding now and the keys fill the space between
   with the same gap on each side, and their foot lines up with the dials' foot. At the two ends of the keys bar sit two stones like the
   beat dial's lever: silence (the stone's colour; empties the board; the top bar's silence button is hidden where this stone shows, and the stone presses it) and record (blood red;
   records a WAV, as 'record wav' does, and burns brighter while it records). */
{if(!MOBILE){
  const $i=id=>document.getElementById(id),on=()=>document.body.classList.contains('vgDock')&&!document.body.classList.contains('vigil')&&innerWidth>1000;
  window.VDTOP=()=>{if(!on())return null;const kw=document.querySelector('.knobwrap');if(!kw||!kw.offsetParent)return null;return kw.getBoundingClientRect().top};
  const css=document.createElement('style');css.textContent=`@media (min-width:1001px){
  body.rowEven:not(.vigil) #keysBar,body.rowEven:not(.vigil) #live,body.rowEven:not(.vigil) #keys{margin-right:var(--rowR,0px)!important;margin-left:var(--rowL,0px)!important}
  body.rowEven:not(.vigil) #keysBar{justify-self:center!important;width:max-content!important}
  body.rowEven:not(.vigil) #visDock.on{row-gap:0!important;padding:0 8px 0!important}
  body.rowEven:not(.vigil) #visDock .vdHead{margin:0 0 4px!important}
  #keysBar .kOrb{width:50px;height:50px;margin:-9px 2px;padding:0;border:0;background:none;cursor:pointer;flex:none;position:relative;border-radius:50%}
  body.rowEven:not(.vigil) #keysBar{position:relative}
  body.rowEven:not(.vigil) #keysBar .kOrb{position:absolute;top:50%;margin:-25px 0 0;left:var(--ox,0px)}
  #keysBar .kOrb canvas{width:50px;height:50px;display:block}
  #keysBar .kOrb:focus-visible{outline:1px solid rgba(255,230,200,.5);outline-offset:2px}
  body.vigil #keysBar .kOrb{display:none}
  body:not(.vigil) #bBlank{display:none!important}}
  @media (max-width:1000px){#keysBar .kOrb{display:none}}`;document.head.appendChild(css);
  /* the keys fill the space between the two dial blocks */
  const GAP=32;
  const even=()=>{const b=document.body;if(!on()){b.classList.remove('rowEven');return}
    const kw=document.querySelector('.knobwrap'),dk=$i('visDock'),ks=$i('keys');if(!kw||!dk||!ks||!dk.offsetParent)return;
    b.classList.add('rowEven');const cs=getComputedStyle(ks),mr=parseFloat(cs.marginRight)||0,ml=parseFloat(cs.marginLeft)||0,r=ks.getBoundingClientRect();
    const colL=r.left-ml,colR=r.right+mr,want=dk.getBoundingClientRect().left-GAP,L=Math.max(0,kw.getBoundingClientRect().right+GAP-colL),R=Math.max(0,colR-want);
    const z=parseFloat(getComputedStyle(document.querySelector('.deck')).zoom)||1;
    b.style.setProperty('--rowR',(R/z).toFixed(1)+'px');b.style.setProperty('--rowL',(L/z).toFixed(1)+'px')};
  EVERY('the bottom row evened · even',500,even);addEventListener('resize',()=>setTimeout(even,80));
  /* the two orbs */
  const orb=(cls,label,title,act)=>{const b=document.createElement('button');b.className='kOrb '+cls;b.type='button';b.setAttribute('aria-label',label);b.title=title;
    const c=document.createElement('canvas');c.width=c.height=100;b.appendChild(c);b.addEventListener('click',e=>{e.stopPropagation();act()});b._c=c;return b};
  const sil=orb('kOrbSil','silence','Silence: stop everything and empty the board',()=>{const t=document.querySelector('button[title^="Stop everything and empty"]');if(t)t.click();kick.sil=1});
  const rec=orb('kOrbRec','record','Record what you hear as a WAV. Press again to stop and save.',()=>{const t=$i('bRec');if(t)t.click();kick.rec=1});
  const kick={sil:0,rec:0};
  const put=()=>{const kb=$i('keysBar'),v=$i('bVoice');if(!kb||!v){setTimeout(put,500);return}
    if(kb.firstElementChild!==sil)kb.prepend(sil);if(kb.lastElementChild!==rec)kb.append(rec)};
  put();EVERY('the bottom row evened · put',1500,put);
  /* the two stones stand close beside the bar's own buttons, 16 px out from the first and the last, never past the keyboard's ends */
  const ends=()=>{if(!document.body.classList.contains('rowEven'))return;const kb=$i('keysBar'),ks=$i('keys');if(!kb||!ks||!kb.offsetParent)return;
    const z=parseFloat(getComputedStyle(document.querySelector('.deck')).zoom)||1,b=kb.getBoundingClientRect(),k=ks.getBoundingClientRect();
    const own=[...kb.children].filter(e=>!e.classList.contains('kOrb')&&e.offsetParent).map(e=>e.getBoundingClientRect()).filter(r=>r.width>0);
    const gl=own.length?Math.min(...own.map(r=>r.left)):k.left+66,gr=own.length?Math.max(...own.map(r=>r.right)):k.right-66,G=16*z;
    sil.style.setProperty('--ox',((Math.max(k.left,gl-G-50*z)-b.left)/z).toFixed(1)+'px');rec.style.setProperty('--ox',((Math.min(k.right-50*z,gr+G)-b.left)/z).toFixed(1)+'px')};
  EVERY('the bottom row evened · ends',500,ends);addEventListener('resize',()=>setTimeout(ends,120));
  /* drawn like the beat dial's lever stone: the film on screen in a round window, square-cropped, on the Monad's slow sway,
     a light rim, a thin ring in the stone's light colour, a soft glow in its colour and a glint; the mark sits small in the window */
  const cssv=(n,f)=>{const v=getComputedStyle(document.body).getPropertyValue(n).trim()||getComputedStyle(document.documentElement).getPropertyValue(n).trim();return v||f};
  const draw=()=>{requestAnimationFrame(draw);if(document.hidden||!on())return;const T=performance.now()/1000,vl=$i('veil'),ok=vl&&vl.readyState>=2;
    const isRec=!!($i('bRec')&&$i('bRec').classList.contains('on')),th=cssv('--th','#f2455c'),thL=cssv('--thL','#ffd696');
    [[sil,'sil'],[rec,'rec']].forEach(([b,k])=>{const g=b._c.getContext('2d'),C=50,R=31;kick[k]*=.9;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,100,100);
      const glowC=k==='rec'&&isRec?'#ff2a3a':th,ga=k==='rec'&&isRec?.55+.25*Math.sin(T*4):.3+kick[k]*.4;
      g.save();g.globalAlpha=Math.max(0,Math.min(1,ga));g.filter='blur(6px)';g.fillStyle=glowC;g.beginPath();g.arc(C,C,R+8,0,6.283);g.fill();g.restore();
      g.save();g.beginPath();g.arc(C,C,R,0,6.283);g.clip();g.fillStyle='#040205';g.fillRect(0,0,100,100);
      if(ok){const vw=vl.videoWidth||1,vh=vl.videoHeight||1,sq=Math.min(vw,vh),zz=R*2*1.15;g.translate(C,C);g.rotate(Math.sin(T*.17)*.22+(k==='rec'?.6:0));try{g.drawImage(vl,(vw-sq)/2,(vh-sq)/2,sq,sq,-zz/2,-zz/2,zz,zz)}catch(_){}g.setTransform(1,0,0,1,0,0)}
      const vg=g.createRadialGradient(C,C,0,C,C,R);vg.addColorStop(.5,'rgba(0,0,0,0)');vg.addColorStop(.8,'rgba(60,18,4,.45)');vg.addColorStop(1,'rgba(4,2,5,.95)');g.fillStyle=vg;g.fillRect(0,0,100,100);g.restore();
      g.lineWidth=2.8;g.strokeStyle='rgba(255,248,238,.8)';g.beginPath();g.arc(C,C,R,0,6.283);g.stroke();
      g.lineWidth=1.8;g.globalAlpha=.6;g.strokeStyle=thL;g.beginPath();g.arc(C,C,R+4.6,0,6.283);g.stroke();g.globalAlpha=1;
      g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.ellipse(C-12.5,C-11.3,3.3,2.9,0,0,6.283);g.fill();
      /* the mark: a red dot for record; the silence stone is bare */
      g.save();g.lineCap='round';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=4;
      if(k==='rec'){g.fillStyle=isRec?'#ff3a48':'#d0182a';g.shadowColor=isRec?'rgba(255,40,40,.95)':'rgba(0,0,0,.8)';g.shadowBlur=isRec?10+6*Math.sin(T*4):4;g.beginPath();g.arc(C,C,isRec?8:7,0,6.283);g.fill();
        g.shadowBlur=0;g.lineWidth=1.4;g.strokeStyle='rgba(255,240,235,.85)';g.beginPath();g.arc(C,C,isRec?8:7,0,6.283);g.stroke()}
      g.restore()})};
  requestAnimationFrame(draw)}}

/* ================= THE DIAL'S RING STEPS THE STONES =================
   Computers outside Vigil. A press on the left side of the beat dial's outer engraved ring goes to the previous stone, on the
   right side to the next, in the order of the stone row; choosing it there is the same as pressing the stone (its sounds, scale,
   room and its song). Only the band outside the lever's path counts, so the lever is still grabbed and turned as before, and a
   press that moves is left alone. Two still red points sit at the ring's east and west, like the song gem's. Arrow keys on the
   focused dial are unchanged. */
{if(!MOBILE){
  const $i=id=>document.getElementById(id),on=()=>innerWidth>1000&&!document.body.classList.contains('vigil')&&!!($i('gate')||{classList:{contains:()=>1}}).classList.contains('gone');
  const geo=()=>{const d=$i('dial');if(!d||!d.getBoundingClientRect().width)return null;const r=d.getBoundingClientRect(),R=r.width/2;return {cx:r.left+R,cy:r.top+R,R}};
  const zone=e=>{if(!on())return 0;const G=geo();if(!G)return 0;const dx=e.clientX-G.cx,dy=e.clientY-G.cy,d=Math.hypot(dx,dy),k=G.R/172;
    if(d<174*k||d>200*k)return 0;if(Math.abs(dy)>Math.abs(dx)*1.1)return 0;return dx<0?-1:1};
  const stones=()=>[...document.querySelectorAll('#stones .stone[data-id]')];
  window.DLZONE=zone;window.DLSTEP=k=>step(k);
  const step=k=>{const L=stones();if(!L.length)return;const cur=typeof ENV!=='undefined'?ENV:null;let i=L.findIndex(s=>s.dataset.id===cur);i=i<0?(k>0?0:L.length-1):(i+k+L.length)%L.length;
    L[i].click()};
  let P=null;
  document.addEventListener('pointerdown',e=>{if(e.button!==0)return;const z=zone(e);if(!z){P=null;return}if(e.target.closest&&e.target.closest('#handle'))return;
    e.stopPropagation();e.preventDefault();P={z,x:e.clientX,y:e.clientY,id:e.pointerId}},true);
  document.addEventListener('pointerup',e=>{if(!P||e.pointerId!==P.id)return;const p=P;P=null;if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>6)return;e.stopPropagation();step(p.z)},true);
  document.addEventListener('click',e=>{if(zone(e))e.stopPropagation()},true);
  /* the hand shows over the two places */
  document.addEventListener('pointermove',e=>{if(e.buttons)return;const z=zone(e),c=document.body;if(z){c.style.cursor='pointer';c.dataset.dlCur='1'}else if(c.dataset.dlCur){c.style.cursor='';delete c.dataset.dlCur}},true);
  /* two still red points at east and west */
  const mk=document.createElement('div');mk.id='dlStep';mk.setAttribute('aria-hidden','true');mk.innerHTML='<i></i><i></i>';document.body.appendChild(mk);
  const css=document.createElement('style');css.textContent=`#dlStep{position:fixed;left:0;top:0;width:0;height:0;pointer-events:none;z-index:7}
  #dlStep i{position:absolute;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ff7a88,#e0122e 55%,#6a0010);box-shadow:0 0 6px rgba(255,30,60,.7),0 0 0 1px rgba(0,0,0,.5)}
  body.vigil #dlStep,body.idle #dlStep{display:none}
  body.idle.dialPeek:not(.vigil) #dlStep{display:block}
  @media (max-width:1000px){#dlStep{display:none}}`;document.head.appendChild(css);
  const place=()=>{const G=on()&&geo();if(!G){mk.style.display='none';return}mk.style.display='';const k=G.R/172,r=187*k,[a,b]=mk.children;
    a.style.left=(G.cx-r)+'px';a.style.top=G.cy+'px';b.style.left=(G.cx+r)+'px';b.style.top=G.cy+'px'};
  EVERY('the dial’s ring steps the stones · place',500,place);addEventListener('resize',()=>setTimeout(place,60));place()}}

/* ================= SOUNDING NOW, BETTER BUTTONS =================
   Each sound in 'sounding now' is a small glass plate: a lamp lit in the stone's colour, the name, a thin gauge under the name
   that shows its level (the middle is as made), and a round × that turns it off. The name still opens the level slider.
   The gauges follow the levels four times a second. Plain CSS shadows, nothing animated but the hover, so phones are spared. */
{
  const css=document.createElement('style');css.textContent=`
  #live>b{font:400 10px Texturina,serif!important;letter-spacing:.22em!important;text-transform:uppercase;opacity:.55!important;margin-right:6px!important}
  @media (min-width:1001px){body .deck>#live,body #live{flex-wrap:nowrap!important;overflow-x:auto!important;overflow-y:hidden!important;max-height:none!important;align-content:center!important;justify-content:safe center!important;scrollbar-width:none;padding:1px 2px}#live::-webkit-scrollbar{display:none}}
  #live .lv{position:relative;height:24px;flex:none!important;box-sizing:border-box;align-items:center!important;padding:0 2px 0 9px!important;gap:0;border-radius:12px!important;
    border:1px solid color-mix(in srgb,var(--thL,#ffd696) 30%,transparent)!important;
    background:linear-gradient(180deg,rgba(255,255,255,.09),rgba(255,255,255,.015) 48%,rgba(0,0,0,.25) 52%,rgba(0,0,0,.4))!important,rgba(10,5,10,.72)!important;
    box-shadow:inset 0 1px 0 rgba(255,255,255,.12),inset 0 -1px 0 rgba(0,0,0,.5),0 2px 6px rgba(0,0,0,.45)!important;backdrop-filter:none!important;transition:border-color .2s}
  #live .lv:hover{border-color:color-mix(in srgb,var(--thL,#ffd696) 60%,transparent)!important}
  #live .lv .lvL{width:7px;height:7px;border-radius:50%;flex:none;margin-right:7px;
    background:radial-gradient(circle at 35% 30%,#fff 0,color-mix(in srgb,var(--thL,#ffd696) 80%,#fff) 18%,var(--th,#f2455c) 60%,color-mix(in srgb,var(--th,#f2455c) 40%,#000));
    box-shadow:0 0 6px var(--th,#f2455c),0 0 1px rgba(0,0,0,.8)}
  #live .lv .lvN{position:relative;padding:0 8px 3px 0!important;font:400 12px Texturina,serif!important;color:#f1e6d6!important;line-height:20px;letter-spacing:.02em}
  #live .lv .lvN:hover{color:#fff!important}
  #live .lv .lvG{position:absolute;left:0;right:8px;bottom:2px;height:2px;border-radius:1px;background:rgba(255,255,255,.1);overflow:hidden;pointer-events:none}
  #live .lv .lvG i{position:absolute;left:0;top:0;bottom:0;width:var(--lvv,50%);border-radius:1px;background:linear-gradient(90deg,color-mix(in srgb,var(--th,#f2455c) 60%,#000),var(--thL,#ffd696))}
  #live .lv .lvG::after{content:'';position:absolute;left:50%;top:-1px;bottom:-1px;width:1px;background:rgba(255,255,255,.35)}
  #live .lv .lvX{width:18px;height:18px;padding:0!important;margin:0 2px 0 0;border-radius:50%;display:grid;place-items:center;flex:none;opacity:1!important;
    font:400 13px/1 Texturina,serif!important;color:rgba(255,236,220,.7)!important;background:radial-gradient(circle at 40% 30%,rgba(255,255,255,.14),rgba(0,0,0,.55));
    box-shadow:inset 0 0 0 1px rgba(255,255,255,.14);transition:color .15s,background .15s}
  #live .lv .lvX:hover{color:#fff!important;background:radial-gradient(circle at 40% 30%,#ff8a8a,#a3101c 70%);box-shadow:inset 0 0 0 1px rgba(255,170,170,.5)}
  #live .lv.lvOne{padding-right:10px!important}
  #live .lv::after{content:none!important}`;document.head.appendChild(css);
  const dress=()=>{const el=document.getElementById('live');if(!el||!el.offsetParent)return;let L=[];try{L=liveList()}catch(_){return}
    el.querySelectorAll('.lv').forEach(c=>{const nb=c.querySelector('.lvN');if(!nb)return;const n=nb.textContent,E=L.find(x=>x[0]===n);
      if(!c.querySelector('.lvL')){const l=document.createElement('i');l.className='lvL';l.setAttribute('aria-hidden','true');c.prepend(l)}
      c.classList.toggle('lvOne',!c.querySelector('.lvX'));
      let g=nb.querySelector('.lvG');if(E&&E[2]){if(!g){g=document.createElement('span');g.className='lvG';g.setAttribute('aria-hidden','true');g.appendChild(document.createElement('i'));nb.appendChild(g)}
        let v=.5;try{v=+E[2][0]()}catch(_){}g.style.setProperty('--lvv',(Math.max(0,Math.min(1,v))*100).toFixed(1)+'%')}
      else if(g)g.remove()})};
  EVERY('sounding now, better buttons · dress',250,dress);dress()}


/* ================= SLOWER FILMS =================
   A film listed here plays at its own slower speed wherever it shows (the screen, and every centre that draws from it).
   Sand's film (the macro fisheye) and Black Magic's (the darkwave montage) play at half speed. */
{const SLOW={'film-19-macro-fisheye-lens':.5,'film-15-darkwave-montage-using':.5,'film-52-alligator-embrace':.5};
  EVERY('slower films',250,()=>{const v=document.getElementById('veil');if(!v||typeof FILMS==='undefined'||typeof film==='undefined')return;const want=SLOW[FILMS[film]]||1;
    if(v.defaultPlaybackRate!==want)v.defaultPlaybackRate=want;if(Math.abs(v.playbackRate-want)>.001)v.playbackRate=want})}


/* ================= SOLID VISION DIALS =================
   Computers. A dial in the hand follows it exactly: no easing on its pointer while held. And the transmute machines are drawn
   once each, out of sight, a few seconds after entering, so turning to a machine for the first time no longer freezes the
   picture while the graphics card prepares it. */
{if(!MOBILE){
  const css=document.createElement('style');css.textContent=`@media (min-width:1001px){.knob.kGrip,.knob.kGrip.kTrans{transition:opacity .25s ease,filter .25s ease!important}}`;document.head.appendChild(css);
  let warmed=false;
  const warm=()=>{if(warmed)return;const T=window.TRANS;if(!T||!T.draw||!T.names||T.on||document.hidden||!document.body.classList.contains('entered')&&!document.querySelector('.hud:not([hidden])')){setTimeout(warm,1500);return}
    warmed=true;const n=T.names.length;let i=0;
    const one=()=>{if(T.on)return;try{T.pick(i);T.draw(performance.now())}catch(_){}i++;if(i<n)setTimeout(one,120);else{try{T.pick(0)}catch(_){}}};one()};
  setTimeout(warm,5000)}}

/* ================= THE READOUT GOES ROUND =================
   When nothing new has been said for a few seconds, the readout on the top line rolls through what is on: the visualizer, the song,
   the stone, and the Monad's planet while sound is playing. Anything said by a control takes the line at once and holds it a while. */
{let last=performance.now(),k=0;
  const css=document.createElement('style');css.textContent=`#lcd .rdRoll{display:inline-block;animation:rdRoll .55s cubic-bezier(.2,.7,.2,1)}@keyframes rdRoll{from{transform:translateY(110%);opacity:0}to{transform:none;opacity:1}}
    @media (prefers-reduced-motion:reduce){#lcd .rdRoll{animation:none}}`;document.head.appendChild(css);
  const s0=say;say=function(m){last=performance.now();return s0.apply(this,arguments)};
  const filmName=f=>String(f||'').replace(/^(film|gate)-(\d+-)?/,'').replace(/-/g,' ');
  const items=()=>{const out=[];
    try{out.push('vision '+(film+1)+' / '+FILMS.length+' · '+filmName(FILMS[film]))}catch(_){}
    try{out.push(window.SONG&&SONG.on?'the song · '+SONG.nameFor():'music off')}catch(_){}
    try{const e=ENV&&ENVS.find(x=>x.id===ENV);out.push(e?'the stone · '+e.n:'no stone')}catch(_){}
    try{const t=(document.getElementById('monadT')||{}).textContent||'',p=t.split('·')[0].trim();if(p&&A.ctx&&A.ctx.state==='running')out.push('the planet · '+p)}catch(_){}
    return out};
  EVERY('the readout goes round',3500,()=>{const el=document.getElementById('lcd');if(!el||!A.ctx||document.hidden)return;if(performance.now()-last<6000)return;
    const it=items();if(!it.length)return;k=k%it.length;const sp=document.createElement('span');sp.className='rdRoll';sp.textContent=it[k++];el.replaceChildren(sp)})}

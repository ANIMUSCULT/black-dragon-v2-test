/* Black Dragon II · 08-stones-and-realms.js: realm keys, press again to silence, cymatics placing, stone films, vision dials, the Proof readout, Black Magic, Seraph, realms, stone scales.
   A plain script, loaded after 07-grooves-and-groups.js; every file shares one global scope (see js/README.md). */

/* ================= REALM KEYS: each stone brings its Ascension realm voice to the keys =================
   Ascension's map (SOUND-SYSTEM-FOR-V2 and its REALM_VOICE): Dream opal keys, Nature moss reed, Water tide glass, Air cloud flute,
   Cosmos star pad, Electric arc lead, Blood heart strings, Underworld ash organ, Gold sun brass, Freeze frost bells, Lust velvet
   sigh, Magic fairy glass, Dragon dragon throat, Sand duduk (V2 has no 'sand keys'). V2's own stones take their realm's voice.
   Only a press on a stone does it, so start-up, reset and presets keep their own keys. */
{const RKV={dream:'opal keys',nature:'moss reed',wet:'undine',breath:'cloud flute',universe:'star pad',celestial:'seraph',magnetism:'lodestone',
    blood:'blood strings',animal:'heart strings',wyrm:'ash organ',freeze:'frost bells',lust:'velvet sigh',
    magic:'black mass',dragon:'dragon throat',heat:'ember throat',sand:'dune sitar'};
  window.REALMKEYS={voice:id=>RKV[id]};
  $('#stones').addEventListener('click',e=>{const b=e.target.closest('.stone');if(!b)return;setTimeout(()=>{const id=b.dataset.id,v=RKV[id];
    if(ENV!==id||!v)return;const i=VOICES.indexOf(v);if(i>=0&&i!==S.voice){setVoice(i);say(`${ENVS.find(x=>x.id===id).n.toLowerCase()} · keys: ${typeof vDisp==='function'?vDisp(v):v}`)}},0)})}

/* ================= PRESS AGAIN TO SILENCE =================
   A state pressed while it is the one playing goes quiet: its beat tone and body chord fade out and no state is lit, so with
   nothing chosen there is no drone. Pressing any state brings its drone back at the levels it had. A preset pressed again
   clears the sounds it chose. Stones and library sounds already turn off on a second press. */
{let prev=null;const lit=()=>[...document.querySelectorAll('.st')].some(b=>b.classList.contains('on'));
  document.querySelectorAll('.st').forEach((b,i)=>{const go=b.onclick;b.onclick=e=>{
    if(S.state===i&&lit()){prev={tone:S.tone,body:S.body};S.tone=0;S.body=0;document.querySelectorAll('.st').forEach(x=>x.classList.remove('on'));applyAll();paintKnobs();say(STATES[i].name.toLowerCase()+' · off');return}
    if(!lit()&&prev){S.tone=prev.tone;S.body=prev.body;prev=null;paintKnobs()}return go.call(b,e)}});
  const P=document.getElementById('presets');if(P)P.addEventListener('click',e=>{const b=e.target.closest('.pb');if(!b||!b.classList.contains('on'))return;
    e.stopImmediatePropagation();b.classList.remove('on');clearLayers();const bp=document.getElementById('bPresets');if(bp)bp.textContent='presets';say(b.textContent.toLowerCase()+' · off')},true)}

/* the Monad follows the colour setting: with cymatics on and 'colour · white', the oil-slick film on
   the glass turns white too, instead of staying a yellow-heavy rainbow; 'colour · film' keeps its colours */
{const sync=()=>{const c=document.getElementById('cymCol'),on=document.body.classList.contains('cymIn');document.body.classList.toggle('monWhite',!!(c&&on&&/white/.test(c.textContent)))};
  const css=document.createElement('style');css.textContent='body.monWhite .monSwirl{filter:blur(2.5px) saturate(0) brightness(1.15)!important}';document.head.appendChild(css);
  const w=setInterval(()=>{const c=document.getElementById('cymCol');if(!c)return;clearInterval(w);new MutationObserver(sync).observe(c,{childList:true,characterData:true,subtree:true});
    new MutationObserver(sync).observe(document.body,{attributes:true,attributeFilter:['class']});sync()},300)}

/* the stone's sounds sit in the bottom-right box beside the keys, where the old lower-right menu was:
   always in view, no scrolling inside the right panel. Computers only; phones keep them in the stones tab. */
{const desk=()=>matchMedia('(min-width:1001px) and (pointer:fine)').matches;
  const css=document.createElement('style');css.textContent=`.deck>#pads{grid-column:4;grid-row:1;align-self:stretch;overflow-y:auto;overflow-x:hidden;height:0;min-height:100%;width:min(300px,22vw);justify-self:end;padding:8px 10px;border-radius:14px;
    background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.12);box-shadow:inset 0 2px 10px rgba(0,0,0,.6)}
  .deck>#pads h3{margin:0 0 2px;font-size:18px}.deck>#pads .vh{font-size:11px;margin:0 0 6px}.deck>.rside.emptied{display:none!important}`;document.head.appendChild(css);
  const home=document.getElementById('pads')?.parentNode,next=document.getElementById('pads')?.nextSibling;
  const place=()=>{const p=document.getElementById('pads'),dk=document.querySelector('.deck');if(!p||!dk)return;if(desk()){if(p.parentNode!==dk)dk.appendChild(p)}else if(home&&p.parentNode!==home)home.insertBefore(p,next&&next.parentNode===home?next:null)};
  setTimeout(place,500);addEventListener('resize',place)}

/* ================= CYMATICS IN THE MONAD OR THE CENTRE DIAL; VISUALIZER BY THE VISION DIALS; LIVING STONES ================= */
{const desk=()=>matchMedia('(min-width:1001px) and (pointer:fine)').matches;
  const css=document.createElement('style');css.textContent=`
  .cymDialHost{position:absolute;border-radius:50%;overflow:hidden;z-index:3;pointer-events:none}
  .cymPanelHost{position:relative;margin:8px auto 4px;border-radius:50%;overflow:hidden;border:1px solid rgba(255,255,255,.14)}
  .cymPanelHost canvas{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;left:0!important;top:0!important;background:radial-gradient(circle,rgba(0,0,0,.35),rgba(0,0,0,.55) 75%)}
  .cymPanelHost{flex:none}
  .deck>#pads>.cymPanelHost{margin:2px auto 8px}
  .cymDialHost canvas{position:absolute!important;inset:0!important;width:100%!important;height:100%!important;left:0!important;top:0!important;background:radial-gradient(circle,rgba(0,0,0,.35),rgba(0,0,0,.55) 75%)}
  body.cymDial #bHz,body.cymDial #bandN,body.cymDial #bandD{opacity:.12;transition:opacity .6s}
  body.cymDial #monad>span,body.cymDial #monad>b,body.cymDial #monad>i,body.cymPanel #monad>span,body.cymPanel #monad>b,body.cymPanel #monad>i{opacity:1!important}
  body.cymPanel.monWhite .monSwirl{filter:blur(2.5px) saturate(1.7) brightness(1.05)!important}
  .ktabs .visRow{display:inline-flex;gap:4px;margin-left:6px;vertical-align:middle}
  .ktabs .pill,.ktabs button{white-space:nowrap!important;padding-left:9px!important;padding-right:9px!important}
  #bFreeze{display:none!important}
  /* the stones: each gem cut in facets of its own colour, a light that crosses it now and then, and the chosen one lit
     from inside, brightening with the sound it is making */
  .stone{position:relative;overflow:hidden}
  .stone i{width:20px!important;height:20px!important;border-radius:3px!important;clip-path:polygon(30% 0,70% 0,100% 30%,100% 70%,70% 100%,30% 100%,0 70%,0 30%);
    background:conic-gradient(from 25deg,color-mix(in srgb,var(--c) 55%,#fff),var(--c) 12%,color-mix(in srgb,var(--c) 45%,#000) 25%,var(--c) 37%,color-mix(in srgb,var(--c) 70%,#fff) 50%,color-mix(in srgb,var(--c) 35%,#000) 62%,var(--c) 75%,color-mix(in srgb,var(--c) 60%,#fff) 87%,var(--c))!important;
    opacity:.75!important;box-shadow:none!important;filter:saturate(1.1)}
  .stone::after{content:'';position:absolute;inset:0;pointer-events:none;background:linear-gradient(105deg,transparent 38%,color-mix(in srgb,var(--c) 24%,transparent) 50%,transparent 62%);transform:translateX(-120%);animation:stGlint 11s ease-in-out infinite}
  .stone:nth-child(3n)::after{animation-delay:-4s}.stone:nth-child(3n+1)::after{animation-delay:-7.5s}
  @keyframes stGlint{0%,78%{transform:translateX(-120%)}92%,100%{transform:translateX(120%)}}
  .stone.on i{opacity:1!important;filter:saturate(1.3) brightness(calc(1 + var(--lv,0) * 1.6));box-shadow:none!important}
  .stone.on{box-shadow:inset 0 1px 0 rgba(255,255,255,.35),0 3px 0 #000,0 0 calc(6px + var(--lv,0) * 26px) color-mix(in srgb,var(--c) 70%,transparent)!important}
  @media (prefers-reduced-motion:reduce){.stone::after{animation:none}}`;document.head.appendChild(css);

  /* 1 cymatics: a place button in the plate bar: in the Monad, in the centre dial, or off */
  let place='monad';const host=document.createElement('div');host.className='cymDialHost';host.hidden=true;
  /* the panel spot: the empty part of the right panel, under the cymatics button; the plate fills what room there is */
  const ph=document.createElement('div');ph.className='cymPanelHost';ph.hidden=true;
  const pfit=()=>{const pd=document.getElementById('pads');if(!pd)return 0;if(ph.parentNode!==pd||pd.firstChild!==ph)pd.prepend(ph);const sz=Math.max(120,Math.min(pd.clientWidth-24,200));ph.style.width=ph.style.height=ph.style.minHeight=sz+'px';pd.scrollTop=0;return sz};
  const room=()=>document.getElementById('pads')?200:0;
  const fit=()=>{const d=document.getElementById('dial'),core=document.getElementById('core');if(!d||!core)return;if(host.parentNode!==core)core.appendChild(host);
    if(getComputedStyle(core).position==='static')core.style.position='relative';const cr=core.getBoundingClientRect(),r=d.getBoundingClientRect(),s=r.width*.5;
    host.style.width=host.style.height=s+'px';host.style.left=(r.left-cr.left+r.width/2-s/2)+'px';host.style.top=(r.top-cr.top+r.height/2-s/2)+'px'};
  const apply=()=>{const c=document.getElementById('cym'),c2=document.getElementById('cym2'),m=document.getElementById('monad');if(!c||!m||!desk())return;
    const on=document.body.classList.contains('cymIn');const inDial=on&&place==='dial',inPanel=on&&place==='panel'&&room()>=140;document.body.classList.toggle('cymDial',inDial);document.body.classList.toggle('cymPanel',inPanel);host.hidden=!inDial;ph.hidden=!inPanel;
    const to=h=>{if(c.parentNode!==h){h.appendChild(c);if(c2)h.appendChild(c2)}c.classList.remove('inMon');c2&&c2.classList.remove('inMon')};
    if(inDial){fit();to(host)}else if(inPanel){pfit();to(ph)}
    else if(on&&(c.parentNode===host||c.parentNode===ph)){m.append(c);if(c2)c.after(c2);c.classList.add('inMon');c2&&c2.classList.add('inMon')}};
  const btn=document.createElement('button');btn.id='cymPlace';btn.title='Where the sand sits: small in the Monad, or large in the centre dial';
  const paint=()=>{btn.textContent='place · '+({panel:'panel',monad:'monad',dial:'centre'})[place]};
  btn.onclick=e=>{e.stopPropagation();place=place==='monad'?'dial':'monad';apply();say(place==='dial'?'cymatics · in the centre dial':'cymatics · in the Monad');paint()};
  const w=setInterval(()=>{const bar=document.getElementById('cymBar'),big=document.getElementById('cymBig');if(!bar)return;clearInterval(w);if(desk()){(big||bar.lastChild).before(btn);if(big)big.hidden=true}paint();
    new MutationObserver(apply).observe(document.body,{attributes:true,attributeFilter:['class']});addEventListener('resize',()=>{if(place==='dial')fit();if(place==='panel')pfit()})},300);

  /* 2 the visualizer stepper and the dice sit with the vision dials */
  setTimeout(()=>{if(!desk())return;const kt=document.querySelector('.ktabs'),pv=document.getElementById('bFilmPrev'),f=document.getElementById('bFilm'),dc=document.getElementById('bDice');if(!kt||!f)return;
    const row=document.createElement('span');row.className='visRow';[pv,f,dc].forEach(x=>{if(x)row.appendChild(x)});kt.appendChild(row)},600);

  /* 3 the chosen stone brightens with the level of the stone sounds (the world bus), thirty times a second */
  let an=null,buf=null;const tick=()=>{requestAnimationFrame(tick);if(MOBILE||document.hidden||!A.ctx||!A.bankBus)return;/* phones: no live stone glow */if(!an){an=A.ctx.createAnalyser();an.fftSize=512;A.bankBus.connect(an);buf=new Float32Array(512)}
    an.getFloatTimeDomainData(buf);let s=0;for(let i=0;i<buf.length;i+=2)s+=buf[i]*buf[i];const rms=Math.sqrt(s/(buf.length/2));const st=document.querySelector('.stone.on');if(st)st.style.setProperty('--lv',Math.min(1,rms*9).toFixed(3))};
  requestAnimationFrame(tick)}

/* ================= EACH STONE BRINGS ITS OWN VISUALIZER =================
   Pressing a stone plays its clip, as each realm brings a video in Ascension (REALM_FILM). New clips are being made
   (blood for the Blood stone and so on): to use one, put it in media/ as name.mp4, add the name to FILMS, and set it here.
   Only a press on a stone changes the picture, so start-up and reset keep theirs. */
{const STONEFILM={dream:'film-13-slowmoving-art-piece',nature:'film-31-behind-glowing-plants',wet:'film-26-underwater-gothic-cemetery',
    breath:'film-35-static-horror-clouds',universe:'film-39-beautiful-view-city',magnetism:'film-28-eye-cat-cat',blood:'gate-04-red-sky',
    freeze:'film-29-psychedelic-horror-eclips',lust:'film-42-extreme-close-up',
    magic:'film-15-darkwave-montage-using',dragon:'film-25-dragon-entering-water',sand:'film-19-macro-fisheye-lens',celestial:'film-53-alligator-walk',
    animal:'film-52-alligator-embrace',heat:'gate-01-red-tide',wyrm:'film-23-shadow-king-waits'};
  window.STONEFILM=STONEFILM;
  /* the film changes once the stone has stayed chosen a moment, so stepping quickly does not load a film for every stone passed */
  let ftm=0;$('#stones').addEventListener('click',e=>{const b=e.target.closest('.stone');if(!b)return;clearTimeout(ftm);ftm=setTimeout(()=>{const id=b.dataset.id;if(ENV!==id)return;const own=document.getElementById('bOwn');if(own&&own.classList.contains('on'))return;
    const i=FILMS.indexOf(STONEFILM[id]);if(i>=0&&i!==film)setFilm(i)},450)})}

/* ================= TAKE IT WITH YOU, AND SAND YOU CAN DRAG =================
   Every tone on the healing table carries a small ↓: thirty seconds of that exact sine as a 24-bit WAV, the frequency in
   the file name (black-dragon-528.00Hz.wav), soft in and out, ready for anyone's own track. The beat bank has no ↓: a
   beat is not a tone on its own. And the cymatics plate can be dragged: from the middle to the rim, the carrier tone
   rises from 60 to 600 Hz on a smooth curve, and the sand gathers into the figure of each tone as you move. */
{const css=document.createElement('style');css.textContent=`.hb{position:relative}.hb .tkDl{position:absolute;top:3px;right:5px;font-size:12px;line-height:1;opacity:.55;padding:2px 3px;border-radius:4px;cursor:pointer}
  .hb .tkDl:hover{opacity:1;background:rgba(255,255,255,.12)}#cym.dragOn{cursor:crosshair}`;document.head.appendChild(css);
  const take=hz=>{const sr=48000,n=sr*30,L=new Float32Array(n),R=new Float32Array(n),w=2*Math.PI*hz/sr,fa=sr;
    for(let i=0;i<n;i++){const e=Math.min(1,i/fa,(n-1-i)/fa),v=Math.sin(w*i)*.5*e*e*(3-2*e);L[i]=v;R[i]=v}
    save(wav24(L,R,sr),`black-dragon-${(+hz).toFixed(2)}Hz.wav`);say(`take it with you · ${(+hz).toFixed(2)} Hz, 30 seconds`)};
  const deco=()=>{const b=HBANKS[hbank];if(b&&b.beat)return;document.querySelectorAll('#heal .hb').forEach(h=>{if(h.querySelector('.tkDl'))return;const d=document.createElement('span');
    d.className='tkDl';d.textContent='↓';d.setAttribute('role','button');d.title=`Take ${h.dataset.hz} Hz with you: a 30 second WAV of the exact tone`;d.dataset.dl=h.dataset.hz;h.appendChild(d)})};
  const bh0=buildHeal;buildHeal=function(){const r=bh0.apply(this,arguments);deco();return r};deco();
  document.getElementById('heal').addEventListener('click',e=>{const d=e.target.closest('.tkDl');if(!d)return;e.stopPropagation();e.preventDefault();take(+d.dataset.dl)},true);

  /* drag the sand */
  const hook=()=>{const c=document.getElementById('cym');if(!c||c._drag)return !!c;c._drag=1;c.classList.add('dragOn');c.style.pointerEvents='auto';c.style.touchAction='none';let on=false;
    const at=e=>{const r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5,d=Math.min(1,Math.hypot(x,y)*2),f=60*Math.pow(10,d);
      const v=Math.log(f/40)/Math.log(15);if(knobEls&&knobEls.car)knobEls.car._set(v);else{S.fc=+f.toFixed(1);applyAll()}say(`the sand follows · ${S.fc.toFixed(1)} Hz`)};
    c.addEventListener('pointerdown',e=>{e.stopPropagation();e.preventDefault();on=true;c.setPointerCapture(e.pointerId);at(e)},true);
    c.addEventListener('pointermove',e=>{if(on){e.stopPropagation();at(e)}},true);
    ['pointerup','pointercancel','lostpointercapture'].forEach(t=>c.addEventListener(t,e=>{if(on){on=false;e.stopPropagation()}},true));
    c.addEventListener('click',e=>e.stopPropagation(),true);return true};
  const w=setInterval(()=>{if(hook())clearInterval(w)},400)}

/* the cymatics readout and settings sit under the cymatics button, in the right panel: the plate's own
   code docks its bar in the first #cymDock it finds, so this one, placed in the Proof panel, comes first; the one the stone
   panel draws is left empty and hidden */
{const css=document.createElement('style');css.textContent='#pads #cymDock{display:none!important}#proof>#cymDock{margin-top:8px}#proof>#cymDock #cymBar{position:static!important;transform:none!important;width:100%!important;max-width:none!important}#shellR{overflow-y:auto}';document.head.appendChild(css);
  setTimeout(()=>{if(MOBILE)return;const pr=document.getElementById('proof');if(!pr||pr.querySelector('#cymDock'))return;const d=document.createElement('div');d.id='cymDock';const row=pr.querySelector('.ptRow');(row||pr.lastChild).after(d)},900)}

/* ================= TWO NEW VISION DIALS, POSSESS BY THE DIALS =================
   transmute (first of the vision dials): turned, it steps through off and each transmute machine in turn, with a short buzz
   on each step on devices that can (phones; computers have no buzzer). rotate: what the effect dial used to do to the
   picture; the effect dial now works the chosen machine. Possess sits with the dial tabs; the Vision button is gone. */
{if(S.rot==null)S.rot=S.vision;
  const mk=(label,get,set,txt)=>{const d=document.createElement('div');d.className='knob';d.dataset.b='v';d.tabIndex=0;d.setAttribute('role','slider');d.setAttribute('aria-label',label);
    d.innerHTML=`<i></i><span>${label}</span>`;const paint=()=>{d.style.setProperty('--v',get());d.setAttribute('aria-valuetext',txt())};let y0=null,v0=0;
    const put=v=>{set(clamp(v,0,1));paint()};d._set=put;
    d.addEventListener('pointerdown',e=>{d.setPointerCapture(e.pointerId);y0=e.clientY;v0=get()});d.addEventListener('pointermove',e=>{if(y0!=null)put(v0+(y0-e.clientY)/160)});
    ['pointerup','pointercancel'].forEach(t=>d.addEventListener(t,()=>{y0=null}));
    d.addEventListener('keydown',e=>{const u=e.key==='ArrowUp'||e.key==='ArrowRight',dn=e.key==='ArrowDown'||e.key==='ArrowLeft';if(u||dn){e.preventDefault();put(get()+(u?.04:-.04))}});
    d._paint=paint;paint();return d};
  let tv=0,step=-1;const N=()=>window.TRANS?TRANS.names.length:0;
  const tSet=v=>{tv=v;const n=N();if(!n)return;const k=Math.round(v*n);if(k===step)return;step=k;try{if(navigator.vibrate&&(!navigator.userActivation||navigator.userActivation.hasBeenActive))navigator.vibrate(12)}catch(_){}
    if(k===0){if(TRANS.on)TRANS.set(false);say('transmute · off')}else{TRANS.pick(k-1);if(!TRANS.on)TRANS.set(true);say('transmute · '+TRANS.names[k-1])}
    try{window.dispatchEvent(new CustomEvent('bd-transmute',{detail:k}))}catch(_){}};
  const tTxt=()=>step<=0?'off':(TRANS.names[step-1]||'');
  const w=setInterval(()=>{const kn=document.getElementById('knobs'),first=kn&&kn.querySelector('.knob[data-b=v]');if(!first||!window.TRANS)return;clearInterval(w);
    const kt=mk('transmute',()=>step>=0&&N()?step/N():tv,tSet,tTxt),kr=mk('rotate',()=>S.rot,v=>{S.rot=v;say('rotate · '+Math.round(v*100))},()=>String(Math.round(S.rot*100)));
    /* film (first of the vision dials): turned, it steps through every film in the rotation; it follows when the film changes elsewhere */
    const fN=()=>FILMS.length,kf=mk('film',()=>fN()>1?film/(fN()-1):0,v=>{const k=Math.round(v*(fN()-1));if(k!==film){setFilm(k);say('film · '+(k+1)+' of '+fN())}},()=>(film+1)+' of '+fN());
    kf.classList.add('kFilm');kt.classList.add('kTrans');EVERY('two new vision dials, possess by the dials',700,()=>kf._paint());
    kf.addEventListener('keydown',e=>{const u=e.key==='ArrowUp'||e.key==='ArrowRight',dn=e.key==='ArrowDown'||e.key==='ArrowLeft';if(u||dn){e.preventDefault();e.stopImmediatePropagation();setFilm(film+(u?1:-1));kf._paint()}},true);/* the arrows step one film */
    first.before(kf,kt,kr);
    /* hide panels, in the spare place at the end of the vision dials: leaves you with the picture */
    {const h=document.createElement('div');h.className='knob kHide';h.dataset.b='v';h.tabIndex=0;h.setAttribute('role','button');h.setAttribute('aria-label','hide panels');h.title='Hide the panels and leave the picture. Touch anywhere to bring them back.';
      h.innerHTML='<i><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M2 12s3.6-6.5 10-6.5S22 12 22 12s-3.6 6.5-10 6.5S2 12 2 12z" fill="none" stroke="currentColor" stroke-width="1.6"/><circle cx="12" cy="12" r="3" fill="currentColor"/></svg></i><span>hide panels</span>';
      const go=e=>{e.preventDefault();e.stopPropagation();const b=document.getElementById('bHide');if(b)b.click()};
      h.addEventListener('click',go);h.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')go(e)});
      const kn=document.getElementById('knobs'),vs=[...kn.querySelectorAll('.knob[data-b=v]')];(vs[vs.length-1]||kn.lastChild).after(h);
      const c2=document.createElement('style');c2.textContent='.knob.kHide{cursor:pointer}.knob.kHide i{display:grid;place-items:center;color:rgba(255,240,226,.85);background:radial-gradient(circle at 50% 35%,rgba(255,255,255,.14),rgba(0,0,0,.55) 70%)!important;border:1px solid rgba(255,240,226,.28)!important;box-shadow:none!important;transform:none!important}.knob.kHide:hover i{border-color:rgba(255,240,226,.6)!important}.knob.kHide i::before,.knob.kHide i::after{display:none!important}.knob.kHide svg{width:56%;height:56%}.knob.kHide span{white-space:nowrap;font-size:8px}';document.head.appendChild(c2)}
    /* the effect dial is gone from the row: the transmute machines run at their own strength */
    if(knobEls&&knobEls.vision)knobEls.vision.style.setProperty('display','none','important');
    /* the knob panel shows the right set when its tab is chosen: copy the parent's own filter for data-b */
    const pos=document.getElementById('bPossess'),kts=document.querySelector('.ktabs');if(pos&&kts){pos.classList.add('mini');kts.insertBefore(pos,kts.querySelector('.visRow')||null)}
    const gv=document.getElementById('bgVision');if(gv)gv.hidden=true},400);
  const css=document.createElement('style');css.textContent='#bgVision{display:none!important}'+
    '@media (min-width:1001px) and (pointer:fine){#knobs[data-b=v]{grid-template-columns:repeat(7,52px)!important;gap:8px 4px!important}#knobs[data-b=v] .knob{width:50px}'+
    '.ktabs{flex-wrap:nowrap;gap:4px!important;max-width:100%}.ktabs .visRow{margin-left:0;gap:3px}.ktabs .pill,.ktabs button{padding-left:7px!important;padding-right:7px!important;font-size:10px!important}}';document.head.appendChild(css)}

/* ================= THE PROOF READOUT AS LIQUID =================
   The live line under the Proof numbers is drawn as fluid: drops along the measured signal, run through a 'goo' filter
   (blur, then a hard edge on the alpha) so they merge like liquid, with a thin highlight on top. Everything drawn comes
   from the tone channel itself, the same signal the numbers read: wave (the waveform, slow and viscous), spectrum (molten
   columns over a pool), two ears (left against right, the figure the pair makes), pulse (the two tones summed beat at
   exactly the beat rate, and the drop swells with that real swell), and the forged seal when there is one. Press to change. */
{const sp=document.getElementById('spec');if(sp){
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('width','0');svg.setAttribute('height','0');svg.style.position='absolute';
  svg.innerHTML='<filter id="lqGoo"><feGaussianBlur in="SourceGraphic" stdDeviation="3.2" result="b"/><feColorMatrix in="b" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="g"/><feComposite in="SourceGraphic" in2="g" operator="atop"/></filter>';document.body.appendChild(svg);
  const wrap=sp.parentNode;if(getComputedStyle(wrap).position==='static')wrap.style.position='relative';
  const bk=document.createElement('canvas'),lq=document.createElement('canvas'),hi=document.createElement('canvas');[hi,lq,bk].forEach(c=>{c.style.cssText='position:absolute;pointer-events:none;border-radius:14px';wrap.insertBefore(c,sp.nextSibling)});lq.style.filter='url(#lqGoo)';
  const css=document.createElement('style');css.textContent='#spec.lqOn{opacity:0}';document.head.appendChild(css);sp.classList.add('lqOn');
  const lx=lq.getContext('2d'),hx=hi.getContext('2d'),bx=bk.getContext('2d');const VIEWS=['wave','spectrum','two ears','pulse','seal'];let view=1;/* opens on the spectrum */
  sp.addEventListener('click',e=>{e.stopImmediatePropagation();do{view=(view+1)%VIEWS.length}while(view===4&&!window.FORGED);say('proof · '+VIEWS[view])},true);
  sp.title='Press to change the view: wave, spectrum, two ears, pulse'+(window.FORGED?', seal':'');
  let bl=null,br=null,fq=null,sm=null,env=0;const col=()=>getComputedStyle(document.documentElement).getPropertyValue('--b').trim()||'#f2455c';
  const place=()=>{const r0=sp.getBoundingClientRect(),pr=wrap.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1),k=(wrap.offsetWidth&&pr.width/wrap.offsetWidth)||1,r={left:pr.left+(r0.left-pr.left)/k,top:pr.top+(r0.top-pr.top)/k,width:r0.width/k,height:r0.height/k};/* the panel may be scaled (Proof at 90%) */[bk,lq,hi].forEach(c=>{c.style.left=(r.left-pr.left)+'px';c.style.top=(r.top-pr.top)+'px';c.style.width=r.width+'px';c.style.height=r.height+'px';
    const w=Math.round(r.width*d),h=Math.round(r.height*d);if(c.width!==w||c.height!==h){c.width=w;c.height=h}});return d};
  let sgF=0;const loop=()=>{requestAnimationFrame(loop);if(document.hidden||!sp.offsetParent||!A.ctx||(MOBILE&&!MONAD.on&&(sgF++&1)))return;/* phones: thirty a second */const t=sigilTap();if(!t)return;const d=place(),W=lq.width,H=lq.height;
    if(!bl){bl=new Float32Array(t.l.fftSize);br=new Float32Array(t.r.fftSize);fq=new Float32Array(t.l.frequencyBinCount);sm=new Float32Array(96)}
    t.l.getFloatTimeDomainData(bl);t.r.getFloatTimeDomainData(br);
    /* a gem song turns the beat tone off, so the tone bus is silent;
       then the picture follows what you hear (the output, left and right) and says so. The numbers above still read only the tone bus. */
    let heard=false;{let q=0;for(let i=0;i<bl.length;i+=8)q=Math.max(q,Math.abs(bl[i]),Math.abs(br[i]));
      if(q<.002){if(!window.PROOFOUT&&A.out){const sl=A.ctx.createChannelSplitter(2),l=A.ctx.createAnalyser(),r=A.ctx.createAnalyser();l.fftSize=r.fftSize=t.l.fftSize;A.out.connect(sl);sl.connect(l,0);sl.connect(r,1);window.PROOFOUT={l,r}}
        if(window.PROOFOUT){PROOFOUT.l.getFloatTimeDomainData(bl);PROOFOUT.r.getFloatTimeDomainData(br);heard=true}}}
    lx.clearRect(0,0,W,H);hx.clearRect(0,0,W,H);bx.clearRect(0,0,W,H);const c=col();lx.fillStyle=c;lx.strokeStyle=c;
    /* black glass: each drop dark and clear at its heart with an oil-slick rim whose hue drifts across the strip and in time */
    const tt=performance.now()/1000;const drop2=(x,y,r,hu,up)=>{if(r<.5)return;const g=lx.createRadialGradient(x-r*.35,y-r*.35,r*.05,x,y,r);
      g.addColorStop(0,`hsla(${hu},${70+20*up}%,${18+30*up}%,.95)`);g.addColorStop(.55,`hsla(${hu},80%,${10+16*up}%,.95)`);g.addColorStop(.84,`hsla(${(hu+10)%360},85%,${48+18*up}%,.85)`);g.addColorStop(1,`hsla(${(hu+28)%360},90%,${66+14*up}%,.95)`);
      lx.fillStyle=g;lx.beginPath();lx.arc(x,y,r,0,7);lx.fill()};const drop=(x,y,r)=>{if(r<.5)return;const SH=window.STONEHUE&&STONEHUE(),hu=SH==null?(x/W*220+tt*14)%360:(SH+Math.sin(x/W*4+tt*.7)*18+360)%360,g=lx.createRadialGradient(x-r*.35,y-r*.35,r*.05,x,y,r);
      g.addColorStop(0,'rgba(16,14,24,.88)');g.addColorStop(.62,'rgba(6,6,12,.9)');g.addColorStop(.86,`hsla(${hu},70%,62%,.75)`);g.addColorStop(1,`hsla(${(hu+(SH==null?70:24))%360},80%,72%,.9)`);
      lx.fillStyle=g;lx.beginPath();lx.arc(x,y,r,0,7);lx.fill()};let m=.02;for(let i=0;i<bl.length;i++)m=Math.max(m,Math.abs(bl[i]),Math.abs(br[i]));
    const path=[];
    if(view===0){/* the waveform, eased frame to frame so it moves like something thick */
      let z=0;for(let i=1;i<bl.length/2;i++)if(bl[i-1]<0&&bl[i]>=0){z=i;break}const n=sm.length;
      for(let k=0;k<n;k++){const v=bl[z+Math.floor(k*(bl.length/2-1)/n)]/m;sm[k]+=(v-sm[k])*.22;const x=(k+.5)*W/n,y=H/2-sm[k]*H*.36,body=Math.pow(Math.sin(Math.PI*(k+.5)/n),.7);path.push([x,y]);drop(x,y,(1.2+body*3.4+Math.abs(sm[k])*1.6)*d)}}
    else if(view===1){/* the spectrum from 30 Hz to 3 kHz on a log scale, as molten columns rising out of a pool */
      (heard?PROOFOUT.l:t.l).getFloatFrequencyData(fq);const n=40,sr=A.ctx.sampleRate,bin=sr/t.l.fftSize;{const g=lx.createLinearGradient(0,0,W,0);g.addColorStop(0,'rgba(8,8,14,.9)');g.addColorStop(.5,`hsla(${window.STONEHUE&&STONEHUE()!=null?STONEHUE():(tt*14)%360},60%,55%,.55)`);g.addColorStop(1,'rgba(8,8,14,.9)');lx.fillStyle=g;lx.fillRect(0,H-5*d,W,5*d)}
      for(let k=0;k<n;k++){const f=30*Math.pow(100,k/(n-1)),i=Math.min(fq.length-1,Math.round(f/bin));const db=Math.max(fq[i],fq[Math.max(0,i-1)],fq[Math.min(fq.length-1,i+1)]);
        const v=Math.max(0,Math.min(1,(db+95)/70));sm[k]+=(v-sm[k])*.2;const x=(k+.5)*W/n,base=H-5*d,top=base-sm[k]*(H-12*d),SH=window.STONEHUE&&STONEHUE(),hu=SH==null?(k/n*200+tt*14)%360:(SH+(k/n-.5)*40+360)%360;
        /* behind: a soft glow up each column and its reflection in the pool */
        if(sm[k]>.04){const cw=W/n*.9,g=bx.createLinearGradient(0,base,0,top-6*d);g.addColorStop(0,`hsla(${hu},85%,40%,.5)`);g.addColorStop(.7,`hsla(${(hu+18)%360},90%,55%,.28)`);g.addColorStop(1,`hsla(${(hu+28)%360},90%,65%,0)`);bx.fillStyle=g;bx.fillRect(x-cw/2,top-6*d,cw,base-top+6*d);
          const rg=bx.createLinearGradient(0,base,0,H);rg.addColorStop(0,`hsla(${hu},85%,55%,${(.35*sm[k]).toFixed(3)})`);rg.addColorStop(1,`hsla(${hu},85%,55%,0)`);bx.fillStyle=rg;bx.fillRect(x-cw/2,base,cw,H-base)}
        for(let y=base;y>top;y-=4*d)drop2(x,y,2.4*d,hu,(base-y)/(H-12*d));if(sm[k]>.04){drop2(x,top,3.4*d,hu,1);path.push([x,top])}}}
    else if(view===2){/* left ear across, right ear up: the figure the two tones draw together */
      const k=H*.42/m;for(let i=0;i<1024;i+=6){const x=W/2+bl[i]*k,y=H/2-br[i]*k;path.push([x,y]);drop(x,y,2.4*d)}}
    else if(view===3){/* the pair summed: two tones a beat apart rise and fall together at exactly the beat rate */
      let s=0;for(let i=bl.length-480;i<bl.length;i++){const v=(bl[i]+br[i])*.5;s+=v*v}const rms=Math.sqrt(s/480)/m;env+=(rms-env)*.35;
      const r=(H*.12+env*H*.32);drop(W/2,H/2,r);drop(W/2-r*1.25,H/2+r*.35,r*.28*env);drop(W/2+r*1.3,H/2-r*.25,r*.22*env);path.push([W/2-r*.45,H/2-r*.55]);
      hx.fillStyle='rgba(255,255,255,.55)';hx.font=(10*d)+'px Michroma';hx.textAlign='right';hx.fillText((S.beat||0).toFixed(2)+' Hz',W-8*d,H-8*d)}
    else if(view===4&&window.FORGED){const k=H*.9/176;FORGED.pts.forEach(p=>{const x=W/2+p[0]*k,y=H/2+p[1]*k;path.push([x,y]);drop(x,y,2.6*d)})}
    /* the highlight: a thin bright line riding just above the liquid */
    /* starlight: a few faint points drifting inside the liquid, each twinkling on its own */
    if(path.length){for(let j=0;j<7;j++){const p=path[(j*37+Math.floor(tt*2))%path.length],tw=.5+.5*Math.sin(tt*3+j*1.7);hx.fillStyle=`rgba(255,255,255,${(.12+.5*tw*tw).toFixed(2)})`;hx.beginPath();hx.arc(p[0]+Math.sin(j*9)*2*d,p[1]+Math.cos(j*7)*2*d,(.5+tw*.9)*d,0,7);hx.fill()}}
    if(path.length>1&&view!==3){hx.strokeStyle='rgba(255,255,255,.28)';hx.lineWidth=1*d;hx.beginPath();path.forEach((p,i)=>i?hx.lineTo(p[0],p[1]-1.6*d):hx.moveTo(p[0],p[1]-1.6*d));hx.stroke()}
    else if(view===3&&path.length){hx.fillStyle='rgba(255,255,255,.5)';hx.beginPath();hx.ellipse(path[0][0],path[0][1],5*d,2.6*d,-.5,0,7);hx.fill()}
    hx.fillStyle='rgba(255,255,255,.4)';hx.font=(8.5*d)+'px Michroma';hx.textAlign='left';hx.fillText(VIEWS[view]+(heard?' · the music':''),8*d,12*d)};
  requestAnimationFrame(loop)}}

/* ================= BLACK ALTAR: the Black Magic stone's own voice =================
   Thick and low: two saws a tritone apart (the devil's interval) over a square an octave down and a sub, through a dark
   'oo' to 'oh' vowel, a slow throb and a little breath. Built in this instrument's own recipe format, levelled by measurement. */
{/* rebuilt as a dark hoover: the 1991 rave sound, a thick stack of
     detuned saws chorused wide over a saw an octave down, each note swooping up into pitch; the top rolled off so it menaces
     rather than screams */
  VOX.push({n:'black altar',fam:'ascension realms',oct:-1,osc:[['sawtooth',1,0,.7],['sawtooth',1,14,.5],['sawtooth',1,-14,.5],['sawtooth',.5,0,.5]],uni:4,spread:22,sub:.5,
    lp:[4,1.1,.8,1.2],vib:[5.5,.006,.4],a:.02,peak:.5,r:.9,trim:.666,swoop:[-520,.18]});
  VOICES.push('black altar')}

/* ================= BLACK MASS: the Black Magic stone's keys =================
   The hoover sat at 115 to 230 Hz, under the stone's own drones and rumble, so a note added only 1 to 2 dB and was lost.
   This follows GOD's rule for keys (docs/knowledge/sound-recipes/signature-keys.md): the melody plays from middle C up,
   above the low sounds. A black-mass church organ, as in GOD: drawbar ranks (16', 8', 5 1/3', 4', 2 2/3', 2', 1 3/5', 1')
   each a few cents off, a breath of chiff on the attack, a slow vibrato. Levelled by measurement. */
VOX.push({n:'black mass',fam:'ascension realms',osc:[['sine',.5,-3,.32],['sine',1,0,.8],['triangle',1,5,.22],['sine',1.5,-2,.2],['sine',2,3,.42],['sine',3,-4,.2],['sine',4,2,.16],['sine',5,-3,.06],['sine',8,4,.04]],
  uni:2,spread:7,noise:[[3,2.2,.05,.14]],vib:[5.2,.0022,.7],a:.16,peak:.42,r:2.2,trim:.45});
VOICES.push('black mass');

/* ================= REALM KEYS ABOVE THEIR STONES =================
   Each stone was measured with its own realm keys, band by band (40 Hz to 5 kHz), the stone alone against a held triad alone.
   Opal keys over Dream clear the stone by about 17 dB in their best band; these cleared it by 0 to 10. The low ones move up
   into the open middle, as GOD's keys rule says (melody from middle C up); the airy ones come up 3 to 6 dB, so each now clears
   its stone by 12 dB or more. Dragon throat sat two octaves down (63 to 72 Hz), inside the Dragon and Heat drones. */
{const V=n=>VOX.find(v=>v.n===n);
  Object.assign(V('dragon throat')||{},{oct:-1,trim:.5});
  /* Heat's own throat: Heat is the loudest stone (0.100 RMS at the output against Dragon's 0.068),
     so its keys are the dragon throat 3.5 dB up, and stones are never turned down */
  {const dt=V('dragon throat');if(dt){VOX.push(Object.assign({},dt,{n:'ember throat',trim:(dt.trim||1)*1.5}));VOICES.push('ember throat')}}
  /* Blood's own heart strings, 3 dB up: settled, the Blood stone sits near 0.10 RMS and
     heart strings cleared it by only 10.8 dB in their best band; Animal keeps the original */
  {const hs=V('heart strings');if(hs){VOX.push(Object.assign({},hs,{n:'blood strings',trim:(hs.trim||1)*1.41}));VOICES.push('blood strings')}}
  Object.assign(V('star pad')||{},{a:1.1,trim:1.9});
  /* Breath's keys an octave lower: on Breath's tetractys scale the top key reached 4.4 kHz; now 272 Hz to 2.2 kHz, 1% above 3.5 kHz in a triad (was 3.3%), still 18 dB clear of the stone */
  Object.assign(V('cloud flute')||{},{trim:.82,oct:0});
  Object.assign(V('velvet sigh')||{},{trim:.8});
  Object.assign(V('ash organ')||{},{oct:0,trim:.6});
  Object.assign(V('sun brass')||{},{trim:.8})}

/* ================= SERAPH: Celestial's keys =================
   Star pad swelled in over two seconds and never spoke as a note. Seraph is plucked like a harp and rings on as a soft sung tone,
   with a slow shimmer of two strings a breath apart, so a melody reads over the choirs. Levelled by measurement. */
VOX.push({n:'seraph',fam:'ascension realms',osc:[['triangle',1,0,.8],['sine',2,3,.3],['sawtooth',1,-5,.1],['sine',3,0,.05]],uni:2,spread:6,
  lp:[4,.6,2.2,.6],parts:[[1,.35,4],[2,.12,2.5]],beat:.35,vib:[5,.003,1.1],a:.008,d:2.4,s:.38,peak:.42,r:3,trim:.9});
VOICES.push('seraph');

/* ================= POSSESS, DARKER AND MODERN =================
   Instead of wandering at random, the machine plays like a dark track: a short motif in the low register, repeated with
   small changes, locked to a slow tempo taken from the beat (folded into 68 to 96 a minute), with rests, long held notes
   and now and then a low two-note chord. It plays whatever voice is on the keys. */
{const MOT=[[0,null,2,1,0,null,-1,0],[0,0,3,2,null,1,0,null],[0,4,3,null,2,1,null,0],[0,null,-1,0,2,null,1,null],[0,1,0,null,3,null,2,1]];
  let mot=MOT[0],step=0,bar=0,base=2;
  const bpm=()=>{let b=(S.beat||6)*60;while(b>96)b/=2;while(b<68)b*=2;return b};
  possessStep=function(){if(!possess)return;const st=60/bpm()/2*1000;/* eighth notes */
    if(step===0){if(bar%4===0){mot=MOT[Math.random()*MOT.length|0];base=[0,2,7][Math.random()*3|0]}if(bar%4===3&&Math.random()<.6){/* a low held chord to close the phrase */
        const id='pc'+performance.now(),a=base,b=clamp(base+(Math.random()<.5?3:4),0,14);noteOn(id+'a',a,.6);noteOn(id+'b',b,.5);setTimeout(()=>{noteOff(id+'a',a);noteOff(id+'b',b)},st*8*.95);
        bar++;possess=setTimeout(possessStep,st*8);return}}
    let d=mot[step];if(d!=null&&Math.random()<.12)d+=Math.random()<.5?1:-1;/* a small change now and then */
    if(d!=null){const i=clamp(base+d,0,14),id='pp'+performance.now();let len=1;while(step+len<8&&mot[step+len]===null&&len<3)len++;
      noteOn(id,i,.62);setTimeout(()=>noteOff(id,i),st*len*.92)}
    step=(step+1)%8;if(step===0)bar++;possess=setTimeout(possessStep,st)}}

/* the hoover's swoop: a voice with swoop:[cents,seconds] slides up into each note from below */
{const on0=noteOn;noteOn=function(id,i,vel){const r=on0.apply(this,arguments);try{const V=VOX[S.voice],h=held[id];if(V&&V.swoop&&h&&h.os&&A.ctx){const t=A.ctx.currentTime,[c,d]=V.swoop;
    h.os.forEach(o=>{if(o&&o.detune){const v=o.detune.value;o.detune.cancelScheduledValues(t);o.detune.setValueAtTime(v+c,t);o.detune.linearRampToValueAtTime(v,t+d)}})}}catch(_){}return r}}

/* ================= REALMS, PART ONE: Black Magic, Blood, Dragon =================
   Pressing one of these stones sets the board to its realm: the carrier moves to the realm's own tone, the keys to its mode,
   the screen's two accent colours to its colours, and its groove waits on a button at the top of the stone panel. A switch
   in the soundbar ('realms') turns this off, so a stone then only plays its sounds. Choosing a state brings its own colours back.
   Tones: Black Magic 66 Hz (an octave over its 33 Hz floor), Blood 144.72 Hz (Cousto's Mars), Dragon 126.22 Hz (Cousto's Sun). */
{const RLM={magic:{fc:66,tun:'phrygian',a:'#1a1418',b:'#b0303f',groove:'witch',gn:'the coven'},
    blood:{fc:144.72,tun:'phrygian',a:'#3a0008',b:'#e01b3c',groove:'phonk',gn:'the bloodline'},
    dragon:{fc:126.22,tun:'minor pentatonic',a:'#3a1606',b:'#ff8a2a',groove:'step',gn:'the dragon walks'}};
  let on=false,touch=true;try{on=localStorage.getItem('bd-realms')==='1';touch=localStorage.getItem('bd-touch')!=='0'}catch(_){}/* realms start off: each state keeps its own tone until someone turns realms on */
  window.REALMS={get on(){return on},data:RLM};
  const root=document.documentElement,stateCols=()=>{const c=STATES[S.state].cols;root.style.setProperty('--a',c[0]);root.style.setProperty('--b',c[2])};
  const enter=id=>{const R=RLM[id];if(!R||!on)return;S.fc=R.fc;const ti=TUN.findIndex(t=>t[0]===R.tun);if(ti>=0)tun=ti;applyAll();paintKnobs();if(typeof paintDial==='function')paintDial();
    const v=document.getElementById('vox');if(v&&v._sync)v._sync();root.style.setProperty('--a',R.a);root.style.setProperty('--b',R.b)};
  $('#stones').addEventListener('click',e=>{const b=e.target.closest('.stone');if(!b)return;setTimeout(()=>{if(ENV===b.dataset.id&&RLM[ENV])enter(ENV);else if(!ENV||!RLM[ENV])stateCols()},0)});
  document.querySelectorAll('.st').forEach(b=>b.addEventListener('click',()=>setTimeout(()=>{if(ENV&&RLM[ENV]&&on&&document.querySelector('.st.on')){/* a state chosen inside a realm takes the screen back to the state's colours */stateCols()}},0)));
  /* the realm's groove, on a button at the top of the stone panel */
  /* every stone's groove (2026-12-04): the realm stones' own, or the stone groove; on Universe it sits under the pads, so Umbra stays on top */
  const gFor=id=>RLM[id]||(window.STONEGR||{})[id];
  const gBtn=()=>{const p=document.getElementById('pads'),R=ENV&&gFor(ENV);if(!p)return;let b=p.querySelector('.rlmG');if(!R){if(b)b.remove();return}
    if(!b){b=document.createElement('button');b.className='vb rlmG';if(ENV==='universe'){b.style.cssText='width:100%;margin:8px 0 2px';p.append(b)}else{b.style.cssText='width:100%;margin:2px 0 8px';p.prepend(b)}
      b.onclick=e=>{e.stopPropagation();const R2=gFor(ENV);if(!R2||!window.GROOVE)return;if(GROOVE.G.cur&&GROOVE.G.cur[0]===R2.groove){GROOVE.stop();say('groove off')}else GROOVE.play(R2.groove);gBtn()}}
    const lit=!!(window.GROOVE&&GROOVE.G.cur&&GROOVE.G.cur[0]===R.groove),tx=(lit?'stop':'play')+' · '+R.gn;if(b.textContent!==tx)b.textContent=tx;b.classList.toggle('on',lit)};
  EVERY('realms, part one · gBtn',700,gBtn);
  new MutationObserver(()=>gBtn()).observe(document.getElementById('pads'),{childList:true});gBtn();
  /* switches in the soundbar */
  const sw=(label,get,set)=>{const b=document.createElement('button');b.className='pill';const p=()=>{b.textContent=label+': '+(get()?'on':'off');b.classList.toggle('on',get())};b.onclick=e=>{e.stopPropagation();set(!get());p()};p();return b};
  const addSw=()=>{const g=document.querySelector('#gSound .grpGrid');if(!g||g.querySelector('.rlmSw'))return !!g;
    const r=sw('realms',()=>on,v=>{on=v;try{localStorage.setItem('bd-realms',v?'1':'0')}catch(_){}say('realms · '+(v?'a stone sets the board':'stones only play their sounds'))});r.classList.add('rlmSw');
    const t=sw('touch sounds',()=>touch,v=>{touch=v;try{localStorage.setItem('bd-touch',v?'1':'0')}catch(_){}say('touch sounds · '+(v?'on':'off'))});g.append(r,t);return true};
  const w=setInterval(()=>{if(addSw())clearInterval(w)},400);

  /* ---------- touch: the picture answers in the realm's own sound ---------- */
  let bus=null;const out=()=>{if(!bus&&A.ctx){bus=gn(A.ctx,1);bus.connect(A.master)}return bus};
  const noise=(type,t,d)=>{const s=A.ctx.createBufferSource();s.buffer=NB[type]||NB.white;s.loop=true;s.start(t,Math.random()*2,d);return s};
  const TAP={
    blood:(t)=>{const c=A.ctx,o=c.createOscillator(),g=gn(c,0);o.frequency.setValueAtTime(260,t);o.frequency.exponentialRampToValueAtTime(70,t+.18);env2(g,t,.006,.22,.12);o.connect(g).connect(out());o.start(t);o.stop(t+.5);
      const n=noise('pink',t,.2),f=bq(c,'lowpass',900,.7),g2=gn(c,0);env2(g2,t,.004,.06,.04);n.connect(f).connect(g2).connect(out())},
    dragon:(t)=>{const c=A.ctx;for(let i=0;i<3;i++){const tt=t+i*.04+Math.random()*.03,n=noise('white',tt,.06),f=bq(c,'bandpass',900+Math.random()*700,1.2),g=gn(c,0);env2(g,tt,.004,.07,.015);n.connect(f).connect(g).connect(out())}
      const n=noise('brown',t,.8),f=bq(c,'lowpass',300,.7),g=gn(c,0);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16,t+.2);g.gain.linearRampToValueAtTime(0,t+.6);n.connect(f).connect(g).connect(out())},
    magic:(t)=>{const c=A.ctx,f=bq(c,'lowpass',420,1.5),g=gn(c,0);[132,132*1.41421356].forEach(fr=>{const o=c.createOscillator();o.type='sawtooth';o.frequency.value=fr;o.connect(f);o.start(t);o.stop(t+.5)});
      /* backwards: it swells in and stops short */g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09,t+.36);g.gain.linearRampToValueAtTime(0,t+.4);f.connect(g).connect(out())}};
  const TICK={blood:t=>{const c=A.ctx,o=c.createOscillator(),g=gn(c,0);o.frequency.setValueAtTime(700,t);o.frequency.exponentialRampToValueAtTime(330,t+.06);env2(g,t,.004,.03,.04);o.connect(g).connect(out());o.start(t);o.stop(t+.2)},
    dragon:t=>{const c=A.ctx,n=noise('white',t,.05),f=bq(c,'bandpass',1100,1.4),g=gn(c,0);env2(g,t,.004,.04,.012);n.connect(f).connect(g).connect(out())},
    magic:t=>{const c=A.ctx,o=c.createOscillator(),g=gn(c,0);o.frequency.value=120;env2(g,t,.01,.035,.06);o.connect(g).connect(out());o.start(t);o.stop(t+.3)}};
  function env2(g,t,a,lv,d){g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(lv,t+a);g.gain.setTargetAtTime(0,t+a,d)}
  const BG='button,input,select,label,a,.knob,.stone,.pad,.drawer,#dial,#monad,#keys,.st,#proof,#knobs,#pads,#stones,.ktabs,#keysBar,#live,.top,#cymBar,#tabs,.sideTab,#lightGate,#gate,.pnX,#shellL,#shellR,#vxBox,#visDock,#gVision';
  const realm=()=>touch&&A.ctx&&ENV&&TAP[ENV]?ENV:null;
  let drag=null;
  document.addEventListener('pointerdown',e=>{const r=realm();if(!r||e.target.closest(BG))return;const c=A.ctx,t=c.currentTime;TAP[r](t);
    /* a drag: a swirl that rises as you move up the screen and grows with speed */
    const n=noise(r==='dragon'?'brown':'pink',t,600),f=bq(c,r==='dragon'?'lowpass':'bandpass',400,r==='blood'?4:r==='magic'?6:.8),g=gn(c,0);n.connect(f).connect(g).connect(out());
    let f2=null;if(r==='magic'){f2=bq(c,'bandpass',800,6);n.connect(f2).connect(g)}
    drag={n,f,f2,g,x:e.clientX,y:e.clientY,r}},true);
  document.addEventListener('pointermove',e=>{if(!drag)return;const c=A.ctx,t=c.currentTime,dx=e.clientX-drag.x,dy=e.clientY-drag.y,sp=Math.hypot(dx,dy);drag.x=e.clientX;drag.y=e.clientY;
    const up=1-e.clientY/innerHeight,base=drag.r==='dragon'?150+up*700:drag.r==='blood'?180+up*900:300+up*500;drag.f.frequency.setTargetAtTime(base,t,.05);if(drag.f2)drag.f2.frequency.setTargetAtTime(base*2,t,.05);
    drag.g.gain.setTargetAtTime(Math.min(drag.r==='dragon'?.2:.14,sp*.004),t,.05);drag.g.gain.setTargetAtTime(0,t+.12,.25)},true);
  const end=()=>{if(!drag)return;const t=A.ctx.currentTime;holdP(drag.g.gain,t);drag.g.gain.setTargetAtTime(0,t,.2);const n=drag.n;setTimeout(()=>{try{n.stop()}catch(_){}},1200);drag=null};
  document.addEventListener('pointerup',end,true);document.addEventListener('pointercancel',end,true);
  /* buttons: a very soft touch of the realm on every press, except the visualizer's own controls */
  document.addEventListener('click',e=>{const r=realm();if(r&&e.target.closest('button')&&!e.target.closest('#vxBox,#visDock,#gVision,#bHide'))TICK[r](A.ctx.currentTime)},true)}

/* ================= THE DIALS, TIDIED =================
   Readouts in real units while a dial turns: the carrier in hertz, attack and release as how much longer or shorter than the
   voice's own (×0.25 to ×4), everything else out of a hundred. The effect dial works the transmute machine, so it dims when
   no machine is running and says so if turned. The dial tab buttons are slimmer, so the dial area keeps its old height. */
{const css=document.createElement('style');css.textContent='@media (min-width:1001px) and (pointer:fine){.deck>.rside{display:none!important}#core{padding-top:36px;box-sizing:border-box}#stones{gap:4px 6px!important}#stones .stone{height:21px!important;font-size:10px!important;letter-spacing:.06em!important}#knobs .knob span{font-size:10px!important}#pads button{font-size:10px!important}.ktabs .pill,.ktabs button{height:28px!important;min-height:0!important;padding-top:4px!important;padding-bottom:4px!important;padding-left:6px!important;padding-right:6px!important;line-height:1.1}}.knob.kDim{opacity:.42}';document.head.appendChild(css);
  const txt=k=>k==='car'?S.fc.toFixed(1)+' Hz':(k==='att'||k==='rel')?'×'+Math.pow(2,(S[k]-.5)*4).toFixed(2):String(Math.round((S[k]||0)*100));
  const kn=document.getElementById('knobs');
  const read=e=>{const k=e.target.closest('.knob');if(!k)return;const i=[...kn.querySelectorAll('.knob')].filter(x=>!x.dataset.k).indexOf(k);
    const ent=Object.entries(knobEls).find(([,el])=>el===k);if(!ent)return;const key=ent[0],lab=KN.find(x=>x[0]===key)[1];
    requestAnimationFrame(()=>{if(key==='vision'&&!(window.TRANS&&TRANS.on))say('effect works the transmute machine · turn the transmute dial first');else say(`${lab} · ${txt(key)}`)})};
  kn.addEventListener('pointermove',e=>{if(e.buttons)read(e)});kn.addEventListener('keydown',read);
  }

/* ================= A SMALL DREAM BUTTON BY THE DIALS =================
   The Dream spells left the soundbar (its Dream tab and the 'dream spells' button in More). One small button in the empty
   space beside the sound dials opens the full Dream page: spell, level and drift, its sound, and whether it sets the board.
   It is lit while a spell plays. */
{const css=document.createElement('style');css.textContent='#bDreamSp{display:none!important}#gSound #bBank,#gSound #bMixer{display:none!important}#knobs .dreamBtn{grid-column:5/7;grid-row:2;align-self:center;justify-self:center;min-height:30px;padding:4px 18px;font-size:11px;letter-spacing:.14em}#knobs[data-b=v] .dreamBtn{display:none}';document.head.appendChild(css);
  const w=setInterval(()=>{const kn=document.getElementById('knobs'),src=document.getElementById('bDreamSp');if(!kn||!src||!window.DREAMSP)return;clearInterval(w);
    const b=document.createElement('button');b.className='pill dreamBtn';b.textContent='dream';b.title="The Dream spells: chords that play themselves, from Black Dragon: Ascension";kn.appendChild(b);
    b.onclick=e=>{e.stopPropagation();src.onclick(e)};
    EVERY('a small dream button by the dials',600,()=>b.classList.toggle('on',DREAMSP.cur>=0))},300)}
/* the Dreamachine's history is written in only when its room opens, so the page's own text begins with the instrument */
{const H='In 1958 Brion Gysin closed his eyes on a bus to Marseille as the sun flickered through a row of trees, and saw blazing colours and patterns. With Ian Sommerville he built the Dreamachine: a slotted cylinder turning around a lamp, watched with the eyes shut. In 2021 Reeder\'s Ganzflicker brought it to the screen, and many who watch at about ten flickers a second see shapes, faces and scenes of their own. Close your eyes, face the screen, and let it come.';
  const d=document.getElementById('dream'),h=document.getElementById('dmHist');
  if(d&&h){const fill=()=>{if(!d.hidden&&!h.textContent)h.textContent=H};new MutationObserver(fill).observe(d,{attributes:true,attributeFilter:['hidden']});fill()}}
/* the Proof's waiting line goes once the sound is running */
{const w=setInterval(()=>{if(!A.ctx||A.ctx.state!=='running')return;const e=document.getElementById('proofWait');if(e)e.remove();clearInterval(w)},400)}

/* ================= EACH STONE ITS OWN SCALE AND ROOM =================
   Pressing a stone sets the keys' scale and the reverb room to that stone's own, as pressing it already sets its keys voice.
   Never at start-up, reset or presets; with realms on, a realm's own scale wins. Both can still be changed by hand after. */
{const SST={dream:['just major','hall'],/* was overtones: its 11th and 13th harmonics made chords and Dream's own pads sound wrong */nature:['just major','hall'],blood:['phrygian','chamber'],breath:['tetractys','chamber'],magnetism:['siamese 7','hall'],
    heat:['minor pentatonic','hall'],wet:['hirajoshi','cave'],universe:['timaeus','hall'],lust:['miyako-bushi','chamber'],celestial:['pythagorean','cathedral'],
    animal:['dorian','chamber'],dragon:['pythagorean','cave'],freeze:['phi spiral','hall'],
    magic:['phrygian','cathedral'],wyrm:['phrygian','cave'],sand:['double harmonic','hall']};
  window.STONESET=SST;
  /* reset and silence go back to the hall, as the board starts */
  const rr=resetAll;resetAll=function(){const r=rr.apply(this,arguments);S.room='hall';if(A.ctx&&A.setRoom&&(!A.room||A.room.id!=='hall'))A.setRoom('hall');return r};
  $('#stones').addEventListener('click',e=>{const b=e.target.closest('.stone');if(!b)return;setTimeout(()=>{const id=b.dataset.id,m=SST[id];if(ENV!==id||!m)return;
    const said=[];const realm=window.REALMS&&REALMS.on&&REALMS.data&&REALMS.data[id];
    if(!realm){const ti=TUN.findIndex(t=>t[0]===m[0]);if(ti>=0&&ti!==tun){tun=ti;const vx=$('#vox');if(vx&&vx._sync)vx._sync();said.push('scale: '+m[0])}}
    if(A.ctx&&A.setRoom&&(S.room||'hall')!==m[1]){S.room=m[1];A.setRoom(m[1]);const rb=$('#bRoom');if(rb&&rb._label)rb._label();said.push('room: '+((A.ROOMS&&A.ROOMS[m[1]]||{}).n||m[1]))}
    if(said.length)setTimeout(()=>say(ENVS.find(x=>x.id===id).n.toLowerCase()+' · '+said.join(' · ')),900)},30)})}

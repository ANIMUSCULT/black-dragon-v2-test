/* Black Dragon II · 15-key-dials.js: the key dials, the phone slimmed, hidden buttons, the Proof and Theta size.
   A plain script, loaded after 14-songs.js; every file shares one global scope (see js/README.md). */

/* ================= THE KEY DIALS =================
   'sound dials' become 'ambiance dials' (the sound around the keys: beat, body, air, whisper, space, echo, root), and a third
   tab, 'key dials', holds the keys' own: keys (level, MIX.keys), attack, length (S.rel), notes (one note, chords, magic:
   CHORDS.mode, the same as the bar's pill), oscillation (a slow swell at the beat, halved until it is 8 Hz or less), space and
   echo (the keys' own sends into the board's room and echo), and the octave. 'dream' moved to the keys bar beside 'one note'
   (the dial-row placer above). Space and echo sit at .5 = as made: on V2's voice bus (A.vOut, every recipe voice, Ascension's
   voice copy, undine, lodestone, sitar, hourglass) the sends are 2x the dial; on the Ascension key engine (A.ascOut) above .5
   adds a send and below .5 turns its own space and echo down. Oscillation starts at 0 (as made). Reset puts all three back;
   they are kept in localStorage 'bd-keydials'. */
{const $i=id=>document.getElementById(id),KEY='bd-keydials',DEF={space:.5,echo:.5,osc:0,tone:1};
  const KD=Object.assign({},DEF);try{const o=JSON.parse(localStorage.getItem(KEY)||'{}');['space','echo','osc','tone'].forEach(k=>{if(typeof o[k]==='number')KD[k]=clamp(o[k],0,1)})}catch(_){}
  const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(KD))}catch(_){}};
  const rate=()=>{let r=(typeof S!=='undefined'&&S.beat)||6;while(r>8)r/=2;while(r<.25)r*=2;return r};
  let N=null;
  const ascP=()=>{if(typeof A==='undefined'||!A.asc)return;A.asc.port.postMessage({t:'setMany',v:{space:S.space*Math.min(1,KD.space*2),echo:.18*Math.min(1,KD.echo*2)}})};
  const apply=()=>{if(!N)return;const t=A.ctx.currentTime,at=(p,v)=>p.setTargetAtTime(v,t,.05);
    at(N.sv.gain,KD.space*2);at(N.ev.gain,KD.echo*2);at(N.sa.gain,Math.max(0,KD.space-.5)*2);at(N.ea.gain,Math.max(0,KD.echo-.5)*2);at(N.dep.gain,KD.osc*.4);const f=hz();[N.lv1,N.lv2,N.la1,N.la2].forEach(b=>at(b.frequency,f));ascP()};
  /* tone: two gentle lowpass stages on both key paths; full is as made (20 kHz), down to 260 Hz */
  const hz=()=>260*Math.pow(20000/260,KD.tone);
  const lp=c=>{const b=c.createBiquadFilter();b.type='lowpass';b.Q.value=.55;b.frequency.value=hz();b.channelCount=2;b.channelCountMode='explicit';return b};
  const wire=()=>{if(typeof A==='undefined'||!A.ctx||!A.vOut||!A.vSway||!A.verb||!A.echoIn)return;const c=A.ctx;
    if(!N){N={sv:c.createGain(),ev:c.createGain(),sa:c.createGain(),ea:c.createGain(),ta:c.createGain(),dep:c.createGain(),lfo:c.createOscillator(),asc:null,lv1:lp(c),lv2:lp(c),la1:lp(c),la2:lp(c)};
      try{A.vSway.disconnect(A.vOut)}catch(_){}A.vSway.connect(N.lv1).connect(N.lv2).connect(A.vOut);N.la1.connect(N.la2).connect(N.ta);
      [N.sv,N.ev,N.sa,N.ea,N.ta].forEach(n=>{n.channelCount=2;n.channelCountMode='explicit'});
      try{A.vOut.disconnect(A.verb)}catch(_){}try{A.vOut.disconnect(A.echoIn)}catch(_){}
      A.vOut.connect(N.sv);N.sv.connect(A.verb);A.vOut.connect(N.ev);N.ev.connect(A.echoIn);
      N.ta.gain.value=1;N.ta.connect(A.master);N.ta.connect(N.sa);N.sa.connect(A.verb);N.ta.connect(N.ea);N.ea.connect(A.echoIn);N.sa.gain.value=0;N.ea.gain.value=0;
      N.lfo.frequency.value=rate();N.dep.gain.value=0;N.lfo.connect(N.dep);N.dep.connect(A.vSway.gain);N.dep.connect(N.ta.gain);N.lfo.start();apply()}
    if(A.ascOut&&N.asc!==A.ascOut){try{A.ascOut.disconnect(A.master)}catch(_){}A.ascOut.connect(N.la1);N.asc=A.ascOut;ascP()}
    N.lfo.frequency.setTargetAtTime(rate(),c.currentTime,.3)};
  EVERY('the key dials · wire',500,wire);
  /* the Ascension engine sets its own space on every note: put the keys' share back after it */
  {const on=noteOn;noteOn=function(){const r=on.apply(this,arguments);if(KD.space<.5||KD.echo<.5)setTimeout(ascP,0);return r}}
  const MODES=['one note','chords','magic'];
  const mk=(label,aria,get,set)=>{const d=document.createElement('div');d.className='knob';d.dataset.b='k';d.tabIndex=0;d.setAttribute('role','slider');d.setAttribute('aria-label',aria);d.innerHTML='<i></i><span>'+label+'</span>';
    const put=v=>{set(clamp(v,0,1));d.style.setProperty('--v',get())};
    let y0=null,v0=0;d.addEventListener('pointerdown',e=>{d.setPointerCapture(e.pointerId);y0=e.clientY;v0=get()});d.addEventListener('pointermove',e=>{if(y0!=null&&e.buttons)put(v0+(y0-e.clientY)/160)});
    ['pointerup','pointercancel','lostpointercapture'].forEach(t=>d.addEventListener(t,()=>{y0=null}));
    d.addEventListener('keydown',e=>{if(e.key==='ArrowUp'||e.key==='ArrowRight')put(get()+.04);if(e.key==='ArrowDown'||e.key==='ArrowLeft')put(get()-.04)});
    d._paint=()=>{if(y0==null)d.style.setProperty('--v',get())};d._paint();return d};
  const dials=[];
  const build=()=>{const kn=$i('knobs'),kt=document.querySelector('.ktabs'),lv=kn&&kn.querySelector('.knob[aria-label="keys level"]');
    if(!kn||!kt||!lv||typeof knobEls==='undefined'||!knobEls.att||!window.CHORDS){setTimeout(build,400);return}
    const sb=kt.querySelector('.pill[data-b=s]'),vb=kt.querySelector('.pill[data-b=v]');if(sb)sb.textContent='ambience';
    const kb=document.createElement('button');kb.className='pill';kb.dataset.b='k';kb.textContent='keys';kb.title='The keys\' own dials: level, attack, length, tone, notes, oscillation, space, echo, octave';
    kb.onclick=()=>{kn.dataset.b='k';document.querySelectorAll('.ktabs .pill').forEach(x=>x.classList.toggle('on',x===kb));say('keys · their dials')};
    (vb||sb).after(kb);
    /* the other two tabs also clear the new one */
    [sb,vb].forEach(b=>b&&b.addEventListener('click',()=>kb.classList.remove('on')));
    const nd=mk(MODES[CHORDS.mode],'notes: one note, chords or magic',()=>CHORDS.mode/2,v=>{const m=Math.round(v*2);if(m!==CHORDS.mode){CHORDS.mode=m;say('keys · '+MODES[m])}});
    const td=mk('tone','tone: turn down to darken the keys, full is as made',()=>KD.tone,v=>{KD.tone=v;apply();save()});
    const od=mk('oscillation','oscillation: the keys swell slowly at the beat',()=>KD.osc,v=>{KD.osc=v;apply();save()});
    const sd=mk('space','the keys\' own space',()=>KD.space,v=>{KD.space=v;apply();save()});
    const ed=mk('echo','the keys\' own echo',()=>KD.echo,v=>{KD.echo=v;apply();save()});
    dials.push(td,nd,od,sd,ed);
    lv.dataset.b='k';knobEls.att.dataset.b='k';knobEls.rel.dataset.b='k';
    {const s=knobEls.rel.querySelector('span');if(s)s.textContent='length'}
    const ref=$i('keyCtl');[lv,knobEls.att,knobEls.rel,td,nd,od,sd,ed].forEach(e=>ref&&ref.parentNode===kn?kn.insertBefore(e,ref):kn.appendChild(e));
    EVERY('the key dials',500,()=>{dials.forEach(d=>d._paint());const s=nd.querySelector('span');if(s&&s.textContent!==MODES[CHORDS.mode])s.textContent=MODES[CHORDS.mode]})};
  build();
  const css=document.createElement('style');css.textContent=`
  #knobs[data-b=s] .knob[data-b=k],#knobs[data-b=v] .knob[data-b=k],#knobs[data-b=k] .knob[data-b=s],#knobs[data-b=k] .knob[data-b=v]{display:none}
  #knobs:not([data-b=k])>#keyCtl{display:none!important}
  #knobs[data-b=k] .kmapBtn,#knobs[data-b=k] .dreamBtn{display:none}
  @media (min-width:1001px){#knobs[data-b=k]>#keyCtl{grid-column:2/4!important}}`;document.head.appendChild(css);
  {const rr=resetAll;resetAll=function(){const r=rr.apply(this,arguments);Object.assign(KD,DEF);save();apply();dials.forEach(d=>d._paint());return r}}
  window.KEYDIALS={KD,apply,N:()=>N}}

/* ================= THE PHONE, SLIMMED =================
   Phones only (MOBILE, set once; body.slim). On iPhone the picture and the sound share one process, so a heavy picture makes the
   sound crackle. Here:
   - nothing blurs what is behind it (no backdrop-filter anywhere): the Monad and the keys get a dark see-through fill instead;
   - the Monad's oil-slick film is still: no blur, no blending, no live updates (its loop in table.js skips phones); it turns
     slowly by transform only;
   - the hint glow pulses by opacity, not a shadow; the key sigil is drawn plainly, not blended;
   - a phone held upright plays the upright centre cut of each film (media/phone/, 406x720; setFilm in index.html); the stone glow loop is off and the Proof's
     sigil and the song gem draw thirty times a second (table.js and the gem block);
   - Possess is gone from the phone: its button and Vigil's switch are hidden, and if it is on it is turned off. */
{if(MOBILE){document.body.classList.add('slim');
  const css=document.createElement('style');css.textContent=`
  body.slim *,body.slim *::before,body.slim *::after{-webkit-backdrop-filter:none!important;backdrop-filter:none!important}
  body.slim #monad{background:radial-gradient(circle at 50% 42%,rgba(18,12,22,.42),rgba(6,4,9,.66) 62%,rgba(0,0,0,.82) 100%)!important}
  body.slim .monSwirl{filter:none!important;mix-blend-mode:normal!important;opacity:.2!important;animation:slimTurn 120s linear infinite!important;will-change:transform}
  @keyframes slimTurn{from{transform:rotate(0)}to{transform:rotate(360deg)}}
  body.slim .key:not(.on){background:linear-gradient(180deg,rgba(255,255,255,.1),rgba(255,255,255,.03)),rgba(10,7,14,.58)!important}
  body.slim .nudge,body.slim #tabs button.nudge{animation:slimHint 1.6s ease-in-out infinite!important}
  @keyframes slimHint{0%,100%{opacity:1}50%{opacity:.55}}
  body.slim #kSig{mix-blend-mode:normal!important}
  body.slim #bPossess,body.slim #vgMix .vgSw button[title^="A deep soundscape"]{display:none!important}`;document.head.appendChild(css);
  const off=()=>{if(window.POSSESS&&POSSESS.on){const b=document.getElementById('bPossess');if(b)b.click()}};setTimeout(off,1500);EVERY('the phone, slimmed · off',4000,off)}}

/* ================= THE DREAM BUTTON HIDDEN =================
   The small 'dream' button (keys bar on computers, the dial rows on phones) is hidden, not removed; delete this block to bring it back.
   The Dream spells still open from Vigil's mix panel. */
{const css=document.createElement('style');css.textContent='.dreamBtn{display:none!important}';document.head.appendChild(css)}

/* ================= THE PROOF AND THETA 10% SMALLER =================
   Computers outside Vigil. A transform, so nothing else on the board moves; the Proof's liquid line corrects for the scale. */
{const css=document.createElement('style');css.textContent='@media (min-width:1001px){body:not(.vigil) #proof{transform:scale(.9);transform-origin:top center}body:not(.vigil) #rdBox{transform:scale(.9);transform-origin:bottom center}}';document.head.appendChild(css)}

/* ================= THE KEY MAP BUTTON HIDDEN =================
   CSS only; delete this block to bring it back. */
{const css=document.createElement('style');css.textContent='#bKmap,.kmapBtn{display:none!important}';document.head.appendChild(css)}

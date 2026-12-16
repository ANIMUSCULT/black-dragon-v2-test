/* Black Dragon · 12-vigil-mixer-layout.js: the Vigil, body program films, the one mixer, the layout cleanup, the phone keys, cymatics and stone sounds under the Proof.
   A plain script, loaded after 11-fornax-midi-possess.js; every file shares one global scope (see js/README.md). */

/* ================= VIGIL: SET IT AND LET IT PLAY =================
   The second way in, chosen on the Fornax card ('take me to the vigil'), remembered for the next visit, switched any time
   from the pill in the top row. Same engine, same sounds, less on screen: the states with the measured tones under them,
   the Monad, the eighteen stones, the chosen stone's sounds and groove, and five sliders with the Dream spell, the tide,
   Possess and the light. The keys, the dials, the beat dial, the full Proof and the Session group stay in the instrument.
   After 20 seconds untouched every panel fades away and the Monad stays; a move or a touch brings them back. */
{const KEY='bd-mode';let on=false;try{on=localStorage.getItem(KEY)==='vigil'}catch(_){}
  const B=document.body,hud=document.getElementById('hud');
  /* the measured tones, one line under the states, copied from the Proof (which measures whether it shows or not) */
  const pr=document.createElement('div');pr.id='vgProof';pr.className='jelly';pr.title='Measured on the live tone channel, as in the Proof';
  const sl=document.getElementById('shellL');if(sl)sl.appendChild(pr);
  const paintPr=()=>{if(!on)return;const t=id=>(document.getElementById(id)||{}).textContent||'–',lk=document.getElementById('psL');
    pr.innerHTML=`<span>${t('lL')} <b>${t('mL')}</b></span><span>${t('lR')} <b>${t('mR')}</b></span><span>${t('lD')} <b>${t('mD')}</b> Hz</span><em>${lk&&lk.classList.contains('ok')?'measured · locked':'measured live'}</em>`};
  EVERY('vigil · paintPr',500,paintPr);
  /* the mix: five sliders, each one already in the instrument (the mixer's tones and world, the groove level, the Dream level, the space dial) */
  const MXV=[['tone','The beat tones and the healing tones',()=>MIX.tones,v=>{MIX.tones=v;applyMix();const m=document.querySelector('#mixer input[data-k=tones]');if(m)m.value=v}],
    ['environment','Every stone sound together',()=>MIX.world,v=>{MIX.world=v;applyMix();const m=document.querySelector('#mixer input[data-k=world]');if(m)m.value=v}],
    ['groove','The song',()=>window.SONG&&SONG.SG?SONG.SG.level:.85,v=>{if(window.SONG&&SONG.SG)SONG.vol(v-SONG.SG.level)}],
    ['dream','The Dream spell',()=>window.DREAMSP?DREAMSP.level:.5,v=>{if(window.DREAMSP)DREAMSP.setLevel(v)}],
    ['space','The room around everything',()=>S.space,v=>{S.space=v;applyAll();paintKnobs()}]];
  const SW=[['dream','The Dream spells: chords that play themselves',()=>window.DREAMSP&&DREAMSP.cur>=0,()=>{const b=document.getElementById('bDreamSp');if(b&&b.onclick)b.onclick({stopPropagation(){}})}],
    ['tide','A slow swell about once a minute',()=>$('#bTide').classList.contains('on'),()=>$('#bTide').click()],
    ['possess','A deep soundscape that grows by itself',()=>{const b=document.getElementById('bPossess');return !!(b&&b.classList.contains('on'))},()=>{const b=document.getElementById('bPossess');if(b)b.click()}],
    ['light','The Dreamachine: flicker for closed eyes',()=>{const d=document.getElementById('dream');return !!(d&&!d.hidden)},()=>{const b=document.getElementById('bDream');if(b)b.click()}]];
  const mx=document.createElement('section');mx.id='vgMix';mx.className='jelly';mx.setAttribute('aria-label','Vigil mix');
  mx.innerHTML='<div class="vgSw">'+SW.map(([n,t],i)=>`<button class="pill" data-i="${i}" title="${t}">${n}</button>`).join('')+'</div><h3>Mix</h3>'
    +MXV.map(([n,t],i)=>`<label class="vgSl" title="${t}"><span>${n}</span><input type="range" min="0" max="1" step=".01" data-i="${i}" aria-label="${n}"></label>`).join('');
  hud.appendChild(mx);
  mx.addEventListener('click',e=>{const b=e.target.closest('button[data-i]');if(!b)return;e.stopPropagation();SW[+b.dataset.i][3]();setTimeout(paintMx,300)});
  mx.addEventListener('input',e=>{const i=e.target.dataset.i;if(i==null)return;const m=MXV[+i];m[3](+e.target.value);say(m[0]+' · '+Math.round(+e.target.value*200))});
  const paintMx=()=>{if(!on)return;mx.querySelectorAll('button[data-i]').forEach(b=>b.classList.toggle('on',!!SW[+b.dataset.i][2]()));
    mx.querySelectorAll('input[data-i]').forEach(x=>{if(document.activeElement!==x)x.value=MXV[+x.dataset.i][2]()})};
  EVERY('vigil · paintMx',800,paintMx);
  /* the pills in the top row: the way between the two, and the next visualizer (its own button sits with the hidden dials) */
  const sw=document.createElement('button');sw.className='pill';sw.id='bMode';
  const vz=document.createElement('button');vz.className='pill';vz.id='bVgFilm';vz.textContent='visualizer';vz.title='Next visualizer';vz.onclick=e=>{e.stopPropagation();const f=document.getElementById('bFilm');if(f)f.click()};
  const place=()=>{const acts=document.querySelector('#row2 .acts')||document.getElementById('row2');if(!acts)return false;const hide=document.getElementById('bHide');acts.insertBefore(vz,hide||null);acts.insertBefore(sw,hide||null);return true};
  if(!place()){const w=setInterval(()=>{if(place())clearInterval(w)},300)}
  const paintSw=()=>{sw.textContent=on?'instrument':'vigil';sw.title=on?'Go to the full instrument: the keyboard, the dials, every setting':'Go to the vigil: set it and let it play'};
  sw.onclick=e=>{e.stopPropagation();set(!on)};
  /* fading after 29 seconds untouched; a touch while faded only wakes the panels */
  let idleT=null,swallow=false;const IDLE=29000;
  const busy=()=>!!document.querySelector('.drawer:not([hidden]),#fxCard:not([hidden]),#door:not([hidden]),#dream:not([hidden])');
  const arm=()=>{clearTimeout(idleT);if(on)idleT=setTimeout(()=>{if(on&&!busy())B.classList.add('vgIdle');else arm()},IDLE)};
  const wake=()=>{if(B.classList.contains('vgIdle'))B.classList.remove('vgIdle');arm()};
  ['pointermove','keydown','wheel'].forEach(t=>addEventListener(t,wake,{passive:true,capture:true}));
  addEventListener('pointerdown',e=>{if(e.target&&e.target.closest&&e.target.closest('.cStone'))return;if(B.classList.contains('vgIdle')&&e.pointerType!=='mouse')swallow=true;wake()},true);
  addEventListener('click',e=>{if(swallow){swallow=false;e.stopPropagation();e.preventDefault()}},true);
  const set=v=>{on=!!v;B.classList.toggle('vigil',on);if(!on)B.classList.remove('vgIdle');try{localStorage.setItem(KEY,on?'vigil':'instrument')}catch(_){}
    paintSw();paintPr();paintMx();arm();if(window.DECKFIT)setTimeout(DECKFIT,50);
    if(MOBILE||innerWidth<=1000){const t=hud.dataset.tab;if(typeof goTab==='function'&&on&&t==='mix'){}}
    if(A.ctx)say(on?'vigil · set it and let it play':'the instrument · everything is yours')};
  window.VIGIL={set,get on(){return on}};
  B.classList.toggle('vigil',on);paintSw();
  const css=document.createElement('style');css.textContent=`
  body:not(.vigil) #vgMix,body:not(.vigil) #vgProof,body:not(.vigil) #bVgFilm{display:none!important}
  body.vigil #core,body.vigil #proof,body.vigil .knobwrap,body.vigil #keysBar,body.vigil #keys,body.vigil #live,body.vigil .rside,body.vigil #jawp,body.vigil .hint,body.vigil .sideTab,body.vigil #bgSession{display:none!important}
  #vgProof{display:flex;flex-wrap:wrap;gap:2px 10px;margin-top:8px;padding:8px 12px;box-sizing:border-box;font:11px var(--body);opacity:.8}
  #vgProof b{font:500 11px Michroma,sans-serif;color:#fff;margin-left:2px}#vgProof em{flex-basis:100%;font-style:normal;font-size:10px;opacity:.7}
  #vgMix{box-sizing:border-box;padding:10px 12px}
  #vgMix h3{margin:6px 0 4px;font:17px "Grenze Gotisch",serif}
  #vgMix .vgSw{display:flex;flex-wrap:wrap;gap:5px}#vgMix .vgSw .pill{font-size:11px;padding:4px 10px}
  #vgMix .vgSl{display:grid;grid-template-columns:86px 1fr;align-items:center;gap:8px;margin:3px 0;font:12px var(--body)}
  #vgMix input{width:100%}
  body.vigil :is(.top,#row2,#shellL,#pads,#vgMix,#stones,#tabs){transition:opacity 1.6s ease}
  body.vigil.vgIdle :is(.top,#row2,#shellL,#pads,#vgMix,#stones,#tabs){opacity:0;pointer-events:none}
  @media (min-width:1001px){
    body.vigil .hud{grid-template-rows:auto auto minmax(0,1fr) auto auto!important}
    body.vigil .deck{display:contents!important}
    body.vigil #shellR{display:none!important}
    body.vigil #shellL{grid-column:1;grid-row:3/5;align-self:start;display:flex;flex-direction:column}
    body.vigil #monad{grid-column:2;grid-row:4;justify-self:center;align-self:end;margin-bottom:6px}
    body.vigil #stones{grid-column:1/3;grid-row:5;align-self:end}
    body.vigil #pads{grid-column:3;grid-row:3;align-self:start;overflow:auto;min-height:0;max-height:100%;height:auto!important;flex:none}
    body.vigil #pads .padg{height:auto!important}
    body.vigil #vgMix{grid-column:3;grid-row:4/6;align-self:end}
  }
  @media (max-width:1000px){
    body.vigil #vgMix{display:none}
    body.vigil .hud[data-tab=mix] #vgMix{display:block}
  }`;document.head.appendChild(css)}

/* ================= EACH BODY PROGRAM ITS OWN PICTURE =================
   A body program brings its own film into the visualizer while it runs, and the film you had comes back when it ends.
   Chosen to fit: cool and distant for pain, the red mist for sleep (deep red is the light that least holds back sleep),
   still water and flowers for calm, one ring of light to fix the eyes on for focus. No blood, no horror, no writing. */
{const BFILM={'Pain':'film-08-liminal','Deep sleep':'film-41-slow-dreamy-mist','Calm':'film-31-behind-glowing-plants','Focus':'film-39-beautiful-view-city',
    'Vibro, 40 Hz':'film-13-slowmoving-art-piece','Teeth':'film-35-static-horror-clouds','Pineal':'film-19-macro-fisheye-lens','Headache':'film-31-behind-glowing-plants',
    'Cramps':'gate-01-red-tide','Body aches':'film-09-orca','Arthritis':'film-27-slowly-moving-through','Vision':'film-42-extreme-close-up'};
  window.BFILM=BFILM;let saved=null,switching=false;
  const rp=runProg;runProg=function(p){const want=p&&BFILM[p.n],idx=want?FILMS.indexOf(want):-1,already=RUN&&RUN.name===p.n;
    if(saved==null)saved=film;switching=true;let r;try{r=rp.apply(this,arguments)}finally{switching=false}
    if(RUN&&RUN.name===p.n&&!already){if(idx>=0&&idx!==film)setFilm(idx)}else if(!RUN&&saved!=null){if(saved!==film)setFilm(saved);saved=null}
    return r};
  const sr=stopRun;stopRun=function(){const was=RUN;const r=sr.apply(this,arguments);if(was&&!RUN&&!switching&&saved!=null){if(saved!==film)setFilm(saved);saved=null}return r}}

/* ================= THE ONE MIXER =================
   "Sounding now" is the mixer: press any name for its level, × turns it off. Beside the parts each block lists itself,
   the keys are always there (the keys fader), and the tanpura, a running rite and the Dreamachine's sound appear while they play. */
{const mx=k=>[()=>MIX[k],v=>{MIX[k]=v;applyMix();const m=document.querySelector(`#mixer input[data-k=${k}]`);if(m)m.value=v}];
  const l0=liveList;liveList=function(){const L=l0();
    L.unshift(['keys',null,mx('keys')]);
    if(window.SITAR&&SITAR.tanpura.live)L.push(['tanpura',()=>SITAR.tanpura.sleep(),[()=>SITAR.tanpura.level,v=>SITAR.tanpura.setLevel(v)]]);
    if(RUN&&RUN.kind!=='prog')L.push([RUN.name,()=>stopRun(),mx('rites')]);
    const dm=document.getElementById('dream');if(dm&&!dm.hidden)L.push(['dreamachine sound',null,mx('rites')]);
    return L}
  /* reset puts the drum, the tide and the breath back as made */
  const rs=resetAll;resetAll=function(){window.DRUMLV=window.TIDELV=window.BRLV=null;if(window.SITAR&&SITAR.tanpura.setLevel)SITAR.tanpura.setLevel(.5);if(window.POSSESS&&POSSESS.setLevel)POSSESS.setLevel(.5);if(typeof lvPopClose==='function')lvPopClose();return rs.apply(this,arguments)}}

/* ================= THE LAYOUT CLEANUP =================
   Everything in one place, nothing twice. The top row has four equal menus: Sound, Vision, Rituals, Session. The state's
   dials lose the doubled volume (the top slider stays) and the keys' attack and release, which move to the keys' own corner
   with the keys' level and an octave control. Close is 'whisper', carrier 'root', tone 'beat' (labels only). Possess joins
   the Rituals; dice and your video join the Vision menu; the Soundbar's Mix page keeps only the group levels. Sounding now
   stays on one line. On phones the '?' sits in the top bar and both rows of keys clear the tab bar. Buttons are moved,
   never copied, so each keeps every behaviour it had. */
{const done={};const $i=id=>document.getElementById(id);
  const css=document.createElement('style');css.textContent=`
  #keyCtl{display:flex;align-items:center;gap:10px;font:11px var(--body);color:#efe7da}
  #keyCtl .kcL{opacity:.65;letter-spacing:.08em;margin-right:2px}
  #keyCtl .knob{display:flex;flex-direction:row;align-items:center;gap:5px;width:auto!important;min-width:0;height:auto;margin:0}
  #keyCtl .knob i{width:24px!important;height:24px!important;flex:none}
  #keyCtl .knob::before{width:32px!important;height:32px!important;top:-4px!important;left:-4px!important}
  #keyCtl{gap:16px}#live .lv,#live>b{white-space:nowrap;flex:none}
  #gVision .vzMore{display:flex;gap:6px;margin:8px 0 2px}
  #keyCtl .knob span{position:static!important;font-size:11px;opacity:.85;transform:none!important;margin:0!important}
  #keyCtl .kcOct{display:inline-flex;align-items:center;gap:2px;margin-left:auto}
  #keyCtl .kcOct button{min-width:24px;min-height:22px;padding:0 6px;font-size:12px}
  #keyCtl .kcOct b{min-width:22px;text-align:center;font:500 11px Michroma,sans-serif}
  body.vigil #keyCtl{display:none!important}
  #knobs>#keyCtl{grid-column:5/7;grid-row:2;align-self:end;justify-self:center;gap:0;padding:0;margin:0 0 2px}
  #knobs>#keyCtl .kcOct{margin-left:0}#knobs[data-b=v]>#keyCtl{display:none!important}
  #knobs .kmapBtn{align-self:start!important;margin:23px 0 0!important;min-height:20px!important;padding:1px 12px!important;font-size:10px!important}
  #knobs .dreamBtn{margin-top:2px!important;min-height:20px!important;padding:1px 14px!important;font-size:10px!important}
  #knobs>#keyCtl{margin-bottom:0}#knobs>#keyCtl .kcL{font-size:10px}
  #knobs>#keyCtl .kcOct button{min-height:18px;min-width:20px;padding:0 5px;font-size:11px}
  #knobs>#keyCtl .kcOct{flex-wrap:wrap;justify-content:center;width:88px;row-gap:0}
  #knobs>#keyCtl .kcOct>.kcL{order:2;flex-basis:100%;text-align:center;margin:0;font-size:9px;line-height:11px;letter-spacing:.14em}
  #knobs .dreamBtn{margin-top:0!important}
  .ktabs .visRow,.ktabs #bDice,.ktabs #bPossess{display:none!important}
  @media (min-width:1001px){
    .deck>#keyCtl{grid-column:3;grid-row:1;align-self:start;justify-self:stretch;margin-top:36px;z-index:2}
    /* sounding now stacks into rows just above the keys instead of scrolling sideways */
    .deck>#live{align-self:end!important;margin:0 0 114px!important;flex-wrap:wrap!important;overflow-x:hidden;overflow-y:auto;justify-content:center!important;justify-self:stretch!important;align-content:flex-end;row-gap:2px!important;scrollbar-width:none;max-height:80px}
    .deck>#live .lv button{padding-top:2px;padding-bottom:2px}
    .deck>#live::-webkit-scrollbar{display:none}
    .deck>#keys{height:96px!important}
    #monad{width:146px!important;height:146px!important}#monad b{font-size:32px!important}
    /* the dials 10% smaller too */
    #knobs{zoom:.9}
    /* the state buttons on the left need not be so long */
    .hud{grid-template-columns:175px 1fr 297px!important}
    #proof{zoom:.9}
    /* the wave in the Proof had 36 px and looked squashed */
    #proof #spec{height:62px!important;margin:8px 0 10px!important}
    /* the stone panel fits without scrolling: the groove's play button shares the title line, the pads take only the rows they need */
    #pads{display:grid!important;grid-template-columns:1fr auto;column-gap:8px;align-content:start}
    #pads>*{grid-column:1/-1}
    #pads>h3{grid-column:1;grid-row:1;align-self:center;margin:0 0 4px!important}
    #pads>.rlmG{grid-column:2;grid-row:1;width:auto!important;margin:0 0 4px!important;min-height:0!important;padding:3px 12px!important;font-size:10px!important;align-self:center}
    #pads .padg{height:auto!important;min-height:0!important;grid-auto-rows:auto!important;gap:4px!important}
    #pads .padg>*{line-height:1.12!important;min-height:28px!important}
  }
  @media (max-width:1000px){
    #keyCtl{display:none;padding:6px 4px;flex-wrap:wrap;gap:12px}
    .hud[data-tab=mix] #keyCtl{display:flex}
    .top #bHelp{position:static!important;width:30px!important;height:30px!important;min-width:0!important;padding:0!important;border-radius:50%!important;flex:none}
    .hud[data-tab=play]{padding-bottom:78px}
  }`;document.head.appendChild(css);
  const try1=()=>{
    /* 1. the top row: Sound and Vision beside Rituals and Session */
    if(!done.row){const row=document.querySelector('#row2 .grpRow'),gs=$i('bgSound'),gv=$i('bgVision'),gr=$i('bgRituals');
      if(row&&gs&&gv&&gr){gs.classList.remove('kbSound');gs.textContent='Sound';row.insertBefore(gs,gr);row.insertBefore(gv,gr);gv.hidden=false;
        const disp=getComputedStyle(gr).display;gv.style.setProperty('display',disp,'important');gs.style.setProperty('display',disp,'important');
        const h=document.querySelector('#gSound h3');if(h)h.textContent='Sound';done.row=true}}
    /* 2. the state's dials */
    if(!done.dials&&typeof knobEls!=='undefined'&&knobEls.vol){knobEls.vol.style.display='none';
      [['tone','beat'],['close','whisper'],['car','root']].forEach(([k,l])=>{const s=knobEls[k]&&knobEls[k].querySelector('span');if(s)s.textContent=l});done.dials=true}
    /* 3. the keys' corner: level, attack, release, octave */
    if(!done.keys&&typeof knobEls!=='undefined'&&knobEls.att&&$i('keysBar')){const deck=document.querySelector('.deck'),kb=$i('keysBar');
      const c=document.createElement('div');c.id='keyCtl';c.setAttribute('aria-label','The keys');
      const lv=document.createElement('div');lv.className='knob';lv.dataset.b='s';lv.tabIndex=0;lv.setAttribute('role','slider');lv.setAttribute('aria-label','keys level');lv.innerHTML='<i></i><span>keys</span>';
      const lset=v=>{MIX.keys=clamp(v,0,1);lv.style.setProperty('--v',MIX.keys);applyMix();const m=document.querySelector('#mixer input[data-k=keys]');if(m)m.value=MIX.keys};
      let y0=null,v0=0;lv.addEventListener('pointerdown',e=>{lv.setPointerCapture(e.pointerId);y0=e.clientY;v0=MIX.keys});lv.addEventListener('pointermove',e=>{if(y0!=null&&e.buttons)lset(v0+(y0-e.clientY)/160)});
      ['pointerup','pointercancel','lostpointercapture'].forEach(t=>lv.addEventListener(t,()=>{y0=null}));
      lv.addEventListener('keydown',e=>{if(e.key==='ArrowUp'||e.key==='ArrowRight')lset(MIX.keys+.04);if(e.key==='ArrowDown'||e.key==='ArrowLeft')lset(MIX.keys-.04)});
      lv.style.setProperty('--v',MIX.keys);EVERY('the layout cleanup',700,()=>{if(y0==null)lv.style.setProperty('--v',MIX.keys)});
      /* the dials go back among the sound dials, before root: keys level, attack, release */
      {const kn=$i('knobs');if(kn&&knobEls.car&&knobEls.car.parentNode===kn){kn.insertBefore(lv,knobEls.car);kn.insertBefore(knobEls.att,knobEls.car);kn.insertBefore(knobEls.rel,knobEls.car)}else c.append(lv,knobEls.att,knobEls.rel)}
      const oc=document.createElement('span');oc.className='kcOct';oc.innerHTML='<span class="kcL">octave</span><button class="pill" aria-label="Octave down">−</button><b></b><button class="pill" aria-label="Octave up">+</button>';
      const op=()=>{oc.querySelector('b').textContent=(kOct>0?'+':'')+kOct};op();EVERY('the layout cleanup · op',500,op);
      oc.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();kOct=clamp(kOct+(b.getAttribute('aria-label')==='Octave up'?1:-1),-2,2);op();say('keys · octave '+(kOct>0?'+':'')+kOct)});
      c.appendChild(oc);/* the octave sits under 'key map' in the sound dials */{const kn=$i('knobs');if(kn)kn.appendChild(c);else kb.after(c)}done.keys=true}
    /* 4. Possess to the Rituals; dice and your video to the Vision menu */
    /* older code moves Possess and dice into the dial tabs once the sound starts, so this holds them in their menus */
    {const rg=document.querySelector('#gRituals .grpGrid'),vg=(()=>{const st=document.querySelector('#gVision .vzStep');if(!st)return document.querySelector('#gVision .grpGrid')||$i('gVision');let m=document.querySelector('#gVision .vzMore');if(!m){m=document.createElement('div');m.className='vzMore';st.after(m)}return m})(),pos=$i('bPossess'),dice=$i('bDice'),own=$i('bOwn');
      if(rg&&vg&&pos&&dice){if(pos.parentNode!==rg){pos.classList.remove('mini');const tide=$i('bTide');tide&&tide.parentNode===rg?tide.after(pos):rg.appendChild(pos)}
        if(dice.parentNode!==vg){vg.appendChild(dice)}if(own&&own.parentNode!==vg)dice.after(own);done.menus=true}}
    /* 5. the Soundbar's Mix page keeps the group levels only (space and echo are on the state's dials) */
    if(!done.sb){const g=$i('gSound'),tabs=g&&g.querySelector('.sbTabs');if(tabs){const t=[...tabs.querySelectorAll('.vb')].find(b=>b.textContent==='Mix');if(t)t.textContent='Levels';
        const room=[...g.querySelectorAll('.sbSec')].find(s=>{const h=s.querySelector('h4');return h&&h.textContent==='Room'});if(room)room.remove();done.sb=true}}
    return done.row&&done.dials&&done.keys&&done.menus&&done.sb};
  /* a light check every second: late code can move a button back after the sound starts */
  EVERY('the layout cleanup · try1',1000,try1);try1()}

/* ================= THE KEYS CLEAR THE TAB BAR (phone, 2026-12-12) =================
   On an iPhone 13 in Safari (390x664 once its bars show) the home screen ran about 150 px past the tab bar, so the keys sat
   below it; and under 560 px each key row was 84 px tall inside a 122 px box, so the lower row's bottom half lay under the
   tabs and a press there hit 'rituals' or 'states'. Under 560 px the two rows are 59 px each, inside the box. On short screens
   the Monad sits beside a smaller beat dial (play tab only, not in Vigil), so both key rows sit above the tab bar. */
{const css=document.createElement('style');css.textContent=`@media (max-width:560px){
  #keys .key{height:59px!important}}
@media (max-width:560px) and (max-height:800px){
  body:not(.vigil) .hud[data-tab=play] #core{align-self:flex-start;margin-left:6px}
  body:not(.vigil) .hud[data-tab=play] #dial{width:min(52vw,210px)}
  body:not(.vigil) .hud[data-tab=play] #monad{align-self:flex-end;margin:calc((min(52vw,210px) + 124px) / -2 - 8px) 10px calc((min(52vw,210px) - 124px) / 2) auto}}`;
  document.head.appendChild(css)}

/* ================= CYMATICS IN THE PROOF'S PLACE =================
   On computers, pressing 'cymatics' turns the Proof panel into a Cymatics page: the same window, titled Cymatics, holding the
   plate's controls, with a 'proof' button that goes back to the Proof page. Going back leaves the sand playing in the Monad;
   'cymatics' (lit while the sand plays) brings the page back, and 'close' on the page stops the sand and shows the Proof.
   Phones keep their own full-screen plate. Nothing in the cymatics code changes: this only shows and hides parts of #proof. */
{const $i=id=>document.getElementById(id);let page='cym',was=false;
  const css=document.createElement('style');css.textContent=`
  #cymHead{display:none}
  @media (min-width:1001px){
    body.pgCym #proof>*:not(#cymHead):not(#cymDock){display:none!important}
    body.pgCym #proof>#cymHead{display:flex;align-items:center;gap:8px;margin:0 30px 10px 0}
    #cymHead h2{margin:0;flex:1 1 auto}#cymHead .pill{flex:none!important;width:auto!important;min-width:0!important;min-height:24px;padding:3px 16px;font-size:11px}
    body.cymIn:not(.pgCym) #proof>#cymDock{display:none!important}
    body.pgCym #cymDock #cymBar{display:grid!important;grid-template-columns:1fr 1fr;gap:7px;position:static!important;width:auto!important;transform:none!important;background:none!important;border:0!important;box-shadow:none!important;padding:0!important}
    body.pgCym #cymDock #cymRead{grid-column:1/-1;max-width:none!important;text-align:center;margin:0 0 4px;white-space:normal}
    body.pgCym #cymDock .cymV{grid-column:1/-1;display:flex;gap:6px}body.pgCym #cymDock .cymV #cymVis{flex:1}
    body.pgCym #cymDock button{min-height:30px}
    body.pgCym #cymRead{order:0}body.pgCym #cymView{order:1}body.pgCym #cymCol{order:2}body.pgCym #cymShape{order:3}body.pgCym #cymTone{order:4}body.pgCym #cymDock .cymV{order:5}body.pgCym #cymPlace{order:6}body.pgCym #cymBig{order:7}body.pgCym #cymKeep{order:8}body.pgCym #cymX{order:9}body.pgCym #cymBar>#bBackProof{order:10;display:block!important}
  }
  #cymBar>#bBackProof{display:none}`;document.head.appendChild(css);
  const desk=()=>matchMedia('(min-width:1001px)').matches;
  const paint=()=>{const on=document.body.classList.contains('cymIn');if(on&&!was)page='cym';was=on;
    const want=on&&page==='cym'&&desk();if(document.body.classList.contains('pgCym')!==want)document.body.classList.toggle('pgCym',want)};
  const build=()=>{const p=$i('proof'),b=$i('bScope');if(!p||!b){setTimeout(build,500);return}
    const h=document.createElement('div');h.id='cymHead';h.innerHTML='<h2>Cymatics</h2><button class="pill" id="bBackProof" title="Back to the Proof page; the sand keeps playing in the Monad">proof</button>';
    p.prepend(h);/* 'proof' sits next to 'close' in the plate's buttons */{const bp=$i('bBackProof'),bar=$i('cymBar');bp.classList.remove('pill');if(bar)bar.appendChild(bp)}$i('bBackProof').onclick=e=>{e.stopPropagation();page='proof';paint()};
    /* while the sand plays and the Proof page shows, 'cymatics' brings the Cymatics page back instead of stopping the sand */
    b.addEventListener('click',e=>{if(desk()&&document.body.classList.contains('cymIn')&&page==='proof'){e.stopImmediatePropagation();e.preventDefault();page='cym';paint()}},true);
    new MutationObserver(paint).observe(document.body,{attributes:true,attributeFilter:['class']});addEventListener('resize',paint);paint()};
  build()}

/* ================= THE STONE SOUNDS UNDER THE PROOF; THE DIAL ROW TIDIED =================
   Computers only. The stone's sounds (#pads) leave the bottom row and sit in the right column, directly under the Proof (or
   Cymatics) window, reaching down beside the stones; the stones take the two left columns. The keys take the room the
   panel left. 'dream' and 'key map' join the 'sound dials / vision dials' row; the octave sits on the second dial row as a
   control of its own: − n + centred on the dials, 'octave' on the dial labels' line. Vigil keeps its own places. */
{const $i=id=>document.getElementById(id);
  const css=document.createElement('style');css.textContent=`
  .hud>#pads{padding:8px 10px;border-radius:14px;background:rgba(0,0,0,.35);border:1px solid rgba(255,255,255,.12);box-shadow:inset 0 2px 10px rgba(0,0,0,.6);overflow-y:auto;overflow-x:hidden}
  .hud>#pads h3{margin:0 0 2px;font-size:18px}.hud>#pads .vh{font-size:11px;margin:0 0 6px}.hud>#pads>.cymPanelHost{margin:2px auto 8px}
  @media (min-width:1001px){
    body:not(.vigil) .hud>#pads{grid-column:3;grid-row:3/5;align-self:end;height:auto!important;min-height:0;max-height:100%;width:auto;position:relative;z-index:3}
    body:not(.vigil) #stones{grid-column:1/3!important;grid-row:4}
    body:not(.vigil) .deck{grid-row:5}
    .ktabs>.dreamBtn,.ktabs>.kmapBtn{min-height:26px!important;padding:5px 12px!important;font-size:10px!important;margin:0!important;flex:none}
    /* the four tab-row buttons side by side, edge to edge with the dial rows under them */
    .knobwrap>.ktabs{display:grid!important;grid-template-columns:repeat(3,1fr);gap:6px;padding:0!important;margin-left:14.3px;width:382.5px}
    .knobwrap>.ktabs>.pill{width:100%!important;min-width:0!important;margin:0!important;padding:5px 4px!important;text-align:center;white-space:nowrap}
    .top>#bCodex.cxTop,.top>#bKmap.kmTop{flex:none;width:auto!important;min-width:0!important;height:auto;align-self:stretch;padding:0 16px!important;font-size:12px;margin:0!important;grid-column:auto!important;grid-row:auto!important;justify-self:auto!important;letter-spacing:inherit}
    /* key map sits in the top row beside codex; Vigil has no keys, so no key map */
    body.vigil .top>#bKmap.kmTop{display:none!important}
    /* the four tab-row buttons 12% smaller so nothing touches */
    .knobwrap>.ktabs{zoom:.88}
    #knobs>#keyCtl{grid-column:5/7;grid-row:2;align-self:stretch;justify-self:center;display:grid!important;grid-template-rows:1fr auto;justify-items:center;padding:0;margin:0}
    #knobs>#keyCtl .kcOct{display:contents}
    #knobs>#keyCtl .kcOct>b,#knobs>#keyCtl .kcOct>button{grid-row:1}
    #knobs>#keyCtl{grid-template-columns:auto auto auto;column-gap:8px;align-items:center}
    #knobs>#keyCtl .kcOct>button{width:30px;height:30px;min-width:0;min-height:0;padding:0;border-radius:50%;font-size:15px;line-height:1}
    #knobs>#keyCtl .kcOct>b{min-width:26px;font:500 13px Michroma,sans-serif;text-align:center}
    #knobs>#keyCtl .kcOct>.kcL{grid-row:2;grid-column:1/-1;order:0;flex-basis:auto;font:inherit;font-size:11px;letter-spacing:normal;line-height:inherit;opacity:.85;margin:0}
  }`;document.head.appendChild(css);
  const desk=()=>matchMedia('(min-width:1001px)').matches&&!MOBILE;
  const go=()=>{const hud=document.querySelector('.hud'),dk=document.querySelector('.deck'),p=$i('pads'),kt=document.querySelector('.ktabs'),kn=$i('knobs');
    if(!hud||!dk||!p||!kt||!kn)return;const d=kn.querySelector('.dreamBtn')||kt.querySelector('.dreamBtn')||document.querySelector('#keysBar .dreamBtn'),m=$i('bKmap');
    /* codex sits next to the '?' in the top row (computers); phones keep it where it was */
    {const cx=$i('bCodex'),hp=$i('bHelp'),gr=document.querySelector('#row2 .grpRow');if(cx&&hp&&gr){if(desk()){if(cx.nextElementSibling!==hp)hp.before(cx);cx.classList.add('cxTop')}else if(cx.parentNode!==gr){gr.appendChild(cx);cx.classList.remove('cxTop')}}}
    const jw=window.JEWEL&&JEWEL.on(),jh=jw&&$i('jwPads');
    if(jh){if(p.parentNode!==jh)jh.appendChild(p)}
    if(desk()){if(!jh&&p.parentNode!==hud)hud.insertBefore(p,dk);/* 'dream' sits in the keys bar beside 'one note' */{const cm=$i('bChordM');if(d&&cm&&d.previousElementSibling!==cm)cm.after(d)}if(m){const cx2=$i('bCodex');if(cx2&&cx2.parentNode&&cx2.parentNode.classList.contains('top')){if(m.nextElementSibling!==cx2)cx2.before(m);m.classList.add('kmTop')}}}
    else{if(p.parentNode===hud||p.parentNode===$i('jwPads'))dk.appendChild(p);if(d&&(d.parentNode===kt||d.parentNode===$i('keysBar')))kn.appendChild(d);if(m&&(m.parentNode===kt||m.classList.contains('kmTop'))){kn.appendChild(m);m.classList.remove('kmTop')}}
    /* the panel never covers the Proof: on short windows it stops 10 px under it and scrolls (Umbra stays first) */
    if(desk()&&!document.body.classList.contains('vigil')&&p.parentNode===hud){const pr=$i('proof'),sh=$i('shellR'),st=$i('stones');
      if(pr&&st&&sh&&pr.offsetParent){const pb=pr.getBoundingClientRect().bottom,room=st.getBoundingClientRect().bottom-pb-10;p.style.maxHeight=Math.max(120,Math.floor(room))+'px';p.style.marginTop=Math.round(pb-sh.getBoundingClientRect().top+10)+'px';p.style.alignSelf='start'}else{p.style.maxHeight='';p.style.marginTop='';p.style.alignSelf=''}}
    else{p.style.maxHeight='';p.style.marginTop='';p.style.alignSelf=''}
    if(window.DECKFIT)DECKFIT()};
  /* table.js puts the panel back in the bottom row half a second in and on every resize; this runs after it */
  addEventListener('resize',()=>setTimeout(go,0));EVERY('the stone sounds under the proof; the dial row tidied · go',500,go);setTimeout(go,700);document.addEventListener('click',()=>setTimeout(go,60),true)}

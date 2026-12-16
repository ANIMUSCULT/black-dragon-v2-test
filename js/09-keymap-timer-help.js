/* Black Dragon · 09-keymap-timer-help.js: the key map, the timer, the ? notes, rituals drop you in.
   A plain script, loaded after 08-stones-and-realms.js; every file shares one global scope (see js/README.md). */

/* ================= KEY MAP =================
   The whole typing keyboard shown in one place: the home row plays, the top row an octave up, the bottom row an octave down,
   - and = move the octave, 9 and 0 the touch. Keys light as they sound. A small 'key map' pill under the 'dream' pill, beside the sound dials, opens it (the keys bar has no room left on one line). */
{const bar=$('#knobs');if(bar&&!$('#bKmap')){
  const b=document.createElement('button');b.className='pill kmapBtn';b.id='bKmap';b.textContent='key map';b.title='Which computer keys play';bar.appendChild(b);
  const row=(keys,lab)=>`<div class="kmRow"><span class="kmLab">${lab}</span><div class="kmCaps">${[...keys].map(k=>`<kbd data-k="${k}">${k.toUpperCase()}</kbd>`).join('')}</div></div>`;
  const d=document.createElement('div');d.className='jelly drawer';d.id='kmap';d.hidden=true;
  d.innerHTML=`<button class="pill dclose">close</button><h3>Key map</h3><p class="vh">Play from your computer keyboard. Each key lights as it sounds.</p>`
    +row(UPMAP,'an octave up')+row(KEYMAP,'plays')+row(LOMAP,'an octave down')
    +`<div class="kmRow kmCtl"><span class="kmLab">octave</span><div class="kmCaps"><kbd data-k="-">−</kbd><kbd data-k="=">=</kbd></div><span class="kmLab">touch</span><div class="kmCaps"><kbd data-k="9">9</kbd><kbd data-k="0">0</kbd></div></div><p class="kmNow"></p>`;
  document.body.appendChild(d);DR.push('kmap');d.querySelector('.dclose').onclick=()=>{d.hidden=true};
  const now=()=>{const t=TUN[tun][0];d.querySelector('.kmNow').textContent=`scale: ${t==='by state'?'the state’s own':t} · octave ${kOct>0?'+':''}${kOct} · touch ${Math.round(kVel*100)}%`};
  b.onclick=e=>{e.stopPropagation();openDr('kmap');now()};
  const lit=(e,on)=>{if(e.metaKey||e.ctrlKey||e.altKey)return;const c=d.querySelector(`kbd[data-k="${CSS.escape(e.key.toLowerCase())}"]`);if(c)c.classList.toggle('on',on);if(!d.hidden)setTimeout(now,0)};
  addEventListener('keydown',e=>lit(e,true));addEventListener('keyup',e=>lit(e,false));addEventListener('blur',()=>d.querySelectorAll('kbd.on').forEach(k=>k.classList.remove('on')));
  const css=document.createElement('style');css.textContent=`
  #knobs .kmapBtn{grid-column:5/7;grid-row:2;align-self:end;justify-self:center;min-height:26px;padding:3px 14px;font-size:11px;letter-spacing:.14em;margin-bottom:6px}
  #knobs .dreamBtn{align-self:start!important;margin-top:6px}#knobs[data-b=v] .kmapBtn{display:none}
  #kmap{width:min(560px,94vw)}
  #kmap .kmRow{display:flex;align-items:center;gap:12px;margin:10px 0}
  #kmap .kmLab{flex:0 0 108px;font:13px/1.2 var(--body);opacity:.75;text-align:right}
  #kmap .kmCaps{display:flex;gap:5px;flex-wrap:wrap}
  #kmap kbd{display:grid;place-items:center;min-width:30px;height:32px;padding:0 6px;border-radius:7px;font:14px var(--body);color:#f4ecff;
    background:linear-gradient(180deg,rgba(255,255,255,.12),rgba(255,255,255,.03));border:1px solid rgba(255,255,255,.16);box-shadow:inset 0 1px 0 rgba(255,255,255,.18),0 2px 0 rgba(0,0,0,.6);transition:background .12s,box-shadow .12s,transform .12s}
  #kmap kbd.on{background:color-mix(in srgb,var(--env,#f2455c) 55%,rgba(255,255,255,.08));box-shadow:0 0 16px color-mix(in srgb,var(--env,#f2455c) 70%,transparent);transform:translateY(2px)}
  #kmap .kmCtl .kmLab{flex-basis:auto}#kmap .kmCtl .kmLab:first-child{flex:0 0 108px}
  #kmap .kmNow{margin:12px 0 0;font:12px var(--body);opacity:.6;text-align:center}
  @media (max-width:640px){#kmap .kmLab{flex-basis:auto;text-align:left;width:100%}#kmap .kmRow{flex-wrap:wrap;gap:6px}#kmap kbd{min-width:26px;height:30px}#kmap .kmCtl .kmLab:first-child{flex:0 0 100%}}`;
  document.head.appendChild(css)}}

/* the keys bar on narrow phones: it ran off the right edge, so 'one note' and 'soundbar' sat out of reach.
   Under 560 px it takes two rows: the voice and its arrows, then the chord mode and the soundbar side by side; the keys give up
   the 50 px it takes (still 60 px a row to touch), so they stay clear of the tab bar. */
{const css=document.createElement('style');css.textContent=`@media (max-width:560px){
  #keysBar{flex-wrap:wrap;row-gap:6px}
  #keysBar #bVoice{flex:1 1 calc(100% - 116px)!important;min-width:0!important;max-width:none!important}
  #keysBar .kmode,#keysBar .kbSound{flex:1 1 calc(50% - 3px)!important;min-width:0!important;margin-left:0!important}
  #keys{height:122px!important}}`;document.head.appendChild(css)}

/* ================= THE TIMER =================
   A session length on the main row: off, 10, 20, 30 or 60 minutes. Choosing one brings the sound up slowly from silence
   over 40 s; in the last 90 s it sinks away, and at the end the board is paused (press pause or space to carry on).
   Pressing again steps to the next length; past 60 it turns off and the sound comes back to full at once.
   Its own gain sits after the volume, so the volume knob, pause and recordings work as before. */
{const OPT=[0,10,20,30,60],FIN=40,FOUT=90;let k=0,end=0,iv=null;
  const b=document.createElement('button');b.className='pill';b.id='bTimer';b.title='A session length: the sound rises slowly, then sinks away and pauses at the end';
  const acts=document.querySelector('.acts'),hide=document.getElementById('bHide');if(acts){hide?acts.insertBefore(b,hide):acts.appendChild(b)}
  const node=()=>{if(!A.ctx)return null;if(A.tmr)return A.tmr;const g=A.ctx.createGain();try{A.vol.disconnect(A.ctx.destination)}catch(_){}A.vol.connect(g).connect(A.ctx.destination);A.tmr=g;return g};
  const mmss=s=>{s=Math.max(0,Math.ceil(s));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
  const label=()=>{if(!OPT[k]){b.textContent='timer';b.classList.remove('on');return}b.classList.add('on');b.innerHTML='timer · <b>'+mmss((end-performance.now())/1000)+'</b>'};
  const stop=(full)=>{clearInterval(iv);iv=null;k=0;const g=A.tmr;if(g&&full){const t=A.ctx.currentTime;holdP(g.gain,t);g.gain.setTargetAtTime(1,t,.4)}label()};
  const start=(mins,fromOff)=>{const g=node();if(!g)return;const t=A.ctx.currentTime,len=mins*60;g.gain.cancelScheduledValues(t);
    if(fromOff){g.gain.setValueAtTime(g.gain.value,t);g.gain.linearRampToValueAtTime(0,t+1.2);g.gain.linearRampToValueAtTime(1,t+1.2+FIN)}else{g.gain.setTargetAtTime(1,t,.4)}
    g.gain.setValueAtTime(1,t+len-FOUT);g.gain.linearRampToValueAtTime(0,t+len);
    end=performance.now()+len*1000;clearInterval(iv);iv=setInterval(()=>{const left=(end-performance.now())/1000;if(left<=0){clearInterval(iv);iv=null;k=0;label();if(typeof silenced!=='undefined'&&!silenced)silence(true);const g2=A.tmr;if(g2){const t2=A.ctx.currentTime;g2.gain.cancelScheduledValues(t2);g2.gain.setValueAtTime(0,t2);g2.gain.linearRampToValueAtTime(1,t2+3)}say('timer · the session is done. press pause or space to carry on');return}label()},500);
    label();say('timer · '+mins+' minutes. the sound rises slowly and sinks away at the end')};
  b.onclick=e=>{e.stopPropagation();if(!A.ctx)return;const was=OPT[k];k=(k+1)%OPT.length;if(!OPT[k]){stop(true);say('timer off');return}start(OPT[k],!was)};
  /* reset and silence put the timer away too */
  const rr=resetAll;resetAll=function(){if(OPT[k])stop(true);return rr.apply(this,arguments)};
  {const c=document.createElement('style');c.textContent='#bTimer.on{min-width:112px}#bTimer b{font-family:var(--tech);font-weight:400;font-variant-numeric:tabular-nums;display:inline-block;min-width:3.6em;text-align:left}';document.head.appendChild(c)}
  label();window.TIMER={get on(){return !!OPT[k]},left:()=>OPT[k]?(end-performance.now())/1000:0}}

/* ================= THE ? BUTTON =================
   One press lays a plain note over each part of the screen, written for someone who knows nothing about music or sound.
   Any tap, click or Escape puts the notes away. Only the parts on screen get a note, so on a phone each tab explains itself. */
{const NOTES=[
   ['header.top .sp','The top','<b>pause</b> stops the sound for a moment. <b>silence</b> clears everything away. <b>reset</b> takes you back to the start.','below'],
   ['#bgRituals','Menus','<b>Rituals</b>: guided sessions. <b>Session</b>: save, share and record. <b>codex</b>: what everything is. <b>timer</b>: how long to play.','below'],
   ['#states','States','Each one sets a slow pulse your mind can follow, from deep sleep to wide awake. Pick one.'],
   ['#core','The beat','How fast the sound pulses. Slow pulls you down, fast wakes you up. Drag the ring to change it.'],
   ['#proof','Proof','Live measurement of the exact tones in each ear, so you can see they are real.'],
   ['#stones','Stones','Worlds of sound. Pick one and its sounds fill the room.','above'],
   ['#pads','Stone sounds','The sounds of the stone you picked. Tap one to turn it on or off.'],
   ['#live','Sounding now','Everything playing right now. Tap the × to stop one.'],
   ['#monad','The Monad','Tap for the next magic square. Hold it to hear the square traced.'],
   ['#keys','The keys','Tap them, or type on your computer keyboard, to play notes. The bar above picks the instrument, and single notes or chords.'],
   ['#knobs','Dials','<b>ambience</b>: the sound around the keys (beat, body, air, whisper, space, echo, and root, the pitch it all sits on). <b>keys</b>: how the keys sound (volume, attack, length, tone and more). <b>sounds</b>: the sound bar with every sound. The vision dials (on computers at the bottom right) shape the picture.'],
   ['#visDock','Vision dials','They change the picture, not the sound. The bar on top steps to the next film, ‹ goes back one; the number is the film. Transmute runs it through an image machine, the rest turn, smear, colour and bend it. The panels stay up while you turn one. The dice gem under them throws a new picture. The pearl clears the screen and leaves these dials and the film and transmute windows up; they fade after 20 seconds untouched, and the pearl again brings everything back.'],
   ['#cDice','Dice','The small stone under the vision dials that shows the screen as it is. A press throws a new film, new vision dials and a transmute machine; for a few seconds each dial shows its number, and the readout names the film and the machine.'],
   ['#cDial','Dials','The small stone beside the dice, under the vision dials, that shows the film itself; it comes when the board rests. With the board hidden, a press lays the beat dial, the Monad and the song gem over the picture round the sphere; turn and press them as usual; the left and right of the dial\'s ring, or the arrow keys, change the stone and its picture and keep the song; a press anywhere else brings the whole board back. Press it again for the bare picture, with no sphere, and once more to bring the sphere back.'],
   ['#bAB','A or B','<b>A</b>: the keys play the instrument named in the bar. <b>B</b>: each key plays a piece of the stone\'s song, as it was recorded, low to high.','below'],
   ['#keyCtl','Key dials','How loud the keys play, how softly a note starts, how long it rings, one note or chords, a slow swell, the keys\' own room and echo, and which octave they sit in.'],
   ['#midiDr','MIDI','Play from a MIDI keyboard. Turn its knobs to move the dials.'],
   ['#bMode','Two ways in','<b>vigil</b>: set it and let it play, with less on screen. <b>instrument</b>: everything, with the keys and dials.','below'],
   ['#vgProof','Measured','The tones in each ear right now, measured live. The difference is the beat.'],
   ['#bTanpura','Tanpura','A soft drone of plucked strings under the sitar while you play. Press to turn it off.','below'],
   ['#vgMix','Mix','Turn on the Dream spell, the tide, Possess or the light. The sliders set how loud each part is. Leave it alone and the panels fade away.']];
  const top=document.querySelector('header.top'),ps=document.getElementById('bSilence');
  const q=document.createElement('button');q.className='pill';q.id='bHelp';q.textContent='?';q.title='What is all this? Plain notes over every part';q.setAttribute('aria-label','Help: what everything does');
  if(top&&ps)top.insertBefore(q,ps);
  const ov=document.createElement('div');ov.id='helpOv';ov.hidden=true;ov.setAttribute('role','dialog');ov.setAttribute('aria-label','What everything does');document.body.appendChild(ov);
  const vis=e=>{if(!e)return null;const r=e.getBoundingClientRect();if(r.width<8||r.height<8||!e.offsetParent&&getComputedStyle(e).position!=='fixed')return null;if(r.bottom<0||r.top>innerHeight||r.right<0||r.left>innerWidth)return null;return r};
  const show=()=>{ov.innerHTML=MOBILE?`<div class="hHead"><b>Black Dragon</b>: an instrument for trance and deep relaxation. Each tab below opens one part; <b>dice</b> throws a new picture. Tap the bare picture to come back to the keys. <span>Tap anywhere to close.</span></div>`:`<div class="hHead"><b>Black Dragon</b> is an instrument for trance and deep relaxation. Put on headphones, pick a state, pick a stone, and let it play. <span>Tap anywhere to close.</span></div>`;
    ov.hidden=false;const hr=ov.querySelector('.hHead').getBoundingClientRect();const placed=[{x:hr.left,y:hr.top,w:hr.width,h:hr.height}];
    NOTES.forEach(([sel,title,txt,side])=>{const el=document.querySelector(sel),r=vis(sel==='header.top .sp'?top:el);if(!r)return;
      const n=document.createElement('div');n.className='hNote';n.innerHTML=`<h4>${title}</h4><p>${txt}</p>`;ov.appendChild(n);
      const w=n.offsetWidth,h=n.offsetHeight,pad=8;let x,y;
      if(sel==='header.top .sp'&&ps){const pr=ps.getBoundingClientRect();x=pr.left+pr.width*1.5-w/2}else if(sel==='#bgRituals')x=r.left;else x=r.left+r.width/2-w/2;
      if(side==='below')y=r.bottom+6;else if(side==='above')y=r.top-h-6;else y=r.top+Math.min(r.height/2-h/2,40);
      x=Math.max(pad,Math.min(innerWidth-w-pad,x));y=Math.max(pad,Math.min(innerHeight-h-pad,y));
      /* the nearest clear spot to where it wants to be, so no note covers another */
      {const fits=(a,c)=>a>=pad&&c>=pad&&a+w<=innerWidth-pad&&c+h<=innerHeight-pad&&!placed.some(p=>a<p.x+p.w+6&&a+w+6>p.x&&c<p.y+p.h+6&&c+h+6>p.y);
        if(!fits(x,y)){let best=null,bd=1e9;for(let dy=-900;dy<=900;dy+=10)for(let dx=-480;dx<=480;dx+=20){const d=Math.abs(dx)*1.15+Math.abs(dy);if(d<bd&&fits(x+dx,y+dy)){bd=d;best=[x+dx,y+dy]}}if(best){x=best[0];y=best[1]}}}
      n.style.left=x+'px';n.style.top=y+'px';placed.push({x,y,w,h})});
    q.classList.add('on')};
  const hide=()=>{ov.hidden=true;ov.innerHTML='';q.classList.remove('on')};
  q.onclick=e=>{e.stopPropagation();ov.hidden?show():hide()};
  ov.addEventListener('click',e=>{e.stopPropagation();hide()});
  addEventListener('keydown',e=>{if(e.key==='Escape'&&!ov.hidden)hide()});addEventListener('resize',()=>{if(!ov.hidden)show()});
  const css=document.createElement('style');css.textContent=`
  #bHelp{min-width:34px;padding:4px 10px;font-size:14px;font-weight:600}
  #helpOv{position:fixed;inset:0;z-index:60;background:rgba(4,2,8,.62);backdrop-filter:blur(1.5px);-webkit-backdrop-filter:blur(1.5px);cursor:pointer}
  #helpOv .hHead{position:absolute;left:50%;top:52%;transform:translate(-50%,-50%);width:min(440px,90vw);text-align:center;font:14px/1.5 var(--body);color:#efe7da;
    background:rgba(12,8,16,.92);border:1px solid color-mix(in srgb,var(--env,#f2455c) 55%,transparent);border-radius:12px;padding:10px 16px;box-shadow:0 8px 30px rgba(0,0,0,.6)}
  #helpOv .hHead b{font-weight:600}#helpOv .hHead span{display:block;font-size:12px;opacity:.75;margin-top:2px}
  #helpOv .hNote{position:absolute;width:min(230px,80vw);background:rgba(14,9,18,.94);border:1px solid color-mix(in srgb,var(--env,#f2455c) 60%,transparent);border-radius:10px;
    padding:8px 11px 9px;box-shadow:0 6px 24px rgba(0,0,0,.65),0 0 18px color-mix(in srgb,var(--env,#f2455c) 25%,transparent);color:#efe7da;pointer-events:none}
  #helpOv .hNote h4{margin:0 0 3px;font:17px/1.1 "Grenze Gotisch",serif;letter-spacing:.02em;color:#fff}
  #helpOv .hNote p{margin:0;font:13px/1.4 var(--body)}#helpOv .hNote p b{font-weight:600}
  @media (max-width:1000px),(pointer:coarse){.top #bHelp{display:grid;place-items:center;position:absolute;left:101px;top:18px;width:24px;height:24px;min-width:0;min-height:0!important;padding:0;border-radius:50%;font-size:13px;flex:none;z-index:3}}
  @media (max-width:560px){#helpOv .hNote{width:min(200px,70vw)}#helpOv .hNote p{font-size:12.5px}#helpOv .hHead{font-size:13px;top:auto;bottom:84px;transform:translateX(-50%)}#bHelp{min-width:30px;padding:3px 8px}}`;
  document.head.appendChild(css)}

/* ================= RITUALS DROP YOU IN =================
   Starting a body program, an extasis induction or a rite fades out everything else that plays: the stone and its
   sounds, every chosen sound, the Dream spell, the groove and the loop. The ritual then plays alone, with only its own
   tones and sounds. When it ends, or is stopped, the board comes back as it was (each sound restarts from its top).
   The Dreamachine asks first: its own audio (a beat at the flicker's exact rate, a low drone and the brown noise) or
   the sound already playing. Additive rituals (healing, vowels, fornax, phantoms, breath, tide, aestus) leave the board
   alone. Silence or reset during a ritual forgets the saved board. */
{const H={snap:null,switching:false};
  /* who holds the hush: 'ritual' (programs, rites, the Dreamachine), 'possess', 'umbra', or 'music' (a groove or a loop,
     which keeps playing while the rest fades). A ritual, Possess or Umbra started over music stops the
     music too, and when it ends the music comes back alone. bed: the body chord and the tide rest as well. */
  const busyM=()=>(window.GROOVE&&GROOVE.G.cur)||(window.LOOPS&&LOOPS.cur);
  const take=(o={})=>{const by=o.by||'ritual';
    /* a groove started while another groove already holds the board:
       the stone chosen since then is hushed too, and that stone is what comes back when the music stops */
    if(H.snap&&H.snap.by==='music'&&by==='music'&&!H.snap.music){if(Object.keys(S.layers).length){H.snap.env=ENV;H.snap.layers=Object.assign({},S.layers);clearLayers();paintLive()}return}
    if(H.snap){if(H.snap.by!=='music'||by==='music')return;
      const m={groove:GROOVE.G.cur?GROOVE.G.cur[0]:null,loop:LOOPS.cur};H.snap.music=m;H.snap.by=by;
      H.quiet=true;try{if(m.groove)GROOVE.stop();if(m.loop)LOOPS.stop()}finally{H.quiet=false}return}
    H.snap={by,env:ENV,layers:Object.assign({},S.layers),groove:!o.keep&&window.GROOVE&&GROOVE.G.cur?GROOVE.G.cur[0]:null,loop:!o.keep&&window.LOOPS?LOOPS.cur:null};
    H.quiet=true;try{if(H.snap.groove)GROOVE.stop();if(H.snap.loop)LOOPS.stop()}finally{H.quiet=false}
    if(o.bed){H.snap.bed={body:S.body,tide:S.tide};S.body=0;S.tide=false;$('#bTide').classList.remove('on');paintKnobs();applyAll()}
    if(ENV&&!o.keepEnv){const q=window.say;window.say=()=>{};try{setEnv(null)}finally{window.say=q}}
    clearLayers();if(typeof paintLive==='function')paintLive()};
  const give=()=>{const s=H.snap;if(!s)return;
    if(s.music){const m=s.music;s.music=null;s.by='music';const q=window.say;window.say=()=>{};
      H.quiet=true;try{if(m.groove)GROOVE.play(m.groove);if(m.loop)LOOPS.play(m.loop)}finally{H.quiet=false;window.say=q}
      if(typeof paintLive==='function')paintLive();return}
    H.snap=null;const q=window.say;window.say=()=>{};H.quiet=true;
    const moved=s.by==='music'&&ENV!==s.env;/* a stone chosen during the music stays */
    try{if(!moved){if(s.env&&ENV!==s.env)setEnv(s.env,false);Object.entries(s.layers).forEach(([id,v])=>{if(!(id in S.layers))setLayer(id,v)})}
      if(s.groove)GROOVE.play(s.groove);if(s.loop)LOOPS.play(s.loop);
      if(s.bed){if(S.body===0)S.body=s.bed.body;if(s.bed.tide&&!S.tide){S.tide=true;$('#bTide').classList.add('on')}paintKnobs();applyAll()}}finally{H.quiet=false;window.say=q}
    if(typeof paintLive==='function')paintLive();say('the board returns')};
  window.HUSH={take,give,drop:()=>{H.snap=null},get on(){return !!H.snap},get by(){return H.snap?H.snap.by:null}};
  /* grooves and loops play alone: the stone, the chosen sounds, the Dream spell, the body chord and the tide fade out,
     and come back when the music stops */
  window.MUSICON=()=>{if(A.ctx&&!RUN&&!H.quiet&&(!H.snap||H.snap.by==='music'))take({by:'music',keep:true,bed:true,keepEnv:true})};/* the stone stays chosen (its realm groove button lives on it); only its sounds rest */
  window.MUSICOFF=()=>{if(!H.quiet&&H.snap&&H.snap.by==='music'&&!H.snap.music&&!busyM())give()};
  /* body programs and extasis inductions; rites */
  const wrap=fn=>function(x,btn){const same=RUN&&RUN.name===(x.n||x.name);if(!A.ctx||same)return fn.apply(this,arguments);
    /* the body chord and the tide rest too, as they do for Possess and the grooves */
    if(RUN)H.switching=true;try{take({bed:true});return fn.apply(this,arguments)}finally{H.switching=false}};
  runProg=wrap(runProg);runRite=wrap(runRite);
  const bs=stopRun;stopRun=function(){const had=!!RUN;const r=bs.apply(this,arguments);if(had&&!H.switching&&!window.BLANKING&&!H.resetting&&!(window.POSSESS&&POSSESS.on)&&H.snap&&H.snap.by==='ritual')give();/* Possess, Umbra and music keep the hush they hold */return r};
  const br=resetAll;resetAll=function(){H.snap=null;H.resetting=true;try{return br.apply(this,arguments)}finally{H.resetting=false}};

  /* the Dreamachine: its own audio or the sound you have */
  const gate=$('#dreamGate'),room=$('#dream');
  if(gate&&room){let own=true,trip=null;
    const row=document.createElement('div');row.className='dmRow';row.innerHTML='<span>sound</span><button id="dmOwn">play Dreamachine audio</button><button id="dmKeep">keep current audio</button>';
    gate.querySelector('.dmGo').before(row);
    const paint=()=>{row.querySelector('#dmOwn').classList.toggle('on',own);row.querySelector('#dmKeep').classList.toggle('on',!own)};paint();
    row.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();own=b.id==='dmOwn';paint()});
    const hz=()=>clamp(parseFloat(gate.querySelector('#dmHz').textContent)||10,.5,14);
    /* the trip: the beat tone set to the flicker's rate in both ears (binaural, so Proof reads it exactly), and a low
       drone a fifth and an octave under the carrier, swelling in slowly. The brown noise is the Dreamachine's own switch. */
    const tripOn=()=>{if(!A.ctx||trip)return;const ctx=A.ctx,t=ctx.currentTime;
      trip={snap:{beat:S.beat,mode:S.mode,tone:S.tone},src:[],out:gn(ctx,0)};
      if(!gate.querySelector('#dmLock').classList.contains('on'))S.beat=+hz().toFixed(2);/* when the light follows the beat, the beat already leads */S.mode='binaural';if(S.tone<.45)S.tone=.45;paintDial();if(typeof paintModes==='function')paintModes();applyBeat();applyAll();
      const lp=bq(ctx,'lowpass',380,.6);lp.connect(trip.out);trip.out.connect(MB('riteBus'));
      const root=S.fc/2;[[1,'triangle',.5,-4],[1,'sine',.5,4],[1.5,'sine',.22,0],[.5,'sine',.35,0]].forEach(([r,w,a,dt])=>{const o=ctx.createOscillator(),g=gn(ctx,a);o.type=w;o.frequency.value=root*r;o.detune.value=dt;o.connect(g).connect(lp);o.start();trip.src.push(o)});
      const lfo=ctx.createOscillator(),lg=gn(ctx,120);lfo.frequency.value=.05;lfo.connect(lg).connect(lp.frequency);lfo.start();trip.src.push(lfo);
      trip.out.gain.setValueAtTime(0,t);trip.out.gain.linearRampToValueAtTime(.065,t+8)/* measured: with the beat and brown noise the room sits near the board's own level */};
    const tripOff=()=>{const T=trip;if(!T)return;trip=null;const ctx=A.ctx,t=ctx.currentTime;const gp=T.out.gain;/* hold the swell where it is, so leaving early never jumps */if(gp.cancelAndHoldAtTime)gp.cancelAndHoldAtTime(t);else{gp.cancelScheduledValues(t);gp.setValueAtTime(gp.value,t)}gp.setTargetAtTime(0,t,.8);
      setTimeout(()=>{T.src.forEach(o=>{try{o.stop()}catch(_){}});try{T.out.disconnect()}catch(_){}},4000);
      Object.assign(S,T.snap);paintDial();if(typeof paintModes==='function')paintModes();applyBeat();applyAll()};
    let running=false;
    gate.querySelector('#dmEnter').addEventListener('click',()=>{if(!A.ctx||!own)return;running=true;take();tripOn()},true);
    new MutationObserver(()=>{if(room.hidden&&running){running=false;tripOff();if(H.snap&&H.snap.by==='ritual')give()}}).observe(room,{attributes:true,attributeFilter:['hidden']})}}

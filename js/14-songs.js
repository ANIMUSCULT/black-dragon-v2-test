/* Black Dragon II · 14-songs.js: the gem song player and its gem, see-through states, the Proof restyled, the Monad's colours, the stone in the dial, the twins, the dial's ring and lever.
   A plain script, loaded after 13-stone-jewel.js; every file shares one global scope (see js/README.md). */

/* ================= HEY GOD: DRAGON'S SONG, IN TEN STEMS =================
   Each stem is cut into 10 s pieces, each piece carrying 0.2 s of the pieces either
   side (gem-songs/heygod/<stem>-<n>.mp3; bass, drums and percussion mono; pieces where a stem is silent are not stored). The
   pieces are fetched and decoded a few seconds ahead and started on the audio clock, crossfaded over 60 ms in the overlap, so
   ten stems stay sample-locked while only about two pieces per stem sit in memory (the whole song decoded would be over a
   gigabyte). Every piece is encoded the same way, so any decoder delay shifts all of them alike. The song repeats from the top.
   Dragon's groove button plays it; it holds the board as a loop does (HUSH sees it through window.LOOPS: a ritual stops it and
   gives it back where it was). 'sounding now' has its level; the stems' sliders sit in Dragon's sound panel while it plays.
   Level: the ten stems summed measure -13.2 LUFS, RMS .2015; at level .5 the song sits
   where a loop does (.072). */
{const SG={on:false,T0:0,dur:299.12,L:10,P:.2,X:.03,level:.85,prev:null,lv:{},g:null,busy:0,srcs:new Set(),next:null,iv:null,pos:0};
  /* every gem song, and the stone whose groove button plays it */
  const SONGS={heygod:{name:'hey god',dur:299.12,rms:.2015,stems:[['drums','drums','100001100001111111111111111101'],['perc','percussion','100001100001111111111111111101'],['bass','bass','111111111111111111111111111111'],
    ['synth','synth','111111111111111111111111111111'],['keys','keyboard','111111111111111111111111111111'],['strings','strings','001111111111111111111111111111'],
    ['guitar','guitar','000011111111111111111111111111'],['brass','brass','000011100011110001111111001101'],['bvox','voices','110000000000011000111111011111'],['fx','fx','101111100101011011111111111111']]},
    /* Mirror (mirror cinematics): ten stems summed measure -15.1 LUFS, RMS .1726 */
    mirror:{name:'mirror',dur:289.96,rms:.1726,stems:[['vocals','vocals','01000000000011110000000000111'],['bvox','voices','00000000000011110000000000001'],['bass','bass','11111111111111111111111111111'],
      ['perc','percussion','11100110000000011111101110011'],['synth','synth','11111111111111111111111111111'],['keys','keyboard','11111111111111111111111111111'],['strings','strings','00000000000011100001000011111'],
      ['brass','brass','00100000000011100001000011111'],['winds','woodwinds','00000000000011100000000010111'],['fx','fx','11111111111111111111101111111']]},
    /* HEY MOON (HEY MOON CINEMATICS), Universe's song: eleven stems summed measure -14.2 LUFS, RMS .1867 */
    heymoon:{name:'hey moon',dur:334.4,rms:.1867,stems:[['vocals','vocals','0010000000000000000010000000000001'],['drums','drums','1000001111001111111011111111111111'],
      ['perc','percussion','0000001001100101111011111111111101'],['bass','bass','1111111111111111111111111111111111'],['synth','synth','1111111111111111111111111111111111'],
      ['keys','keyboard','1111111111111111111111111111111111'],['guitar','guitar','0111111111111111111110110000011001'],['strings','strings','1111111111111111111111111110001111'],
      ['brass','brass','1100011101111000010000001110001111'],['winds','woodwinds','0111111111111000011000000100001001'],['fx','fx','1110111111111111111111111111111111']]},
    /* BLOOD MOON (file: blood moon cinema), Blood's song: nine stems summed measure -14.6 LUFS, RMS .1577 */
    bloodmoon:{name:'blood moon',dur:289.92,rms:.1577,stems:[['vocals','vocals','00111111111111111111101100111'],['bvox','voices','00111111111111111111111111111'],
      ['bass','bass','11111111111111111111111111111'],['synth','synth','11111111111111111111111111111'],['keys','keyboard','11111111111111111111111111111'],
      ['guitar','guitar','01111111111111111111100111111'],['strings','strings','00111111111111111111111111111'],['brass','brass','00110111111110000111011100011'],
      ['winds','woodwinds','00111111111110111111111111111']]},
    /* BLEED BETWEEN THE LINES (file: bleed betweenthe lines), Heat's song: twelve stems summed measure -14.6 LUFS, RMS .1577 */
    bleed:{name:'bleed between the lines',dur:289.72,rms:.1577,stems:[['vocals','vocals','00001111111011111111101111111'],['bvox','voices','00001111101011111111000000001'],
      ['drums','drums','00000001001111111111101111001'],['perc','percussion','00001001111111111111111111101'],['bass','bass','11111111111111111111111111111'],
      ['synth','synth','11111111111111111111111111111'],['keys','keyboard','11111111111111111111111111111'],['guitar','guitar','01111111111111111111111111111'],
      ['strings','strings','11111111111111111111111111111'],['brass','brass','01101111111011111111011111101'],['winds','woodwinds','00110111111011111111111111101'],
      ['fx','fx','10111111111111111111111111111']]},
    /* DOCTOR DOOM (file: Doctor Doom Cinema), Magnetism's song: nine stems summed measure -14.5 LUFS, RMS .1549 */
    doom:{name:'doctor doom',dur:289.96,rms:.1549,stems:[['vocals','vocals','11111110111111111111111111101'],['bvox','voices','00111110111111111111111111111'],
      ['bass','bass','11111111111111111111111111111'],['synth','synth','11111111111111111111111111111'],['keys','keyboard','11111111111111111111111111111'],
      ['guitar','guitar','11111111011111111111111110001'],['strings','strings','11111111111111111111111111111'],['brass','brass','11111111111111111111111111011'],
      ['winds','woodwinds','00111110111111111111101111101']]},
    /* THE DUST OF WHAT IS LEFT OF US, shown as 'the dust', Sand's song: eight stems summed measure -14.7 LUFS, RMS .1503 */
    dust:{name:'the dust',dur:334.4,rms:.1503,stems:[['vocals','vocals','0000001111111111111011100110100001'],['bass','bass','1111111111111111111111111111111111'],
      ['synth','synth','1111111111111111111111111111111111'],['keys','keyboard','1111111111111111111111111111111111'],['guitar','guitar','0000001111110111111111011110100001'],
      ['strings','strings','1111111111111111111111111111111111'],['brass','brass','0111111111100111111101111111111111'],['winds','woodwinds','0000000111110111111000000000000001']]},
    /* BREATHE (file: brainworm breathe cinema), Breath's song: eleven stems summed measure -14.9 LUFS, RMS .1549 */
    breathe:{name:'breathe',dur:260.68,rms:.1549,stems:[['vocals','vocals','111111111111101111110111111'],['bvox','voices','011111111111111111111100010'],['drums','drums','000100000110101111111000000'],
      ['perc','percussion','000011111111111111111100000'],['bass','bass','111111111111111111111111110'],['synth','synth','111111111111111111111111110'],['keys','keyboard','000011000111111111111111100'],
      ['guitar','guitar','000000000000000000000010000'],['strings','strings','000000111101110111111000000'],['winds','woodwinds','000011111000000001110000000'],['fx','fx','000100100000111000111110000']]},
    /* GO DOWN (file: hey god go down), Ocean's song: nine stems summed measure -14.6 LUFS, RMS .1625 */
    godown:{name:'go down',dur:261.52,rms:.1625,stems:[['vocals','vocals','011111111111111111111111100'],['bvox','voices','011111111111111111111111111'],['perc','percussion','001010001000000000000111110'],
      ['bass','bass','111111111111110111111111110'],['synth','synth','111111111111111111111111111'],['keys','keyboard','011000111111110111111111000'],['strings','strings','111001111111111000000000110'],
      ['winds','woodwinds','001000000000000000000000000'],['fx','fx','111000001100011100000000011']]},
    /* LEGEND (file: LEGEND CINEMA), Nature's song: eleven stems summed measure -16.0 LUFS, RMS .1364 */
    legend:{name:'legend',dur:204.4,rms:.1364,stems:[['vocals','vocals','011011111111100111110'],['bvox','voices','111111111111111111111'],['drums','drums','001000110001111111011'],
      ['perc','percussion','001000110000111111111'],['bass','bass','111111111111111111111'],['synth','synth','111111111111111111111'],['keys','keyboard','001111111111111111111'],
      ['guitar','guitar','000000000000110000000'],['strings','strings','111111111111111110110'],['winds','woodwinds','111010001011000000000'],['fx','fx','111000000000011000111']]},
    /* OBSESSION MAGIC, the Obsession stone's song: ten stems summed measure -14.7 LUFS, RMS .1590 */
    obsession:{name:'obsession magic',dur:199.12,rms:.159,stems:[['vocals','vocals','11111111111111111111'],['bvox','voices','01111111111111101110'],['drums','drums','00000000000000000110'],
      ['perc','percussion','00000000000111100001'],['bass','bass','11111111111111111111'],['synth','synth','11111111111111111111'],['keys','keyboard','11111111111110010101'],
      ['strings','strings','00001011011100011000'],['winds','woodwinds','11000011000000000000'],['fx','fx','11101111010001100111']]},
    /* WIGGLE SQUISHY, Wyrm's song: eleven stems summed measure -14.5 LUFS, RMS .1462 */
    wiggle:{name:'wiggle squishy',dur:177.92,rms:.1462,stems:[['vocals','vocals','011011111111110000'],['bvox','voices','011111111111110001'],['drums','drums','000000110000111111'],
      ['perc','percussion','000110111011011111'],['bass','bass','011111111111111111'],['guitar','guitar','111101111111011000'],['synth','synth','111111111111111111'],
      ['keys','keyboard','001111111111111111'],['strings','strings','111111111111111100'],['winds','woodwinds','100010110000000000'],['fx','fx','000000000001111111']]},
    /* HEY SNAKE (file: hey snake cinema), Dream's song: ten stems summed measure -14.8 LUFS, RMS .1600 */
    heysnake:{name:'hey snake',dur:172.36,rms:.16,stems:[['vocals','vocals','110111111111111100'],['bvox','voices','110111111000011000'],['drums','drums','000000011001111111'],
      ['perc','percussion','001001111111111111'],['bass','bass','111111111111111110'],['synth','synth','111111111111111111'],['keys','keyboard','000000111001000000'],
      ['strings','strings','010010111111111000'],['winds','woodwinds','000000000011000000'],['fx','fx','111111111111110111']]},
    /* WOLVES, Raw's song: eleven stems summed measure -14.7 LUFS, RMS .1720 */
    wolves:{name:'wolves',dur:189.72,rms:.172,stems:[['vocals','vocals','0111111111111111100'],['bvox','voices','1111111111111101100'],['drums','drums','0000001110000111110'],
      ['perc','percussion','0000011111111010001'],['bass','bass','1111111111111111111'],['guitar','guitar','0000011000000000000'],['synth','synth','1111111111111100111'],
      ['keys','keyboard','0111111111011111111'],['strings','strings','0111111111111000001'],['winds','woodwinds','0111111111110000000'],['fx','fx','0100010011111000011']]},
    /* POISON RAIN, Celestial's song: twelve stems summed measure -15.0 LUFS, RMS .1639 */
    poisonrain:{name:'poison rain',dur:179.88,rms:.1639,stems:[['vocals','vocals','001011111111111111'],['bvox','voices','000111000111111110'],['drums','drums','000000001000111001'],['perc','percussion','000000111111111001'],['bass','bass','011111111111111111'],['guitar','guitar','000001100000000000'],['synth','synth','111111111111111111'],['keys','keyboard','011011011110001111'],['strings','strings','001101111111111001'],['brass','brass','000000000000000001'],['winds','woodwinds','001001111100000000'],['fx','fx','001111011111010111']]},
    /* OMG, Temple's song: ten stems summed measure -14.8 LUFS, RMS .1524 */
    omg:{name:'omg',dur:162.4,rms:.1524,stems:[['vocals','vocals','01111111111110000'],['bvox','voices','01111111111110000'],['drums','drums','00001111111111100'],['perc','percussion','00100111111111111'],['bass','bass','11111111111111111'],['guitar','guitar','11111111111100000'],['synth','synth','11111111111111111'],['keys','keyboard','01111111000111111'],['strings','strings','11111111111011100'],['fx','fx','00100100000011100']]}};
  const SONGFOR={dragon:'heygod',magic:'mirror',universe:'heymoon',blood:'bloodmoon',heat:'bleed',wyrm:'wiggle',magnetism:'doom',sand:'breathe',breath:'dust',wet:'godown',nature:'legend',lust:'obsession',dream:'heysnake',animal:'wolves',celestial:'poisonrain',freeze:'omg'};
  let CUR='heygod',STEMS=SONGS.heygod.stems,TRIM=.072/.2015,NAME='hey god';
  const LVS={};Object.keys(SONGS).forEach(id=>{const o={};try{Object.assign(o,JSON.parse(localStorage.getItem('bd-'+id)||'{}'))}catch(_){}SONGS[id].stems.forEach(([st])=>{if(typeof o[st]!=='number')o[st]=.5});LVS[id]=o});
  SG.lv=LVS.heygod;
  const ALLST=[...new Set(Object.values(SONGS).flatMap(x=>x.stems.map(t=>t[0])))];
  const save=()=>{try{localStorage.setItem('bd-'+CUR,JSON.stringify(SG.lv))}catch(_){}};
  /* choose the song to play (only while none plays): its stems, length, level and sliders */
  const use=id=>{if(!SONGS[id]||id===CUR||SG.on)return;const x=SONGS[id];CUR=id;STEMS=x.stems;TRIM=.072/x.rms;NAME=x.name;SG.dur=x.dur;SG.lv=LVS[id];SG.pos=0;lastK=Math.ceil(SG.dur/SG.L)-1;
    if(SG.g)ALLST.forEach(st=>SG.g.st[st].gain.setTargetAtTime(STEMS.some(t=>t[0]===st)?SG.lv[st]*2:0,A.ctx.currentTime,.08))};
  const build=()=>{if(SG.g)return SG.g;const ctx=A.ctx,g={st:{}};
    g.bus=gn(ctx,0);g.hp=bq(ctx,'highpass',25,.7);
    /* mono and stereo stems meet here: hold the filter and the bus at two channels, or a channel change resets the biquad and clicks */
    [g.bus,g.hp].forEach(n=>{n.channelCount=2;n.channelCountMode='explicit'});
    g.hp.connect(g.bus);g.bus.connect(A.master);
    ALLST.forEach(id=>{const s=gn(ctx,STEMS.some(t=>t[0]===id)?SG.lv[id]*2:0);s.channelCount=2;s.channelCountMode='explicit';s.connect(g.hp);g.st[id]=s});return SG.g=g};
  /* cancel first: a song stopped just before (another song taking its place) leaves a fade to 0 scheduled that would win */
  const setLevel=()=>{if(!SG.g)return;const p=SG.g.bus.gain,t=A.ctx.currentTime;p.cancelScheduledValues(t);p.setValueAtTime(p.value,t);p.setTargetAtTime(SG.on?SG.level*2*TRIM:0,t,.12)};
  const setStem=id=>{if(SG.g)SG.g.st[id].gain.setTargetAtTime(SG.lv[id]*2,A.ctx.currentTime,.06)};
  /* the stems live in their own public repo (black-dragon-v2-songs, 2026-12-13); locally, or if that host fails, media/audio/gem-songs/heygod/. Every gem song has its own folder under gem-songs/ */
  const SONGBASE='https://animuscult.github.io/black-dragon-v2-songs/';
  const songFetch=p=>fetch(SONGBASE+p).then(r=>{if(!r.ok)throw new Error(r.status);return r}).catch(()=>fetch('media/audio/'+p));
  const load=(id,k)=>songFetch('gem-songs/'+CUR+'/'+id+'-'+k+'.mp3').then(r=>r.arrayBuffer()).then(a=>A.ctx.decodeAudioData(a));
  let lastK=Math.ceil(SG.dur/SG.L)-1;
  /* one piece of every stem, to start on the clock at song time k*L of pass `it` */
  const place=(k,it,my)=>{const ctx=A.ctx,when=SG.T0+it*SG.dur+k*SG.L,len=Math.min(SG.L,SG.dur-k*SG.L),end=when+len,X=SG.X;
    return Promise.all(STEMS.map(([id,,live])=>live[k]==='1'?load(id,k).then(b=>{if(my!==SG.busy||!SG.on)return;
      const now=ctx.currentTime;if(end+X<=now)return;
      const src=ctx.createBufferSource(),f=gn(ctx,0);src.buffer=b;src.connect(f).connect(SG.g.st[id]);
      const t0=when-SG.P;/* the piece's first sample is song time k*L - P */
      if(when-X>=now){f.gain.setValueAtTime(0,when-X);f.gain.linearRampToValueAtTime(1,when+X)}
      else{f.gain.setValueAtTime(0,now);f.gain.linearRampToValueAtTime(1,now+.25)}/* late, or a resume mid-piece: a soft fade in */
      f.gain.setValueAtTime(1,Math.max(now+.26,end-X));f.gain.linearRampToValueAtTime(0,end+X);
      if(t0>=now)src.start(t0);else src.start(now,now-t0);src.stop(end+X+.05);
      src._f=f;SG.srcs.add(src);src.onended=()=>{SG.srcs.delete(src);try{f.disconnect()}catch(_){}}}).catch(()=>{}):null))};
  const tick=()=>{if(!SG.on||!SG.next)return;const ctx=A.ctx;let n=SG.next;
    while(SG.T0+n.it*SG.dur+n.k*SG.L-ctx.currentTime<7){if(SG.queue&&n.it>=1)break;place(n.k,n.it,SG.busy);n=n.k>=lastK?{k:0,it:n.it+1}:{k:n.k+1,it:n.it}}SG.next=n;
    SG.pos=((ctx.currentTime-SG.T0)%SG.dur+SG.dur)%SG.dur;
    /* the queue: at the end of a song the next one plays, round and round; its opening is fetched a few seconds early */
    if(SG.queue){const left=SG.T0+SG.dur-ctx.currentTime;if(left<8&&!SG.pre){SG.pre=true;const nx=SONGS[nextOf(CUR)];nx.stems.forEach(([id,,live])=>{if(live[0]==='1')songFetch('gem-songs/'+nextOf(CUR)+'/'+id+'-0.mp3').catch(()=>{})})}
      if(left<.15)swap(nextOf(CUR))}};
  const QUEUE=Object.keys(SONGS),nextOf=id=>QUEUE[(QUEUE.indexOf(id)+1)%QUEUE.length],prevOf=id=>QUEUE[(QUEUE.indexOf(id)+QUEUE.length-1)%QUEUE.length];
  /* one song gives way to the next without handing the board back: its pieces fade out, the next one starts */
  const swap=id=>{SG.busy++;clearInterval(SG.iv);SG.iv=null;SG.on=false;const t=A.ctx.currentTime,old=[...SG.srcs];SG.srcs.clear();
    old.forEach(s=>{try{if(s._f){s._f.gain.cancelScheduledValues(t);s._f.gain.setValueAtTime(s._f.gain.value,t);s._f.gain.linearRampToValueAtTime(0,t+.5)}s.stop(t+.55)}catch(_){}});
    const q=SG.queue;play(0,id);SG.queue=q;paint()};
  /* the songs always play in the rotation, one after another. The stone's song button plays this stone's song (or stops it
     when it is the one playing); the player by the dial turns the music on and off, and steps to the next or previous song */
  const press=()=>{if(!A.ctx)return say('enter first, then play the song');const mine=SONGFOR[ENV];
    if(!SG.on){play(0,mine||CUR);return}
    if(mine&&CUR!==mine){swap(mine);say('the song · '+NAME);return}
    stop();SG.pos=0;say('music off')};
  const toggle=()=>{if(!A.ctx)return say('enter first, then play the song');if(SG.on){stop();SG.pos=0;say('music off')}else play(0,SONGFOR[ENV]||CUR)};
  const step=dir=>{if(!A.ctx)return say('enter first, then play the song');const base=SG.on?CUR:(SONGFOR[ENV]||CUR),id=dir>0?nextOf(base):prevOf(base);if(SG.on)swap(id);else play(0,id);say((dir>0?'next':'previous')+' · '+NAME)};
  /* choosing a stone plays its song: the song takes over from whatever was playing and the board rests under it. A stone
     without a song leaves the music playing, and its own sounds rest under the song too. Only a stone chosen by hand or on the
     stones page; never at start-up, reset or presets. */
  /* the song keeps playing and the stone's own sounds rest under it (the altar's stone steps) */
  const restUnder=()=>{if(SG.on)try{liveList().forEach(e=>{if(e[1]&&!/^keys|^song/.test(e[0]))try{e[1]()}catch(_){}})}catch(_){}};
  const forStone=id=>{if(!A.ctx||A.ctx.state!=='running')return;const mine=SONGFOR[id];
    if(mine){if(SG.on&&CUR===mine)return;if(SG.on){swap(mine);say('the song · '+NAME)}else play(0,mine);return}
    /* a stone with no song plays its groove: the song stops, the groove takes its place */
    const R=((window.REALMS&&REALMS.data)||{})[id]||(window.STONEGR||{})[id];
    if(R&&R.groove&&window.GROOVE){if(GROOVE.G.cur&&GROOVE.G.cur[0]===R.groove)return;if(SG.on)stop();setTimeout(()=>{try{GROOVE.play(R.groove);say('the groove · '+(R.gn||R.groove))}catch(_){}},SG.on?0:50);return}
    if(SG.on)try{liveList().forEach(e=>{if(e[1]&&!/^keys|^song/.test(e[0]))try{e[1]()}catch(_){}})}catch(_){}};
  /* the song or groove changes only once a stone has stayed chosen for a moment, so stepping quickly through the stones does not
     start loading and fading a song for every stone passed */
  {const st=document.getElementById('stones');let tm=0;if(st)st.addEventListener('click',e=>{const b=e.target.closest('.stone');if(!b)return;const id=b.dataset.id;clearTimeout(tm);tm=setTimeout(()=>{if(ENV!==id)return;if(window.SONGKEEP&&SONGKEEP()){restUnder();return}forStone(id)},550)})}
  const paint=()=>{document.querySelectorAll('#pads .rlmG').forEach(fixBtn);paintMix();if(typeof paintLive==='function')paintLive()};
  const play=(from,id)=>{if(!A.ctx)return say('enter first, then play the song');if(SG.on)return;use(id||SONGFOR[ENV]||CUR);
    SG.on=true;SG.queue=true;SG.pre=false;const my=++SG.busy;
    /* each song starts with the beat dial at 12 o'clock: 4.47 Hz, the middle of its 0.5 to 40 Hz log scale; it can be turned after */
    try{S.beat=4.47;paintDial();applyBeat()}catch(_){}/* on before the groove or loop stops, so the board is not handed back in between */
    /* every other sound stops while the song plays: a ritual and Possess end, the board rests (stone, chosen sounds,
       Dream spell, body chord, tide), the beat tone, air and whisper go to zero, and anything else still listed in 'sounding now' is put
       away. The keys stay playable. When the song stops, the board, the beat tone, air and whisper come back. */
    SG.starting=true;try{if(window.GROOVE&&GROOVE.G.cur)GROOVE.stop();if(OL.cur)OL.stop();
      if(!(window.HUSH&&HUSH.by==='ritual'&&!RUN)){if(RUN&&typeof stopRun==='function')stopRun();if(window.POSSESS&&POSSESS.on){const pb=$i2('bPossess');if(pb)pb.click()}}
      OM();if(!SG.prev)SG.prev={tone:S.tone,air:S.air,close:S.close};S.tone=0;S.air=0;S.close=0;paintKnobs();applyAll();
      try{liveList().forEach(e=>{if(e[1]&&!/^keys|^song/.test(e[0]))try{e[1]()}catch(_){}})}catch(_){}}finally{SG.starting=false}
    build();const s0=Math.max(0,from||0),k0=Math.floor(s0/SG.L);say('the song · '+NAME+' · loading');paint();
    Promise.all(STEMS.map(([id,,live])=>live[k0]==='1'?load(id,k0):null)).then(()=>{if(my!==SG.busy)return;
      SG.T0=A.ctx.currentTime+.12-s0;SG.next={k:k0,it:0};setLevel();clearInterval(SG.iv);SG.iv=setInterval(tick,250);tick();say('the song · '+NAME)})
      .catch(()=>{if(my===SG.busy){SG.on=false;paint();say('the song would not load on this device')}})};
  const stop=(quiet)=>{if(!SG.on)return;SG.on=false;SG.queue=false;SG.busy++;clearInterval(SG.iv);SG.iv=null;
    if(SG.g){const t=A.ctx.currentTime,b=SG.g.bus.gain;b.cancelScheduledValues(t);b.setValueAtTime(b.value,t);b.linearRampToValueAtTime(0,t+.6)}
    const old=[...SG.srcs];SG.srcs.clear();setTimeout(()=>old.forEach(s=>{try{s.stop()}catch(_){}}),700);
    if(SG.prev){const v=SG.prev;SG.prev=null;['tone','air','close'].forEach(k=>{if(!S[k])S[k]=v[k]});paintKnobs();applyAll()}
    paint();if(!quiet&&window.MUSICOFF)MUSICOFF()};
  /* the board's music hooks: the song counts as the loop that is playing */
  const OL=window.LOOPS;window.LOOPS={play:id=>SONGS[id]?play(id===CUR?SG.pos:0,id):OL.play(id),stop:()=>{if(SG.on)stop();if(OL.cur)OL.stop()},get cur(){return SG.on?CUR:OL.cur}};
  /* any groove or loop that starts takes the song's place */
  const OM=window.MUSICON;window.MUSICON=function(){if(SG.on&&!SG.starting)stop(true);return OM.apply(this,arguments)};
  const br=resetAll;resetAll=function(){SG.prev=null;if(SG.on){stop(true);SG.pos=0}SG.level=.85;const mi=document.querySelector('#pads .songMix input[data-st=master]');if(mi)mi.value=SG.level;return br.apply(this,arguments)};
  const bl=liveList;liveList=function(){const R=bl();if(SG.on)R.push(['song · '+NAME,()=>{stop();SG.pos=0},[()=>SG.level,v=>{SG.level=v;setLevel();const mi=document.querySelector('#pads .songMix input[data-st=master]');if(mi)mi.value=v}]]);return R};
  /* Dragon's groove button plays the song in place of 'the dragon walks' */
  /* the groove button of a stone with a song (Dragon: hey god, Black Magic: mirror) plays that song */
  const isDr=()=>!!SONGFOR[ENV],mine=()=>SG.on&&CUR===SONGFOR[ENV];
  try{Object.keys(SONGFOR).forEach(k=>{if(window.REALMS&&REALMS.data[k])REALMS.data[k].gn=SONGS[SONGFOR[k]].name})}catch(_){}
  const fixBtn=b=>{if(!isDr())return;const on=SG.on,tx=(!SG.on||CUR!==SONGFOR[ENV])?'play · '+SONGS[SONGFOR[ENV]].name:'stop · '+SONGS[SONGFOR[ENV]].name;if(b.textContent!==tx)b.textContent=tx;if(b.classList.contains('on')!==on)b.classList.toggle('on',on)};
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.rlmG');if(!b||!isDr())return;e.stopImmediatePropagation();e.preventDefault();
    press()},true);
  const mo=new MutationObserver(ms=>{for(const m of ms){const b=m.target.closest?m.target.closest('.rlmG'):m.target.parentNode&&m.target.parentNode.closest&&m.target.parentNode.closest('.rlmG');if(b)fixBtn(b)}});
  const watch=()=>{const p=$i2('pads');if(!p){setTimeout(watch,500);return}mo.observe(p,{subtree:true,childList:true,characterData:true,attributes:true,attributeFilter:['class']});
    new MutationObserver(()=>paintMix()).observe(p,{childList:true})};
  const $i2=id=>document.getElementById(id);
  /* the stems' sliders, in Dragon's sound panel while the song plays */
  const css=document.createElement('style');css.textContent=`
  #pads .songMix{grid-column:1/-1;display:grid;grid-template-columns:1fr 1fr;gap:3px 14px;margin:2px 0 10px;padding:8px 10px;border:1px solid rgba(255,255,255,.12);border-radius:10px;background:rgba(0,0,0,.25)}
  #pads .songMix .sgMaster{grid-column:1/-1;margin-bottom:4px}
  #pads .songMix h4{grid-column:1/-1;margin:0 0 2px;font:13px/1.2 "Grenze Gotisch",serif;letter-spacing:.04em;color:var(--th,#f2455c);font-weight:400}
  #pads .songMix label{display:flex;align-items:center;gap:8px;font:11px/1 Texturina,serif;color:#e8dfd2;min-width:0}
  #pads .songMix label span{flex:0 0 66px;text-align:right;opacity:.85}
  #pads .songMix input{flex:1;min-width:0;accent-color:var(--th,#f2455c);height:16px}
  @media (max-width:1000px){#pads .songMix label{font-size:13px}#pads .songMix input{height:24px}}`;document.head.appendChild(css);
  const paintMix=()=>{const p=$i2('pads');if(!p)return;let m=p.querySelector('.songMix');const want=isDr()&&mine();
    if(!want){if(m)m.remove();return}
    if(!m){m=document.createElement('div');m.className='songMix';
      m.innerHTML='<h4>the stems</h4><label class="sgMaster" title="the whole song"><span>master</span><input type="range" min="0" max="1" step=".01" value="'+SG.level+'" data-st="master" aria-label="song master level"></label>'+STEMS.map(([id,n])=>`<label title="${n} · the middle is the song as made"><span>${n}</span><input type="range" min="0" max="1" step=".01" value="${SG.lv[id]}" data-st="${id}" aria-label="${n} level"></label>`).join('');
      ['pointerdown','click','mousedown','touchstart'].forEach(ev=>m.addEventListener(ev,e=>e.stopPropagation()));
      m.addEventListener('input',e=>{const id=e.target.dataset.st;if(!id)return;if(id==='master'){SG.level=+e.target.value;setLevel();say('the song · '+Math.round(SG.level*100));if(typeof paintLive==='function')paintLive();return}SG.lv[id]=+e.target.value;setStem(id);save();say(`${STEMS.find(x=>x[0]===id)[1]} · ${Math.round(SG.lv[id]*100)}`)});
      m.addEventListener('dblclick',e=>{const i=e.target.closest('input');if(!i||i.dataset.st==='master')return;i.value=.5;SG.lv[i.dataset.st]=.5;setStem(i.dataset.st);save()});}
    const g=p.querySelector('.rlmG');if(g){if(g.nextSibling!==m)g.after(m)}else if(m.parentNode!==p)p.prepend(m)};
  watch();EVERY('hey god',700,()=>{paintMix();document.querySelectorAll('#pads .rlmG').forEach(fixBtn)});
  /* the song's master level, nudged from the gem: up or down by d, kept in step with the mixer and the stems panel */
  const vol=d=>{SG.level=Math.max(0,Math.min(1,Math.round((SG.level+d)*100)/100));setLevel();const mi=document.querySelector('#pads .songMix input[data-st=master]');if(mi)mi.value=SG.level;say('the song · volume '+Math.round(SG.level*100));if(typeof paintLive==='function')try{paintLive()}catch(_){}return SG.level};
  window.SONG={play,stop,press,toggle,vol,next:()=>step(1),prev:()=>step(-1),SG,SONGS,SONGFOR,QUEUE,get queue(){return !!SG.queue},get STEMS(){return STEMS},get on(){return SG.on},get cur(){return CUR},get name(){return NAME},
    /* the song the gem would play now: the chosen stone's, else the last one */
    nameFor:()=>SG.on?NAME:SONGS[SONGFOR[ENV]||CUR].name,stoneFor:()=>{const id=SG.on?CUR:(SONGFOR[ENV]||CUR);return Object.keys(SONGFOR).find(k=>SONGFOR[k]===id)||'dragon'}}}

/* ================= THE SONG'S GEM BESIDE THE DRAGON STONE =================
   A small round window like the one in the middle of the Dragon jewel: Dragon's film still behind glass, a dark rim and a pale ring,
   a glint. Pressing it plays or stops the song from anywhere, whatever stone is chosen. Playing, the ring glows and the picture turns
   slowly with the sound. On computers it sits at the lower right of the stone jewel; where the stones show as buttons (phones,
   Vigil) it sits inside the Dragon stone's button, at its right end, and a press on it does not choose the stone. Canvas only:
   no filters or shadows animate. */
{const $i=id=>document.getElementById(id);
  const css=document.createElement('style');css.textContent=`
  .songGem{position:absolute;z-index:6;padding:0;margin:0;border:0;background:none;cursor:pointer;pointer-events:auto;border-radius:50%;-webkit-tap-highlight-color:transparent}
  .songGem canvas,#jwBox>.songGem>canvas{display:block!important;width:100%!important;height:100%!important;margin:0!important;position:static!important;filter:none!important}
  #jwBox>.songGem{width:46px;height:46px}
  .stone[data-id=dragon]{position:relative}
  .stone[data-id=dragon]>.songGem{width:30px;height:30px;right:8px;top:50%;margin-top:-15px}
  body.vigil .stone[data-id=dragon]>.songGem{width:22px;height:22px;right:3px;margin-top:-11px}
  @media (max-width:1000px){.stone[data-id=dragon]>.songGem{width:34px;height:34px;margin-top:-17px}}
  @media (min-width:1001px){
    .deck>.songGem{width:96px;height:96px;right:-4px}
    .deck>.songGem::after{content:attr(data-nm);position:absolute;left:0;right:0;bottom:-6px;text-align:center;font:12px/1 "Grenze Gotisch",serif;letter-spacing:.06em;color:rgba(255,236,214,.8);text-shadow:0 1px 3px #000;pointer-events:none}
    body.gemDeck #keysBar,body.gemDeck #live,body.gemDeck #keys{margin-right:104px!important}}`;document.head.appendChild(css);
  const el=document.createElement('span');el.className='songGem';el.setAttribute('role','button');el.tabIndex=0;
  const cv=document.createElement('canvas');el.appendChild(cv);const g=cv.getContext('2d');
  const img=new Image();const film=()=>(window.STONEFILM&&STONEFILM[window.SONG&&SONG.stoneFor?SONG.stoneFor():'dragon'])||'';let imgFor='';
  const on=()=>!!(window.SONG&&SONG.on);
  const label=()=>{const nm=window.SONG&&SONG.nameFor?SONG.nameFor():'hey god',t=nm+' · left: previous song, right: next song, top: louder, bottom: quieter, centre: '+(on()?'music off':'music on');el.title=t;el.setAttribute('aria-label',t);el.dataset.nm=nm};
  const act=k=>{if(!window.SONG)return;if(k==='up'||k==='down'){SONG.vol(k==='up'?.08:-.08);draw(performance.now()/1000,true);return}if(k<0)SONG.prev();else if(k>0)SONG.next();else SONG.toggle();label();draw(performance.now()/1000,true)};
  /* where the press lands: the left part of the gem steps back, the right part steps on, the top turns the song up, the bottom
     turns it down, the middle turns the music on and off */
  const zone=e=>{const r=el.getBoundingClientRect(),tw=el.parentNode&&el.parentNode.id==='core',rad=r.width*(tw?.25:.36),dx=e.clientX-(r.left+r.width/2),dy=e.clientY-(r.top+r.height/2),c=rad*.38;
    if(Math.abs(dy)>c&&Math.abs(dy)>Math.abs(dx))return dy<0?'up':'down';return dx<-c?-1:dx>c?1:0};
  ['pointerdown','mousedown','touchstart'].forEach(ev=>el.addEventListener(ev,e=>e.stopPropagation()));
  el.addEventListener('click',e=>{e.stopPropagation();e.preventDefault();act(e.detail===0?0:zone(e))});
  el.addEventListener('keydown',e=>{const k={Enter:0,' ':0,ArrowLeft:-1,ArrowRight:1,ArrowUp:'up',ArrowDown:'down'}[e.key];if(k!==undefined){e.preventDefault();e.stopPropagation();act(k)}});
  /* the gem's own listener stops the press there, so the stone button around it never hears it */
  let ang=0,tL=0;
  function draw(T,force){const w=el.offsetWidth;if(!w)return;const d=Math.min(2,devicePixelRatio||1),px=Math.round(w*d);if(cv.width!==px||cv.height!==px){cv.width=px;cv.height=px}
    const f=film();if(f&&f!==imgFor){imgFor=f;img.src='media/jewel/'+f+'.jpg'}
    const p=on(),H=window.HEAR||{lvl:0,kick:0},lv=p?Math.min(1,H.lvl||0):0,dt=Math.min(.1,T-tL);tL=T;if(p)ang+=dt*(.15+lv*.5);
    g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,w);const tw=el.parentNode&&el.parentNode.id==='core',c=w/2,r=w*(tw?.25:.36),C=tw&&window.TWINC?TWINC[1]:[255,138,42],HI=tw&&window.TWINC?TWINC[3]:[255,214,150];
    /* glow */
    {const q=g.createRadialGradient(c,c,r*.8,c,c,w*.5);q.addColorStop(0,`rgba(${C},${p?.35+lv*.35:.14})`);q.addColorStop(1,`rgba(${C},0)`);g.fillStyle=q;g.fillRect(0,0,w,w)}
    /* the window */
    g.save();g.beginPath();g.arc(c,c,r,0,6.283);g.clip();g.fillStyle='#040205';g.fillRect(0,0,w,w);
    /* the song's gem beside the dial shows what the Monad shows: the film on screen, square-cropped, on the Monad's own sway and clock, on every stone */
    const vl=tw&&document.getElementById('veil');
    if(vl&&vl.readyState>=2){const S0=window.TWINSRC?TWINSRC(vl):{src:vl,w:vl.videoWidth||1,h:vl.videoHeight||1},vw=S0.w,vh=S0.h,s=Math.min(vw,vh),z=r*2.3;g.save();g.translate(c,c);g.rotate(Math.sin(T*.17)*.22);try{g.drawImage(S0.src,(vw-s)/2,(vh-s)/2,s,s,-z/2,-z/2,z,z)}catch(e){}g.restore()}
    else if(img.complete&&img.naturalWidth){const s=Math.min(img.naturalWidth,img.naturalHeight),z=r*2.3;g.save();g.translate(c,c);g.rotate(Math.sin(ang)*.4+ang*.2+(tw?Math.sin(T*.17)*.22:0));if(tw){const k=1+.05*Math.sin(T*.4);g.scale(k,k)}g.globalAlpha=p||tw?1:.62;
      g.drawImage(img,(img.naturalWidth-s)/2,(img.naturalHeight-s)/2,s,s,-z/2,-z/2,z,z);g.restore()}
    {const q=g.createRadialGradient(c,c,r*.5,c,c,r);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.8,'rgba(60,18,4,.45)');q.addColorStop(1,'rgba(4,2,5,.95)');g.fillStyle=q;g.fillRect(0,0,w,w)}
    g.restore();
    g.strokeStyle=`rgba(255,248,238,${p?.75+lv*.25:.5})`;g.lineWidth=Math.max(1,r*.07);g.beginPath();g.arc(c,c,r,0,6.283);g.stroke();
    g.strokeStyle=`rgba(${HI},${p?.55+lv*.4:.22})`;g.lineWidth=Math.max(.8,r*.05);g.beginPath();g.arc(c,c,r*1.14,0,6.283);g.stroke();
    g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.arc(c-r*.4,c-r*.36,r*.1,0,6.283);g.fill()}
  /* 2026-12-13: on computers, outside Vigil, the gem sits
     to the right of the keys, level with the Monad on their left; the keys, the keys bar and sounding now make room for it */
  const dk=()=>!MOBILE&&!document.body.classList.contains('vigil')&&innerWidth>1000&&document.querySelector('.deck');
  const place=()=>{const TH=window.GEMHOME&&GEMHOME();if(TH){document.body.classList.remove('gemDeck');if(el.parentNode!==TH)TH.appendChild(el);el.style.left=el.style.top='';label();return}
    const box=$i('jwBox'),jw=document.body.classList.contains('jwOn')&&box&&box.offsetWidth,st=document.querySelector('#stones .stone[data-id=dragon]'),deck=dk();
    document.body.classList.toggle('gemDeck',!!deck);
    if(deck){if(el.parentNode!==deck)deck.appendChild(el);const m=$i('monad'),s=el.offsetWidth||96;
      if(m&&m.offsetParent===deck){el.style.top=Math.round(m.offsetTop+m.offsetHeight/2-s/2)+'px'}el.style.left=''}
    else if(jw){const k=box.querySelector('canvas');if(el.parentNode!==box)box.appendChild(el);if(k){const W=k.offsetWidth,R=W*.31,cx=k.offsetLeft+W/2,cy=k.offsetTop+k.offsetHeight/2,s=el.offsetWidth||46;
        el.style.left=Math.round(cx+R*1.12-s/2)+'px';el.style.top=Math.round(cy+R*.62-s/2)+'px'}}
    else if(st){if(el.parentNode!==st)st.appendChild(el);el.style.left='';el.style.top=''}
    else if(el.parentNode)el.remove();label()};
  let last=0,gF=0;const loop=()=>{requestAnimationFrame(loop);const T=performance.now()/1000;if(document.hidden||!el.isConnected)return;
    const due=on()||(el.parentNode&&el.parentNode.id==='core');if((due&&!(MOBILE&&(gF++&1)))||T-last>1){last=T;draw(T)}};/* phones: thirty a second */
  EVERY('the song’s gem beside the dragon stone · place',600,place);setTimeout(()=>{place();loop()},1200)}

/* ================= SEE-THROUGH STATES =================
   Computers only: the state buttons keep a third of their glass and the panel behind them lets the picture through; the lit state stays
   solid. Phones keep theirs (no backdrop blur there, the iPhone rule). */
{const css=document.createElement('style');css.textContent=`@media (min-width:1001px) and (pointer:fine){
  .st:not(.on){background:radial-gradient(60% 90% at 50% 0%,rgba(255,255,255,.12),rgba(0,0,0,0) 72%),linear-gradient(rgba(255,255,255,.08),rgba(255,255,255,.01) 46%,rgba(255,255,255,.04))!important;border-color:rgba(255,255,255,.2)!important;box-shadow:none!important}
  .st:not(.on)>*{text-shadow:0 1px 3px rgba(0,0,0,.85)}
  #states{background:rgba(9,9,11,.22)!important;backdrop-filter:blur(6px) saturate(1.1)!important;-webkit-backdrop-filter:blur(6px) saturate(1.1)!important}}`;document.head.appendChild(css)}

/* ================= THE PROOF, RESTYLED =================
   Computers only, look only: nothing it reads or measures changes. A dark glass panel with a faint wash of the stone's colour
   (--th), the three ears as a ruled table with the difference lit in that colour, the strip in a recessed band, the wave in a
   recessed well, the three modes as one segmented capsule, and the two buttons as slim ghost pills. */
{const css=document.createElement('style');css.textContent=`@media (min-width:1001px){
#proof{background:linear-gradient(180deg,color-mix(in srgb,var(--th,#f2455c) 10%,rgba(14,9,14,.72)),rgba(8,6,10,.7) 38%)!important;border:1px solid rgba(255,236,214,.14)!important;border-radius:18px!important;
  box-shadow:inset 0 1px 0 rgba(255,248,238,.12),inset 0 0 0 1px rgba(0,0,0,.35),0 10px 30px rgba(0,0,0,.35)!important}
#proof>h2{font-family:"Grenze Gotisch",serif!important;font-style:normal!important;font-weight:500!important;font-size:25px!important;letter-spacing:.03em;color:#fff4e6}
#proof>.tag{border:1px solid color-mix(in srgb,var(--th,#f2455c) 70%,transparent)!important;background:color-mix(in srgb,var(--th,#f2455c) 12%,transparent)!important;color:color-mix(in srgb,var(--th,#f2455c) 75%,#fff)!important;border-radius:20px!important;padding:2px 9px!important;letter-spacing:.08em}
#proof dl.read{margin:10px 0 8px!important;row-gap:0!important;align-items:baseline}
#proof dl.read dt,#proof dl.read dd,#proof dl.read>span{padding:5px 0!important;border-bottom:1px solid rgba(255,236,214,.08)}
#proof dl.read dt{font:11px/1.2 Texturina,serif!important;letter-spacing:.1em;text-transform:lowercase;opacity:.62}
#proof dl.read dd{color:#f6e9d8!important;font-size:19px!important;text-align:right;margin:0!important;letter-spacing:.02em}
#proof dl.read>span{opacity:.45;padding-left:6px!important;font-size:10px!important}
#proof dl.read dd#mD{color:color-mix(in srgb,var(--th,#f2455c) 85%,#fff)!important;font-size:21px!important;text-shadow:0 0 14px color-mix(in srgb,var(--th,#f2455c) 45%,transparent)}
#proof dl.read #lD,#proof dl.read #mD,#proof dl.read #mD+span{border-bottom:0}
#pstrip{column-gap:0!important;background:rgba(0,0,0,.28);border:1px solid rgba(255,236,214,.08);border-radius:10px;padding:6px 4px!important;box-shadow:inset 0 1px 4px rgba(0,0,0,.45)}
#pstrip>span{border-right:1px solid rgba(255,236,214,.07);padding:0 3px;min-width:0}#pstrip>span:last-child{border-right:0}
#pstrip i{font-style:normal!important;font-size:8.5px!important;letter-spacing:.12em;text-transform:uppercase;opacity:.5}
#pstrip b{font-weight:400!important;font-size:10.5px!important;color:#f6e9d8}
#proof #spec{border-radius:12px!important;background:radial-gradient(120% 140% at 50% 0%,rgba(255,255,255,.05),rgba(0,0,0,.45))!important;border:1px solid rgba(255,236,214,.1)!important;box-shadow:inset 0 2px 10px rgba(0,0,0,.6)!important}
#modes{gap:0!important;border:1px solid rgba(255,236,214,.16);border-radius:22px;overflow:hidden;background:rgba(0,0,0,.3);padding:0!important}
#modes button{border:0!important;border-radius:0!important;background:none!important;box-shadow:none!important;border-right:1px solid rgba(255,236,214,.1)!important;padding:7px 0!important;letter-spacing:.06em;opacity:.7}
#modes button:last-child{border-right:0!important}
#modes button.on{opacity:1;background:linear-gradient(180deg,color-mix(in srgb,var(--th,#f2455c) 55%,transparent),color-mix(in srgb,var(--th,#f2455c) 22%,transparent))!important;color:#fff!important}
#proof .ptRow .pill,#proof>#bTone{background:rgba(255,255,255,.04)!important;border:1px solid rgba(255,236,214,.16)!important;box-shadow:none!important;border-radius:22px!important;letter-spacing:.06em}
#proof .ptRow .pill:hover,#proof>#bTone:hover{border-color:color-mix(in srgb,var(--th,#f2455c) 70%,#fff)!important}
}`;document.head.appendChild(css)}

/* ================= THE MONAD IN THE STONE'S COLOURS =================
   With a stone chosen, the oil-slick film turns only through that stone's own shades (--thD, --th, --thL, no neighbouring hues:
   the spread of five hues blended by 'screen' came out olive over the red board), and the ring, the engraved circles and the
   lettering take the same colour in place of silver. Colours only: nothing new animates. */
{const css=document.createElement('style');css.textContent=`
body.thOn .monSwirl{background:conic-gradient(from var(--mr,0deg) at 46% 44%,var(--thD),var(--th),var(--thL),var(--th),var(--thD),var(--thD))!important;
  background-blend-mode:normal!important;filter:blur(2.5px) saturate(1.15) brightness(1)!important;opacity:calc(var(--mo,.4) * .9)!important}
body.thOn #monad{border-color:color-mix(in srgb,var(--th) 45%,rgba(255,255,255,.2))!important;
  box-shadow:0 0 0 1px #000,0 0 0 4px color-mix(in srgb,var(--thD) 55%,#0c080a),0 0 0 5px color-mix(in srgb,var(--th) 55%,rgba(255,240,230,.4)),0 10px 30px rgba(0,0,0,.75),0 0 36px color-mix(in srgb,var(--th) 30%,transparent)!important}
body.thOn #monad .monOrn .o1,body.thOn #monad .monOrn .o2{stroke:color-mix(in srgb,var(--thL) 55%,rgba(255,240,230,.5))!important}
body.thOn #monad .monOrn text{fill:color-mix(in srgb,var(--thL) 55%,rgba(255,240,230,.62))!important}
body.thOn #monad>span,body.thOn #monad>i{color:color-mix(in srgb,var(--thL) 35%,#fff4ea)!important}`;document.head.appendChild(css)}

/* ================= THE STONE IN THE DIAL =================
   Computers outside Vigil, while the stone jewel is on: the jewel sits inside the beat dial's glass (pressing it opens the stones
   page as before), and the dial's words (band, beat in Hz, what the band feels like, the Monad line) move to a panel on the right
   where the jewel was. The dial's ring, arc and handle still set the beat. The two hooks JWHOME and JWFIT in the jewel block move
   and size it; without this block it goes back under the Proof. Text is copied from the dial four times a second. */
{if(!MOBILE){
  const $i=id=>document.getElementById(id),body=document.body;
  const on=()=>body.classList.contains('jwOn')&&!body.classList.contains('vigil')&&innerWidth>1000;
  const css=document.createElement('style');css.textContent=`
  body.dialStone #core{position:relative}
  body.dialStone #dial text,body.dialStone #monadG,body.dialStone #kuji{opacity:0!important}
  body.dialStone #core>#jwBox{position:absolute;left:var(--dx,50%);top:var(--dy,50%);transform:translate(-50%,-50%);margin:0;grid-column:auto;grid-row:auto;align-self:auto;width:var(--jw);z-index:4}
  body.dialStone #core>#jwBox canvas{margin:0}
  body.dialStone #core>#jwBox #jwHit{top:50%}
  body.dialStone #core>#jwBox h3,body.dialStone #core>#jwBox p{display:none}
  #rdBox{display:none}
  body.dialStone #rdBox{display:flex;flex-direction:column;align-items:center;grid-column:3;grid-row:3/5;align-self:end;justify-self:center;z-index:3;margin-bottom:18px;
    width:min(240px,100%);box-sizing:border-box;padding:6px 14px 5px;border-radius:15px;text-align:center;
    background:linear-gradient(180deg,color-mix(in srgb,var(--th,#f2455c) 12%,rgba(14,10,14,.62)),rgba(8,6,10,.66));
    box-shadow:inset 0 0 0 1px color-mix(in srgb,var(--th,#f2455c) 30%,rgba(255,255,255,.1)),inset 0 1px 0 rgba(255,255,255,.12),0 14px 40px rgba(0,0,0,.5);
    -webkit-backdrop-filter:blur(8px);backdrop-filter:blur(8px);color:#f2ece6}
  #rdBox .rdN{font-family:'Grenze Gotisch',serif;font-weight:600;font-size:19px;line-height:1;color:color-mix(in srgb,var(--thL,#ff8a9a) 70%,#fff);text-shadow:0 0 18px color-mix(in srgb,var(--th,#f2455c) 45%,transparent)}
  #rdBox .rdHz{font-family:BDNum,Michroma,sans-serif;font-size:25px;line-height:1;margin-top:3px;letter-spacing:.02em;text-shadow:0 2px 10px rgba(0,0,0,.6)}
  #rdBox .rdHz small{font-family:'Texturina',serif;font-size:10px;letter-spacing:.3em;opacity:.6;margin-left:8px;vertical-align:middle}
  #rdBox .rdD{font-size:11px;opacity:.8;margin-top:3px;font-style:italic}
  #rdBox hr{width:70%;border:0;border-top:1px solid color-mix(in srgb,var(--th,#f2455c) 35%,rgba(255,255,255,.15));margin:3px 0 3px}
  #rdBox .rdM{font-size:10px;letter-spacing:.2em;opacity:.7}
  #rdBox .rdS{font-size:9px;opacity:.5;margin-top:2px}`;document.head.appendChild(css);
  const rd=document.createElement('div');rd.id='rdBox';rd.setAttribute('aria-live','off');
  rd.innerHTML='<div class="rdN"></div><div class="rdHz"><b></b><small>hertz</small></div><div class="rdD"></div><hr><div class="rdM"></div><div class="rdS"></div>';
  const q=c=>rd.querySelector(c);
  window.JWHOME=()=>on()?$i('core'):null;
  /* the jewel's glass cells sit on the dial's ring, between its glass (140 of 200) and the chrome (186): in the jewel's R (124) that is 1.15 to 1.49 */
  window.JWRING=()=>on()?[1.15,1.36]:null;
  /* the jewel's canvas is the dial's width: its stone (31% of the canvas in radius) then fills most of the dial's glass (35%) */
  window.JWFIT=()=>{if(!on())return 0;const d=$i('dial');return d?Math.round(d.getBoundingClientRect().width):0};
  const tick=()=>{const want=on();body.classList.toggle('dialStone',want);if(!want)return;
    const hud=document.querySelector('.hud');if(hud&&rd.parentNode!==hud)hud.appendChild(rd);
    const d=$i('dial'),c=$i('core');if(d&&c){const a=d.getBoundingClientRect(),b=c.getBoundingClientRect();c.style.setProperty('--dx',Math.round(a.left-b.left+a.width/2)+'px');c.style.setProperty('--dy',Math.round(a.top-b.top+a.height/2)+'px')}
    const t=id=>{const e=$i(id);return e?e.textContent:''};
    q('.rdN').textContent=t('bandN');q('.rdHz b').textContent=t('bHz');q('.rdD').textContent=t('bandD');q('.rdM').textContent=t('monadT');
    const jn=$i('jwName');q('.rdS').textContent=jn&&jn.textContent?'stone · '+jn.textContent:''};
  EVERY('the stone in the dial · tick',250,tick);setTimeout(tick,1300);addEventListener('resize',tick)}}

/* ================= THE TWINS BESIDE THE DIAL =================
   Computers outside Vigil, while the stone sits in the dial: the Monad floats below the dial on the left, the song's gem below it on
   the right, both 150 px. Each has the same build: a centre (the Monad's number over a dim window of the film on screen; the gem's
   film still), a ring of glass cells that glitter with the sound (window.HEAR), and the Monad's engraved ring turning round it (the
   gem's reads HEY GOD and turns the other way). The Monad takes the stone's colour, the gem the same colour turned 35 degrees round
   the wheel, so they are a pair. Canvas and CSS colours only; the turning ring is the Monad's own transform animation. */
{if(!MOBILE){
  const $i=id=>document.getElementById(id),body=document.body;
  const on=()=>body.classList.contains('dialStone');
  const css=document.createElement('style');css.textContent=`
  body.twinOn #core>#monad,body.twinOn #core>.songGem{position:absolute;width:var(--tw,135px)!important;height:var(--tw,135px)!important;transform:translate(-50%,-50%);z-index:5;margin:0!important;top:calc(var(--dy,50%) + var(--dw,340px)*.36)}
  body.twinOn #core>#monad{left:calc(var(--dx,50%) - var(--dw,340px)*.68);align-self:auto}
  body.twinOn #core>.songGem{left:calc(var(--dx,50%) + var(--dw,340px)*.68);right:auto}
  body.twinOn #core>#monad b{font-size:30px!important}
  body.twinOn #core>#monad>span,body.twinOn #core>#monad>b,body.twinOn #core>#monad>i{position:relative;z-index:3}
  #monad>canvas.twGl,.songGem>canvas.twGl{position:absolute!important;inset:0!important;left:0!important;top:0!important;width:100%!important;height:100%!important;margin:0!important;transform:none!important;filter:none!important;opacity:1!important;z-index:1;pointer-events:none;border-radius:50%}
  #monad>.twGl{display:none}body.twinOn #monad>.twGl{display:block}
  body.twinOn #core>#monad .monSwirl{opacity:calc(var(--mo,.4) * .45)!important}
  .songGem>.monOrn{display:none}
  body.twinOn #core>.songGem>.monOrn{display:block;position:absolute;inset:0;z-index:2}
  body.twinOn #core>.songGem{box-shadow:0 0 0 1px #000,0 0 0 4px color-mix(in srgb,var(--tc2) 30%,#0c080a),0 0 0 5px color-mix(in srgb,var(--tc2) 55%,rgba(255,240,230,.4)),0 10px 30px rgba(0,0,0,.75),0 0 36px color-mix(in srgb,var(--tc2) 30%,transparent);
    background:radial-gradient(circle at 50% 42%,rgba(255,255,255,.035),rgba(4,3,6,.4) 62%,rgba(0,0,0,.6) 100%)}
  body.twinOn #core>.songGem>canvas:first-child{position:absolute!important;inset:0;z-index:1}
  body.twinOn #core>.songGem .monOrn .o1,body.twinOn #core>.songGem .monOrn .o2{stroke:color-mix(in srgb,var(--tc2) 55%,rgba(255,240,230,.5))}
  body.twinOn #core>.songGem .monOrn .o3{stroke:color-mix(in srgb,var(--tc2) 60%,transparent)}
  body.twinOn #core>.songGem .monOrn text{fill:color-mix(in srgb,var(--tc2) 50%,rgba(255,240,230,.7))}
  body.twinOn #core>.songGem .monOrn .gem{fill:var(--tc2);filter:drop-shadow(0 0 2px var(--tc2))}
  body.twinOn #core>.songGem .monOrn .spin{animation-direction:normal}
  body.twinOn #core>.songGem .monOrn .gLab text{font-family:'Texturina',serif;font-size:12.5px;font-style:italic;letter-spacing:.14em;fill:color-mix(in srgb,var(--tc2) 40%,rgba(255,244,236,.9));paint-order:stroke;stroke:rgba(0,0,0,.65);stroke-width:2.2px;stroke-linejoin:round}
  body.twinOn #core>.songGem::after{content:'';display:none}
  body.twinOn #core>#monad>span,body.twinOn #core>#monad>b,body.twinOn #core>#monad>i{opacity:0!important}
  .twCap{display:none}
  body.twinOn .twCap{display:block;position:absolute;transform:translateX(-50%);top:calc(var(--dy,50%) + var(--dw,340px)*.36 + var(--tw,135px)/2 + 21px);z-index:5;pointer-events:none;white-space:nowrap;text-align:center;
    font:12px/1.15 'Texturina',serif;letter-spacing:.14em;color:rgba(255,240,228,.82);text-shadow:0 1px 4px #000,0 0 10px rgba(0,0,0,.6)}
  .twCap b{font-family:BDNum,Michroma,sans-serif;font-weight:400;font-size:13px;letter-spacing:.04em;color:color-mix(in srgb,var(--thL,#ffb38a) 60%,#fff)}
  #twCapM{left:calc(var(--dx,50%) - var(--dw,340px)*.68)}
  #twCapG{left:calc(var(--dx,50%) + var(--dw,340px)*.68);font-family:'Grenze Gotisch',serif;font-size:15px;letter-spacing:.06em;color:color-mix(in srgb,var(--tc2,#ff8aa0) 45%,#fff)}`;document.head.appendChild(css);

  /* colours: the stone's, and the same turned round the wheel */
  const probe=document.createElement('canvas').getContext('2d');
  const rgbOf=str=>{probe.fillStyle='#f2455c';probe.fillStyle=str||'#f2455c';const h=probe.fillStyle;if(h[0]!=='#'){const m=h.match(/[\d.]+/g)||[242,69,92];return m.slice(0,3).map(Number)}const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]};
  const toHsl=([r,g,b])=>{r/=255;g/=255;b/=255;const M=Math.max(r,g,b),m=Math.min(r,g,b),l=(M+m)/2;if(M===m)return[0,0,l];const d=M-m,s=l>.5?d/(2-M-m):d/(M+m);const h=M===r?(g-b)/d+(g<b?6:0):M===g?(b-r)/d+2:(r-g)/d+4;return[h*60,s,l]};
  const toRgb=([h,s,l])=>{h=((h%360)+360)%360/360;const f=t=>{t=(t+1)%1;return t<1/6?p+(q-p)*6*t:t<.5?q:t<2/3?p+(q-p)*(2/3-t)*6:p};const q=l<.5?l*(1+s):l+s-l*s,p=2*l-q;return[f(h+1/3),f(h),f(h-1/3)].map(v=>Math.round(v*255))};
  const mix=(a,b,t)=>a.map((v,i)=>Math.round(v+(b[i]-v)*t));
  let colKey='';const paintCols=()=>{const th=getComputedStyle(document.documentElement).getPropertyValue('--th').trim()||getComputedStyle(body).getPropertyValue('--th').trim();
    /* Black Magic: the Mirror gem takes the Monad's own colours, not the turned ones */
    const same=typeof ENV!=='undefined'&&ENV==='magic',raw=typeof ENV!=='undefined'&&ENV==='animal',tmp=typeof ENV!=='undefined'&&ENV==='freeze',key=th+(same?'|same':'')+(raw?'|raw':'')+(tmp?'|tmp':'');if(key===colKey)return;colKey=key;const a=rgbOf(th);let [h,sa,l]=toHsl(a);if(sa<.12){sa=.42;h=268}const b=same?a.slice():raw?[120,196,238]:tmp?[168,18,38]:toRgb([h-35,Math.min(1,sa*1.05),Math.min(.62,Math.max(.45,l))]);
    window.TWINC=[a,b,mix(a,[255,255,255],.55),mix(b,[255,255,255],.55)];document.documentElement.style.setProperty('--tc2',`rgb(${b})`)};

  /* the gem gets a copy of the Monad's engraved ring, reading HEY GOD */
  const ringFor=()=>{const src=document.querySelector('#monad .monOrn');if(!src)return null;const r=src.cloneNode(true);
    r.querySelectorAll('[id]').forEach(e=>e.id=e.id+'G');r.querySelectorAll('textPath').forEach(t=>{t.setAttribute('href','#monArcG');t.textContent=ringTxt()});
    /* four red points only, at the top, right, bottom and left: the places to press (louder, next, quieter, previous) */
    r.querySelectorAll('circle.gem').forEach(c=>c.remove());[[100,11.5],[188.5,100],[100,188.5],[11.5,100]].forEach(([x,y])=>{const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('class','gem');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r','2.6');r.appendChild(c)});
    /* a small word by each point, outside the rim: what a press there does */
    const lab=document.createElementNS('http://www.w3.org/2000/svg','g');lab.setAttribute('class','gLab');
    [['vol +',100,-10,'middle'],['forward',190,168,'start'],['vol −',100,218,'middle'],['backwards',10,168,'end']].forEach(([t,x,y,a])=>{const e=document.createElementNS('http://www.w3.org/2000/svg','text');e.setAttribute('x',x);e.setAttribute('y',y);e.setAttribute('text-anchor',a);e.textContent=t;lab.appendChild(e)});
    r.appendChild(lab);return r};
  const ringTxt=()=>{const n=(window.SONG&&SONG.nameFor?SONG.nameFor():'hey god').toUpperCase();return (n+'\u2003\u2002GEM SONGS\u2003\u2002').repeat(3)};

  /* the glitter: a ring of glass cells, the same on both */
  const hash=(a,b)=>{const x=Math.sin(a*127.1+b*311.7)*43758.5453;return x-Math.floor(x)};
  function cells(g,w,col,hi,rIn,rOut,lvl,kick,T,seed){const c=w/2,hx=w*.024,sleep=lvl<.03,n=Math.ceil(rOut/hx)+1,sw=T*.5+seed;
    g.save();g.beginPath();g.arc(c,c,rOut,0,6.283);g.arc(c,c,rIn,0,6.283,true);g.clip();g.lineWidth=Math.max(.5,w*.004);
    for(let ry=-n;ry<=n;ry++)for(let rx=-n;rx<=n;rx++){const fx=(rx+(ry&1)*.5)*hx*1.74,fy=ry*hx*1.5,fd=Math.hypot(fx,fy);if(fd<rIn-hx||fd>rOut+hx)continue;
      const rn=hash(rx+seed*7,ry),lit=!sleep&&Math.sin(rx*12.99+ry*78.23+Math.floor(T*1.3+rn*8)*3.7+seed)>(.8-kick*.16-lvl*.06);
      const gl=Math.max(0,Math.cos(Math.atan2(fy,fx)-sw)-.84)/.16;
      g.beginPath();for(let k=0;k<6;k++){const a=k/6*6.283+.5236,px=c+fx+Math.cos(a)*hx,py=c+fy+Math.sin(a)*hx;k?g.lineTo(px,py):g.moveTo(px,py)}g.closePath();
      g.fillStyle=`rgba(${col},${(.1+rn*.16)*(sleep?.6:1)})`;g.fill();
      if(lit||gl>.03){g.fillStyle=`rgba(${col},${Math.min(.9,(lit?.75:0)+gl*.5)})`;g.fill();g.globalCompositeOperation='lighter';g.fillStyle=`rgba(${hi},${Math.min(.7,(lit?.15+lvl*.4+kick*.3:0)+gl*.3)})`;g.fill();g.globalCompositeOperation='source-over'}
      g.strokeStyle='rgba(0,0,0,.5)';g.stroke()}
    g.restore();g.strokeStyle=`rgba(${hi},.55)`;g.lineWidth=Math.max(.7,w*.006);[rIn,rOut].forEach(r=>{g.beginPath();g.arc(c,c,r,0,6.283);g.stroke()})}
  const mk=host=>{let k=host.querySelector(':scope>.twGl');if(!k){k=document.createElement('canvas');k.className='twGl';host.appendChild(k)}return k};
  const veil=$i('veil');
  function paint(k,w,col,hi,T,seed,centre){const d=Math.min(2,devicePixelRatio||1),px=Math.round(w*d);if(k.width!==px||k.height!==px){k.width=px;k.height=px}const g=k.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,w);
    const H=window.HEAR||{lvl:0,kick:0},c=w/2;
    /* the Monad's centre: a round window of the film on screen, square-cropped so it never stretches, framed like the gem's */
    if(centre){const r=w*.25;g.save();g.beginPath();g.arc(c,c,r,0,6.283);g.clip();g.fillStyle='#040205';g.fillRect(c-r,c-r,r*2,r*2);
      if(veil&&veil.readyState>=2){const S0=window.TWINSRC?TWINSRC(veil):{src:veil,w:veil.videoWidth||1,h:veil.videoHeight||1},vw=S0.w,vh=S0.h,s=Math.min(vw,vh),z=r*2.3;g.save();g.translate(c,c);g.rotate(Math.sin(T*.17)*.22);try{g.drawImage(S0.src,(vw-s)/2,(vh-s)/2,s,s,-z/2,-z/2,z,z)}catch(e){}g.restore()}
      const q=g.createRadialGradient(c,c,r*.5,c,c,r);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.8,`rgba(${hi.map(v=>v>>2)},.45)`);q.addColorStop(1,'rgba(4,2,5,.95)');g.fillStyle=q;g.fillRect(c-r,c-r,r*2,r*2);g.restore();
      g.strokeStyle='rgba(255,248,238,.6)';g.lineWidth=Math.max(1,r*.07);g.beginPath();g.arc(c,c,r,0,6.283);g.stroke();
      g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.arc(c-r*.4,c-r*.36,r*.1,0,6.283);g.fill()}
    cells(g,w,col,hi,w*.3,w*.38,Math.min(1,H.lvl||0),H.kick||0,T,seed)}

  let home=null,next=null;
  const tick=()=>{const want=on();body.classList.toggle('twinOn',want);const m=$i('monad'),core=$i('core'),gem=document.querySelector('.songGem');if(!m||!core)return;
    if(want){if(m.parentNode!==core){home=m.parentNode;next=$i('keys');core.appendChild(m)}
      const d=$i('dial');if(d)core.style.setProperty('--dw',Math.round(d.getBoundingClientRect().width)+'px');paintCols();
      if(gem&&gem.parentNode===core&&!gem.querySelector(':scope>.monOrn')){const r=ringFor();if(r)gem.appendChild(r)}
      let cm=$i('twCapM'),cg=$i('twCapG');if(!cm){cm=document.createElement('div');cm.id='twCapM';cm.className='twCap';cg=document.createElement('div');cg.id='twCapG';cg.className='twCap';cg.textContent='hey god'}
      if(cm.parentNode!==core){core.appendChild(cm);core.appendChild(cg)}
      const snm=window.SONG&&SONG.nameFor?SONG.nameFor():'hey god',gt=window.SONG&&SONG.on?'now playing: '+snm:'music off';/* with the songs off the player says Music Off */if(cg.textContent!==gt)cg.textContent=gt;
      if(gem){const tp=gem.querySelector(':scope>.monOrn textPath'),rt=ringTxt();if(tp&&tp.textContent!==rt)tp.textContent=rt}
      const pl=($i('monP')||{}).textContent||'',nm=($i('monN')||{}).textContent||'',k=pl+'|'+nm;if(cm.dataset.k!==k){cm.dataset.k=k;cm.innerHTML='';cm.append(pl+' · ');const b=document.createElement('b');b.textContent=nm;cm.append(b,' · monad')}}
    else if(m.parentNode===core&&home){home.insertBefore(m,next&&next.parentNode===home?next:null)}};
  window.GEMHOME=()=>on()?$i('core'):null;
  EVERY('the twins beside the dial · tick',300,tick);setTimeout(tick,1300);
  const loop=()=>{requestAnimationFrame(loop);if(document.hidden||!on())return;const T=performance.now()/1000,C=window.TWINC;if(!C)return;
    const m=$i('monad'),gem=document.querySelector('#core>.songGem');
    if(m&&m.parentNode===$i('core')){const k=mk(m);paint(k,m.offsetWidth,C[0],C[2],T,0,true)}
    if(gem){const k=mk(gem);paint(k,gem.offsetWidth,C[1],C[3],T,3.1,false)}};
  setTimeout(loop,1400)}}

/* ================= SLEEP SHOWS ONLY THE SPHERE =================
   When the screen sleeps (four minutes untouched, or 'hide panels') the panels used to stay at 7%, a ghost over the film, with the
   stone's triangle showing through. Now everything of the interface goes: the panels and the side tabs fade right out, and only the
   visualizer's own shaded sphere and the film are left. A touch or a key wakes it as before. Opacity only, so phones are safe. */
{const css=document.createElement('style');css.textContent='body.idle .hud,body.idle .sideTab{opacity:0!important;transition:opacity 2.5s}';document.head.appendChild(css)}

/* ================= THE DIAL'S RING, ITS LEVER AND THE SONG AT THE DOOR =================
   Computers outside Vigil, while the stone sits in the dial:
   - an engraved ring just outside the dial's chrome, like the Monad's: the stone's name and its line, turning slowly, in its colour;
   - the dial's handle becomes a small HEY god stone (the song's film still in a round window, a pale rim, a glint);
   - HEY god starts once, a moment after entering; its button shows 'now playing' and one press stops it;
   - while the song plays the lever rests at 12 o'clock (the song silences the beat tone; the beat itself is not changed) and goes
     back to the beat when it stops. */
{if(!MOBILE){
  const $i=id=>document.getElementById(id),body=document.body,NS='http://www.w3.org/2000/svg';
  const on=()=>body.classList.contains('dialStone');
  const css=document.createElement('style');css.textContent=`
  #dlOrn{display:none}
  body.dialStone #dlOrn{display:block;position:absolute;left:var(--dx,50%);top:var(--dy,50%);width:calc(var(--dw,340px)*1.1);height:calc(var(--dw,340px)*1.1);transform:translate(-50%,-50%);z-index:3;pointer-events:none;overflow:visible}
  #dlOrn .spin{transform-origin:220px 220px;animation:dlTurn 300s linear infinite}
  @keyframes dlTurn{to{transform:rotate(360deg)}}
  #dlOrn .o1{fill:none;stroke:color-mix(in srgb,var(--thL,#ffb38a) 45%,rgba(255,240,230,.4));stroke-width:.8}
  #dlOrn .o2{fill:none;stroke:color-mix(in srgb,var(--thL,#ffb38a) 50%,rgba(255,240,230,.45));stroke-width:1.4;stroke-linecap:round;stroke-dasharray:0 6}
  #dlOrn .o3{fill:none;stroke:color-mix(in srgb,var(--th,#f2455c) 60%,transparent);stroke-width:.7}
  #dlOrn text{font-family:'Texturina',serif;font-size:9.5px;letter-spacing:.3em;fill:color-mix(in srgb,var(--thL,#ffb38a) 50%,rgba(255,240,230,.75))}
  #dlOrn .gem{fill:var(--th,#f2455c);filter:drop-shadow(0 0 2px var(--th,#f2455c))}`;document.head.appendChild(css);

  /* the ring: the same build as the Monad's, sized to sit just outside the dial's chrome (196 of 200) */
  const orn=document.createElementNS(NS,'svg');orn.id='dlOrn';orn.setAttribute('viewBox','0 0 440 440');orn.setAttribute('aria-hidden','true');
  let dots='';for(let k=0;k<9;k++){const a=k/9*6.283-1.5708;dots+=`<circle class="gem" cx="${(220+Math.cos(a)*216).toFixed(1)}" cy="${(220+Math.sin(a)*216).toFixed(1)}" r="1.9"/>`}
  orn.innerHTML=`<defs><path id="dlArc" d="M220,220 m-205,0 a205,205 0 1,1 410,0 a205,205 0 1,1 -410,0"/></defs><circle class="o3" cx="220" cy="220" r="200"/><circle class="o2" cx="220" cy="220" r="216"/><circle class="o1" cx="220" cy="220" r="219.5"/><g class="spin"><text><textPath href="#dlArc" textLength="1270" lengthAdjust="spacing"></textPath></text></g>${dots}`;
  const tp=orn.querySelector('textPath');let tpK='';
  const RINGW={universe:'ITS ONLY LIFE WITH YOU'};
  const words=()=>{const st=document.querySelector('#stones .stone.on'),id=st&&st.dataset.id,E=id&&typeof ENVS!=='undefined'&&ENVS.find(x=>x.id===id);
    if(!E)return 'BLACK DRAGON · AN ANIMUSCULT INSTRUMENT · BLACK DRAGON · AN ANIMUSCULT INSTRUMENT ·';
    /* a stone may have its own words on the ring, repeated to go all the way round */
    if(RINGW[id])return (RINGW[id]+' · ').repeat(4);
    const nm=(st.querySelector('span')||{}).textContent||E.n,one=(nm+' · '+E.line.replace(/\.$/,'')+' · ').toUpperCase();return one+one};

  /* the lever: a small HEY god stone */
  const filmOf=()=>(window.STONEFILM&&STONEFILM.dragon)||'film-25-dragon-entering-water';
  let keep=null,lvK='';
  const lever=()=>`<defs><clipPath id="lvClip"><circle r="15"/></clipPath><radialGradient id="lvVig"><stop offset=".5" stop-color="#000" stop-opacity="0"/><stop offset=".8" stop-color="#3c1204" stop-opacity=".45"/><stop offset="1" stop-color="#040205" stop-opacity=".95"/></radialGradient></defs>
    <circle r="21" fill="var(--th,#f2455c)" opacity=".28" style="filter:blur(4px)"/>
    <g clip-path="url(#lvClip)"><rect id="lvBg" x="-15" y="-15" width="30" height="30" fill="#040205"/><image id="lvImg" href="media/jewel/${filmOf()}.jpg" x="-17.5" y="-17.5" width="35" height="35" preserveAspectRatio="xMidYMid slice"/><foreignObject x="-15" y="-15" width="30" height="30"><canvas xmlns="http://www.w3.org/1999/xhtml" id="lvFilm" width="72" height="72" style="width:30px;height:30px;display:block"></canvas></foreignObject><circle r="15" fill="url(#lvVig)"/><rect width="0" height="0"/></g>
    <circle r="15" fill="none" stroke="rgba(255,248,238,.8)" stroke-width="1.4"/><circle r="17.3" fill="none" stroke="color-mix(in srgb,var(--thL,#ffd696) 70%,#fff)" stroke-opacity=".6" stroke-width="1"/>
    <ellipse cx="-6" cy="-5.4" rx="1.6" ry="1.4" fill="rgba(255,255,255,.85)"/>`;
  const paintLever=()=>{const h=$i('handle');if(!h)return;
    if(on()){const k=filmOf();if(lvK!==k){if(keep===null)keep=h.innerHTML;h.innerHTML=lever();lvK=k}}
    else if(keep!==null){h.innerHTML=keep;keep=null;lvK=''}};

  /* the lever's centre: the film on screen,
     square-cropped, on the Monad's sway and clock like every other centre and as bright; the still stays under it until the film is ready */
  {const loop=()=>{requestAnimationFrame(loop);const c=document.getElementById('lvFilm'),vl=document.getElementById('veil');if(!c||document.hidden||!vl||vl.readyState<2)return;
    const g=c.getContext('2d'),W=c.width,T=performance.now()/1000,vw=vl.videoWidth||1,vh=vl.videoHeight||1,sq=Math.min(vw,vh),zz=W*1.15;
    g.setTransform(1,0,0,1,0,0);g.globalCompositeOperation='source-over';g.clearRect(0,0,W,W);g.save();g.translate(W/2,W/2);g.rotate(Math.sin(T*.17)*.22);
    try{g.drawImage(vl,(vw-sq)/2,(vh-sq)/2,sq,sq,-zz/2,-zz/2,zz,zz)}catch(e){}g.restore();
    /* as bright as the Monad's and the gem's centres */
    c.style.opacity='1';const im=document.getElementById('lvImg'),bg=document.getElementById('lvBg');if(im)im.style.opacity='0';if(bg)bg.style.opacity='1'};requestAnimationFrame(loop)}

  /* the lever always shows the beat */
  const songOn=()=>!!(window.SONG&&SONG.on);
  if(typeof paintDial==='function'){const orig=paintDial;paintDial=function(){orig.apply(this,arguments);
    /* the lever follows the beat while a song plays too */}}
  let wasSong=null;

  /* the song at the door: once, a moment after entering */
  let door=false,inAt=0;
  const tick=()=>{const core=$i('core');if(!core)return;if(orn.parentNode!==core)core.appendChild(orn);
    if(on()){const k=words();if(k!==tpK){tpK=k;tp.textContent=k}}
    paintLever();
    const s=songOn();if(s!==wasSong){wasSong=s;try{paintDial()}catch(e){}}
    const gt=$i('gate');if(!door&&gt&&gt.classList.contains('gone')&&typeof A!=='undefined'&&A.ctx&&A.ctx.state==='running'&&window.SONG){if(!inAt)inAt=performance.now();else if(performance.now()-inAt>1800&&on()){door=true;if(!SONG.on)SONG.play(0)}}};
  EVERY('the dial’s ring, its lever and the song at the door · tick',250,tick);setTimeout(tick,1300)}}

/* ================= HEY GOD, CLEAR OR WARM =================
   The song is a finished master, and in the board's chain it also passes the +2 dB low shelf, the glue compressor and the tape warmth,
   which thicken a mix that is already dark (its stems hold almost nothing above 5 kHz). 'clear' sends it past those three, straight
   into the limiter, at the same loudness (CLEARK, measured with the song alone); 'warm' is the board's chain as before. A crossfade of
   60 ms between the two, so switching never clicks. The switch is the small pill under the song's button (computers, twin layout);
   the choice is kept in localStorage 'bd-songclear'. Phones keep 'warm' (their chain is lighter anyway). */
{if(!MOBILE){
  const $i=id=>document.getElementById(id),KEY='bd-songclear';
  const CLEARK=.59;/* measured 2026-12-13: RMS out of the warm chain (A.mast) over RMS into it, 24 s of the song alone = .591 (-4.6 dB); the clear route gets the same gain so both play equally loud */
  /* the switch is gone from the screen; the songs always play clear */
  let mode='clear';
  let R=null;
  const wire=()=>{const S=window.SONG&&SONG.SG,g=S&&S.g;if(!g||typeof A==='undefined'||!A.ctx||!A.limC)return null;
    if(R&&R.g===g)return R;const c=A.ctx,wA=c.createGain(),wB=c.createGain(),k=c.createGain();k.gain.value=CLEARK;
    [wA,wB,k].forEach(n=>{n.channelCount=2;n.channelCountMode='explicit'});
    try{g.bus.disconnect()}catch(_){}g.bus.connect(wA);g.bus.connect(wB);wA.connect(A.master);wB.connect(k);k.connect(A.limC);
    wA.gain.value=1;wB.gain.value=0;/* it was on the warm chain until now: start there, apply() fades across */return R={g,wA,wB,k}};
  const apply=()=>{const r=wire();if(!r)return;const t=A.ctx.currentTime;[[r.wA,mode==='warm'],[r.wB,mode==='clear']].forEach(([n,on])=>{n.gain.cancelScheduledValues(t);n.gain.setValueAtTime(n.gain.value,t);n.gain.linearRampToValueAtTime(on?1:0,t+.06)})};
  const css=document.createElement('style');css.textContent=`
  #sgAB{display:none!important}
  body.twinOn #sgAB{display:block;position:absolute;transform:translateX(-50%);left:calc(var(--dx,50%) + var(--dw,340px)*.68);top:calc(var(--dy,50%) + var(--dw,340px)*.36 + var(--tw,135px)/2 + 30px);z-index:5;
    font:11px/1 'Texturina',serif;letter-spacing:.1em;padding:4px 10px;border-radius:12px;border:1px solid color-mix(in srgb,var(--tc2,#ff8aa0) 45%,rgba(255,255,255,.15));background:rgba(10,6,10,.55);color:rgba(255,240,232,.85);cursor:pointer}
  #sgAB:hover{background:rgba(30,14,22,.7)}`;document.head.appendChild(css);
  const b=document.createElement('button');b.id='sgAB';b.type='button';
  const paint=()=>{b.textContent='sound · '+mode;b.title=mode==='clear'?'HEY god plays straight to the limiter. Press for the board\'s warm chain.':'HEY god plays through the board\'s warm chain. Press for clear.'};
  b.onclick=e=>{e.stopPropagation();mode=mode==='clear'?'warm':'clear';try{localStorage.setItem(KEY,mode)}catch(_){}paint();apply();if(typeof say==='function')say((window.SONG?SONG.name:'the song')+' · '+mode)};
  paint();
  EVERY('hey god, clear or warm',400,()=>{const core=$i('core');if(core&&b.parentNode!==core)core.appendChild(b);const r=wire();if(r&&!r._set){r._set=1;apply()}});
  window.SONGAB={get mode(){return mode},set:m=>{mode=m;paint();apply()},R:()=>R}}}

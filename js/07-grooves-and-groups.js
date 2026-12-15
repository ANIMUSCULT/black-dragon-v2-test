/* Black Dragon II · 07-grooves-and-groups.js: grooves, the four menus (Vision, Sound, Rituals, Session), the Dream spells, the light warning, layout pieces.
   A plain script, loaded after 06-voices.js; every file shares one global scope (see js/README.md). */

/* ================= GROOVES: rhythm played live by the synth, in the styles of the loops =================
   Dub, liquid, temple, velvet, aura and nebula, each a sixteen-step pattern for a soft kick (a rounded 12 ms front, never a
   slap), a sub bass on the state's own scale and carrier, hushed shakers, and chord stabs into a dub echo. By default the
   tempo follows the beat: the beat rate times sixty, folded into 70 to 150 beats a minute, so a groove breathes with the
   state. Each bar walks a four-bar progression and varies a little, so it never loops exactly. Off until chosen. */
{const GR=[
   ['dub','Dub',140,{kick:[0,10],sub:[[0,0],[6,0],[10,4],[14,3]],stab:[4,12],shk:[2,6,10,14],prog:[0,0,3,4]}],
   ['liquid','Liquid',116,{kick:[0,7,10],sub:[[0,0],[3,2],[6,4],[8,0],[11,2],[14,5]],stab:[6],shk:[1,3,5,7,9,11,13,15],pad:1,prog:[0,5,3,4]}],
   ['temple','Temple',92,{tom:[[0,1],[3,.6],[6,.8],[8,1],[11,.6],[14,.7]],sub:[[0,0],[8,0]],shk:[4,12],pad:1,prog:[0,0,3,0]}],
   ['velvet','Velvet',84,{kick:[0,9],sub:[[0,0],[8,4]],stab:[],shk:[4,12],pad:2,prog:[0,3,5,4]}],
   ['aura','Aura',120,{kick:[0,4,8,12],sub:[[2,0],[6,0],[10,4],[14,0]],stab:[7,15],shk:[2,6,10,14],prog:[0,4,5,3]}],
   ['nebula','Nebula',70,{kick:[0],sub:[[0,0],[10,4]],stab:[],shk:[8],pad:2,prog:[0,5,3,4]}],
   /* nightwave (2026-11-27): dark and glittering. A rolling eighth-note bass, root and octave; a soft arpeggio of chord tones
      on every sixteenth, filtered and fed to the dotted-eighth echo so it cascades; slow pads under it; the arp turns back on
      itself every fourth bar and climbs a step for four bars in eight; the chords walk minor i, VI, III, VII */
   ['night','Nightwave',104,{kick:[0,8],roll:1,arp:[0,2,4,7,9,7,4,2],shk:[4,12],pad:2,prog:[0,5,2,6]}],
   /* the realm grooves (2026-11-27). witch house: slow, a pitched-down choir chopped on the off-beats, a semitone walk.
      phonk: a long gliding bass and the soft cowbell melody, filtered dark. early dubstep: half-time, one deep note a bar
      under a wobbling filter, a hushed knock where the snare would be. */
   ['witch','The coven',70,{kick:[0,10],sub:[[0,0],[8,0]],chant:[6,14],shk:[3,7,11,15],pad:1,prog:[0,1,0,6]}],
   ['phonk','The bloodline',140,{kick:[0,10],e808:[[0,0],[3,0],[7,4],[10,2]],bell:[[0,0],[3,2],[6,4],[8,2],[11,0],[14,1]],shk:[2,6,10,14],hatroll:1,prog:[0,0,5,4]}],
   ['step','The dragon walks',140,{kick:[0],tom:[[8,.9]],wob:1,shk:[4,12],prog:[0,0,5,6]}],
   /* the stone grooves. Slow and dark
      like the coven, each in its stone's own sound: drops for Ocean, grains for Magnetism, breath for Breath, hand drums for Sand,
      Nature and Animal, a choir for Celestial. All on the board's scale and root. */
   ['sleep','The sleepwalk',72,{kick:[0,10],sub:[[0,0],[10,2]],shk:[4,12],pad:2,arp:[0,4,7,4],arpR:2,prog:[0,5,3,4]}],
   ['grove','The grove',96,{tom:[[0,1],[7,.6],[10,.8]],tek:[[3,.7],[6,.5],[11,.8],[14,.5]],sub:[[0,0],[7,4],[10,0]],shk:[2,6,10,14],pad:2,prog:[0,3,4,0]}],
   ['bellows','The bellows',70,{kick:[0],sub:[[0,0],[8,0]],puff:[[4,4],[12,4]],chant:[8],vow:'ah',cd:1,pad:1,prog:[0,0,3,4]}],
   ['pull','The pull',100,{kick:[0,6,10],sub:[[0,0],[3,0],[6,2],[10,4]],grain:[2,5,9,13,15],shk:[4,12],prog:[0,4,1,3]}],
   ['embers','The embers',75,{kick:[0,11],e808:[[0,0],[7,0],[11,3]],shk:[4,12],hatroll:1,chant:[8],cd:.8,prog:[0,0,3,4]}],
   ['undertow','The undertow',84,{kick:[0,10],sub:[[0,0],[6,0],[10,3]],drop:[[3,0],[7,2],[11,4],[14,7]],stab:[4],shk:[2,10],prog:[0,0,3,4]}],
   ['orbit','The orbit',70,{kick:[0],sub:[[0,0],[10,4]],arp:[0,4,7,11,7,4],arpR:2,shk:[8],pad:2,prog:[0,5,3,4]}],
   ['silk','The silk',78,{kick:[0,7,10],sub:[[0,0],[7,2],[10,4]],chant:[4,12],vow:'oo',shk:[2,6,10,14],pad:1,prog:[0,5,3,6]}],
   ['procession','The procession',70,{tom:[[0,.8],[8,.6]],sub:[[0,0]],chant:[0,8],vow:'ah',cd:1.6,coct:4,arp:[0,4,7,9],arpR:4,pad:2,prog:[0,3,4,0]}],
   ['hunt','The hunt',112,{kick:[0,8],tom:[[0,1],[3,.6],[6,.8],[10,.7],[12,.9]],tek:[[2,.6],[8,.8],[14,.6]],sub:[[0,0],[6,0],[12,3]],shk:[2,6,10,14],prog:[0,0,3,4]}],
   ['frost','The frost',72,{kick:[0],sub:[[0,0],[8,4]],arp:[0,7,4,9],arpR:4,shk:[12],pad:2,prog:[0,4,3,5]}],
   ['crawl','The crawl',70,{kick:[0,9],tom:[[6,.7],[14,.5]],sub:[[0,0],[9,1],[12,0]],shk:[4,12],pad:1,prog:[0,1,0,5]}],
   ['caravan','The caravan',96,{tom:[[0,1],[8,.9]],tek:[[2,.8],[6,.7],[12,.8],[14,.4]],sub:[[0,0],[8,4]],arp:[0,1,4,3],arpR:2,shk:[4,10],prog:[0,0,3,0]}]];
  /* which stone plays which (the realm stones keep their own in REALMS) */
  window.STONEGR={dream:{groove:'sleep',gn:'the sleepwalk'},nature:{groove:'grove',gn:'the grove'},breath:{groove:'bellows',gn:'the bellows'},
    magnetism:{groove:'pull',gn:'the pull'},heat:{groove:'embers',gn:'the embers'},wet:{groove:'undertow',gn:'the undertow'},universe:{groove:'orbit',gn:'the orbit'},
    lust:{groove:'silk',gn:'the silk'},celestial:{groove:'procession',gn:'the procession'},animal:{groove:'hunt',gn:'the hunt'},
    freeze:{groove:'frost',gn:'the frost'},wyrm:{groove:'crawl',gn:'the crawl'},sand:{groove:'caravan',gn:'the caravan'}};
  const GENRE={witch:'witch house',phonk:'phonk',step:'early dubstep',sleep:'dream pop',grove:'downtempo, hand drums',bellows:'ambient dub',pull:'glitch',embers:'slow trap',
    undertow:'liquid dub',orbit:'space downtempo',silk:'slow dark r&b',procession:'choral',hunt:'tribal',frost:'glacial dub',crawl:'sludge dub',caravan:'maqsum'};
  const STONEIDS=new Set(Object.values(window.STONEGR).map(x=>x.groove));
  const G={cur:null,bus:null,echo:null,lp:null,level:.5,follow:true,step:0,next:0,bar:0,iv:null};
  const ctxOK=()=>!!A.ctx;
  const build=()=>{if(G.bus)return;const ctx=A.ctx;G.bus=gn(ctx,0);G.lp=bq(ctx,'lowpass',9000,.5);const out=gn(ctx,1);/* held at two channels: the shaker's noise is stereo and the rest mono, and a filter whose channel count changes resets and clicks */[G.bus,G.lp].forEach(n=>{n.channelCount=2;n.channelCountMode='explicit'});G.bus.connect(G.lp).connect(out);out.connect(A.master);
    /* the dub echo: a dotted eighth, darkened each time round */
    G.eIn=gn(ctx,1);G.dl=ctx.createDelay(2);G.fb=gn(ctx,.42);const dk=bq(ctx,'lowpass',1500,.6),hp=bq(ctx,'highpass',180,.6);G.eIn.connect(G.dl);G.dl.connect(dk).connect(hp).connect(G.fb).connect(G.dl);hp.connect(gn(ctx,.8)).connect(G.lp);
    G.bus.connect(A.verb);G.out=out};
  const bpm=()=>{if(!G.follow||!G.cur)return G.cur?G.cur[2]:100;let b=(S.beat||1.5)*60;while(b<70)b*=2;while(b>150)b/=2;return b};
  const base=()=>{let b=hBase();while(b>130)b/=2;while(b<55)b*=2;return b};
  const deg=(d,oct)=>{const sc=curScale(),n=sc.length;return base()*oct*sc[((d%n)+n)%n]*Math.pow(2,Math.floor(d/n))};
  const env=(g,t,a,lv,d)=>{g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(lv,t+a);g.gain.setTargetAtTime(0,t+a,d)};
  /* kick: a deep body with a rounded knock above it, so laptop and phone speakers hear the beat; soft 6 ms front, never a slap */
  const kick=(t,lv)=>{const ctx=A.ctx,o=ctx.createOscillator(),o2=ctx.createOscillator(),g=gn(ctx,0),g2=gn(ctx,0),f=bq(ctx,'lowpass',700,.6);
    o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(52,t+.12);o2.type='triangle';o2.frequency.setValueAtTime(240,t);o2.frequency.exponentialRampToValueAtTime(120,t+.05);
    env(g,t,.006,.95*lv,.11);env(g2,t,.006,.28*lv,.035);o.connect(f);o2.connect(g2).connect(f);f.connect(g).connect(G.bus);o.start(t);o2.start(t);o.stop(t+.8);o2.stop(t+.3)};
  const tom=(t,lv,f0)=>{const ctx=A.ctx,o=ctx.createOscillator(),g=gn(ctx,0);o.type='triangle';o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f0*.78,t+.3);env(g,t,.014,.55*lv,.16);o.connect(g).connect(G.bus);o.start(t);o.stop(t+1)};
  /* bass: the note itself plus a soft octave above it (what small speakers can actually play), plucked short so it pulses */
  const sub=(t,f,dur,lv)=>{const ctx=A.ctx,o=ctx.createOscillator(),o2=ctx.createOscillator(),g=gn(ctx,0),fl=bq(ctx,'lowpass',900,.7);o.type='triangle';o.frequency.value=f;o2.frequency.value=f*2;
    o.connect(fl);o2.connect(gn(ctx,.32)).connect(fl);fl.connect(g).connect(G.bus);fl.frequency.setValueAtTime(900,t);fl.frequency.exponentialRampToValueAtTime(420,t+dur);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.4*lv,t+.012);g.gain.setTargetAtTime(.22*lv,t+.03,.12);g.gain.setTargetAtTime(0,t+dur*.85,.05);o.start(t);o2.start(t);o.stop(t+dur+.4);o2.stop(t+dur+.4)};
  const shk=(t,lv)=>{const ctx=A.ctx,s=ctx.createBufferSource(),g=gn(ctx,0),f=bq(ctx,'bandpass',4800,.8),l=bq(ctx,'lowpass',6500,.5);s.buffer=NB.white;env(g,t,.008,.16*lv,.025);s.connect(f).connect(l).connect(g).connect(G.bus);s.start(t,Math.random()*2,.2)};
  const stab=(t,root,lv,spb)=>{const ctx=A.ctx,g=gn(ctx,0),f=bq(ctx,'lowpass',1100,.9);f.connect(g);g.connect(G.bus);g.connect(G.eIn);
    [0,2,4].forEach((k,i)=>{const fr=deg(root+k,4);['sawtooth','triangle'].forEach((w,j)=>{const o=ctx.createOscillator();o.type=w;o.frequency.value=fr;o.detune.value=(j?7:-7)+i*2;o.connect(gn(ctx,j?.5:.25)).connect(f);o.start(t);o.stop(t+spb*2)})});
    f.frequency.setValueAtTime(1900,t);f.frequency.exponentialRampToValueAtTime(650,t+spb*1.2);env(g,t,.012,.15*lv,spb*.45)};
  /* arp: a short soft pluck, sine and a detuned triangle under a 2.6 kHz lowpass, half of it sent to the echo */
  const arp=(t,f,lv,s16,R=1)=>{const ctx=A.ctx,o=ctx.createOscillator(),o2=ctx.createOscillator(),g=gn(ctx,0),fl=bq(ctx,'lowpass',2600,.6);o.frequency.value=f;o2.type='triangle';o2.frequency.value=f;o2.detune.value=6;
    o.connect(fl);o2.connect(gn(ctx,.5)).connect(fl);fl.connect(g);g.connect(G.bus);g.connect(gn(ctx,.55)).connect(G.eIn);env(g,t,.004,.07*lv,s16*.9*R);o.start(t);o2.start(t);o.stop(t+s16*6*R);o2.stop(t+s16*6*R)};
  /* chant: a chopped choir stab, three saws through an 'oh' (400 and 800 Hz), half into the echo */
  const VOW={oh:[[400,.9],[800,.45]],ah:[[700,.9],[1150,.4]],oo:[[300,.9],[870,.3]]};
  const chant=(t,root,lv,spb,P={})=>{const ctx=A.ctx,g=gn(ctx,0),mix=gn(ctx,1),cd=P.cd||.5;(VOW[P.vow]||VOW.oh).forEach(([fr,a])=>{const b=bq(ctx,'bandpass',fr,7);mix.connect(b).connect(gn(ctx,a*3)).connect(g)});
    [0,2,4].forEach((k,i)=>{const o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=deg(root+k,P.coct||2);o.detune.value=(i-1)*9;o.connect(mix);o.start(t);o.stop(t+spb*(2+cd*3))});
    g.connect(G.bus);g.connect(gn(ctx,.5)).connect(G.eIn);env(g,t,.02,.05*lv,spb*cd)};
  /* drop: a water bloop, a sine that rises into its note in 38 ms, half of it into the echo */
  const drop=(t,f,lv)=>{const ctx=A.ctx,o=ctx.createOscillator(),g=gn(ctx,0),fl=bq(ctx,'lowpass',Math.min(3800,f*4),.5);o.frequency.setValueAtTime(f*.74,t);o.frequency.exponentialRampToValueAtTime(f,t+.038);
    o.connect(fl).connect(g);g.connect(G.bus);g.connect(gn(ctx,.6)).connect(G.eIn);env(g,t,.005,.11*lv,.09);o.start(t);o.stop(t+.7)};
  /* grain: a small cloud of tiny FM blips (25 to 75 ms) at the note, its octaves and fifth, scattered across both ears, under 3.4 kHz */
  const grain=(t,f,lv,s16)=>{const ctx=A.ctx,n=4+Math.floor(Math.random()*4),fl=bq(ctx,'lowpass',3400,.5);fl.channelCount=2;fl.channelCountMode='explicit';fl.connect(G.bus);
    for(let i=0;i<n;i++){const tt=t+Math.random()*s16*1.6,d=.025+Math.random()*.05,r=[1,2,1.5,.5,1][Math.floor(Math.random()*5)],o=ctx.createOscillator(),m=ctx.createOscillator(),mg=gn(ctx,f*r*(.4+Math.random()*1.2)),g=gn(ctx,0),pn=ctx.createStereoPanner();
      pn.pan.value=Math.random()*1.4-.7;o.frequency.value=f*r;m.frequency.value=f*r*2;m.connect(mg).connect(o.frequency);o.connect(g).connect(pn).connect(fl);
      g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(.05*lv,tt+d/2);g.gain.linearRampToValueAtTime(0,tt+d);o.start(tt);m.start(tt);o.stop(tt+d+.02);m.stop(tt+d+.02)}};
  /* puff: a breath that swells into the next beat and lets go, pink noise through a rising band */
  const puff=(t,lv,dur)=>{const ctx=A.ctx,s=ctx.createBufferSource(),f=bq(ctx,'bandpass',600,.6),l=bq(ctx,'lowpass',2400,.5),g=gn(ctx,0);s.buffer=NB.pink||NB.white;s.loop=true;s.connect(f).connect(l).connect(g).connect(G.bus);
    f.frequency.setValueAtTime(600,t);f.frequency.linearRampToValueAtTime(1300,t+dur*.7);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09*lv,t+dur*.7);g.gain.linearRampToValueAtTime(0,t+dur);s.start(t,Math.random()*2);s.stop(t+dur+.05)};
  /* tek: the high stroke of a hand drum, a soft wooden knock with a breath of skin, never a slap */
  const tek=(t,lv)=>{const ctx=A.ctx,o=ctx.createOscillator(),g=gn(ctx,0),fl=bq(ctx,'lowpass',1600,.6);o.type='triangle';o.frequency.setValueAtTime(360,t);o.frequency.exponentialRampToValueAtTime(290,t+.05);env(g,t,.006,.22*lv,.045);o.connect(fl).connect(g).connect(G.bus);o.start(t);o.stop(t+.4);
    const s=ctx.createBufferSource(),bf=bq(ctx,'bandpass',1500,1.2),g2=gn(ctx,0);s.buffer=NB.pink||NB.white;env(g2,t,.004,.05*lv,.02);s.connect(bf).connect(g2).connect(G.bus);s.start(t,Math.random()*2,.15)};
  /* bell: the soft phonk cowbell, two triangles a fifth-and-a-bit apart under a dark lowpass */
  const bell=(t,f,lv)=>{const ctx=A.ctx,g=gn(ctx,0),fl=bq(ctx,'lowpass',1700,.7);[1,1.48].forEach((r,i)=>{const o=ctx.createOscillator();o.type='triangle';o.frequency.value=f*r;o.connect(gn(ctx,i?.5:1)).connect(fl);o.start(t);o.stop(t+.6)});
    fl.connect(g).connect(G.bus);g.connect(gn(ctx,.3)).connect(G.eIn);env(g,t,.008,.085*lv,.11)};
  /* wob: one deep note a bar, two saws and a sine under a resonant lowpass swung by an LFO at a quarter or an eighth note */
  const wob=(t,f,dur,lv,spb,bar)=>{const ctx=A.ctx,g=gn(ctx,0),fl=bq(ctx,'lowpass',620,5),lfo=ctx.createOscillator(),lg=gn(ctx,480);
    lfo.frequency.value=(bar%2?2:1)/spb*(bar%4===3?2:1)*(G.cur&&G.cur[3].wobM||1);lfo.connect(lg).connect(fl.frequency);
    [['sawtooth',1,0,.5],['sawtooth',1,9,.5],['sawtooth',2,-5,.25],['sine',1,0,.5]].forEach(([w,r,dt,a])=>{const o=ctx.createOscillator();o.type=w;o.frequency.value=f*r;o.detune.value=dt;o.connect(gn(ctx,a)).connect(fl);o.start(t);o.stop(t+dur+.3)});
    fl.connect(g).connect(G.bus);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.2*lv,t+.03);g.gain.setValueAtTime(.2*lv,t+dur*.9);g.gain.linearRampToValueAtTime(0,t+dur);lfo.start(t);lfo.stop(t+dur+.3)};
  /* e808: the phonk bass. A sine that drops into its note in 50 ms and dies away in about half a second, with a soft octave
     above it for small speakers. Rounded 8 ms front: no click. */
  const e808=(t,f,lv)=>{const ctx=A.ctx,o=ctx.createOscillator(),o2=ctx.createOscillator(),g=gn(ctx,0),g2=gn(ctx,.45);o.frequency.setValueAtTime(f*1.5,t);o.frequency.exponentialRampToValueAtTime(f,t+.05);
    o2.type='triangle';o2.frequency.setValueAtTime(f*3,t);o2.frequency.exponentialRampToValueAtTime(f*2,t+.05);o.connect(g);o2.connect(g2).connect(g);g.connect(G.bus);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.42*lv,t+.008);g.gain.setTargetAtTime(0,t+.06,.12);o.start(t);o2.start(t);o.stop(t+1.1);o2.stop(t+1.1)};
  const pad=(t,root,dur,lv)=>{const ctx=A.ctx,g=gn(ctx,0),f=bq(ctx,'lowpass',700,.5);f.connect(g).connect(G.bus);
    [0,2,4,7].forEach(k=>{const fr=deg(root+k,2);[-6,6].forEach(dt=>{const o=ctx.createOscillator();o.type='triangle';o.frequency.value=fr;o.detune.value=dt;o.connect(f);o.start(t);o.stop(t+dur+2)})});
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.04*lv,t+dur*.35);g.gain.linearRampToValueAtTime(0,t+dur+.6)};
  /* the scheduler: looks 120 ms ahead every 30 ms, so every hit lands on its sample */
  const tick=()=>{if(!G.cur||!A.ctx)return;const ctx=A.ctx,P=G.cur[3],spb=60/bpm(),s16=spb/4;G.dl.delayTime.setTargetAtTime(spb*.75,ctx.currentTime,.3);
    if(G.next<ctx.currentTime-.25){G.next=ctx.currentTime+.02}/* fell far behind: pick up on time, never a burst */
    const ahead=document.hidden?1.3:.12;
    while(G.next<ctx.currentTime+ahead){const st=G.step%16,t=Math.max(G.next,ctx.currentTime+.005),bar=Math.floor(G.step/16),root=P.prog[bar%P.prog.length],sw=st%2?s16*.08:0,tt=t+sw,lv=1;
      if(st===0&&P.pad&&bar%P.pad===0)pad(tt,root,spb*4*P.pad,lv);
      (P.kick||[]).forEach(k=>{if(k===st&&!(bar%4===3&&st>8&&Math.random()<.4))kick(tt,lv)});
      (P.tom||[]).forEach(([k,v])=>{if(k===st)tom(tt,v*(.85+Math.random()*.3),deg(root,2))});
      (P.sub||[]).forEach(([k,d],i)=>{if(k===st){const nx=(P.sub[i+1]||[16])[0];sub(tt,deg(root+d,1),Math.max(.12,Math.min((nx-k)*s16*.92,spb*.85)),lv)}});
      (P.shk||[]).forEach(k=>{if(k===st&&Math.random()>.08)shk(tt,lv*(st%4===2?1:.7))});
      if(bar%2===1&&P.shk&&P.shk.length&&st===15&&Math.random()<.5)shk(tt+s16*.5,.6);
      (P.stab||[]).forEach(k=>{if(k===st&&!(bar%4===2&&Math.random()<.3))stab(tt,root,lv,spb)});
      (P.e808||[]).forEach(([k,d])=>{if(k===st)e808(tt,deg(root+d,1),lv)});
      if(P.hatroll&&bar%2===1&&st>=12&&st%1===0)shk(tt+s16*.5,.45);
      (P.chant||[]).forEach(k=>{if(k===st&&Math.random()>.1)chant(tt,root,lv,spb,P)});
      (P.drop||[]).forEach(([k,d])=>{if(k===st&&Math.random()>.1)drop(tt,deg(root+d+(Math.random()<.25?2:0),4),lv)});
      (P.grain||[]).forEach(k=>{if(k===st)grain(tt,deg(root+[0,2,4][Math.floor(Math.random()*3)],4),lv,s16)});
      (P.puff||[]).forEach(([k,n])=>{if(k===st)puff(tt,lv,n*s16)});
      (P.tek||[]).forEach(([k,v])=>{if(k===st&&Math.random()>.06)tek(tt,v*(.85+Math.random()*.3))});
      (P.bell||[]).forEach(([k,d])=>{if(k===st&&Math.random()>.06)bell(tt,deg(root+d+(bar%4===3?1:0),4),lv*(st===0?1:.8))});
      if(P.wob&&st===0)wob(tt,deg(root,1),spb*4,lv*.8,spb,bar);
      if(P.roll&&st%2===0&&!(bar%4===3&&st>=12))sub(tt,deg(root,1)*(st%4===2?2:1),s16*1.7,lv*.75);
      const aR=P.arpR||1;if(P.arp&&st%aR===0&&Math.random()>.07){const seq=bar%4===3?P.arp.slice().reverse():P.arp,d=seq[(st/aR)%seq.length]+(bar%8>=4?2:0);arp(tt,deg(root+d,4),lv*(st%4===0?1:.7),s16,aR)}
      G.step++;G.next+=s16}};
  /* per-groove trim, measured with a state playing (2026-11-27): each sits near 0.055 at the middle of the slider */
  const GLV={witch:1.3,step:1.45,phonk:1.1,
    /* the stone grooves, measured alone at the groove's own output (2026-12-04) to sit with the realm grooves near 0.056 */
    sleep:1.17,grove:1.41,bellows:1.48,embers:1.24,undertow:1.11,orbit:1.33,procession:1.47,hunt:1.03,frost:1.26,crawl:1.15,caravan:1.4};
  const setLevel=()=>{if(G.bus&&A.ctx)G.bus.gain.setTargetAtTime(G.cur?G.level*GTRIM*(GLV[G.cur[0]]||1):0,A.ctx.currentTime,.4)};
  const GTRIM=.5;/* set by measurement (2026-11-27, after the voices moved up where speakers can play them): a groove at the middle of its slider sits near 0.05 */
  const play=id=>{if(!ctxOK())return say('enter first, then choose a groove');if(window.MUSICON)MUSICON();build();const g=GR.find(x=>x[0]===id);if(!g)return;G.cur=g;G.step=0;G.next=A.ctx.currentTime+.1;
    if(!G.iv)G.iv=setInterval(tick,30);setLevel();paint();say('groove · '+g[1].toLowerCase()+(GENRE[g[0]]?' ('+GENRE[g[0]]+')':'')+' · '+Math.round(bpm())+' beats a minute'+(G.follow?' · following the beat':''))};
  const stop=()=>{G.cur=null;setLevel();clearInterval(G.iv);G.iv=null;paint();if(window.MUSICOFF)MUSICOFF()};
  /* in the Loops drawer, under its own heading */
  const d=$('#loops');let box=null;
  const paint=()=>{if(!box)return;box.querySelectorAll('.chip').forEach(c=>c.classList.toggle('on',!!G.cur&&c.dataset.g===G.cur[0]));box.querySelector('.grF').classList.toggle('on',G.follow)};
  if(d){box=document.createElement('div');box.className='grooves';box.innerHTML='<h4>Grooves, from the synth</h4><p class="vh">Played live in the key and scale of the state. They follow the beat unless you set them free.</p>'
      +'<div class="chips">'+GR.filter(g=>!STONEIDS.has(g[0])).map(([id,n])=>`<button class="chip" data-g="${id}">${n}</button>`).join('')+'</div>'
      +'<h4 style="margin-top:10px">The stone grooves</h4><div class="chips">'+GR.filter(g=>STONEIDS.has(g[0])).map(([id,n])=>`<button class="chip" data-g="${id}">${n}</button>`).join('')+'</div>'
      +'<label class="mrow"><span>groove level</span><input type="range" min="0" max="1" step=".01" value=".5" aria-label="groove level"></label>'
      +'<div class="vg" style="margin-top:8px"><button class="vb grF on" title="Tempo from the beat rate, or each groove at its own tempo">follow the beat</button><button class="vb grX">stop the groove</button></div>';
    d.querySelector('.dclose').after(box);
    box.addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;e.stopPropagation();
      if(x.dataset.g){if(G.cur&&G.cur[0]===x.dataset.g){stop();say('groove off')}else play(x.dataset.g)}
      else if(x.classList.contains('grF')){G.follow=!G.follow;paint();if(G.cur)say('groove · '+Math.round(bpm())+' beats a minute')}
      else if(x.classList.contains('grX')){stop();say('groove off')}});
    box.querySelector('input').addEventListener('input',e=>{G.level=+e.target.value;setLevel()})}
  const bl=liveList;liveList=function(){const R=bl();if(G.cur)R.push(['groove · '+G.cur[1],stop,[()=>G.level,v=>{G.level=v;setLevel();const i=box&&box.querySelector('input');if(i)i.value=v}]]);return R};
  const br=resetAll;resetAll=function(){if(G.cur)stop();return br.apply(this,arguments)};
  $('#bReset').onclick=()=>resetAll();
  window.GROOVE={play,stop,G,names:GR.map(g=>g[0]),setLevel:v=>{G.level=v;setLevel();const i=box&&box.querySelector('input');if(i)i.value=v}}}

/* the Monad's glow breathes at the beat: one swell per beat, slowed by whole octaves until it is calm enough to watch */
{const setP=()=>{let p=1/Math.max(.2,S.beat||1);while(p<.9)p*=2;document.documentElement.style.setProperty('--beatP',p.toFixed(3)+'s')};const ab=applyBeat;applyBeat=function(){const r=ab.apply(this,arguments);setP();return r};setP()}

/* ================= THE FOUR GROUPS: Vision, Sound, Rituals, Session =================
   The thirty-odd buttons that were spread over the top row, the menu at the lower right and the dial tabs are gathered
   into four panels. Each button is moved, not copied, so it keeps every behaviour it had. The top row keeps only the
   visualizer, the four groups, and hide panels (so the way back is always in reach). */
/* one switch for the keys' synths, in the Sound group: new is Ascension's voice, old is each instrument's original */
{const b=document.createElement('button');b.className='pill';b.id='bSynth';const p=()=>{b.textContent='synths: '+(window.VENG==='v2'?'old':'new');b.classList.toggle('on',window.VENG!=='v2')};
  b.title="New: the keys play on Ascension's voice. Old: each instrument's original sound. Voices, strings, nectar, breath and reed, electric and the dark have both.";
  b.onclick=e=>{e.stopPropagation();window.VENG=window.VENG==='v2'?'asc':'v2';p();say('synths · '+(window.VENG==='v2'?'old':'new'))};p();$('.rside').appendChild(b)}
{const GROUPS=[
   ['Vision','gVision','The visualizer and the machines that transmute it.',[]],
   ['Sound','gSound','What plays: presets, the sound library, the Dream spells, loops and grooves, the room, the mixer, new or old synths, and MIDI.',['bSynth','bPresets','bBank','bDreamSp','bLoops','bRoom','bMixer','bMidi']],
   ['Rituals','gRituals','The workings: healing tones, body and trance programs, rites, the vowels, the forge, the dreamachine, phantoms, the breath and the tide.',['bHeal','bBody','bTrance','bRites','bVowels','bForge','bDream','bPhantom','bBreath','bTide']],
   ['Session','gSession','Keep what you made: three quick slots, save and load a session, share it by link, record sound or video, play your own video.',['@slots','bSave','bShare','bLoad','bRec','bVid','bOwn']]];
  const build=()=>{const acts=document.querySelector('.acts');if(!acts||document.getElementById('gVision'))return;
    const row=document.createElement('div');row.className='grpRow';
    GROUPS.forEach(([name,id,line,ids])=>{
      const d=document.createElement('div');d.className='jelly drawer grpDr';d.id=id;d.hidden=true;
      d.innerHTML=`<button class="pill dclose">close</button><h3>${name}</h3><p class="vh">${line}</p><div class="grpGrid"></div>`;document.body.appendChild(d);DR.push(id);
      d.querySelector('.dclose').onclick=()=>{d.hidden=true};const grid=d.querySelector('.grpGrid');
      ids.forEach(bid=>{if(bid==='@slots'){const s=[...document.querySelectorAll('.acts .slot')];if(s.length){const w=document.createElement('div');w.className='grpSlots';s.forEach(x=>w.appendChild(x));grid.appendChild(w)}return}
        const b=document.getElementById(bid);if(b)grid.appendChild(b)});
      const g=document.createElement('button');g.className='pill grpBtn';g.id='b'+id;g.textContent=name;g.title=line;g.onclick=e=>{e.stopPropagation();openDr(id);paint()};row.appendChild(g)});
    const film=document.getElementById('bFilm'),hide=document.getElementById('bHide');(film||acts.firstChild)&&acts.insertBefore(row,film?film.nextSibling:acts.firstChild);if(hide)acts.appendChild(hide);{const dice=document.getElementById('bDice');if(dice)acts.insertBefore(dice,row)}
    const rs=document.querySelector('.rside');if(rs&&!rs.querySelector('button'))rs.classList.add('emptied');
    const paint=()=>GROUPS.forEach(([,id])=>{const g=document.getElementById('b'+id),d=document.getElementById(id);if(g&&d)g.classList.toggle('on',!d.hidden)});
    document.addEventListener('click',()=>setTimeout(paint,0));paint()};
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',build);else setTimeout(build,0)}
/* the last hook on the keys: one call per key press for the cymatics plate and the key sigils, whatever voice or mode */
{const kOn=noteOn;noteOn=(id,i,vel=1)=>{kOn(id,i,vel);if(window.CYMKEY&&typeof id==='string'&&!id.includes('~'))CYMKEY(id,i,vel)}}
/* the side panels can be put away: a slim tab in the gutter beside each one hides it completely, so the picture shows
   through. The tab, a click where the panel was, or reset brings it back. Computers only; phones already use tabs. */
{const side=[['L','#shellL','hideL','states'],['R','#shellR','hideR','proof and stones']],tabs={};
  const desk=()=>!MOBILE&&innerWidth>1000;
  const place=()=>{side.forEach(([k,sel])=>{const t=tabs[k],sh=$(sel);if(!t||!sh)return;const r=sh.getBoundingClientRect(),ok=desk()&&r.height>40;t.hidden=!ok;if(!ok)return;
    t.style.top=(r.top+r.height/2-22)+'px';t.style.left=(k==='L'?Math.max(2,r.left-15):Math.min(innerWidth-14,r.right+3))+'px'})};
  const set=(k,v)=>{const sd=side.find(x=>x[0]===k);document.body.classList.toggle(sd[2],v);tabs[k].textContent=(k==='L')===v?'›':'‹';
    tabs[k].title=(v?'Show the ':'Hide the ')+sd[3]+' panel';tabs[k].setAttribute('aria-pressed',v)};
  side.forEach(([k,sel,cls,name])=>{const t=document.createElement('button');t.className='sideTab';t.dataset.k=k;document.body.append(t);tabs[k]=t;set(k,false);
    t.onclick=e=>{e.stopPropagation();set(k,!document.body.classList.contains(cls));say(document.body.classList.contains(cls)?name+' put away · click the tab or the space to bring it back':name+' back')};
    const sh=$(sel);if(sh)sh.addEventListener('click',e=>{if(document.body.classList.contains(cls)){e.stopPropagation();e.preventDefault();set(k,false);say(name+' back')}},true)});
  $('#bReset')&&$('#bReset').addEventListener('click',()=>side.forEach(([k])=>set(k,false)));
  addEventListener('resize',place);if(window.ResizeObserver){const ro=new ResizeObserver(place);side.forEach(([,sel])=>{const sh=$(sel);if(sh)ro.observe(sh)})}
  EVERY('the four groups · place',1500,place);setTimeout(place,300)}
/* the Monad's glass reacts: the inverted hue turns faster with loudness, saturation and brightness rise with the sound,
   and a small throb rides the beat. Thirty updates a second on one element; paused while the page is hidden. */
{const m=$('#monad'),calm=matchMedia('(prefers-reduced-motion: reduce)').matches;let h=0,last=0,sm=0;if(m){const sw=document.createElement('div');sw.className='monSwirl';m.prepend(sw)}
  const go=now=>{requestAnimationFrame(go);if(!m||MOBILE||document.hidden||now-last<33)return;/* phones: a still glass */const dt=Math.min(.1,(now-last)/1000);last=now;
    const L=typeof lvl==='number'?lvl:0;sm+=(Math.min(.08,L)-sm)*Math.min(1,dt*5);const bt=S.beat||0,ph=bt>0&&bt<16&&!calm?Math.sin(now/1000*Math.PI*2*bt):0;
    h=(h+dt*(calm?4:9+sm*1400))%360;m.style.setProperty('--mh',h.toFixed(1)+'deg');
    m.style.setProperty('--ms',(1.5+sm*8+ph*.15).toFixed(2));m.style.setProperty('--mb',(.3+sm*1.4+ph*.025).toFixed(3));m.style.setProperty('--mr',(-h*.9).toFixed(1)+'deg');m.style.setProperty('--mo',Math.min(.7,.38+sm*4).toFixed(3));m.style.setProperty('--mz',(1+ph*.035+sm*.6).toFixed(3))};
  requestAnimationFrame(go)}
/* ================= THE DREAM SPELLS, as Ascension's Dream page =================
   Ascension's four spells (the chords that play themselves, in the Dragon stone) gathered in one guided drawer:
   1 the spell, 2 its level and how restless it is, 3 the engine's own shape, bloom, shimmer and width, 4 whether the spell
   also sets the beat, the carrier and the keys' scale, as it does in Ascension. Ascension's automatic bells stay out. */
{const SP=[['float','Float',6,136.1,'by state','Floating chords that drift from one to the next. Theta, 6 Hz.',{shape:1.3,bloom:.5,shimmer:.5,width:1}],
    ['choir','Choir',7.83,128,'overtones','A choir breathing between vowels on the overtone series. Schumann, 7.83 Hz.',{shape:2.2,bloom:.62,shimmer:.78,width:1}],
    ['rise','Rise',10,144,'timaeus',"Glass tones on Plato's scale with a tempo echo. Alpha, 10 Hz.",{shape:5.2,bloom:.72,shimmer:.62,width:1}],
    ['deep','Deep',2,108,'hirajoshi','Dark, slow and wide. Delta, 2 Hz, the edge of sleep.',{shape:.4,bloom:.22,shimmer:.35,width:1}]];
  const DL=[['shape',0,6,'Shape','The tone of the chords: soft and round at the bottom, glassy and rich at the top.'],['bloom',0,1,'Bloom','How slowly each chord swells in.'],
    ['shimmer',0,1,'Shimmer','The octave shine above the chords.'],['width',0,2,'Width','How wide the chords spread across the two ears.']];
  window.DOVR={};let lvl0=.5,drift=.5,sets=true;const id=i=>'e:dragon:'+i,cur=()=>SP.findIndex((x,i)=>id(i) in S.layers);
  const send=()=>{(window.DENG||[]).forEach(nd=>{try{nd.port.postMessage({t:'setMany',v:DOVR})}catch(_){}})};
  const d=document.createElement('div');d.className='jelly drawer';d.id='dreamSp';d.hidden=true;$('#loops').after(d);DR.push('dreamSp');
  const b=document.createElement('button');b.className='pill';b.id='bDreamSp';b.textContent='dream spells';b.title="Ascension's four Dream spells: chords that play themselves";$('.rside').insertBefore(b,$('#bLoops'));
  b.onclick=e=>{e.stopPropagation();paint();openDr('dreamSp')};
  const cast=i=>{const was=cur();SP.forEach((x,j)=>{if(j!==i&&id(j) in S.layers)setLayer(id(j),null)});if(i<0){say('the Dream rests');paint();return}
    const sp=SP[i];window.DOVR={};send();if(was!==i)setLayer(id(i),lvl0);
    if(sets){S.beat=sp[2];S.fc=sp[3];const ti=TUN.findIndex(t=>t[0]===sp[4]);tun=ti<0?0:ti;paintDial();applyBeat();const vx=$('#vox');if(vx&&vx._sync)vx._sync()}
    say('dream · '+sp[1]+' · '+sp[2]+' Hz'+(sets?' · beat, carrier and scale set':''));paint()};
  const paint=()=>{const c=cur(),sp=SP[c<0?0:c],val=k=>k in DOVR?DOVR[k]:sp[6][k];
    d.innerHTML='<button class="pill dclose">close</button><h3>Dream spells</h3><p class="vh">The chords that play themselves, from Black Dragon: Ascension. Pick a spell, then shape it.</p>'
      +`<div class="kstep pick"><h5><i>1</i>Spell <em>${c<0?'resting':SP[c][1]}</em></h5><div class="vg">${SP.map((x,i)=>`<button class="vb dsp${i===c?' on':''}" data-s="${i}">${x[1]} · ${x[2]} Hz</button>`).join('')}<button class="vb dsp${c<0?' on':''}" data-s="-1">rest</button></div><p class="vh">${c<0?'No spell is playing. Pick one to start the Dream.':SP[c][5]}</p></div>`
      +`<div class="kstep type"><h5><i>2</i>Level and drift</h5><label class="mrow"><span>level</span><input type="range" min="0" max="1" step=".01" value="${lvl0}" data-k="lvl" aria-label="Dream level"></label>`
      +`<label class="mrow"><span>drift</span><input type="range" min="0" max="1" step=".01" value="${drift}" data-k="drift" aria-label="drift"></label><p class="vh">Drift is how restless the Dream is: to the left it holds each chord longer, to the right it moves on sooner.</p></div>`
      +`<div class="kstep play"><h5><i>3</i>Sound</h5>${DL.map(([k,a,z,n])=>`<label class="mrow"><span>${n.toLowerCase()}</span><input type="range" min="${a}" max="${z}" step=".01" value="${val(k)}" data-k="${k}" aria-label="${n}"></label>`).join('')}<p class="vh">${DL.map(x=>x[4]).join(' ')} Picking a spell puts these back to its own.</p></div>`
      +`<div class="kstep opts"><h5><i>4</i>Spell sets the board</h5><div class="vg"><button class="vb dset${sets?' on':''}" data-v="1">on</button><button class="vb dset${sets?'':' on'}" data-v="0">off</button></div><p class="vh">On: a spell also sets the beat, the carrier and the keys' scale, as in Ascension. Off: it only plays its chords over whatever you have.</p></div>`;
    d.querySelector('.dclose').onclick=()=>{d.hidden=true}};
  d.addEventListener('click',e=>{const x=e.target.closest('button');if(!x||x.classList.contains('dclose'))return;e.stopPropagation();
    if(x.dataset.s!=null)cast(+x.dataset.s);else if(x.dataset.v!=null){sets=x.dataset.v==='1';paint();say(sets?'spells set the beat, carrier and scale':'spells only play their chords')}});
  d.addEventListener('input',e=>{const k=e.target.dataset.k;if(!k)return;const v=+e.target.value;
    if(k==='lvl'){lvl0=v;const c=cur();if(c>=0)setLayer(id(c),v)}else if(k==='drift'){drift=v;window.DDRIFT=Math.pow(2,(.5-v)*2)}else{DOVR[k]=v;send()}});
  const br=resetAll;resetAll=function(){window.DOVR={};window.DDRIFT=1;drift=.5;lvl0=.5;return br.apply(this,arguments)};
  window.DREAMSP={cast,SP,get cur(){return cur()},get level(){return lvl0},setLevel:v=>{lvl0=v;const c=cur();if(c>=0)setLayer(id(c),v);const i=d.querySelector('input[data-k=lvl]');if(i)i.value=v}}}
/* the board opens on the Dragon stone, with opal keys on one note; reset comes back here too.
   A shared link that brings its own board is left as it is. */
{const w=setInterval(()=>{if(!A.ctx)return;clearInterval(w);setTimeout(()=>{if(!ENV&&!location.hash.startsWith('#b='))setEnv('dragon')},600)},300);
  const br=resetAll;resetAll=function(){const r=br.apply(this,arguments);if(!window.BLANKING){setEnv('dragon');say('reset · the board is back to its starting places')}return r}}
/* menus close with a click anywhere outside them (the keys bar is left out, so the instruments can be stepped through
   with the instrument page open); vision dials let the picture show while they turn; the Sound group sits with the keys */
/* a button that redraws its own menu is gone from the page by the time this runs: that click was inside a menu, so the menu stays */
document.addEventListener('click',e=>{if(!e.target.isConnected||e.target.closest('.drawer,.sideTab,#gate,#keysBar,#pads,.pCard,#lvPop,#live'))return;DR.forEach(d=>{const el=document.getElementById(d);if(el&&!el.hidden)el.hidden=true})});
{/* the clear screen holds a second after the dial is let go, so the picture can be seen as it is */let pT=0;const off=()=>{clearTimeout(pT);pT=setTimeout(()=>document.body.classList.remove('peek'),1000)};
  document.addEventListener('pointerdown',e=>{const k=e.target.closest('.knob');if(k&&k.dataset.b==='v'&&!k.classList.contains('kHide')){clearTimeout(pT);document.body.classList.add('peek')}},true);
  addEventListener('pointerup',off);addEventListener('pointercancel',off);addEventListener('blur',off)}
setTimeout(()=>{const g=document.getElementById('bgSound'),kb=document.getElementById('keysBar');if(g&&kb){kb.appendChild(g);g.classList.add('kbSound');g.textContent='soundbar';const h=document.querySelector('#gSound h3');if(h)h.textContent='Soundbar'}},120);

/* ================= ONE LIGHT WARNING, ON THE DOOR =================
   The board flickers and floods the screen in several places (the Dreamachine, the flicker, the Ganzfeld). The warning is
   written on the door itself, read on every visit before 'enter', so there is one screen to pass, not two. */
{const foot=document.querySelector('#gate');
  if(foot&&!document.getElementById('lightNote')){const n=document.createElement('p');n.id='lightNote';
    n.textContent='Black Dragon flashes light. If you or your family have a history of seizures, keep the light features off. Stop\u00a0if\u00a0you\u00a0feel\u00a0unwell.';
    foot.appendChild(n);
    const c=document.createElement('style');c.textContent='#lightNote{position:absolute;z-index:2;top:22px;left:50%;transform:translateX(-50%);width:min(720px,92vw);margin:0;padding:10px 16px;border-radius:10px;background:rgba(10,6,8,.62);border:1px solid rgba(242,69,92,.4);font-size:13px;line-height:1.5;text-align:center;color:#efe6da}'
      +'@media (max-width:1000px){#lightNote{font-size:11.5px;padding:8px 12px;top:14px}#stones .stone{font-size:11px!important}}';document.head.appendChild(c)}}

/* ================= LAYOUT PIECES (2026-11-27, evening) =================
   1 sounding now sits at the bottom of the board, under the keys (computers; phones keep it in the mix tab);
   2 the Vision panel opens on every visualizer at once, to pick from, above its other buttons;
   3 each side panel has a small x that puts it away (the tab in the gutter or a click in its space brings it back);
   4 the Soundbar opens on the Dream spells and dials: Dream level, drift and the spell's sound, the room, and the five levels. */
{const desk=()=>matchMedia('(min-width:1001px) and (pointer:fine)').matches;
  const css=document.createElement('style');css.textContent=`
  .deck>#live{grid-column:3;grid-row:1;align-self:start;justify-self:center;margin-top:40px;z-index:2;flex-wrap:wrap;justify-content:center;gap:5px;max-width:100%;min-height:0}
  .deck>#live>b{font-family:var(--tech);font-size:10px;letter-spacing:.14em;opacity:.6;margin-right:4px}
  @media (min-width:1001px) and (pointer:fine){#monad{width:180px;height:180px;align-self:center;margin-top:0}#monad b{font-size:40px}}
  .sbTabs{display:flex;gap:6px;margin:10px 0 4px;flex-wrap:wrap}.sbTabs .vb{flex:1 1 90px}
  .sbPane[hidden]{display:none!important}
  #transBar{display:none!important}
  .vzStep{display:flex;gap:6px;margin:8px 0}.vzStep .vzNow{flex:1}
  .vzGrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(120px,1fr));gap:6px;margin:10px 0 6px}
  .vzGrid button{min-height:42px;padding:4px 8px;font-size:12px;line-height:1.2;text-transform:lowercase}
  .vzGrid button b{display:block;font-family:var(--tech);font-size:10px;opacity:.7}
  .pnX{position:absolute;top:6px;right:8px;z-index:4;width:22px;height:22px;border-radius:50%;border:1px solid rgba(255,255,255,.25);background:rgba(0,0,0,.45);color:#eee;font:14px/18px var(--body);cursor:pointer;opacity:.6;padding:0}
  .pnX:hover{opacity:1;border-color:rgba(245,96,114,.8)}
  /* phones show one part per tab, so there is no panel to put away, and the × sat on top of reset (2026-11-28) */
  @media (max-width:1000px),(pointer:coarse){.pnX{display:none!important}}
  .sbSec{margin-top:12px}.sbSec h4{margin:0 0 6px}
  .sbDials{display:flex;flex-wrap:wrap;gap:12px 10px;justify-content:flex-start;padding:4px 2px}
  .sbDials .knob{width:62px}`;document.head.appendChild(css);

  /* 1 */
  const moveLive=()=>{const l=document.getElementById('live'),dk=document.querySelector('.deck'),kb=document.getElementById('keysBar');if(!l||!dk)return;if(desk()){if(l.parentNode!==dk)(kb&&kb.parentNode===dk?kb.after(l):dk.appendChild(l))}else{const r=document.getElementById('row2');if(r&&l.parentNode!==r)r.prepend(l)}};
  setTimeout(moveLive,0);addEventListener('resize',moveLive);

  /* 2 */
  const nm=f=>f.replace(/^(gate|film)-?\d*-?/,'').replace(/-/g,' ')||f;
  /* the Vision page holds the transmute machines themselves: press one to run the picture through it, off to stop */
  const tmBuild=()=>{const g=document.getElementById('gVision');if(!g||!window.TRANS)return false;if(g.querySelector('.tmGrid'))return true;
    const h=document.createElement('h4');h.textContent='Transmute';const grid=document.createElement('div');grid.className='vzGrid tmGrid';
    grid.innerHTML=TRANS.names.map((n,i)=>`<button class="vb" data-m="${i}">${n}</button>`).join('')+'<button class="vb" data-m="-1">off</button>';
    /* the visualizer itself, stepped from here: ‹ visualizer N of 33 › */
    const vh=document.createElement('h4');vh.textContent='Visualizer';const vrow=document.createElement('div');vrow.className='vg vzStep';
    vrow.innerHTML='<button class="vb" data-v="-1">‹</button><button class="vb vzNow" data-v="0"></button><button class="vb" data-v="1">›</button>';
    const vpaint=()=>{vrow.querySelector('.vzNow').textContent=`Visualizer ${film+1}`};
    vrow.addEventListener('click',e=>{const b=e.target.closest('[data-v]');if(!b)return;e.stopPropagation();const d=+b.dataset.v||1;setFilm(film+d);vpaint();say(`Visualizer ${film+1}`)});
    g.querySelector('.vh').after(vh,vrow,h,grid);vpaint();const h2=document.createElement('h4');h2.textContent='More';grid.after(h2);
    const bt=document.getElementById('bTrans');if(bt)bt.hidden=true;const fz=document.getElementById('bFreeze');if(fz)fz.hidden=true;
    new MutationObserver(()=>{if(!g.hidden)vpaint()}).observe(g,{attributes:true,attributeFilter:['hidden']});
    const paint=()=>grid.querySelectorAll('[data-m]').forEach(b=>{const m=+b.dataset.m;b.classList.toggle('on',m<0?!TRANS.on:TRANS.on&&b.classList.contains('cur'))});
    grid.addEventListener('click',e=>{const b=e.target.closest('[data-m]');if(!b)return;e.stopPropagation();const m=+b.dataset.m;
      if(m<0){if(TRANS.on)TRANS.set(false)}else{TRANS.pick(m);if(!TRANS.on)TRANS.set(true);else say('transmutation · '+TRANS.names[m]);grid.querySelectorAll('[data-m]').forEach(x=>x.classList.toggle('cur',x===b))}paint()});
    new MutationObserver(()=>{if(!g.hidden)paint()}).observe(g,{attributes:true,attributeFilter:['hidden']});paint();return true};
  const w2=setInterval(()=>{if(tmBuild())clearInterval(w2)},250);

  /* 3 */
  setTimeout(()=>[['#shellL','L'],['#shellR','R']].forEach(([sel,k])=>{const sh=document.querySelector(sel);if(!sh||sh.querySelector('.pnX'))return;
    if(getComputedStyle(sh).position==='static')sh.style.position='relative';const x=document.createElement('button');x.className='pnX';x.textContent='×';x.title='Put this panel away';x.setAttribute('aria-label','Put this panel away');
    x.onclick=e=>{e.stopPropagation();const t=document.querySelector(`.sideTab[data-k=${k}]`);if(t)t.click()};sh.appendChild(x)}),400);

  /* 4 */
  const knob=(label,get,set,fmt)=>{const d=document.createElement('div');d.className='knob';d.tabIndex=0;d.setAttribute('role','slider');d.setAttribute('aria-label',label);
    d.innerHTML=`<i></i><span>${label}</span>`;const paint=()=>d.style.setProperty('--v',get());let y0=null,v0=0;
    const put=v=>{v=clamp(v,0,1);set(v);paint();say(label+' · '+(fmt?fmt(v):Math.round(v*100)))};d._set=put;
    d.addEventListener('pointerdown',e=>{e.stopPropagation();d.setPointerCapture(e.pointerId);y0=e.clientY;v0=get()});d.addEventListener('pointermove',e=>{if(y0!=null)put(v0+(y0-e.clientY)/160)});
    ['pointerup','pointercancel'].forEach(t=>d.addEventListener(t,()=>{y0=null}));
    d.addEventListener('keydown',e=>{const u=e.key==='ArrowUp'||e.key==='ArrowRight',dn=e.key==='ArrowDown'||e.key==='ArrowLeft';if(u||dn){e.preventDefault();put(get()+(u?.04:-.04))}});
    d._paint=paint;paint();return d};
  const sbBuild=()=>{const g=document.getElementById('gSound');if(!g||!window.DREAMSP)return false;if(g.querySelector('.sbDream'))return true;
    const SP=DREAMSP.SP,id=i=>'e:dragon:'+i,R={shape:[0,6],bloom:[0,1],shimmer:[0,1],width:[0,2]};let lvl=.5,drift=.5;
    const spv=k=>{const c=DREAMSP.cur,sp=SP[c<0?0:c];return k in DOVR?DOVR[k]:sp[6][k]};
    const send=()=>(window.DENG||[]).forEach(nd=>{try{nd.port.postMessage({t:'setMany',v:DOVR})}catch(_){}});
    const dream=document.createElement('section');dream.className='sbSec sbDream';
    dream.innerHTML='<h4>Dream</h4><div class="vg sbSpells">'+SP.map((x,i)=>`<button class="vb" data-s="${i}">${x[1]} · ${x[2]} Hz</button>`).join('')+'<button class="vb" data-s="-1">rest</button></div><div class="sbDials"></div>';
    const dd=dream.querySelector('.sbDials'),ks=[];
    ks.push(knob('level',()=>lvl,v=>{lvl=v;const c=DREAMSP.cur;if(c>=0)setLayer(id(c),Math.max(.02,v))}));
    ks.push(knob('drift',()=>drift,v=>{drift=v;window.DDRIFT=Math.pow(2,(.5-v)*2)}));
    Object.keys(R).forEach(k=>{const [a,z]=R[k];ks.push(knob(k,()=>(spv(k)-a)/(z-a),v=>{DOVR[k]=a+v*(z-a);send()}))});
    ks.forEach(k=>dd.appendChild(k));
    const room=document.createElement('section');room.className='sbSec';room.innerHTML='<h4>Room</h4><div class="sbDials"></div>';
    const rd=room.querySelector('.sbDials');[['space','space'],['echo','echo']].forEach(([k,l])=>{const kn=knob(l,()=>S[k],v=>{S[k]=v;applyAll();if(typeof paintKnobs==='function')paintKnobs()});ks.push(kn);rd.appendChild(kn)});
    const lv=document.createElement('section');lv.className='sbSec';lv.innerHTML='<h4>Levels</h4><div class="sbDials"></div>';
    const ld=lv.querySelector('.sbDials');MXB.forEach(([k])=>{const kn=knob(k,()=>MIX[k],v=>{MIX[k]=v;applyMix();const m=document.querySelector(`#mixer input[data-k=${k}]`);if(m)m.value=v},v=>Math.round(v*200));ks.push(kn);ld.appendChild(kn)});
    /* the music, the Dream spell and Possess, each with its own level (.5 = as made for the spell and Possess; the song starts at .85) */
    [['music',()=>window.SONG&&SONG.SG?SONG.SG.level:.85,v=>{if(window.SONG&&SONG.SG)SONG.vol(v-SONG.SG.level)},v=>Math.round(v*100)],
     ['dream',()=>window.DREAMSP?DREAMSP.level:.5,v=>{if(window.DREAMSP)DREAMSP.setLevel(v)},v=>Math.round(v*200)],
     ['possess',()=>window.POSSESS&&POSSESS.setLevel?POSSESS.level:.5,v=>{if(window.POSSESS&&POSSESS.setLevel)POSSESS.setLevel(v)},v=>Math.round(v*200)]
    ].forEach(([l,get,set,fmt])=>{const kn=knob(l,get,set,fmt);ks.push(kn);ld.appendChild(kn)});
    /* every sound: the whole library, with the mix of what is playing (each with its level) at its head, lives on this page */
    const lib=document.createElement('section');lib.className='sbSec sbLib';lib.innerHTML='<h4>Every sound</h4>';const bank=document.getElementById('bank');
    if(bank){const i=DR.indexOf('bank');if(i>=0)DR.splice(i,1);bank.classList.remove('drawer','jelly');bank.hidden=false;const x=bank.querySelector('.dclose');if(x)x.remove();lib.appendChild(bank);
      const bb=document.getElementById('bBank');if(bb){bb.onclick=e=>{e.stopPropagation();openDr('gSound');window.SBSHOW&&SBSHOW(0)}}}
    const more=document.createElement('h4');more.textContent='More';more.className='sbSec';
    const grid=g.querySelector('.grpGrid');grid.before(room,lv,lib,more);
    /* one part at a time: Dream, every sound, the mix (room and levels), and the rest */
    const mix=document.createElement('div');mix.className='sbPane';room.before(mix);mix.append(room,lv);
    const rest=document.createElement('div');rest.className='sbPane';more.before(rest);rest.append(more,grid);more.remove();
    lib.classList.add('sbPane');
    const panes=[['Every sound',lib],['Mix',mix],['More',rest]],tabs=document.createElement('div');tabs.className='sbTabs';
    tabs.innerHTML=panes.map(([n],i)=>`<button class="vb" data-p="${i}">${n}</button>`).join('');g.querySelector('.vh').textContent='Every sound, the mix and the rest, one at a time.';g.querySelector('.vh').after(tabs);
    let pi=0;const show=i=>{pi=i;panes.forEach(([,el],j)=>{el.hidden=j!==i});tabs.querySelectorAll('.vb').forEach((b,j)=>b.classList.toggle('on',j===i))};show(0);
    tabs.addEventListener('click',e=>{const b=e.target.closest('[data-p]');if(!b)return;e.stopPropagation();show(+b.dataset.p);g.scrollTop=0});
    window.SBSHOW=show;
    const paintSp=()=>dream.querySelectorAll('[data-s]').forEach(b=>b.classList.toggle('on',+b.dataset.s===DREAMSP.cur));
    dream.querySelector('.sbSpells').addEventListener('click',e=>{const b=e.target.closest('[data-s]');if(!b)return;e.stopPropagation();DREAMSP.cast(+b.dataset.s);setTimeout(()=>{paintSp();ks.forEach(k=>k._paint())},50)});
    new MutationObserver(()=>{if(!g.hidden){paintSp();ks.forEach(k=>k._paint())}}).observe(g,{attributes:true,attributeFilter:['hidden']});paintSp();return true};
  const w4=setInterval(()=>{if(sbBuild())clearInterval(w4)},250)}

/* cymatics in the Proof panel, beside the test tone, sharing its row */
setTimeout(()=>{const b=document.getElementById('bScope'),t=document.getElementById('bTone');if(!b||!t||t.parentNode.classList.contains('ptRow'))return;
  const row=document.createElement('div');row.className='ptRow';t.before(row);row.append(b,t);
  const c=document.createElement('style');c.textContent='.ptRow{display:flex;gap:8px;margin-top:8px}.ptRow>button{flex:1 1 0;margin:0!important;min-height:30px;display:block}';document.head.appendChild(c)},700);

/* the codex on the home screen, in the top row beside Session */
setTimeout(()=>{const c=document.getElementById('bCodex'),ses=document.getElementById('bgSession');if(c&&ses&&ses.nextSibling!==c){ses.after(c);c.classList.add('grpBtn')}},400);

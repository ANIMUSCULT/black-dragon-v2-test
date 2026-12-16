/* Black Dragon · 05-umbra-phantoms-transmute.js: Umbral Ocean, the keys bar, phantoms, the transmutation deck, the Dreamachine, the loop player, the dial engraving.
   A plain script, loaded after 04-board.js; every file shares one global scope (see js/README.md). */

/* ================= UMBRA: the hidden heart of the Universe stone =================
   One button that builds a whole soundscape meant to feel like dark warmth and being held.
   Everything in it is slow, low, soft-edged and consonant, which is what tender music has in common.
   Built on the Venus tone (221.23 Hz, an orbit doubled until it can be heard) and its lower octave, 110.615 Hz. */
{const VEN=221.23,ROOT=VEN/2,UMB=[
   /* the ground: root, the octave below it, a fifth above. Two roots a tenth of a hertz apart swell once every ten seconds, the pace of a slow breath */
   D([ROOT/2,ROOT,ROOT+.1,ROOT*1.5],.62,{w:'triangle',lp:700,wide:.5}),
   /* the bloom: Venus, a pure third, a fifth and a ninth above it, each rising and fading on its own slow tide of 24 to 29 seconds */
   D([VEN,VEN*1.25,VEN*1.5,VEN*2.25],.34,{wide:1.4,trem:[.035,.95]}),
   /* the dark: low brown noise breathing with the ground */
   B('brown',170,.5,{lfo:[.1,.35]}),
   /* the heart: 54 beats a minute, a little slower than a heart at rest */
   HB(54,.3,{f:58,d:.22}),
   /* gravity: a soft tone that sinks one octave over ten seconds, now and then */
   GL([22,16],[VEN,VEN],[.5],[9,12],.07,{w:'sine',lp:800}),
   B('pink',900,.05,{ft:'bandpass',q:.7,lfo:[.05,.6]})],
  b={id:'umbra',n:'umbral ocean',cat:'universe stone',verb:1,env:'universe',lvl:.85,
   info:'Umbra. The Venus tone and its lower octave, a breath every ten seconds, a heart at fifty-four. Dark warmth.',
   gen:(ctx,out,L)=>UMB.forEach(s=>prim(ctx,out,L,structuredClone(s)))};
 BANK.push(b);BK.umbra=b;
 const st=document.createElement('style');st.textContent=`
  .umbraBtn+.padg{height:auto!important}
  .umbraBtn{display:block;width:100%;margin:0 0 8px;padding:12px 10px;border-radius:10px;border:1px solid rgba(255,120,150,.45);cursor:pointer;position:relative;overflow:hidden;
    font-family:var(--serif,serif);font-style:italic;font-size:18px;line-height:1.1;letter-spacing:.14em;color:#ffe3ea;text-shadow:0 0 14px rgba(255,70,120,.8);
    background:radial-gradient(120% 160% at 50% 120%,rgba(255,60,110,.55),rgba(90,10,60,.55) 45%,rgba(8,4,14,.9) 80%);
    box-shadow:inset 0 1px 0 rgba(255,255,255,.18),inset 0 -10px 24px rgba(0,0,0,.6),0 0 18px rgba(200,30,90,.25)}
  .umbraBtn::before{content:"";position:absolute;inset:-40%;background:radial-gradient(closest-side,rgba(255,90,140,.5),transparent 70%);animation:umbraPulse 10s ease-in-out infinite;pointer-events:none}
  .umbraBtn small{display:block;font:10px var(--tech,sans-serif);font-style:normal;letter-spacing:.24em;opacity:.7;margin-top:3px;text-transform:uppercase}
  .umbraBtn.on{border-color:#ff7fa6;box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 0 34px rgba(255,60,120,.6)}
  .umbraBtn.on::before{animation-duration:1.11s}
  @keyframes umbraPulse{0%,100%{transform:scale(.6);opacity:.35}50%{transform:scale(1.15);opacity:.9}}
  @media (prefers-reduced-motion:reduce){.umbraBtn::before{animation:none}}`;document.head.appendChild(st);
 const umbIsOn=()=>'umbra' in S.layers;
 /* the Umbra journey: a love hypnosis in Umbra's own tone, about fourteen minutes, told in sound alone: sinking in, drawing closer, a sensual rise and crest in the middle, an afterglow, and back.
    Umbra itself never changes; the beat glides, the Lust stone's sounds and the Monad's voice rise and fall around it.
    When the journey ends, Umbra keeps playing until it is released. */
 const UJ={on:false,t0:0,iv:null,ti:0,added:new Set(),word:-1,mon:false};
 const BEAT=[[0,1.4],[55,.9],[210,.9],[360,1.4],[540,2.6],[600,3.2],[780,.7],[830,.9]];
 /* [time, sound, level, seconds to fade]: level 0 lets the sound go */
 const CUES=[[210,'e:lust:1',.32,14],[215,'e:lust:3',.28,18],[360,'e:lust:0',.4,16],[372,'e:lust:8',.34,20],[420,'e:lust:7',.3,20],[460,'e:lust:9',.28,24],
   [596,'e:lust:9',0,10],[598,'e:lust:7',0,12],[600,'e:lust:8',0,14],[602,'e:lust:0',0,16],[606,'e:lust:11',.34,20],[640,'e:lust:1',0,24],
   [780,'e:lust:11',0,30],[790,'e:lust:3',0,30]];
 const lvlTo=(id,lv,secs)=>{if(!A.ctx)return;const L=act[id];if(lv>0){if(!L){setLayer(id,.001);UJ.added.add(id)}S.layers[id]=lv;const L2=act[id];/* the journey keeps the levels it was made with: the stone loudness trim is taken back out here */const st=(id!=='umbra'&&BK[id]&&BK[id].env&&typeof STONETRIM!=='undefined'&&STONETRIM[BK[id].env])||1;if(L2)L2.g.gain.setTargetAtTime(lv*lyrLvl(id)/st,A.ctx.currentTime,secs/3)}
   else if(L){L.g.gain.setTargetAtTime(0,A.ctx.currentTime,secs/4);setTimeout(()=>{if(UJ.added.has(id)){setLayer(id,null);UJ.added.delete(id)}},secs*1000)}};
 const beatAt=s=>{for(let i=1;i<BEAT.length;i++){const [t1,b1]=BEAT[i],[t0,b0]=BEAT[i-1];if(s<=t1){const f=(s-t0)/(t1-t0);return b0*Math.pow(b1/b0,f)}}return BEAT[BEAT.length-1][1]};
 const ujTick=()=>{if(!UJ.on)return;const s=(performance.now()-UJ.t0)/1000;
   S.beat=+beatAt(s).toFixed(3);if(typeof applyBeat==='function')applyBeat();paintDial();
   while(UJ.ti<CUES.length&&CUES[UJ.ti][0]<=s){const [,id,lv,sec]=CUES[UJ.ti++];lvlTo(id,lv,sec)}
   /* the crest: the Monad's voice climbs under everything for twenty seconds, then sinks */
   if(!UJ.mon&&s>=540&&s<560){UJ.mon=true;try{monadStart()}catch(_){}}
   if(UJ.mon&&s>=560){UJ.mon=false;try{monadStop()}catch(_){}}
   window.REVV=s>520&&s<600?Math.max(window.REVV||0,.35*Math.sin(Math.PI*(s-520)/80)):window.REVV;
   if(s>836){ujStop(true)}};
 const ujStart=()=>{ujStop(false);UJ.on=true;UJ.t0=performance.now();UJ.ti=0;UJ.word=-1;
   if(act.umbra){act.umbra.g.gain.setValueAtTime(.12*lyrLvl('umbra'),A.ctx.currentTime);act.umbra.g.gain.setTargetAtTime(.6*lyrLvl('umbra'),A.ctx.currentTime,14)}
   UJ.iv=setInterval(ujTick,250);ujTick();say('umbral ocean · the journey begins')};
 const ujStop=done=>{if(!UJ.on&&!UJ.iv)return;UJ.on=false;clearInterval(UJ.iv);UJ.iv=null;if(UJ.mon){UJ.mon=false;try{monadStop()}catch(_){}}
   hudSet('','','');showHud(false);if(!done){UJ.added.forEach(id=>setLayer(id,null));UJ.added.clear()}else say('umbral ocean · the journey is done')};
 $('#rStop').addEventListener('click',()=>{if(UJ.on)ujStop(false)});
 window.UMBRAJ=UJ;

 const umbraOn=()=>{
   if(!A.ctx)return;/* Umbra plays alone: every other sound, groove and loop fades and returns on release; Umbra itself is untouched */
   if(window.HUSH&&!RUN&&(!HUSH.on||HUSH.by==='music'))HUSH.take({by:'umbra',keepEnv:true});
   envPads('universe').forEach(k=>setLayer(k,null));
   setState(STATES.findIndex(x=>x.id==='desire'));
   Object.assign(S,{fc:+ROOT.toFixed(2),beat:.9,mode:'monaural',tone:.4,body:.45,air:0,close:0,space:.85,echo:.62,att:.72,rel:.8,tide:false,speed:.14,trails:.72,warp:.25,grain:.22,veil:.5,twist:0,mirrors:0});
   $('#bTide').classList.remove('on');tun=TUN.findIndex(t=>t[0]==='pythagorean');{const vx=$('#vox');if(vx&&vx._sync)vx._sync()}
   setVoice(VOICES.indexOf('opium choir'));window.ENVCOL='#b1123c';window.UMBPRE=1;paintDial();paintModes();paintKnobs();applyAll();setLayer('umbra',.6);window.UMBPRE=0;ujStart()};
 const umbraOff=()=>{ujStop(false);UJ.added.forEach(id=>setLayer(id,null));UJ.added.clear();setLayer('umbra',null);applyAll();if(window.HUSH&&HUSH.by==='umbra')HUSH.give();const e=ENVS.find(x=>x.id===ENV);window.ENVCOL=e?e.col:null;say('umbra · released')};
 const umbPaint=()=>{const u=$('#bUmbra');if(u)u.classList.toggle('on',umbIsOn())};
 const b0=buildPads;buildPads=()=>{b0();if(ENV!=='universe')return;const u=document.createElement('button');u.id='bUmbra';u.className='umbraBtn';u.title='Umbral Ocean: a love hypnosis journey of about fourteen minutes, in sound alone. Umbral Ocean stays when it ends. Press again to release it.';
    u.textContent='Umbral Ocean';u.setAttribute('aria-label','Umbral Ocean');u.onclick=()=>{umbIsOn()?umbraOff():umbraOn();umbPaint()};$('#pads h3').after(u);umbPaint()};
 const p0=paintPads;paintPads=()=>{p0();umbPaint()};
 const s0=setEnv;setEnv=(id,start)=>{s0(id,start);if(ENV!=='universe'&&umbIsOn()){setLayer('umbra',null);if(window.HUSH&&HUSH.by==='umbra')HUSH.drop()}};
 buildPads();paintPads()}

/* ================= the Keys bar: choose the keyboard's voice from directly over the keyboard, centred =================
   The voice button used to sit among the menus on the right and got lost. It now lives here with a step back and a step forward.
   Pressing the name still opens the full list. On phones the bar sits directly above the keys. */
{const bar=document.createElement('div'),v=$('#bVoice'),mk=(txt,title,step)=>{const b=document.createElement('button');b.className='pill kstep';b.textContent=txt;b.title=title;b.setAttribute('aria-label',title);
    b.onclick=e=>{e.stopPropagation();setVoice(S.voice+step)};return b};
 bar.id='keysBar';bar.append(mk('‹','Previous keyboard voice',-1),v,mk('›','Next keyboard voice',1));v.title='The voice the keyboard plays. Press to see all of them.';
 $('#keys').before(bar);
 const st=document.createElement('style');st.textContent=`
  #keysBar{display:flex;gap:4px;align-items:stretch}
  @media (min-width:1001px) and (pointer:fine){.deck>#keysBar{grid-column:3;grid-row:1;align-self:start;justify-self:center;z-index:2}.deck>#keys{grid-column:3;grid-row:1;align-self:end;height:104px}}
  #keysBar #bVoice{min-width:190px;max-width:240px;text-align:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;padding:5px 12px;min-height:26px;font-size:10px;border-color:rgba(245,96,114,.6)}
  #keysBar .kstep{padding:5px 11px;min-height:26px;font-size:13px;line-height:1}#keysBar .kstep::before{display:none!important}
  @media (max-width:1000px),(pointer:coarse){
   #keysBar{display:none;margin:0 0 6px;gap:6px}.hud[data-tab=play] #keysBar{display:flex}
   #keysBar #bVoice{flex:1;max-width:none;min-height:44px;font-size:11px}#keysBar .kstep{min-height:44px;min-width:52px;font-size:18px}}`;
 document.head.appendChild(st);setVoice(S.voice)}

/* ================= PHANTOMS: sounds the ear finishes for itself =================
   Three of them, each off until pressed and listed in "sounding now" while it runs.
   The descent and the circling breath go through the rites fader; the silence sings goes straight to the output
   because it hushes the rest of the board for its listening and brings it back after. None touches the tone channel. */
const PH={};
{const d=document.createElement('div');d.className='jelly drawer';d.id='phantom';d.hidden=true;$('#mixer').after(d);DR.push('phantom');
  const card=(k,h,p,btn)=>`<div class="phc" data-k="${k}"><h4>${h}</h4><p class="vh">${p}</p><button class="vb" data-k="${k}">${btn}</button> <span class="vh phs" data-s="${k}"></span></div>`;
  d.innerHTML='<button class="pill dclose">close</button><h3>Phantoms</h3><p class="vh">Sounds the ear finishes for itself. Headphones bring them closest. Each runs until you stop it.</p>'
    +card('zwicker','The silence sings','In 1964 Eberhard Zwicker played rushing noise with a band cut out of it. When the noise stopped, his listeners heard a faint pure tone inside the missing band for several seconds, a tone with no source: the Zwicker tone, an afterimage in the ear. Here: twenty seconds of soft noise with that band cut out, the board hushes, then silence. Listen into it.','begin')
    +card('shepard','The endless descent','Roger Shepard built a scale in 1964 that seems to fall forever, and Jean-Claude Risset made it glide. Nine voices an octave apart sink together; each fades in at the top and out at the bottom, so the fall never arrives.','sink')
    +card('minster','The nave of York Minster','Everything on the board rings in the nave of York Minster, the great Gothic cathedral of the north of England. The University of York recorded it from the centre of the nave, with the sound sent from beneath the tower twenty-four metres away; its echo takes nearly eight seconds to die. The measured tones stay dry in Proof. Impulse response: www.openairlib.net, Audiolab, University of York, Damian T. Murphy.','enter the nave')
    +card('orbit','The circling breath','A soft breath travels around your head, placed by the way the outer ear shapes sound arriving from each direction. On headphones it passes behind you and returns.','let it circle');
  d.querySelector('.dclose').onclick=()=>{d.hidden=true};
  const b=document.createElement('button');b.className='pill';b.id='bPhantom';b.textContent='phantoms';$('.rside').insertBefore(b,$('#bMixer'));b.onclick=e=>{e.stopPropagation();openDr('phantom')};
  const st=(k,txt)=>{const e=d.querySelector(`[data-s=${k}]`);if(e)e.textContent=txt||''};
  const paint=()=>{d.querySelectorAll('button.vb[data-k]').forEach(x=>{const k=x.dataset.k,on=!!PH[k];x.classList.toggle('on',on);x.textContent=on?(k==='minster'?'leave the nave':'stop'):{zwicker:'begin',shepard:'sink',orbit:'let it circle',minster:'enter the nave'}[k]})};
  const fadeStop=(k,secs=1)=>{const p=PH[k];if(!p)return;delete PH[k];p.timers&&p.timers.forEach(clearTimeout);p.iv&&clearInterval(p.iv);if(p.end)p.end();
    const ctx=A.ctx,t=ctx.currentTime;p.out.gain.cancelScheduledValues(t);p.out.gain.setValueAtTime(p.out.gain.value,t);p.out.gain.linearRampToValueAtTime(0,t+secs);
    setTimeout(()=>{p.src.forEach(s=>{try{s.stop()}catch(_){}});try{p.out.disconnect()}catch(_){}},secs*1000+120);st(k,'');paint()};
  /* the silence sings: pink noise, the band 2.5 to 3.55 kHz cut out by steep filters on either side, then silence */
  const zwicker=()=>{const ctx=A.ctx,t=ctx.currentTime,src=loopN(ctx,NB.pink),out=gn(ctx,0);
    src.connect(bq(ctx,'lowpass',2500,.7)).connect(bq(ctx,'lowpass',2500,.7)).connect(bq(ctx,'lowpass',2500,.7)).connect(out);
    src.connect(bq(ctx,'highpass',3550,.7)).connect(bq(ctx,'highpass',3550,.7)).connect(bq(ctx,'highpass',3550,.7)).connect(bq(ctx,'lowpass',5800,.6)).connect(gn(ctx,.55)).connect(out);
    out.connect(A.out);const LV=.4,H=20;out.gain.setValueAtTime(0,t);out.gain.linearRampToValueAtTime(LV,t+2.5);out.gain.setValueAtTime(LV,t+H);out.gain.linearRampToValueAtTime(0,t+H+1.2);
    const trim=A.limTrim.gain,keep=trim.value;trim.setTargetAtTime(0,t,.6);
    const p={src:[src],out,timers:[],end:()=>{holdP(trim,A.ctx.currentTime);trim.setTargetAtTime(keep,A.ctx.currentTime,1.2)}};PH.zwicker=p;
    let n=H;p.iv=setInterval(()=>{n--;if(n>0)st('zwicker','noise · '+n);else if(n>-12)st('zwicker','silence · listen');else fadeStop('zwicker',.2)},1000);st('zwicker','noise · '+H)};
  /* the endless descent: nine voices an octave apart, each weighted by a bell curve around 220 Hz, gliding down one octave every 40 s */
  const shepard=()=>{const ctx=A.ctx,out=gn(ctx,0),N=9,F0=27.5,src=[],V=[];out.connect(MB('riteBus'));
    for(let i=0;i<N;i++){const g=gn(ctx,0),pn=ctx.createStereoPanner();pn.pan.value=i%2?.28:-.28;g.connect(pn).connect(out);
      const o1=ctx.createOscillator(),o2=ctx.createOscillator();o2.detune.value=4;[o1,o2].forEach(o=>{o.connect(g);o.start();src.push(o)});V.push({k:i,o1,o2,g})}
    const w=f=>{const z=Math.log2(f/220)/1.1;return Math.exp(-z*z/2)};let last=performance.now();
    const step=()=>{const now=performance.now(),dt=Math.min(.2,(now-last)/1000);last=now;const t=ctx.currentTime;
      V.forEach(v=>{v.k-=dt/40;let jump=false;if(v.k<0){v.k+=N;jump=true}const f=F0*Math.pow(2,v.k);
        if(jump){v.o1.frequency.setValueAtTime(f,t);v.o2.frequency.setValueAtTime(f,t)}else{v.o1.frequency.setTargetAtTime(f,t,.03);v.o2.frequency.setTargetAtTime(f,t,.03)}
        v.g.gain.setTargetAtTime(w(f)*.056,t,.06)})};
    step();out.gain.setTargetAtTime(1,ctx.currentTime,.8);PH.shepard={src,out,iv:setInterval(step,40)};st('shepard','sinking · one octave every forty seconds')};
  /* the circling breath: soft band of pink noise placed by the HRTF panner, one lap every 14 s, rising and falling a little */
  const orbit=()=>{const ctx=A.ctx,src=loopN(ctx,NB.pink),sw=gn(ctx,.6),pn=ctx.createPanner(),out=gn(ctx,0);
    pn.panningModel='HRTF';pn.distanceModel='inverse';pn.refDistance=1;pn.rolloffFactor=.6;
    src.connect(bq(ctx,'bandpass',650,.9)).connect(bq(ctx,'lowpass',2400,.6)).connect(sw).connect(pn).connect(out);out.connect(MB('riteBus'));
    const lf=ctx.createOscillator(),lg=gn(ctx,.35);lf.frequency.value=.09;lf.connect(lg).connect(sw.gain);lf.start();
    let a=0,last=performance.now();const pos=(x,y,z)=>{const t=ctx.currentTime;if(pn.positionX){pn.positionX.setTargetAtTime(x,t,.05);pn.positionY.setTargetAtTime(y,t,.05);pn.positionZ.setTargetAtTime(z,t,.05)}else pn.setPosition(x,y,z)};
    const step=()=>{const now=performance.now(),dt=Math.min(.2,(now-last)/1000);last=now;a+=dt*Math.PI*2/14;pos(Math.sin(a)*1.6,Math.sin(a*.5)*.35,-Math.cos(a)*1.6)};
    step();out.gain.setTargetAtTime(1.4,ctx.currentTime,.8);PH.orbit={src:[src,lf],out,iv:setInterval(step,40)};st('orbit','circling · one lap every fourteen seconds')};
  /* the nave of York Minster: a send from the whole board into the measured nave, returned before the ceiling */
  let IRB=null,IRP=null;const loadIR=()=>IRP||(IRP=audioFetch('audio/york-minster.wav').then(r=>r.arrayBuffer()).then(a=>A.ctx.decodeAudioData(a)).then(b=>IRB=b));
  const minster=()=>{const ctx=A.ctx,wet=gn(ctx,0),cv=ctx.createConvolver(),p={src:[],out:wet,end:()=>{try{A.master.disconnect(cv)}catch(_){}}};PH.minster=p;st('minster','opening the doors');
    loadIR().then(buf=>{if(PH.minster!==p)return;cv.buffer=buf;A.master.connect(cv);cv.connect(wet).connect(A.limTrim);wet.gain.setTargetAtTime(MINSTER_WET,ctx.currentTime,1.2);st('minster','the board rings in the nave')})
      .catch(()=>{if(PH.minster===p){delete PH.minster;paint()}st('minster','the nave would not open on this device')})};
  const MINSTER_WET=.15;
  const RUN={zwicker,shepard,orbit,minster},NAME={zwicker:'the silence sings',shepard:'endless descent',orbit:'circling breath',minster:'york minster'};
  d.addEventListener('click',e=>{const x=e.target.closest('button.vb[data-k]');if(!x)return;e.stopPropagation();const k=x.dataset.k;
    if(PH[k]){fadeStop(k);say(NAME[k]+' · off');return}if(!A.ctx)return say('enter first, then call the phantoms');RUN[k]();paint();say(NAME[k])});
  /* each running phantom shows in "sounding now" with its own off switch */
  /* silence and reset stop them too */
  const hushAll=()=>Object.keys(NAME).forEach(k=>{if(PH[k])fadeStop(k,.6)});const baseReset=resetAll;resetAll=function(){hushAll();return baseReset.apply(this,arguments)};
  const phLv=k=>{const p=PH[k];if(!p||!p.out||(k!=='shepard'&&k!=='orbit'))return null;return [()=>p.uv==null?.5:p.uv,v=>{if(p.g0==null)p.g0=p.out.gain.value||.3;p.uv=v;p.out.gain.setTargetAtTime(p.g0*2*v,A.ctx.currentTime,.08)}]};
  const baseLive=liveList;liveList=function(){const L=baseLive();Object.keys(NAME).forEach(k=>{if(PH[k])L.push([NAME[k],()=>fadeStop(k),phLv(k)])});return L}}

/* ================= THE TRANSMUTATION DECK: the clip run through the machines of the image underground =================
   A separate deck over the glass. It reads the playing clip as it is and passes it through thirteen image machines,
   from the 1816 kaleidoscope's heirs to datamoshing. The vision dials steer every machine: effect and warp are each
   machine's own two handles; speed, twist, mirrors, colour, exposure, trails, split and grain work on all of them. */
{const c=$('#trans'),bar=$('#transBar'),nm=$('#transName'),v=$('#veil');
  const gl=c.getContext('webgl',{alpha:false,antialias:false,preserveDrawingBuffer:false})||NOGL();
  /* name, what it is, what effect does, what warp does */
  const M0=[['rutt-etra','The Rutt/Etra scan processor, 1972: the picture tube’s beam bent by brightness, so every scan line becomes a ridge of light.','ridge height','line count'],
    ['magnet','Nam June Paik and Shuya Abe, 1970: magnets on the picture tube bend the raster; a colorizer paints each grey a new hue.','pull of the magnet','ripple'],
    ['corridor','Video feedback, as Steina and Woody Vasulka worked it: the camera turned on its own monitor, each frame falling into the last.','depth of the fall','what light gets in'],
    ['droste','The Droste spiral after Escher’s Print Gallery, 1956: the picture curls into itself and repeats inward forever.','tightness of the coil','arms'],
    ['liquid light','The Joshua Light Show, Fillmore East, 1967: oil, water and dye pressed between clock glasses on an overhead projector.','oil colour','how far it flows'],
    ['datamosh','Takeshi Murata’s Monster Movie, 2005: compressed video with its key frames removed, so motion drags old pixels like wet paint.','drag','drift'],
    ['crystal','The multi-image prism: faceted glass screwed onto the lens, every facet holding its own bent copy of the scene.','bend of each facet','facet count'],
    ['solar','The Sabattier effect, 1862, the solarisation Man Ray and Lee Miller made famous in 1929: tones fold back on themselves and edges burn.','folds','colour'],
    ['lapis','James Whitney’s Lapis, 1966: a mandala turned on an analog computer built from an anti-aircraft gun director.','turn','reach'],
    ['backlit','The backlit animation of Tron, 1982: only the edges of things, burning as lines of light on black.','glow','how much picture stays'],
    ['pas de deux','Norman McLaren’s Pas de deux, 1968: each movement printed again and again, so a dancer trails her own ghosts.','ghosts','colour of the ghosts'],
    ['ink','Suminagashi, ink floated on water, Japan, twelfth century: the picture is dropped on a slow current and carried off in curls.','current','what is dropped in'],
    ['pixel sort','Kim Asendorf’s pixel sorting, 2010: bright runs of the image pulled into long falling streaks.','length','threshold'],
    ['blood','Liquid blood poured over the picture: thick, dark and glossy, catching the light as it runs down.','how much blood','how fast it runs'],
    ['mercury','Quicksilver: the picture seen in a pool of liquid metal that ripples and shines.','depth of the ripples','size of the ripples'],
    ['thermal','A thermal camera: the scene as heat, from black through red and orange to white-hot.','heat','shimmer']];
  /* the droste spiral and mercury are put away: their drawings stay in the shader, the list skips it, and each machine keeps its own drawing by REAL */
  const DROP=['droste','mercury'],REAL=M0.map((m,i)=>i).filter(i=>!DROP.includes(M0[i][0]));
  /* pixel sort sits second, after rutt-etra */
  {const j=REAL.findIndex(i=>M0[i][0]==='pixel sort');if(j>1)REAL.splice(1,0,REAL.splice(j,1)[0])}
  const M=REAL.map(i=>M0[i]);
  const FEED=[2,5,10,11];
  let on=false,mode=0,P=null,CP=null,U={},tex=null,fb=[],cur=0,T=0,last=0,lvl=0,an=null;
  const b=document.createElement('button');b.className='pill';b.id='bTrans';b.textContent='transmute';b.title='Open the Transmutation deck: the clip through sixteen image machines, steered by the vision dials';($('#bOwn')||$('#bFilm')).after(b);
  bar.querySelector('.tmodes').innerHTML=M.map(([k],i)=>`<button data-i="${i}">${k}</button>`).join('');
  const VS='attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}';
  const FS=`precision highp float;uniform sampler2D uV,uP;uniform vec2 uRes,uVR;uniform float uT,uL,uK,uW,uTw,uMi,uHue,uEx,uTr,uPk;uniform int uM;
#define PI 3.14159265
float lum(vec3 c){return dot(c,vec3(.299,.587,.114));}
float h1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
vec2 h2(vec2 p){return vec2(h1(p),h1(p+17.31));}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+1.),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*ns(p);p=p*2.03+7.1;a*=.5;}return s;}
vec2 cov(vec2 uv){float sa=uRes.x/uRes.y,va=uVR.x/max(uVR.y,1.);vec2 q=uv-.5;if(sa>va)q.y*=va/sa;else q.x*=sa/va;return vec2(q.x+.5,.5-q.y);}
vec3 vid(vec2 uv){return texture2D(uV,cov(uv)).rgb;}
vec3 vidW(vec2 uv){uv=abs(fract(uv*.5+.5)*2.-1.);return vid(uv);}
vec3 pal(float x){return .5+.5*cos(6.2831*(x+vec3(0.,.33,.67)));}
mat2 rot(float a){float c=cos(a),s=sin(a);return mat2(c,-s,s,c);}
float edge(vec2 uv,float w){vec2 px=w/uRes;float a=lum(vid(uv+vec2(px.x,0.))),b2=lum(vid(uv-vec2(px.x,0.))),c2=lum(vid(uv+vec2(0.,px.y))),d=lum(vid(uv-vec2(0.,px.y)));return length(vec2(a-b2,c2-d));}
void main(){vec2 fc0=gl_FragCoord.xy,uv0=fc0/uRes;float mn=min(uRes.x,uRes.y);vec2 p=(fc0-.5*uRes)/mn;float t=uT;vec3 col=vec3(0.);
  /* twist and mirrors fold the plane before any machine sees it */
  p=rot(uTw*3.2*(.55-length(p)))*p;
  if(uMi>.02){float n=2.+floor(uMi*10.),sg=PI/n,a=atan(p.y,p.x);a=abs(mod(a+t*.03,2.*sg)-sg);p=length(p)*vec2(cos(a),sin(a));}
  vec2 uv=p*mn/uRes+.5,fc=uv*uRes;float K=uK,W=uW,L=uL+uPk*.5;
  if(uM==0){float Ln=max(uRes.y/(55.+W*110.),3.),A=min(uRes.y*.1*(.25+K*1.7)*(1.+L*.6),Ln*40.);float y=fc.y,k0=floor((y-A*1.1)/Ln);vec3 tint=vec3(0.);
    for(int i=0;i<46;i++){float k=k0+float(i);float yb=k*Ln;if(yb>y+Ln)break;vec2 su=vec2(uv.x,yb/uRes.y);vec3 cc=vid(su);float hh=lum(cc);
      float yd=yb+hh*A;float d=abs(y-yd);float g=exp(-d*d/1.6)+.25*exp(-d*d/18.);tint+=g*mix(vec3(.55,1.,.85),cc*1.6+.15,.55);}
    col=tint*.85;col+=vec3(.02,.04,.05)*smoothstep(1.,0.,length(p));}
  else if(uM==1){vec2 q=p;float r=length(q-vec2(.18*sin(t*.21),.12*cos(t*.17)));float tw=(.1+K*.7+L*1.2)/(r+.35);q=rot(tw*.6*sin(t*.3))*q;
    q.x+=sin(q.y*7.+t*1.3)*(.008+W*.07+L*.07);q.y+=sin(q.x*5.-t*.9)*(.006+W*.04);vec2 su=q*mn/uRes+.5;float g=lum(vidW(su));
    col=pal(g*1.6+t*.03)*(.25+g*1.1);col*=.85+.15*sin(fc0.y*PI*.5);}
  else if(uM==2){vec2 q=rot(.004+uTw*.05+L*.02)*((uv0-.5)*(.992-K*.05-L*.02))+.5;vec3 pr=texture2D(uP,q).rgb;pr=mix(pr,pr.gbr,.035);
    vec3 cv=vid(uv);float key=smoothstep(.12+W*.4,.34+W*.4,lum(cv));col=max(cv*key,pr*(.9+uTr*.095));col=mix(col,cv,.04);}
  else if(uM==3){float r=max(length(p),1e-4),a=atan(p.y,p.x);float r1=.34-K*.26,r2=1.,sc=log(r2/r1),arms=1.+floor(W*3.99),an=atan(sc*arms/(2.*PI));vec2 lz=vec2(log(r),a);
    lz=rot(an)*lz*cos(an);lz.x=mod(lz.x-t*.18,sc)+log(r1);vec2 q=exp(lz.x)*vec2(cos(lz.y),sin(lz.y));col=vid(q*.5+.5);col*=.9+.1*cos(lz.y*6.);}
  else if(uM==4){vec2 q=p*1.4;float tt=t*.15;vec2 w=vec2(fbm(q+vec2(tt,-tt)),fbm(q+vec2(5.2-tt,1.3+tt)));
    vec2 w2=vec2(fbm(q+3.*w+vec2(1.7,9.2)+tt),fbm(q+3.*w+vec2(8.3,2.8)-tt));vec2 su=uv+(w2-.5)*(.06+W*.5)*(1.+L);
    vec3 cc=vidW(su);float f=fbm(q*2.+4.*w2);vec3 oil=pal(f*1.5+lum(cc)*.6+t*.02);col=mix(cc,cc*oil*2.3,.2+K*.75);col+=oil*pow(f,3.)*.3*K;}
  else if(uM==5){vec2 px=1./uRes;vec3 cc=vid(uv);vec2 g=vec2(lum(vid(uv+vec2(px.x*5.,0.)))-lum(vid(uv-vec2(px.x*5.,0.))),lum(vid(uv+vec2(0.,px.y*5.)))-lum(vid(uv-vec2(0.,px.y*5.))));
    vec2 flow=g*px*(10.+K*60.)*(1.+L*2.)+(vec2(ns(uv*5.+t*.2),ns(uv*5.-t*.2+7.))-.5)*px*(1.+W*16.);
    vec3 pr=texture2D(uP,uv0-flow).rgb;vec2 blk=floor(uv0*uRes/vec2(48.,48.));float fresh=step(.955+uTr*.04,h1(blk+floor(t*2.)));
    col=mix(pr,cc,max(fresh,.012+(1.-uTr)*.05));}
  else if(uM==6){vec2 q=p*(2.5+W*9.);vec2 i=floor(q),f=fract(q);float md=8.,md2=8.;vec2 mr=vec2(0.),mo=vec2(0.);
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 gg=vec2(float(x),float(y));vec2 o=h2(i+gg);o=.5+.4*sin(t*.4+6.2831*o);vec2 r=gg+o-f;float d=dot(r,r);if(d<md){md2=md;md=d;mr=r;mo=i+gg;}else if(d<md2)md2=d;}
    vec2 fa=h2(mo)-.5;float ang=(h1(mo+3.)-.5)*3.*K;vec2 su=uv+fa*(.03+K*.3)+rot(ang)*mr*.07;vec2 dsp=fa*(.006+K*.02);
    col=vec3(vidW(su+dsp).r,vidW(su).g,vidW(su-dsp).b);col*=.8+.45*h1(mo+9.);col+=vec3(1.)*smoothstep(.06,0.,sqrt(md2)-sqrt(md))*.18;}
  else if(uM==7){vec3 cc=vid(uv);float l=lum(cc),f=abs(fract(l*(1.+K*3.5)+t*.03)*2.-1.);col=mix(vec3(f),pal(f*.7+W+l*.3),.25+W*.75)*(.18+f*1.05);
    col=mix(col,col*cc*2.2,.35);col+=vec3(1.,.95,.9)*edge(uv,1.6)*(1.5+L*3.);}
  else if(uM==8){vec2 q=p*1.25;for(int i=0;i<5;i++){q=abs(q)-vec2(.3+W*.35+.06*sin(t*.11),.22+W*.2);q=rot(.35+K*1.5+t*.04)*q*1.17;}
    col=vidW(q*.5+.5)*1.15;col*=smoothstep(1.3,.2,length(p))*.6+.5;}
  else if(uM==9){vec3 cc=vid(uv);float e=edge(uv,1.4)+.6*edge(uv,3.5);float l=lum(cc);
    col=pal(l*.7+t*.04+.55)*smoothstep(.03,.22,e)*(1.2+K*4.+L*3.);col+=cc*(.02+W*.5);col=max(col,texture2D(uP,uv0).rgb*(.55+K*.3));}
  else if(uM==10){vec2 dr=vec2(cos(t*.3),sin(t*.23))*(.4+K*2.5)/uRes;vec3 pr=texture2D(uP,uv0+dr).rgb;pr=mix(pr,pr.gbr,.02+W*.14);
    vec3 cc=vid(uv);col=max(cc*(.5+.4*smoothstep(.15,.6,lum(cc))),pr*(.9+K*.05+uTr*.04));}
  else if(uM==11){vec2 q=p*2.;float e=.02,tt=t*.05;float n1=fbm(q+vec2(0.,e)+tt),n2=fbm(q-vec2(0.,e)+tt),n3=fbm(q+vec2(e,0.)+tt),n4=fbm(q-vec2(e,0.)+tt);
    vec2 curl=vec2(n1-n2,n4-n3)/(2.*e);vec3 pr=texture2D(uP,uv0-curl*(.0012+K*.007)*(1.+L*2.)).rgb;vec3 cc=vid(uv);
    float key=smoothstep(.25+W*.4,.6+W*.4,lum(cc));col=mix(pr*(.986+uTr*.012),cc,key*.16+.008);}
  else if(uM==13){vec2 q=p*(1.5+W*1.1);float tt=t*(.05+W*.14);vec2 fl=vec2(0.,tt*3.);
    vec2 w=vec2(fbm(q+vec2(0.,tt*2.)),fbm(q+vec2(4.3,1.7-tt*1.4)));float h=fbm(q*1.3+2.2*w+fl);float e=.012;
    float hx=fbm((q+vec2(e,0.))*1.3+2.2*w+fl)-h,hy=fbm((q+vec2(0.,e))*1.3+2.2*w+fl)-h;vec3 n=normalize(vec3(-hx/e*.2,-hy/e*.2,1.));
    vec3 cc=vid(uv+n.xy*(.02+K*.05));float l=lum(cc);float cover=smoothstep(.66-K*.6,.8-K*.45,h+l*.22+L*.15);
    vec3 bl=mix(vec3(.16,0.,.008),vec3(.6,.015,.04),pow(l,.8))*(.65+.7*h);vec3 Ld=normalize(vec3(-.4,.55,.8));
    float sp=pow(max(dot(reflect(-Ld,n),vec3(0.,0.,1.)),0.),56.);float rim=pow(1.-n.z,2.)*.7;
    vec3 liquid=bl+vec3(1.,.8,.8)*sp*1.4+vec3(.45,.01,.03)*rim;vec3 pr=texture2D(uP,uv0+vec2(0.,(.0006+W*.0035)*(1.+h))).rgb;
    col=mix(cc*.5,liquid,cover);col=mix(col,max(col,pr*vec3(.985,.86,.86)),cover*(.35+uTr*.5));}
  else if(uM==14){vec2 q=p*(2.+W*3.);float tt=t*.25;vec2 o=vec2(tt,-tt*.7);float h=fbm(q+o)*.6+.4*fbm(q*2.3-vec2(tt*.6,tt));float e=.01;
    float hx=(fbm(q+vec2(e,0.)+o)-fbm(q-vec2(e,0.)+o))/(2.*e),hy=(fbm(q+vec2(0.,e)+o)-fbm(q-vec2(0.,e)+o))/(2.*e);
    vec3 n=normalize(vec3(-hx*(.25+K*.9),-hy*(.25+K*.9),1.));vec3 r=reflect(vec3(0.,0.,-1.),n);vec3 env=vidW(uv+r.xy*(.15+K*.35)+L*.02);
    float l=lum(env);vec3 chrome=vec3(pow(l,1.4))*vec3(.92,.95,1.)*1.25;float sp=pow(max(dot(n,normalize(vec3(.3,.5,.8))),0.),60.);
    col=mix(chrome,env*1.1,.18)+sp*.9;col*=.75+.35*h;}
  else if(uM==15){vec3 cc=vid(uv);float l=lum(cc);float b=0.;vec2 px=3./uRes;
    for(int i=-2;i<=2;i++)for(int j=-2;j<=2;j++)b+=lum(vid(uv+vec2(float(i),float(j))*px));b/=25.;
    float x=clamp(mix(l,b,.5)*(1.+K*1.2)+L*.25+(fbm(p*3.+t*.1)-.5)*W*.35,0.,1.);
    vec3 iron=clamp(vec3(1.6*x-.1,2.*x*x-.2,pow(x,4.)*1.6+(x<.35?(.35-x)*1.6:0.)),0.,1.);col=iron*(.92+.08*sin(fc0.y*.6));}
  else{float th=.3+W*.45;vec3 cc=vid(uv);col=cc;float stp=(1.5+K*7.)/uRes.y;vec2 su=uv;vec3 s=cc;float run=0.;
    if(lum(cc)>th*.6){for(int i=0;i<30;i++){su.y+=stp;vec3 x=vid(su);if(lum(x)<th)break;s=x;run+=1.;}col=mix(cc,s*(1.+run*.012),.92);}}
  /* trails for the machines that do not already live on their own past */
  if(uM!=2&&uM!=5&&uM!=10&&uM!=11&&uM!=9&&uM!=13)col=max(col,texture2D(uP,uv0).rgb*uTr*.9);
  gl_FragColor=vec4(clamp(col,0.,1.),1.);}`;
  /* the last glass: the split dial fringes colour toward the edges, the grain dial dusts it, the corners fall dark */
  const CF='precision mediump float;uniform sampler2D uP;uniform vec2 uRes;uniform float uSp,uGr,uT,uHue,uEx;float h(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}void main(){vec2 uv=gl_FragCoord.xy/uRes;vec2 d=(uv-.5)*(.001+uSp*.014);vec3 c=vec3(texture2D(uP,uv+d).r,texture2D(uP,uv).g,texture2D(uP,uv-d).b);vec2 p=(gl_FragCoord.xy-.5*uRes)/min(uRes.x,uRes.y);if(uHue>.004){float a=uHue*6.2831;vec3 k=vec3(.57735);c=c*cos(a)+cross(k,c)*sin(a)+k*dot(k,c)*(1.-cos(a));}c*=.5+uEx*1.2;c*=smoothstep(1.3,.4,length(p*vec2(.9,1.1)));c+=(h(gl_FragCoord.xy+uT)-.5)*.09*uGr;gl_FragColor=vec4(c,1.);}';
  const prog=(fs)=>{const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
    const pr=gl.createProgram();gl.attachShader(pr,sh(gl.VERTEX_SHADER,VS));gl.attachShader(pr,sh(gl.FRAGMENT_SHADER,fs));gl.bindAttribLocation(pr,0,'p');gl.linkProgram(pr);return pr};
  const mkFB=(w,h)=>{const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,w,h,0,gl.RGBA,gl.UNSIGNED_BYTE,null);
    [gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR));[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE));
    const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0,gl.TEXTURE_2D,t,0);gl.clearColor(0,0,0,1);gl.clear(gl.COLOR_BUFFER_BIT);gl.bindFramebuffer(gl.FRAMEBUFFER,null);return{t,f,w,h}};
  if(gl){P=prog(FS);CP=prog(CF);const q=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,q);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),gl.STATIC_DRAW);gl.enableVertexAttribArray(0);gl.vertexAttribPointer(0,2,gl.FLOAT,false,0,0);
    ['uV','uP','uRes','uVR','uT','uL','uM','uK','uW','uTw','uMi','uHue','uEx','uTr','uPk'].forEach(n=>U[n]=gl.getUniformLocation(P,n));U.cP=gl.getUniformLocation(CP,'uP');U.cR=gl.getUniformLocation(CP,'uRes');U.cS=gl.getUniformLocation(CP,'uSp');U.cG=gl.getUniformLocation(CP,'uGr');U.cT=gl.getUniformLocation(CP,'uT');U.cH=gl.getUniformLocation(CP,'uHue');U.cE=gl.getUniformLocation(CP,'uEx');
    tex=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,tex);[gl.TEXTURE_MIN_FILTER,gl.TEXTURE_MAG_FILTER].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.LINEAR));[gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE));
    gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([0,0,0,255]))}
  const size=()=>{const dp=Math.min(devicePixelRatio||1,MOBILE?1:1.5),w=Math.round(innerWidth*dp),h=Math.round(innerHeight*dp);if(c.width===w&&c.height===h&&fb.length)return;c.width=w;c.height=h;fb=[mkFB(w,h),mkFB(w,h)]};
  const lb=new Float32Array(1024);
  const level=()=>{if(!A.ctx)return 0;if(!an){an=A.ctx.createAnalyser();an.fftSize=1024;A.master.connect(an)}an.getFloatTimeDomainData(lb);let s=0;for(let i=0;i<1024;i+=2)s+=lb[i]*lb[i];return Math.min(1,Math.sqrt(s/512)*5)};
  const draw=now=>{if(!gl)return;size();const dt=Math.min(.1,(now-(last||now))/1000);last=now;if(!window.FREEZE)T+=dt*(.25+(S.speed||0)*2.2);lvl+=(level()-lvl)*.08;
    gl.bindTexture(gl.TEXTURE_2D,tex);if(v.readyState>=2){try{gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,v)}catch(_){}}
    const prev=fb[cur],next=fb[1-cur];gl.bindFramebuffer(gl.FRAMEBUFFER,next.f);gl.viewport(0,0,next.w,next.h);gl.useProgram(P);
    gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,tex);gl.uniform1i(U.uV,0);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,prev.t);gl.uniform1i(U.uP,1);
    gl.uniform2f(U.uRes,next.w,next.h);gl.uniform2f(U.uVR,v.videoWidth||16,v.videoHeight||9);gl.uniform1f(U.uT,T);gl.uniform1f(U.uL,lvl);gl.uniform1i(U.uM,REAL[mode]);
    gl.uniform1f(U.uK,S.vision);gl.uniform1f(U.uW,S.warp);gl.uniform1f(U.uTw,S.twist+(window.REVV||0)*.6);gl.uniform1f(U.uMi,S.mirrors);gl.uniform1f(U.uTr,S.trails);gl.uniform1f(U.uPk,Math.min(1,typeof pluck==='number'?pluck:0));
    gl.drawArrays(gl.TRIANGLES,0,3);
    gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,c.width,c.height);gl.useProgram(CP);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,next.t);gl.uniform1i(U.cP,0);gl.uniform2f(U.cR,c.width,c.height);
    gl.uniform1f(U.cS,S.split);gl.uniform1f(U.cG,S.grain);gl.uniform1f(U.cT,T);gl.uniform1f(U.cH,S.hue);gl.uniform1f(U.cE,S.veil);gl.drawArrays(gl.TRIANGLES,0,3);cur=1-cur;
    /* a hook that may copy the finished picture while it is still in the buffer */if(window.TRANSTAP)try{TRANSTAP(c)}catch(_){}};
  const frame=now=>{if(!on)return;requestAnimationFrame(frame);draw(now)};
  const label=i=>{nm.innerHTML='';const a=document.createElement('span');a.textContent=M[i][1];const d=document.createElement('em');d.textContent=`effect: ${M[i][2]} · warp: ${M[i][3]} · the other vision dials work on every machine`;nm.append(a,d)};
  const pick=i=>{mode=i;bar.querySelectorAll('.tmodes button').forEach((x,j)=>x.classList.toggle('on',j===i));label(i);fb.forEach(f=>{gl.bindFramebuffer(gl.FRAMEBUFFER,f.f);gl.clear(gl.COLOR_BUFFER_BIT)});gl.bindFramebuffer(gl.FRAMEBUFFER,null)};
  const set=x=>{if(x&&!gl)return say('this device cannot run the deck');on=x;c.hidden=bar.hidden=!x;b.classList.toggle('on',x);
    if(x){size();pick(mode);last=0;v.play&&v.play().catch(()=>{});requestAnimationFrame(frame);say('transmutation · '+M[mode][0]+' · turn the vision dials')}else say('transmutation deck closed')};
  b.onclick=e=>{e.stopPropagation();set(!on)};bar.querySelector('.tclose').onclick=()=>set(false);
  bar.querySelector('.tmodes').onclick=e=>{const x=e.target.closest('button');if(!x)return;pick(+x.dataset.i);say('transmutation · '+M[mode][0])};
  window.TRANS={set,pick,draw,get on(){return on},names:M.map(m=>m[0]),feed:FEED}}

/* ================= THE DREAMACHINE: flicker watched through closed eyes =================
   After Brion Gysin and Ian Sommerville's Dreamachine and the Ganzflicker studies. The whole screen swells and
   falls as a soft sine at an exact rate; a faint layer of the clip lies under it to seed what appears.
   A plain seizure notice comes first and must be accepted. Any tap or key ends it, and it ends itself on its timer. */
{const R=$('#dream'),cv=$('#dreamC'),x=cv.getContext('2d'),gate=$('#dreamGate'),v=$('#veil');
  /* no saturated red: red flicker is the kind most likely to provoke a seizure. Deep amber stands in for it */
  const COL={gold:[255,176,72],white:[255,246,232],amber:[255,128,44]};
  const D={hz:10,depth:.45,col:'gold',seed:true,noise:true,min:10,lock:false,mult:1,phase:0};let run=null,nz=null;
  /* the beat lock: the flicker can follow the beat tone itself, at ½, 1, 2, 3 or 4 times its rate, with a phase dial for
     where the flash falls. The beat is heard, not assumed: in binaural mode the two ears drift into and out of step, and
     that in-step moment is the peak; in monaural and isochronic modes the peak is the loudness swell. Both are measured
     on the tone channel and followed by a slow phase-locked loop, so a journey that glides the beat carries the light with it. */
  const MULTS=[.5,1,2,3,4],TB=new Float32Array(2048),TC=new Float32Array(2048),TRK={zr:0,zi:0,m:0,amp:0,n:0};
  const track=()=>{const t=sigilTap();if(!t||!A.ctx||!(S.beat>0))return;t.l.getFloatTimeDomainData(TB);t.r.getFloatTimeDomainData(TC);let sig;
    if(S.mode==='binaural'){let lr=0,ll=0,rr=0;for(let i=0;i<2048;i++){lr+=TB[i]*TC[i];ll+=TB[i]*TB[i];rr+=TC[i]*TC[i]}if(ll<1e-6||rr<1e-6)return;sig=lr/Math.sqrt(ll*rr)}
    else{let q=0;for(let i=0;i<2048;i++)q+=TB[i]*TB[i];if(q<1e-6)return;sig=Math.sqrt(q/2048)}
    TRK.m+=(sig-TRK.m)*(TRK.n++<30?.2:.004);const b=sig-TRK.m,tm=A.ctx.currentTime-1024/A.ctx.sampleRate,a=2*Math.PI*S.beat*tm,d=.993;
    TRK.zr=TRK.zr*d+b*Math.cos(a);TRK.zi=TRK.zi*d+b*Math.sin(a);TRK.amp=TRK.amp*d+Math.abs(b)};
  window.__dmTrack=TRK;
  /* the rate the light runs at: free, or the beat times the chosen multiple, never above 14 Hz */
  const rate=()=>{if(!D.lock)return{hz:D.hz,m:0};const f=S.beat||0;let m=D.mult;if(f*m>14){const ok=MULTS.filter(k=>f*k<=14);m=ok.length?ok[ok.length-1]:0}return{hz:f*m,m}};
  const b=document.createElement('button');b.className='pill';b.id='bDream';b.textContent='dreamachine';b.title='The Dreamachine: soft flicker for closed eyes, after Brion Gysin';$('#bTrans').after(b);
  /* the lock rows, added under the rate row */
  {const r0=gate.querySelector('#dmHz').closest('.dmRow'),box=document.createElement('div');
    box.innerHTML='<div class="dmRow"><span>follow</span><button id="dmFree">its own rate</button><button id="dmLock">the beat</button></div>'
      +'<div class="dmRow" id="dmMultRow"><span>times</span>'+MULTS.map(k=>`<button data-mult="${k}">${k===.5?'½':k}×</button>`).join('')+'</div>'
      +'<div class="dmRow" id="dmPhRow"><span>phase</span><input id="dmPhase" type="range" min="0" max="360" step="5" value="0" aria-label="flicker phase against the beat"><b style="min-width:64px"><i id="dmPhV">0</i>°</b></div>'
      +'<p class="vh" id="dmLockNote" style="margin:2px 0 6px"></p>';
    r0.after(...box.children)}
  const paint=()=>{const R0=rate(),f=S.beat||0;gate.querySelector('#dmHz').textContent=(D.lock?R0.hz:D.hz).toFixed(2);
    gate.querySelector('#dmFree').classList.toggle('on',!D.lock);gate.querySelector('#dmLock').classList.toggle('on',D.lock);
    gate.querySelectorAll('[data-mult]').forEach(e=>{e.classList.toggle('on',D.lock&&+e.dataset.mult===D.mult);e.disabled=f*+e.dataset.mult>14;e.style.opacity=e.disabled?.3:''});
    gate.querySelector('#dmMultRow').style.opacity=gate.querySelector('#dmPhRow').style.opacity=D.lock?1:.4;
    gate.querySelectorAll('[data-hz]').forEach(e=>e.disabled=D.lock);gate.querySelector('#dmPhV').textContent=D.phase;
    gate.querySelector('#dmLockNote').textContent=D.lock?(R0.m?`The beat is ${f.toFixed(2)} Hz, so the light runs at ${R0.hz.toFixed(2)} Hz. At 0° the flash meets the peak of the beat; at 180°, the hollow between.`:'Choose a beat tone first: the light has nothing to follow.'):'';gate.querySelector('#dmDepth').value=D.depth;
    gate.querySelectorAll('[data-col]').forEach(e=>e.classList.toggle('on',e.dataset.col===D.col));gate.querySelectorAll('[data-min]').forEach(e=>e.classList.toggle('on',+e.dataset.min===D.min));
    gate.querySelector('#dmSeed').classList.toggle('on',D.seed);gate.querySelector('#dmNoise').classList.toggle('on',D.noise)};
  const open=()=>{R.hidden=false;gate.hidden=false;cv.hidden=true;paint()};
  const sizeC=()=>{const dp=MOBILE?1:Math.min(devicePixelRatio||1,1.25);cv.width=Math.round(innerWidth*dp);cv.height=Math.round(innerHeight*dp)};
  /* brown noise in the ears, as in the 2024 Ganzflicker protocol; through the rites fader, off with its switch */
  const noiseOn=()=>{if(!A.ctx||nz)return;const s=loopN(A.ctx,NB.brown),g=gn(A.ctx,0);s.connect(bq(A.ctx,'lowpass',900,.5)).connect(g).connect(MB('riteBus'));g.gain.setTargetAtTime(.42,A.ctx.currentTime,2);nz={s,g}};
  const noiseOff=()=>{if(!nz)return;const n=nz;nz=null;n.g.gain.setTargetAtTime(0,A.ctx.currentTime,.8);setTimeout(()=>{try{n.s.stop()}catch(_){}},3500)};
  const stop=why=>{if(!run)return;run.end=performance.now();run.why=why;noiseOff()};
  const draw=now=>{if(!run)return;requestAnimationFrame(draw);const W=cv.width,H=cv.height,el=(now-run.t0)/1000,dur=D.min*60;
    let env=Math.min(1,el/6);if(run.end)env*=Math.max(0,1-(now-run.end)/2500);else if(el>dur-6)env*=Math.max(0,(dur-el)/6);
    if(el>=dur&&!run.end)stop('the time is done');if(run.end&&now-run.end>2600){const w=run.why;run=null;R.hidden=true;document.removeEventListener('keydown',key,true);say('dreamachine · '+w);return}
    x.fillStyle='#000';x.fillRect(0,0,W,H);
    if(D.seed&&v.readyState>=2&&v.videoWidth){const s=Math.max(W/v.videoWidth,H/v.videoHeight),w=v.videoWidth*s,h=v.videoHeight*s;x.globalAlpha=.16*env;x.drawImage(v,(W-w)/2,(H-h)/2,w,h);x.globalAlpha=1}
    /* the flicker: a sine, never a hard on/off, its phase taken from the clock so the rate stays exact */
    let ph;const R0=rate();
    if(D.lock&&R0.m&&A.ctx){track();const th=A.ctx.currentTime-(A.ctx.outputLatency||A.ctx.baseLatency||0),theta=Math.atan2(TRK.zi,TRK.zr);
      ph=Math.cos(R0.m*(2*Math.PI*S.beat*th-theta)-D.phase*Math.PI/180)}
    else ph=Math.sin(2*Math.PI*(D.lock?(R0.hz||D.hz):D.hz)*(now-run.t0)/1000);
    const lv=D.depth*env*(.5+.5*ph),c=COL[D.col];
    x.fillStyle=`rgba(${c[0]},${c[1]},${c[2]},${lv.toFixed(3)})`;x.fillRect(0,0,W,H)};
  const key=e=>{if(run&&!run.end){e.preventDefault();e.stopPropagation();stop('ended')}};
  const begin=()=>{gate.hidden=true;cv.hidden=false;sizeC();run={t0:performance.now(),end:0};Object.assign(TRK,{zr:0,zi:0,m:0,amp:0,n:0});if(D.noise)noiseOn();document.addEventListener('keydown',key,true);requestAnimationFrame(draw);
    const R0=rate();say(`dreamachine · ${(D.lock?R0.hz:D.hz).toFixed(2)} hz${D.lock&&R0.m?' · locked to the beat':''} · close your eyes`)};
  b.onclick=e=>{e.stopPropagation();open()};
  cv.addEventListener('pointerdown',()=>{if(run&&!run.end)stop('ended')});
  gate.addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
    if(t.dataset.col){D.col=t.dataset.col}else if(t.dataset.min){D.min=+t.dataset.min}else if(t.dataset.hz){D.hz=clamp(+(D.hz+ +t.dataset.hz).toFixed(2),4,14)}
    else if(t.dataset.mult){D.mult=+t.dataset.mult;D.lock=true}else if(t.id==='dmFree')D.lock=false;else if(t.id==='dmLock')D.lock=true;
    else if(t.id==='dmSeed')D.seed=!D.seed;else if(t.id==='dmNoise')D.noise=!D.noise;else if(t.id==='dmLeave'){R.hidden=true;return}else if(t.id==='dmEnter'){begin();return}paint()});
  gate.querySelector('#dmDepth').addEventListener('input',e=>{D.depth=+e.target.value});
  gate.querySelector('#dmPhase').addEventListener('input',e=>{D.phase=+e.target.value;paint()});
  addEventListener('resize',()=>{if(run)sizeC()})}

/* ================= LOOPS: the grooves made for Varanus Salvation =================
   Each track plays whole, as made, and repeats from the top; a short fade at either end keeps the wrap from clicking.
   One plays at a time; a new one crossfades in. Haze closes a soft filter, squeezes the drum hits and sends the
   groove into a dark echo, so the beat can be anything from present to far away. Off until chosen; never on the tone channel. */
{const LP=[['dreamscape','Dreamscape',154.093,0.1804,114.8,'m4a'],['aura-1','Aura I',167.795,0.1802,192.0,'m4a'],['aura-2','Aura II',154.901,0.1757,176.4,'m4a'],['dub-1','Dub I',171.429,0.1985,140.0,'m4a'],['dub-2','Dub II',170.175,0.1971,156.1,'m4a'],
    ['garden-1','Garden I',138.553,0.1917,163.3,'m4a'],['garden-2','Garden II',165.624,0.1839,183.9,'m4a'],['liquid-1','Liquid I',139.206,0.1815,208.7,'m4a'],['liquid-2','Liquid II',115.995,0.1847,214.1,'m4a'],['nebula-1','Nebula I',86.079,0.1789,139.4,'m4a'],
    ['nebula-2','Nebula II',157.506,0.1713,143.0,'m4a'],['pulse-1','Pulse I',116.346,0.1611,165.7,'m4a'],['pulse-2','Pulse II',136.776,0.1698,176.2,'m4a'],['temple','Temple',138.678,0.1768,196.5,'m4a'],['velvet-1','Velvet I',162.609,0.1998,166.0,'m4a'],['velvet-2','Velvet II',165.019,0.2027,155.9,'m4a']];
  /* both sets are mastered from the source WAVs to −14 LUFS with a −1 dBTP ceiling and a 25 Hz high-pass, AAC 256 kbps; the second set was made for Black Dragon itself */
  const LP2=[['crypt-1','Crypt I',132.004,0.1843,214.8,'m4a'],['crypt-2','Crypt II',130.59,0.1879,237.2,'m4a'],['syrup-1','Syrup I',130.991,0.1978,148.9,'m4a'],['syrup-2','Syrup II',149.795,0.1952,138.0,'m4a'],['noir-1','Noir I',93.453,0.1715,180.0,'m4a'],['noir-2','Noir II',163.788,0.1765,192.0,'m4a'],
    ['infernum-1','Infernum I',156.352,0.2053,149.2,'m4a'],['infernum-2','Infernum II',169.536,0.2004,116.8,'m4a'],['oni-1','Oni I',69.996,0.176,126.9,'m4a'],['oni-2','Oni II',93.784,0.174,124.1,'m4a'],['jade-1','Jade I',139.307,0.1966,197.2,'m4a'],['jade-2','Jade II',160.334,0.196,198.1,'m4a'],
    ['astra-1','Astra I',169.014,0.1829,105.3,'m4a'],['astra-2','Astra II',167.247,0.1844,133.6,'m4a'],['serpent-1','Serpent I',110.871,0.1832,39.0,'m4a'],['serpent-2','Serpent II',133.31,0.1611,50.6,'m4a'],['leather-1','Leather I',144.769,0.1662,182.2,'m4a'],['leather-2','Leather II',158.743,0.1989,137.3,'m4a'],['velocity-1','Velocity I',131.058,0.1811,125.0,'m4a'],['velocity-2','Velocity II',130.501,0.1752,106.5,'m4a']],LPA=LP.concat(LP2);
  const L={cur:null,name:'',bpm:0,haze:.4,level:.5,lock:false,g:null,buf:new Map(),busy:0};
  const d=document.createElement('div');d.className='jelly drawer';d.id='loops';d.hidden=true;$('#phantom').after(d);DR.push('loops');
  d.innerHTML='<button class="pill dclose">close</button><h3>Loops</h3><p class="vh">Each groove plays whole, as made, and round again from the top. One plays at a time; choosing another crossfades into it. Haze takes the beat from present to far away.</p>'
    +'<h4>Varanus Salvation</h4><div class="chips lpGrid">'+LP.map(([id,n,b])=>`<button class="chip" data-id="${id}" title="${Math.round(b)} beats a minute">${n}</button>`).join('')+'</div>'
    +'<h4>AnimusCult</h4><div class="chips lpGrid">'+LP2.map(([id,n,b])=>`<button class="chip" data-id="${id}" title="${Math.round(b)} beats a minute">${n}</button>`).join('')+'</div>'
    +'<label class="mrow"><span>haze</span><input type="range" min="0" max="1" step=".01" value=".4" data-c="haze" aria-label="haze"></label>'
    +'<label class="mrow"><span>level</span><input type="range" min="0" max="1" step=".01" value=".5" data-c="level" aria-label="loop level"></label>'
    +'<div class="vg" style="margin-top:10px"><button class="vb" id="lpLock" title="Set the beat tone to a whole number of pulses in each bar of the loop">lock the beat to the loop</button> <button class="vb" id="lpStop">stop the loop</button></div><p class="vh" id="lpSt"></p>';
  d.querySelector('.dclose').onclick=()=>{d.hidden=true};
  const b=document.createElement('button');b.className='pill';b.id='bLoops';b.textContent='loops';$('.rside').insertBefore(b,$('#bPhantom'));b.onclick=e=>{e.stopPropagation();openDr('loops')};
  const st=t=>{d.querySelector('#lpSt').textContent=t||''};
  /* the chain: each loop's own fade, then the haze (filter, squeeze, dark echo), then the level, then the board */
  const build=()=>{if(L.g)return L.g;const ctx=A.ctx,G={};G.in=gn(ctx,1);G.lp=bq(ctx,'lowpass',18000,.5);G.cmp=ctx.createDynamicsCompressor();G.cmp.attack.value=.003;G.cmp.release.value=.25;G.cmp.knee.value=6;
    G.dry=gn(ctx,1);G.send=gn(ctx,0);G.d1=ctx.createDelay(2);G.d2=ctx.createDelay(2);G.d1.delayTime.value=.37;G.d2.delayTime.value=.53;G.fb=gn(ctx,.32);G.dk=bq(ctx,'lowpass',1400,.5);G.wet=gn(ctx,1);G.bus=gn(ctx,0);
    G.in.connect(G.lp).connect(G.cmp).connect(G.dry).connect(G.bus);G.cmp.connect(G.send);G.send.connect(G.dk);G.dk.connect(G.d1);G.dk.connect(G.d2);G.d1.connect(G.fb);G.d2.connect(G.fb);G.fb.connect(G.dk);
    G.d1.connect(G.wet);G.d2.connect(G.wet);G.wet.connect(G.bus);G.bus.connect(A.master);return L.g=G};
  const applyHaze=()=>{if(!L.g)return;const G=L.g,t=A.ctx.currentTime,h=L.haze;G.lp.frequency.setTargetAtTime(18000*Math.pow(420/18000,Math.pow(h,.8)),t,.08);
    G.cmp.threshold.setTargetAtTime(-6-30*h,t,.08);G.cmp.ratio.setTargetAtTime(1+11*h,t,.08);G.dry.gain.setTargetAtTime(1-.15*h+.35*h*h,t,.08);G.send.gain.setTargetAtTime(h*.5,t,.08);G.wet.gain.setTargetAtTime(.3+.3*h,t,.08)};
  const applyLevel=()=>{if(!L.g||!L.cur)return;L.g.bus.gain.setTargetAtTime(L.level*2*(.072/L.cur.rms),A.ctx.currentTime,.1)};
  const load=id=>{if(L.buf.has(id))return Promise.resolve(L.buf.get(id));return audioFetch('audio/loops/'+id+'.'+((LPA.find(r=>r[0]===id)||[])[5]||'mp3')).then(r=>{if(!r.ok)throw 0;return r.arrayBuffer()}).then(a=>A.ctx.decodeAudioData(a))
    .then(x=>{/* a 25 ms fade in and a quarter-second fade out, in memory only, so the wrap from the end to the top never clicks */
      for(let c=0;c<x.numberOfChannels;c++){const ch=x.getChannelData(c),fi=Math.round(x.sampleRate*.025),fo=Math.round(x.sampleRate*.25),n=ch.length;for(let i=0;i<fi&&i<n;i++)ch[i]*=i/fi;for(let i=0;i<fo&&i<n;i++)ch[n-1-i]*=i/fo}
      L.buf.set(id,x);while(L.buf.size>2){const k=[...L.buf.keys()].find(k=>k!==id&&(!L.cur||k!==L.cur.id));if(!k)break;L.buf.delete(k)}return x})};
  const fadeOut=(c,s)=>{if(!c)return;const t=A.ctx.currentTime;c.f.gain.cancelScheduledValues(t);c.f.gain.setValueAtTime(c.f.gain.value,t);c.f.gain.linearRampToValueAtTime(0,t+s);setTimeout(()=>{try{c.src.stop()}catch(_){}try{c.f.disconnect()}catch(_){}},s*1000+150)};
  const lockBeat=()=>{if(!L.lock||!L.cur)return;const base=L.cur.bpm/240,k=Math.max(1,Math.round(S.beat/base)),nb=+(base*k).toFixed(3);S.beat=nb;paintDial();applyBeat();st(`${L.cur.name} · the beat tone is ${nb} Hz, ${k} pulses to each bar`)};
  const paint=()=>{d.querySelectorAll('.lpGrid .chip').forEach(x=>x.classList.toggle('on',!!L.cur&&x.dataset.id===L.cur.id));d.querySelector('#lpLock').classList.toggle('on',L.lock)};
  const play=id=>{if(!A.ctx)return say('enter first, then choose a loop');if(window.MUSICON)MUSICON();const row=LPA.find(r=>r[0]===id),my=++L.busy;st('loading '+row[1]);
    load(id).then(buf=>{if(my!==L.busy)return;const G=build(),ctx=A.ctx,src=ctx.createBufferSource(),f=gn(ctx,0);src.buffer=buf;src.loop=true;src.connect(f).connect(G.in);
      const old=L.cur;L.cur={id,name:row[1],bpm:row[2],rms:row[3],src,f};src.start();f.gain.setValueAtTime(0,ctx.currentTime);f.gain.linearRampToValueAtTime(1,ctx.currentTime+(old?3:1.5));fadeOut(old,3);
      applyHaze();applyLevel();paint();st(`${row[1]} · ${Math.floor(row[4]/60)}:${String(Math.round(row[4]%60)).padStart(2,'0')} · ${Math.round(row[2])} beats a minute`);lockBeat();say('loop · '+row[1])})
    .catch(()=>{if(my===L.busy)st('that loop would not load on this device')})};
  const stop=()=>{L.busy++;fadeOut(L.cur,1.5);L.cur=null;paint();st('');if(window.MUSICOFF)MUSICOFF()};
  d.addEventListener('click',e=>{const x=e.target.closest('button');if(!x)return;e.stopPropagation();
    if(x.dataset.id){if(L.cur&&L.cur.id===x.dataset.id){stop();say('loop off')}else play(x.dataset.id)}
    else if(x.id==='lpStop'){stop();say('loop off')}else if(x.id==='lpLock'){L.lock=!L.lock;paint();if(L.lock)lockBeat();else if(L.cur)st(`${L.cur.name} · ${Math.round(L.cur.bpm)} beats a minute`);say(L.lock?'beat locked to the loop':'beat unlocked')}});
  d.addEventListener('input',e=>{const c=e.target.dataset.c;if(!c)return;L[c]=+e.target.value;if(c==='haze')applyHaze();else applyLevel();say(`${c} · ${Math.round(L[c]*100)}`)});
  const baseLive2=liveList;liveList=function(){const R=baseLive2();if(L.cur)R.push(['loop · '+L.cur.name,stop,[()=>L.level,v=>{L.level=v;applyLevel();const i=document.querySelector('#loops input[data-c="level"]');if(i)i.value=v}]]);return R};
  window.LOOPS={play,stop,get cur(){return L.cur?L.cur.id:null}};
  const baseReset2=resetAll;resetAll=function(){if(L.cur)stop();return baseReset2.apply(this,arguments)};
  /* the reset button held the first resetAll; point it at the current one so loops and phantoms stop with it too */
  $('#bReset').onclick=()=>resetAll()}

/* ================= the dial's engine-turning: guilloché, thin-film rim, a ripple on the beat =================
   Watchmakers cut two rosettes over each other so the metal seems to move as it turns. Here the two rosettes turn
   against each other under the ticks, the rim carries an oil-film sheen that drifts round, and a ring leaves the
   lens on every pulse of the beat (every second or fourth pulse when the beat is fast, so it never flickers). */
{const d=$('#dial'),NS='http://www.w3.org/2000/svg',mk=(n,a)=>{const e=document.createElementNS(NS,n);for(const k in a)e.setAttribute(k,a[k]);return e};
  const defs=d.querySelector('defs');
  defs.insertAdjacentHTML('beforeend','<linearGradient id="gFilm" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#f4eee6"/><stop offset=".2" stop-color="#cfc4e6"/><stop offset=".4" stop-color="#6d6377"/><stop offset=".6" stop-color="#bfd9d2"/><stop offset=".8" stop-color="#e6d6b8"/><stop offset="1" stop-color="#e3c3d3"/></linearGradient>'
    +'<radialGradient id="gHalo"><stop offset=".62" stop-color="#fff" stop-opacity="0"/><stop offset=".72" stop-color="#fff" stop-opacity=".16"/><stop offset=".86" stop-color="#fff" stop-opacity=".03"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient>');
  const g=mk('g',{id:'dTrip','pointer-events':'none'});
  const rose=(id,n,rx,ry,op,sw)=>{const r=mk('g',{id,fill:'none',stroke:'url(#gFilm)','stroke-width':sw||.7,opacity:op});for(let i=0;i<n;i++)r.append(mk('ellipse',{rx,ry,transform:`rotate(${(i*180/n).toFixed(2)})`}));return r};
  /* the glass is left clear so the orb from the entrance shows: only a pearl line at its edge and the ripple */
  {const st=d.querySelectorAll('#gLens stop'),op=[.1,.03,.05,.34];st.forEach((s,i)=>s.setAttribute('stop-opacity',op[i]))}
  g.append(mk('circle',{id:'dFilmIn',r:141.5,fill:'none',stroke:'url(#gFilm)','stroke-width':1.2,opacity:.4}),
    mk('circle',{id:'dPulse',r:141,fill:'none',stroke:'#fff','stroke-width':2}));
  $('#ticks').before(g);
  const rimG=mk('g',{'pointer-events':'none'});rimG.append(mk('circle',{id:'dFilmOut',r:196,fill:'none',stroke:'url(#gFilm)','stroke-width':5,opacity:.28}));d.querySelector('circle').after(rimG);
  {const h=$('#handle').children;h[0].setAttribute('r',9);h[0].setAttribute('stroke','none');h[1].setAttribute('r',3.5)}
  const paintDial0=paintDial;const tempo=()=>{let p=1/Math.max(.1,S.beat||6);while(p<.45)p*=2;$('#dPulse').style.animationDuration=Math.min(8,p).toFixed(3)+'s'};
  paintDial=function(){const r=paintDial0.apply(this,arguments);tempo();return r};tempo();
  /* the sliders' glass tubes fill up to the bead */
  const fillR=()=>document.querySelectorAll('input[type=range]').forEach(e=>{const a=+e.min||0,b=+e.max||1,p=((+e.value-a)/((b-a)||1)*100).toFixed(1)+'%';if(e.style.getPropertyValue('--p')!==p)e.style.setProperty('--p',p)});
  addEventListener('input',e=>{if(e.target.type==='range')fillR()},true);EVERY('the dial’s engine-turning · fillR',600,fillR);fillR()}

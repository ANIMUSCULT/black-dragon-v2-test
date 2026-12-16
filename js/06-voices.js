/* Black Dragon · 06-voices.js: the vowel space, the Ascension engine and its voice, the stone key voices (undine, lodestone, hourglass, dune sitar), chords, the Monad voice.
   A plain script, loaded after 05-umbra-phantoms-transmute.js; every file shares one global scope (see js/README.md). */

/* ================= THE VOWEL SPACE: the seven vowels of the rites as a place you can sing through =================
   A synthesized voice: a soft glottal pulse with breath, through four formant filters, the mouth shapes of the seven
   Greek vowels the rites use (I, Ē, E, A, O, Ō, U). The pad is laid out like a vowel chart, front vowels to the left,
   open vowels low. Press and drag to sing and glide; hold keeps it sounding. It sings on the carrier, so it stays in
   tune with the tones. When a rite sings a vowel the dot moves with it. Through the rites fader; never on the tone channel. */
{const VW={on:false,hold:false,oct:1,breath:.35,g:null,x:.5,y:.5,flash:0};
  const d=document.createElement('div');d.className='jelly drawer';d.id='vowels';d.hidden=true;$('#loops').after(d);DR.push('vowels');
  d.innerHTML='<button class="pill dclose">close</button><h3>Vowels</h3><p class="vh">The seven vowels of the rites as a place to sing through. In the Greek magical papyri and the Gnostic hymns the vowels themselves are the names of power, sung one to each heaven. Press and drag across the mouth; the voice glides from shape to shape on the carrier tone.</p>'
    +'<canvas id="vwPad" width="560" height="420" style="width:100%;max-width:420px;aspect-ratio:4/3;display:block;margin:8px auto;border-radius:12px;background:radial-gradient(120% 100% at 50% 0%,rgba(255,255,255,.06),rgba(0,0,0,.55));border:1px solid rgba(255,255,255,.14);touch-action:none;cursor:crosshair"></canvas>'
    +'<div class="vg" style="margin-top:6px"><button class="vb" id="vwHold">hold</button> <button class="vb" data-oct=".5">octave down</button> <button class="vb" data-oct="1">on the carrier</button> <button class="vb" data-oct="2">octave up</button></div>'
    +'<label class="mrow"><span>breath</span><input type="range" min="0" max="1" step=".01" value=".35" id="vwBreath" aria-label="breath"></label><p class="vh" id="vwSt"></p>';
  d.querySelector('.dclose').onclick=()=>{d.hidden=true};
  const b=document.createElement('button');b.className='pill';b.id='bVowels';b.textContent='vowels';$('.rside').insertBefore(b,$('#bLoops'));b.onclick=e=>{e.stopPropagation();openDr('vowels')};
  const pad=d.querySelector('#vwPad'),x=pad.getContext('2d'),st=t=>{d.querySelector('#vwSt').textContent=t||''};
  /* the chart: F2 across (front vowels left), F1 down (open vowels low), on log scales */
  const F2a=600,F2b=2400,F1a=250,F1b=850,lg=Math.log;
  const toXY=([f1,f2])=>[1-(lg(f2)-lg(F2a))/(lg(F2b)-lg(F2a)),(lg(f1)-lg(F1a))/(lg(F1b)-lg(F1a))];
  const toF=(px,py)=>[Math.exp(lg(F1a)+py*(lg(F1b)-lg(F1a))),Math.exp(lg(F2a)+(1-px)*(lg(F2b)-lg(F2a)))];
  const SAY={I:'ee','Ē':'ay',E:'eh',A:'ah',O:'aw','Ō':'oh',U:'oo'},V=Object.keys(VOWEL_F).map(k=>({k,f:VOWEL_F[k],p:toXY(VOWEL_F[k])}));
  const f3At=(px,py)=>{let s=0,w=0;V.forEach(v=>{const dd=Math.hypot(px-v.p[0],py-v.p[1])+.03,k=1/(dd*dd);s+=k*v.f[2];w+=k});return s/w};
  const near=(px,py)=>V.reduce((a,v)=>Math.hypot(px-v.p[0],py-v.p[1])<Math.hypot(px-a.p[0],py-a.p[1])?v:a);
  /* the voice */
  const build=()=>{if(VW.g)return VW.g;const ctx=A.ctx,G={};const n=40,re=new Float32Array(n+1),im=new Float32Array(n+1);for(let k=1;k<=n;k++)im[k]=Math.pow(k,-1.6);
    G.src=ctx.createOscillator();G.src.setPeriodicWave(ctx.createPeriodicWave(re,im));G.vib=ctx.createOscillator();G.vib.frequency.value=5.1;G.vibG=gn(ctx,14);G.vib.connect(G.vibG).connect(G.src.detune);
    G.flut=ctx.createOscillator();G.flut.frequency.value=3.4;G.flutG=gn(ctx,.1);G.amp=gn(ctx,1);G.flut.connect(G.flutG).connect(G.amp.gain);
    G.br=loopN(ctx,NB.pink);G.brHP=bq(ctx,'highpass',600,.5);G.brG=gn(ctx,VW.breath*.5);G.br.connect(G.brHP).connect(G.brG);
    G.mix=gn(ctx,1);G.src.connect(G.amp).connect(G.mix);G.brG.connect(G.mix);
    G.F=[[1,110],[.55,110],[.22,140],[.08,180]].map(([gg,bw],i)=>{const f=bq(ctx,'bandpass',[500,1500,2500,3300][i],[500,1500,2500,3300][i]/bw),g=gn(ctx,gg*3.2);G.mix.connect(f).connect(g);return{f,bw}});
    G.soft=bq(ctx,'lowpass',3600,.5);G.norm=gn(ctx,.3);G.meter=ctx.createAnalyser();G.meter.fftSize=2048;G.out=gn(ctx,0);G.F.forEach(o=>o.f.connect(G.soft));G.soft.connect(G.meter);G.soft.connect(G.norm).connect(G.out).connect(MB('riteBus'));
    /* a singer evens the vowels without thinking: close vowels put a formant right on a strong low harmonic and jump out. A slow level holds the voice near 0.055 RMS whatever the shape */
    const mb=new Float32Array(2048);setInterval(()=>{if(!(VW.on||VW.hold))return;G.meter.getFloatTimeDomainData(mb);let q=0;for(let i=0;i<2048;i++)q+=mb[i]*mb[i];const r=Math.sqrt(q/2048);if(r<1e-4)return;G.norm.gain.setTargetAtTime(clamp(.055/r,.05,6),A.ctx.currentTime,.18)},90);
    [G.src,G.vib,G.flut].forEach(o=>o.start());return VW.g=G};
  const pitch=()=>(S.fc||136.1)*VW.oct;
  const shape=(px,py,tc=.06)=>{const G=VW.g;if(!G)return;const t=A.ctx.currentTime,[f1,f2]=toF(px,py),f3=f3At(px,py),fs=[f1,f2,f3,3300];
    G.F.forEach((o,i)=>{o.f.frequency.setTargetAtTime(fs[i],t,tc);o.f.Q.setTargetAtTime(fs[i]/o.bw,t,tc)});G.src.frequency.setTargetAtTime(pitch(),t,.05)};
  const level=v=>{const G=VW.g;if(!G)return;const t=A.ctx.currentTime;G.out.gain.cancelScheduledValues(t);G.out.gain.setValueAtTime(G.out.gain.value,t);G.out.gain.linearRampToValueAtTime(v,t+(v?.25:.6))};
  let LV=1;
  const label=()=>{const v=near(VW.x,VW.y);st(VW.on||VW.hold?`singing ${v.k} (“${SAY[v.k]}”) on ${pitch().toFixed(1)} Hz${VW.oct===1?', the carrier':VW.oct<1?', an octave under the carrier':', an octave over the carrier'}`:`press and drag across the mouth · sings on ${pitch().toFixed(1)} Hz`)};
  const start=()=>{if(!A.ctx){say('enter first, then sing');return false}build();shape(VW.x,VW.y,.01);level(LV);VW.on=true;label();return true};
  const end=()=>{VW.on=false;if(!VW.hold)level(0);label()};
  /* drawing the pad: dark glass, a faint chart, the vowels where the mouth makes them, and the moving dot */
  const draw=()=>{const W=pad.width,H=pad.height,m=46;x.clearRect(0,0,W,H);x.strokeStyle='rgba(255,255,255,.07)';x.lineWidth=1;
    for(let i=1;i<4;i++){x.beginPath();x.moveTo(m+(W-2*m)*i/4,m*.6);x.lineTo(m+(W-2*m)*i/4,H-m*.6);x.stroke();x.beginPath();x.moveTo(m*.6,m+(H-2*m)*i/4);x.lineTo(W-m*.6,m+(H-2*m)*i/4);x.stroke()}
    const P=([px,py])=>[m+px*(W-2*m),m+py*(H-2*m)],near1=near(VW.x,VW.y);
    V.forEach(v=>{const [cx,cy]=P(v.p),on=(VW.on||VW.hold)&&v===near1;x.fillStyle=on?'rgba(255,198,205,1)':'rgba(236,228,214,.8)';x.textAlign='center';
      x.font=`600 ${on?58:48}px "Grenze Gotisch", serif`;x.fillText(v.k,cx,cy+14);x.font='22px "Texturina", serif';x.fillStyle='rgba(236,228,214,.55)';x.fillText(SAY[v.k],cx,cy+40)});
    x.font='18px "Texturina", serif';x.fillStyle='rgba(236,228,214,.4)';x.textAlign='left';x.fillText('front',m*.6,H-10);x.textAlign='right';x.fillText('back',W-m*.6,H-10);x.save();x.translate(14,H/2);x.rotate(-Math.PI/2);x.textAlign='center';x.fillText('close   ·   open',0,0);x.restore();
    const [dx,dy]=P([VW.x,VW.y]),live=VW.on||VW.hold,r=(live?13:9)+VW.flash*10;const gr=x.createRadialGradient(dx,dy,0,dx,dy,r*3);gr.addColorStop(0,live?'rgba(242,69,92,.55)':'rgba(255,255,255,.18)');gr.addColorStop(1,'rgba(0,0,0,0)');
    x.fillStyle=gr;x.beginPath();x.arc(dx,dy,r*3,0,7);x.fill();x.fillStyle=live?'#ffc6cd':'rgba(255,255,255,.55)';x.beginPath();x.arc(dx,dy,live?5:4,0,7);x.fill();VW.flash*=.9};
  (function loop(){requestAnimationFrame(loop);if(d.hidden)return;draw()})();
  const at=e=>{const r=pad.getBoundingClientRect(),m=46/pad.width;VW.x=clamp(((e.clientX-r.left)/r.width-m)/(1-2*m),0,1);VW.y=clamp(((e.clientY-r.top)/r.height-46/pad.height)/(1-2*46/pad.height),0,1);shape(VW.x,VW.y);label()};
  pad.addEventListener('pointerdown',e=>{pad.setPointerCapture(e.pointerId);at(e);start()});pad.addEventListener('pointermove',e=>{if(VW.on)at(e)});
  ['pointerup','pointercancel','lostpointercapture'].forEach(ev=>pad.addEventListener(ev,()=>{if(VW.on)end()}));
  const paintB=()=>{d.querySelector('#vwHold').classList.toggle('on',VW.hold);d.querySelectorAll('[data-oct]').forEach(e=>e.classList.toggle('on',+e.dataset.oct===VW.oct))};paintB();label();
  d.addEventListener('click',e=>{const t=e.target.closest('button');if(!t||t.classList.contains('dclose'))return;e.stopPropagation();
    if(t.id==='vwHold'){VW.hold=!VW.hold;if(VW.hold){if(!VW.on&&!start())VW.hold=false;VW.on=false}else if(!VW.on)level(0);say(VW.hold?'vowels · held':'vowels · released')}
    else if(t.dataset.oct){VW.oct=+t.dataset.oct;shape(VW.x,VW.y)}paintB();label()});
  d.querySelector('#vwBreath').addEventListener('input',e=>{VW.breath=+e.target.value;if(VW.g)VW.g.brG.gain.setTargetAtTime(VW.breath*.5,A.ctx.currentTime,.05)});
  /* the rites move the pad: each vowel a rite sings lands the dot on that vowel */
  const ch0=chant;chant=function(v,f,dur){const o=VOWEL_F[v];if(o){[VW.x,VW.y]=toXY(o);VW.flash=1;if(VW.hold)shape(VW.x,VW.y,.08);label()}return ch0.apply(this,arguments)};
  /* sounding now, and reset */
  const stopAll=()=>{VW.hold=false;VW.on=false;level(0);paintB();label()};
  const baseLive3=liveList;liveList=function(){const R=baseLive3();if(VW.hold||VW.on)R.push(['vowels',stopAll,[()=>LV/2,v=>{LV=v*2;if(VW.on||VW.hold)level(LV)}]]);return R};
  const baseReset3=resetAll;resetAll=function(){stopAll();return baseReset3.apply(this,arguments)}}

/* descent is the same glide as Journey; its button shows only while a glide is running, as the countdown and the way to stop it */
{const bd=$('#bDescent');if(bd){const sync=()=>{bd.hidden=!desc};sync();EVERY('the vowel space · sync',500,sync)}}

/* the room the space knob opens onto: stone hall, chamber, cave, or the measured nave of York Minster */
{const kt=$('.ktabs');if(kt){const ORD=['hall','chamber','cave','cathedral'],b=document.createElement('button');b.className='pill mini';b.id='bRoom';
  const label=()=>{b.textContent='room · '+((A.ROOMS&&A.ROOMS[S.room||'hall'])||{n:'stone hall'}).n};label();b.title='Choose the room the space dial opens onto';kt.append(b);
  b.onclick=()=>{const nx=ORD[(ORD.indexOf(S.room||'hall')+1)%ORD.length];S.room=nx;label();if(A.setRoom)A.setRoom(nx);say('room · '+((A.ROOMS&&A.ROOMS[nx])||{}).n+(S.space<.05?' · turn up space to hear it':''))};
  EVERY('the vowel space',2000,()=>{if(A.room&&A.room.id!==(S.room||'hall')&&A.setRoom)A.setRoom(S.room||'hall');label()})}}

/* ================= THE ASCENSION ENGINE: the same sound engine as Black Dragon: Ascension =================
   ascension.dsp.js is Ascension's own audio processor, copied in unchanged (the plugin's C++ core is a sample-for-sample
   port of it): 18 voices of band-limited morphing wavetables with unison, sub, breath and a ZDF filter, FM bells, chorus,
   a tempo echo, an eight-line reverb with octave shimmer, drive and a safety limiter. Its own binaural bed, air hiss and
   Monad drone are kept silent here: this instrument has its own beat engine, and nothing sounds until it is played.
   Seven key voices play through it; the Dragon stone's chord spells use one instance each. */
const ASC={url:'ascension.dsp.js?v=1129za',mod:null,quiet:{bin:0,air:0,rev:0,mute:0,master:.8,width:1}};
/* V2's wrapper around Ascension's processor (2026-11-29). Ascension's file stays untouched: a shim loaded first keeps the
   class it registers, and 'ascension-v2' extends it with two things. It rests: once no voice or bell is on and the output
   has stayed below -100 dB for half a second, it hands back silence without running the engine, until the next note.
   And it ends: {t:'end'} makes it return false, so a stopped spell's engine really stops (a worklet that returns true
   keeps running even when unplugged; each reset used to leave two more engines running, which made phones crackle). */
ASC.SHIM="const R=globalThis.registerProcessor;globalThis.__ASCP={};globalThis.registerProcessor=function(n,C){globalThis.__ASCP[n]=C;return R.call(globalThis,n,C)};";
ASC.GATE=`const B=globalThis.__ASCP&&globalThis.__ASCP.ascension;
if(B){class G extends B{constructor(o){super(o);this.zz=0;this.sl=false;this.dead=false}
  msg(m){if(m&&m.t==='end'){this.dead=true;return}super.msg(m);if(m&&(m.t==='on'||m.t==='bell'||this.p.rev>.002||this.p.hold>.002||this.p.air>.001)){this.sl=false;this.zz=0}}
  process(i,o){if(this.dead)return false;const out=o[0];if(this.sl){for(const ch of out)ch.fill(0);return true}
    const r=super.process(i,o);let busy=false;for(const v of this.V)if(v.on){busy=true;break}if(!busy)for(const b of this.B)if(b.on){busy=true;break}
    if(busy)this.zz=0;else{let pk=0;for(const ch of out)for(let k=0;k<ch.length;k++){const a=ch[k]<0?-ch[k]:ch[k];if(a>pk)pk=a}if(pk<1e-5){if(++this.zz>188)this.sl=true}else this.zz=0}
    return r}}
  registerProcessor('ascension-v2',G);globalThis.__ASCV2=1}`;
ASC.v2=false;
ASC.load=()=>ASC.mod||(ASC.mod=(TEST!=='noasc'&&A.ctx&&A.ctx.audioWorklet&&window.AudioWorkletNode)?(()=>{const W=A.ctx.audioWorklet,blob=t=>URL.createObjectURL(new Blob([t],{type:'application/javascript'}));
  return W.addModule(blob(ASC.SHIM)).catch(()=>{}).then(()=>W.addModule(ASC.url)).then(()=>W.addModule(blob(ASC.GATE)).then(()=>{ASC.v2=true}).catch(()=>{}))})():Promise.reject(new Error('no worklet')));
ASC.make=fx=>ASC.load().then(()=>{const op={numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2]};let n;if(ASC.v2){try{n=new AudioWorkletNode(A.ctx,'ascension-v2',op)}catch(_){n=null}}if(!n)n=new AudioWorkletNode(A.ctx,'ascension',op);n.port.postMessage({t:'setMany',v:Object.assign({},ASC.quiet,fx||{})});return n});
{const KTRIM=1.02;/* set by measurement: one note of each voice at about 0.033, about 4 dB under the songs, as the other key voices */
  const ASCV=[['ascension lead','lead',0,1],['ascension vowel','lead',2.2,1.17],['ascension glass','lead',5,1],['ascension organ','lead',6,.95],['ascension pad','pad',1.3,1.28],['ascension choir','choir',2.2,2.2],['ascension bass','bass',.4,.43]];
  ASCV.forEach(([n,p,sh,tr])=>VOX.push({n,fam:'ascension',asc:p,sh,tr,oct:p==='bass'?-1:0}));
  /* the thirteen realm voices Ascension made, in this instrument's own recipe format (Ascension's SOUND-SYSTEM-FOR-V2, section 4) */
  VOX.push(
  { n: 'opal keys', fam: 'ascension realms', osc: [['sine', 1, -3, .6], ['sine', 1, 3, .6], ['sine', 2, 0, .12]], fm: [2, .3, 1.6], parts: [[4, .05, 1.2]], lp: [5, .6, 1.5, .6], trem: [2.2, .05], a: .015, d: 3.6, s: .5, peak: .4, r: 2.8, trim: 0.93 },
  { n: 'moss reed', fam: 'ascension realms', osc: [['triangle', 1, 0, .8], ['sine', 2, 0, .2]], noise: [[1, 4, .4, -.4]], parts: [[3.9, .12, .5]], lp: [4, .7, 2, .3], vib: [4.4, .004, .6], a: .04, peak: .4, r: 1.2, trim: 0.41 },
  { n: 'tide glass', fam: 'ascension realms', osc: [['triangle', 1, 0, .8], ['sine', 2, 4, .25]], uni: 2, spread: 7, lp: [3, .8, 2.2, 1.8], beat: .3, parts: [[2, .2, 4]], trem: [.3, .12], a: .5, peak: .4, r: 4, trim: 0.59 },
  { n: 'cloud flute', fam: 'ascension realms', oct: 1, osc: [['sine', 1, 0, .9], ['sine', 2, 0, .08]], noise: [[1, 2.5, .7, -.5], [2, 6, .2, -.5]], vib: [4.6, .004, .8], a: .2, peak: .34, r: 1.4, trim: 0.41 },
  { n: 'star pad', fam: 'ascension realms', oct: 1, osc: [['sine', 1, 0, .7], ['sine', 2, 6, .22], ['sine', 3.01, -6, .08]], uni: 3, spread: 11, trem: [.17, .12], a: 2.2, peak: .26, r: 5.5, trim: 0.9 },
  { n: 'arc lead', fam: 'ascension realms', osc: [['sawtooth', 1, 0, .7], ['square', 2, 0, .12]], uni: 3, spread: 10, fm: [1, .5, .8], lp: [5, 2, 2.5, .25], a: .02, d: 1.2, s: .5, peak: .34, r: .9, trim: 2.03 },
  { n: 'heart strings', fam: 'ascension realms', oct: -1, osc: [['sawtooth', 1, 0, .8], ['triangle', 2, 0, .2]], uni: 3, spread: 9, sub: .2, lp: [4, .8, .6, 1.4], vib: [5.2, .005, .7], a: .35, peak: .4, r: 1.8, trim: 0.82 },
  { n: 'ash organ', fam: 'ascension realms', oct: -1, osc: [['sine', 1, 0, .8], ['sine', 2, 0, .4], ['sine', 3, 0, .25], ['triangle', .5, 0, .5]], lp: [6, .6], trem: [5.4, .06], sub: .2, a: .08, peak: .36, r: 1.6, trim: 0.35 },
  { n: 'sun brass', fam: 'ascension realms', osc: [['sawtooth', 1, 0, .8], ['triangle', 1, 0, .4]], uni: 3, spread: 8, lp: [2.6, 1.2, 1.9, .5], vib: [5, .003, .9], a: .12, peak: .38, r: 1.4, trim: 0.5 },
  { n: 'frost bells', fam: 'ascension realms', oct: 1, parts: [[1, .9, 5], [2.76, .3, 3], [5.4, .1, 1.6], [8.93, .03, .7]], beat: .4, osc: [['sine', 1, 0, .2]], a: .006, d: 4, s: .05, peak: .32, r: 3.2, trim: 2.14 },
  { n: 'velvet sigh', fam: 'ascension realms', osc: [['sawtooth', 1, 0, .55], ['triangle', 1, 0, .5]], uni: 3, spread: 12, sub: .25, form: ['ah', 'oo', 4], noise: [[1, 6, .5, -.6]], lp: [5, .6], vib: [4.4, .005, 1.2], a: .7, peak: .5, r: 3.2, trim: 0.46 },
  { n: 'fairy glass', fam: 'ascension realms', oct: 1, osc: [['sine', 1, 0, .35], ['sine', 2, 5, .12]], parts: [[1, .8, 3.4], [3, .25, 2], [4.02, .14, 1.2], [6.8, .05, .6]], beat: .6, uni: 2, spread: 6, trem: [.5, .08], a: .006, d: 3, s: .2, peak: .32, r: 3, trim: 1.87 },
  { n: 'dragon throat', fam: 'ascension realms', oct: -2, osc: [['sawtooth', 1, 0, 1], ['sawtooth', 1.5, 0, .3]], uni: 2, spread: 10, sub: .4, form: ['oo', 'oh', 6], noise: [[.5, 3, .5, -.8]], lp: [8, 3, .5, 2.5], trem: [1.3, .1], a: .5, peak: .5, r: 2.6, trim: 0.35 });
  VOX.forEach(v=>{if(v.n==='whisper')v.trim=3.1});/* whisper sat too quiet: measured at one note, as Ascension also found */
  /* Ascension's sound leads: its two groups lead the list and the keyboard starts on Ascension's lead;
     every voice of this instrument stays, below them. Voices are chosen by name, so presets and saved sessions keep theirs. */
  {const cur=VOICES[S.voice],ORD=['ascension','ascension realms'].concat(FAMS);FAMS.unshift('ascension','ascension realms');
    VOX.sort((a,b)=>ORD.indexOf(a.fam)-ORD.indexOf(b.fam));VOICES.length=0;VOX.forEach(v=>VOICES.push(v.n));
    /* the keyboard starts on opal keys */window.DEFVOICE=Math.max(0,VOICES.indexOf('opal keys'));
    S.voice=S.voice===0?DEFVOICE:Math.max(0,VOICES.indexOf(cur));buildVox();setVoice(S.voice)}
  let keys=null,ready=null;const live={};
  const engine=()=>keys||(keys=ASC.make({space:S.space,echo:.18,shimmer:.45,root:S.fc,carrier:S.fc}).then(n=>{const g=gn(A.ctx,KTRIM*(typeof MIX==='object'&&MIX.keys!=null?MIX.keys*2:1));n.connect(g).connect(A.master);A.asc=n;A.ascOut=g;ready=n;return n}).catch(e=>{keys=null;throw e}));
  const on0=noteOn,off0=noteOff;
  noteOn=(id,i,vel=1)=>{const V=VOX[S.voice];if(!V||!V.asc)return on0(id,i,vel);if(!A.ctx||live[id])return;
    const f=(KEYHZ[id]||degFreq(i))*Math.pow(2,V.oct||0);live[id]={i};flash(i,true);pluck=1;
    const send=n=>{if(!live[id])return;n.port.postMessage({t:'setMany',v:{shape:V.sh,space:S.space,root:S.fc}});n.port.postMessage({t:'on',id:'k'+id,f,v:.85*vel*(V.tr||1),p:V.asc})};
    if(ready){send(ready);return}engine().then(send)
      .catch(()=>{if(live[id])flash(live[id].i,false);delete live[id];say('this device cannot run the Ascension engine')})};
  noteOff=(id,i)=>{if(!live[id])return off0(id,i);flash(live[id].i,false);delete live[id];if(A.asc)A.asc.port.postMessage({t:'off',id:'k'+id})};
  const mix0=applyMix;applyMix=function(){mix0.apply(this,arguments);if(A.ascOut&&typeof MIX==='object')A.ascOut.gain.setTargetAtTime(KTRIM*MIX.keys*2,A.ctx.currentTime,.04)};
  {const w=setInterval(()=>{if(!A.ctx)return;clearInterval(w);if(VOX[S.voice]&&VOX[S.voice].asc)engine().catch(()=>{})},400);
    const sv0=setVoice;setVoice=function(i){const r=sv0.apply(this,arguments);if(A.ctx&&VOX[S.voice]&&VOX[S.voice].asc)engine().catch(()=>{});return r}}
  window.ASCKEYS={engine,live}}

/* ================= ASCENSION'S VOICE FOR V2'S OWN INSTRUMENTS (pilot, 2026-11-27) =================
   A faithful copy of Black Dragon: Ascension's synth voice (morphing band-limited wavetables, among them its four sung
   vowels, unison spread across the ears, a sub octave, breath noise, a ZDF low-pass with its own envelope, vibrato and a
   slow morph), run in V2's own worklet so each V2 instrument can bring its own settings. Ascension's file stays untouched.
   It plays into V2's keys bus, so the instrument keeps V2's chorus, echo and room. The voices, strings, nectar, breath and reed,
   electric and dark families use it where it suits; each can be heard both ways with the engine switch on the instrument page. Whisper stays as it was. */
const ASCVW=`const SR=sampleRate,TAU=Math.PI*2,TL=2048,NMIP=10;const clamp=(x,a,b)=>x<a?a:x>b?b:x;
const SPECS=[k=>(1/k)*(k%2?1:.55)*Math.exp(-k/60),null,null,null,null,k=>(k%2?1/(1+.18*k*k):0)+(k===2?.25:0)+(k===4?.12:0),k=>(k<=3?1/k:0)+(k===5?.3:0)+(k===8?.18:0)+(k===12?.09:0)];
const VOW=[[[800,1,140],[1150,.55,130],[2900,.22,220]],[[450,1,110],[800,.5,110],[2830,.14,220]],[[325,1,90],[700,.35,110],[2530,.1,220]],[[280,1,90],[2250,.5,190],[2900,.32,230]]];
VOW.forEach((fm,i)=>{SPECS[i+1]=k=>{const f=k*196;let a=0;for(const [F,A,B] of fm)a+=A*Math.exp(-Math.pow((f-F)/B,2));return(a+.02/k)/Math.pow(k,.25)}});
const NT=SPECS.length,SIN=new Float32Array(TL);for(let i=0;i<TL;i++)SIN[i]=Math.sin(i/TL*TAU);const TABLES=[];
for(let t=0;t<NT;t++){const mips=[];for(let m=0;m<NMIP;m++){const fHi=27.5*Math.pow(2,m+1),maxH=clamp(Math.floor(SR*.45/fHi),1,400),tb=new Float32Array(TL+1);
  for(let k=1;k<=maxH;k++){const a=SPECS[t](k);if(Math.abs(a)<1e-5)continue;for(let i=0;i<TL;i++)tb[i]+=a*SIN[(i*k)%TL]}
  let pk=0;for(let i=0;i<TL;i++)pk=Math.max(pk,Math.abs(tb[i]));pk=pk||1;for(let i=0;i<TL;i++)tb[i]/=pk;tb[TL]=tb[0];mips.push(tb)}TABLES.push(mips)}
const mipFor=f=>clamp(Math.floor(Math.log2(Math.max(f,1)/27.5)),0,NMIP-1);
class Voice{constructor(){this.on=false;this.amp=0;this.ph=new Float64Array(9);this.ic=new Float64Array(4)}
  start(id,f,vel,P){this.P=P;this.id=id;this.f=f;this.vel=vel;this.gate=true;this.on=true;this.age=0;this.lfoPh=Math.random()*TAU;this.vibPh=Math.random()*TAU;
    if(this.amp<1e-4){for(let i=0;i<9;i++)this.ph[i]=Math.random();this.ic.fill(0);this.fenv=0}this.stage=0;this.fstage=0;const n=P.uni;this.dets=[];this.pans=[];
    for(let u=0;u<n;u++){const x=n===1?0:u/(n-1)*2-1;this.dets.push(Math.pow(2,x*P.det/12));this.pans.push(x*P.spr)}}
  release(){this.gate=false;this.stage=3;this.fstage=3}}
class AV extends AudioWorkletProcessor{constructor(o){super();const n=(o&&o.processorOptions&&o.processorOptions.voices)||12;this.V=Array.from({length:n},()=>new Voice());
  this.port.onmessage=e=>{const m=e.data;if(m.t==='on'){let v=this.V.find(x=>x.on&&x.id===m.id);if(!v)v=this.V.find(x=>!x.on)||this.V.filter(x=>!x.gate).sort((a,b)=>a.amp-b.amp)[0]||this.V.sort((a,b)=>b.age-a.age)[0];v.start(m.id,m.f,m.v,m.P)}
    else if(m.t==='off')this.V.forEach(v=>{if(v.on&&v.id===m.id&&v.gate)v.release()});else if(m.t==='allOff')this.V.forEach(v=>{if(v.on&&v.gate)v.release()});
    else if(m.t==='glide')this.V.forEach(v=>{if(v.on&&v.id===m.id)v.f=m.f})}}
  process(_,outs){const out=outs[0],L=out[0],R=out[1]||out[0],N=L.length,bloom=.5,act=[];
    for(const v of this.V){if(!v.on)continue;v.age+=N;const P=v.P;v.lfoPh+=TAU*P.morphLfo*N/SR;const shp=clamp(P.shape+Math.sin(v.lfoPh)*(P.morphLfo?1.4:0),0,NT-1.001);
      v.t0=Math.floor(shp);v.tf=shp-v.t0;const fm=v.f;v.mip=mipFor(fm*Math.pow(2,P.det/12)*1.2);v.vibPh+=TAU*5.1*N/SR;const vd=P.vib*Math.min(1,v.age/(SR*.6));v.fmv=Math.pow(2,Math.sin(v.vibPh)*vd/12);
      v.inc=v.dets.map(d=>fm*d*v.fmv/SR);v.subInc=fm*.5*v.fmv/SR;const coef=st=>1-Math.exp(-1/(Math.max(.002,st)*SR));
      v.cA=1/(Math.max(.002,P.A)*SR);v.cD=coef(P.D/4);v.cR=coef(P.R/6);v.fcA=1/(Math.max(.002,P.fA)*SR);v.fcD=coef(P.fD/4);v.fcR=coef(P.fR/6);
      v.cutBase=P.cut*(.35+bloom*1.9)*Math.pow(fm/261.6,P.kt);v.envAmt=P.env*(.4+bloom);act.push(v)}
    const nyq=SR*.45;
    for(let i=0;i<N;i++){let sl=0,sr=0;
      for(const v of act){const P=v.P;
        if(v.stage===0){v.amp+=v.cA;if(v.amp>=1){v.amp=1;v.stage=1}}else if(v.stage===1){v.amp+=(P.S-v.amp)*v.cD}else if(v.stage===3){v.amp+=(0-v.amp)*v.cR;if(v.amp<1e-4){v.on=false;v.amp=0;continue}}
        if(v.fstage===0){v.fenv+=v.fcA;if(v.fenv>=1){v.fenv=1;v.fstage=1}}else if(v.fstage===1)v.fenv+=(P.fS-v.fenv)*v.fcD;else v.fenv+=(0-v.fenv)*v.fcR;
        let ol=0,or=0;const ta=TABLES[v.t0][v.mip],tb=TABLES[Math.min(NT-1,v.t0+1)][v.mip],tf=v.tf,n=v.inc.length;
        for(let u=0;u<n;u++){let ph=v.ph[u]+v.inc[u];if(ph>=1)ph-=1;v.ph[u]=ph;const x=ph*TL,j=x|0,fr=x-j,a=ta[j]+(ta[j+1]-ta[j])*fr,b=tb[j]+(tb[j+1]-tb[j])*fr,smp=a+(b-a)*tf;const pn=v.pans[u];ol+=smp*(1-pn)*.5;or+=smp*(1+pn)*.5}
        ol/=Math.sqrt(n);or/=Math.sqrt(n);let sp=v.ph[8]+v.subInc;if(sp>=1)sp-=1;v.ph[8]=sp;const sub=Math.sin(sp*TAU)*P.sub,nz=(Math.random()*2-1)*P.noise;ol+=sub+nz;or+=sub+nz;
        if((i&15)===0){const fc=clamp(v.cutBase+v.envAmt*v.fenv,30,nyq),g=Math.tan(Math.PI*fc/SR),k=2-2*P.res;v.a1=1/(1+g*(g+k));v.a2=g*v.a1;v.a3=g*v.a2}
        const ic=v.ic;let v3=ol-ic[1],v1=v.a1*ic[0]+v.a2*v3,v2=ic[1]+v.a2*ic[0]+v.a3*v3;ic[0]=2*v1-ic[0];ic[1]=2*v2-ic[1];const fl=v2;
        v3=or-ic[3];v1=v.a1*ic[2]+v.a2*v3;v2=ic[3]+v.a2*ic[2]+v.a3*v3;ic[2]=2*v1-ic[2];ic[3]=2*v2-ic[3];const fr2=v2;
        const gA=v.amp*v.amp*P.gain*v.vel;sl+=fl*gA;sr+=fr2*gA}
      L[i]=sl;if(R!==L)R[i]=sr}return true}}
registerProcessor('bd-ascv',AV);`;
/* levels set by measurement (2026-11-27): one note, held voices at about 0.055 RMS on the keys bus, plucks matched to their
   originals (koto held so its attack peaks with the rest), all under 0.5% of energy above 3.5 kHz.
   Each pilot instrument in Ascension's terms: shape (0 warm, 1 to 4 the vowels A O U I, 5 glass, 6 bell organ), unison,
   detune and spread, sub, breath, filter cutoff, resonance, envelope and key tracking, the two envelopes, vibrato, morph */
const ASCP={
  'choir':{shape:2,morphLfo:.1,uni:5,det:.14,spr:1,sub:.18,noise:.02,cut:2600,res:.08,env:900,kt:.4,A:.7,D:2,S:.85,R:2.6,fA:.8,fD:3,fS:.7,fR:2.6,vib:.12,gain:0.579},
  'sirens':{shape:3,morphLfo:.08,uni:3,det:.1,spr:.9,sub:.05,noise:.03,cut:3000,res:.1,env:800,kt:.4,A:.9,D:2,S:.85,R:3,fA:1,fD:3,fS:.7,fR:3,vib:.12,gain:0.655},
  'monks':{shape:2.4,morphLfo:.05,uni:5,det:.1,spr:.8,sub:.25,noise:.015,cut:1400,res:.08,env:700,kt:.35,A:1.1,D:2,S:.88,R:3,fA:1.2,fD:3,fS:.7,fR:3,vib:.08,gain:0.561},
  'throat singer':{shape:4,morphLfo:.03,uni:2,det:.04,spr:.5,sub:.35,noise:.01,cut:900,res:.55,env:2400,kt:.3,A:.5,D:1.5,S:.8,R:2,fA:.6,fD:3,fS:.5,fR:2,vib:.03,gain:0.458},
  'hum':{shape:3,morphLfo:0,uni:2,det:.06,spr:.6,sub:.2,noise:.005,cut:700,res:.05,env:300,kt:.3,A:.5,D:1.5,S:.9,R:2,fA:.5,fD:2,fS:.8,fR:2,vib:.08,gain:0.573},
  'bass choir':{shape:2,morphLfo:.07,uni:6,det:.12,spr:1,sub:.3,noise:.015,cut:1600,res:.08,env:700,kt:.35,A:.9,D:2,S:.88,R:2.8,fA:1,fD:3,fS:.7,fR:2.8,vib:.1,gain:0.458},
  'boy choir':{shape:3,morphLfo:.09,uni:4,det:.1,spr:.9,sub:.05,noise:.02,cut:3200,res:.08,env:900,kt:.45,A:.6,D:2,S:.85,R:2.4,fA:.7,fD:3,fS:.7,fR:2.4,vib:.1,gain:0.655},
  'banshee':{shape:4,morphLfo:.25,uni:3,det:.2,spr:1,sub:.05,noise:.03,cut:3000,res:.12,env:1200,kt:.4,A:.5,D:1.5,S:.85,R:2.2,fA:.5,fD:2,fS:.7,fR:2.2,vib:.3,gain:0.573},
  'tanpura':{shape:0,morphLfo:.02,uni:3,det:.06,spr:.7,sub:.1,noise:.008,cut:1800,res:.25,env:3000,kt:.5,A:.01,D:3,S:.25,R:3,fA:.01,fD:1.8,fS:.3,fR:2,vib:0,gain:1.463},
  'bowed strings':{shape:0,morphLfo:.03,uni:7,det:.18,spr:1,sub:.1,noise:.01,cut:1100,res:.1,env:1200,kt:.5,A:.8,D:2,S:.9,R:2.4,fA:.9,fD:2,fS:.7,fR:2.4,vib:.1,gain:0.724},
  'cello':{shape:2,morphLfo:0,uni:3,det:.06,spr:.6,sub:.15,noise:.008,cut:900,res:.1,env:1400,kt:.45,A:.25,D:1,S:.85,R:1.2,fA:.3,fD:1.5,fS:.6,fR:1.2,vib:.14,gain:0.585},
  'harp':{shape:6,morphLfo:0,uni:2,det:.02,spr:.4,sub:.05,noise:.004,cut:2400,res:.1,env:3000,kt:.6,A:.004,D:1.4,S:0,R:1.2,fA:.002,fD:.6,fS:0,fR:1,vib:0,gain:5.45},
  'koto':{shape:0,morphLfo:0,uni:2,det:.03,spr:.4,sub:.05,noise:.02,cut:1800,res:.2,env:3500,kt:.6,A:.005,D:1,S:0,R:.9,fA:.003,fD:.3,fS:0,fR:.8,vib:0,gain:6.5},
  'sitar':{shape:5,morphLfo:.04,uni:2,det:.04,spr:.5,sub:.05,noise:.01,cut:1600,res:.45,env:4000,kt:.5,A:.006,D:2.4,S:.05,R:1.6,fA:.004,fD:1,fS:.1,fR:1.4,vib:0,gain:2.389}};
/* the roll-out (2026-11-27): 33 more instruments from the nectar, breath and reed, electric and dark families, each mapped
   from its own recipe (attack, release, filter, detune, sub, vibrato, octave) onto the Ascension waveform that suits it,
   levelled by measurement to about 0.055 per held note, all under 0.3% of energy above 3.5 kHz. Bells, FM, struck partials,
   plucked keys and pure-noise sounds stay on V2's own engine, where their character lives. */
Object.assign(ASCP,{"lotus pad":{"shape":3,"morphLfo":0.02,"uni":3,"det":0.13,"spr":1,"sub":0.2,"noise":0.006,"cut":432,"res":0.04,"env":483,"kt":0.8,"A":1.4,"D":2,"S":0.85,"R":4.5,"fA":1.54,"fD":10.4,"fS":0.6,"fR":4.5,"vib":0,"gain":0.723},
 "liquid glass":{"shape":5,"morphLfo":0.02,"uni":1,"det":0,"spr":0.5,"sub":0.05,"noise":0.02,"cut":2000,"res":0.06,"env":500,"kt":0.45,"A":0.5,"D":2,"S":0.85,"R":4,"fA":0.55,"fD":2,"fS":0.6,"fR":4,"vib":0.068,"gain":0.439},
 "opium choir":{"shape":3,"morphLfo":0.06,"uni":4,"det":0.15,"spr":1,"sub":0.25,"noise":0.006,"cut":1177,"res":0.04,"env":300,"kt":0.8,"A":1.3,"D":2,"S":0.85,"R":4.2,"fA":1.43,"fD":2,"fS":0.6,"fR":4.2,"vib":0.068,"gain":0.565},
 "slow bloom":{"shape":0,"morphLfo":0,"uni":3,"det":0.18,"spr":1,"sub":0.3,"noise":0.006,"cut":235,"res":0.06,"env":753,"kt":0.8,"A":0.9,"D":2,"S":0.85,"R":4.5,"fA":0.99,"fD":12.8,"fS":0.6,"fR":4.5,"vib":0,"gain":0.42},
 "amber strings":{"shape":0,"morphLfo":0.02,"uni":4,"det":0.16,"spr":1,"sub":0.18,"noise":0.006,"cut":628,"res":0.04,"env":-201,"kt":0.8,"A":0.7,"D":2,"S":0.85,"R":3.4,"fA":0.77,"fD":6.4,"fS":0.6,"fR":3.4,"vib":0.051,"gain":0.893},
 "dream organ":{"shape":6,"morphLfo":0.02,"uni":1,"det":0,"spr":0.5,"sub":0.05,"noise":0.006,"cut":2000,"res":0.06,"env":500,"kt":0.45,"A":0.14,"D":2,"S":0.85,"R":2.2,"fA":0.154,"fD":2,"fS":0.6,"fR":2.2,"vib":0.051,"gain":0.447},
 "flute":{"shape":3,"morphLfo":0,"uni":1,"det":0,"spr":0.5,"sub":0.05,"noise":0.05,"cut":2000,"res":0.06,"env":500,"kt":0.45,"A":0.12,"D":2,"S":0.85,"R":0.7,"fA":0.132,"fD":2,"fS":0.6,"fR":0.7,"vib":0.085,"gain":0.668},
 "shakuhachi":{"shape":3,"morphLfo":0,"uni":1,"det":0,"spr":0.5,"sub":0.05,"noise":0.07,"cut":2000,"res":0.06,"env":500,"kt":0.45,"A":0.2,"D":2,"S":0.85,"R":0.9,"fA":0.22,"fD":2,"fS":0.6,"fR":0.9,"vib":0.153,"gain":0.635},
 "duduk":{"shape":2,"morphLfo":0,"uni":1,"det":0,"spr":0.5,"sub":0.05,"noise":0.02,"cut":628,"res":0.06,"env":300,"kt":0.8,"A":0.18,"D":2,"S":0.85,"R":0.8,"fA":0.198,"fD":2,"fS":0.6,"fR":0.8,"vib":0.119,"gain":0.864},
 "bansuri":{"shape":3,"morphLfo":0,"uni":1,"det":0,"spr":0.5,"sub":0.05,"noise":0.05,"cut":2000,"res":0.06,"env":500,"kt":0.45,"A":0.09,"D":2,"S":0.85,"R":0.6,"fA":0.099,"fD":2,"fS":0.6,"fR":0.6,"vib":0.136,"gain":0.669},
 "ney":{"shape":2,"morphLfo":0,"uni":1,"det":0,"spr":0.5,"sub":0.05,"noise":0.06,"cut":2000,"res":0.06,"env":500,"kt":0.45,"A":0.16,"D":2,"S":0.85,"R":0.8,"fA":0.176,"fD":2,"fS":0.6,"fR":0.8,"vib":0.119,"gain":0.665},
 "ocarina":{"shape":3,"morphLfo":0,"uni":1,"det":0,"spr":0.5,"sub":0.05,"noise":0.02,"cut":2000,"res":0.06,"env":500,"kt":0.45,"A":0.05,"D":2,"S":0.85,"R":0.4,"fA":0.055,"fD":2,"fS":0.6,"fR":0.4,"vib":0,"gain":0.673},
 "pan pipes":{"shape":3,"morphLfo":0,"uni":1,"det":0,"spr":0.5,"sub":0.05,"noise":0.05,"cut":2000,"res":0.06,"env":500,"kt":0.45,"A":0.03,"D":2,"S":0.85,"R":0.5,"fA":0.033,"fD":2,"fS":0.6,"fR":0.5,"vib":0,"gain":0.674},
 "didgeridoo":{"shape":3,"morphLfo":0.06,"uni":1,"det":0,"spr":0.5,"sub":0.3,"noise":0.006,"cut":2000,"res":0.06,"env":500,"kt":0.45,"A":0.3,"D":2,"S":0.85,"R":1.5,"fA":0.33,"fD":2,"fS":0.6,"fR":1.5,"vib":0,"gain":0.46},
 "conch":{"shape":2,"morphLfo":0,"uni":1,"det":0,"spr":0.5,"sub":0.05,"noise":0.02,"cut":589,"res":0.09,"env":-235,"kt":0.8,"A":0.5,"D":2,"S":0.85,"R":1.4,"fA":0.55,"fD":3.2,"fS":0.6,"fR":1.4,"vib":0.068,"gain":1.093},
 "shofar":{"shape":1,"morphLfo":0,"uni":1,"det":0,"spr":0.5,"sub":0.05,"noise":0.015,"cut":706,"res":0.11,"env":-283,"kt":0.8,"A":0.2,"D":2,"S":0.85,"R":0.7,"fA":0.22,"fD":2,"fS":0.6,"fR":0.7,"vib":0,"gain":1.572},
 "bagpipe":{"shape":4,"morphLfo":0,"uni":1,"det":0,"spr":0.5,"sub":0.45,"noise":0.006,"cut":981,"res":0.04,"env":300,"kt":0.8,"A":0.12,"D":2,"S":0.85,"R":0.5,"fA":0.132,"fD":2,"fS":0.6,"fR":0.5,"vib":0,"gain":0.398},
 "harmonium":{"shape":0,"morphLfo":0.02,"uni":1,"det":0,"spr":0.5,"sub":0.05,"noise":0.006,"cut":1177,"res":0.04,"env":300,"kt":0.8,"A":0.2,"D":2,"S":0.85,"R":0.9,"fA":0.22,"fD":2,"fS":0.6,"fR":0.9,"vib":0,"gain":0.44},
 "cathedral organ":{"shape":6,"morphLfo":0,"uni":1,"det":0,"spr":0.5,"sub":0.05,"noise":0.006,"cut":2000,"res":0.06,"env":500,"kt":0.45,"A":0.08,"D":2,"S":0.85,"R":1.2,"fA":0.088,"fD":2,"fS":0.6,"fR":1.2,"vib":0,"gain":0.45},
 "theremin":{"shape":3,"morphLfo":0,"uni":1,"det":0,"spr":0.5,"sub":0.05,"noise":0.006,"cut":2000,"res":0.06,"env":500,"kt":0.45,"A":0.2,"D":2,"S":0.85,"R":0.8,"fA":0.22,"fD":2,"fS":0.6,"fR":0.8,"vib":0.204,"gain":0.636},
 "analog pad":{"shape":0,"morphLfo":0,"uni":5,"det":0.22,"spr":1,"sub":0.25,"noise":0.006,"cut":687,"res":0.04,"env":-330,"kt":0.8,"A":1.1,"D":2,"S":0.85,"R":3,"fA":1.21,"fD":8,"fS":0.6,"fR":3,"vib":0,"gain":0.461},
 "glass pad":{"shape":5,"morphLfo":0.02,"uni":2,"det":0.09,"spr":0.5,"sub":0.05,"noise":0.006,"cut":2000,"res":0.06,"env":500,"kt":0.45,"A":1.6,"D":2,"S":0.85,"R":4,"fA":1.76,"fD":2,"fS":0.6,"fR":4,"vib":0,"gain":0.775},
 "hollow":{"shape":5,"morphLfo":0,"uni":1,"det":0,"spr":0.5,"sub":0.05,"noise":0.006,"cut":785,"res":0.04,"env":-251,"kt":0.8,"A":0.1,"D":2,"S":0.85,"R":1,"fA":0.11,"fD":3.2,"fS":0.6,"fR":1,"vib":0.068,"gain":0.545},
 "deep sub":{"shape":3,"morphLfo":0,"uni":1,"det":0,"spr":0.5,"sub":0.05,"noise":0.006,"cut":2000,"res":0.06,"env":500,"kt":0.45,"A":0.06,"D":2,"S":0.85,"R":1,"fA":0.066,"fD":2,"fS":0.6,"fR":1,"vib":0,"gain":0.622},
 "dark drone":{"shape":0,"morphLfo":0,"uni":2,"det":0.12,"spr":0.5,"sub":0.05,"noise":0.006,"cut":491,"res":0.16,"env":-196,"kt":0.8,"A":1.8,"D":2,"S":0.85,"R":4,"fA":1.98,"fD":12,"fS":0.6,"fR":4,"vib":0,"gain":0.53},
 "ondes martenot":{"shape":3,"morphLfo":0,"uni":1,"det":0,"spr":0.5,"sub":0.05,"noise":0.006,"cut":1177,"res":0.04,"env":300,"kt":0.8,"A":0.15,"D":2,"S":0.85,"R":0.9,"fA":0.165,"fD":2,"fS":0.6,"fR":0.9,"vib":0.153,"gain":0.678},
 "tape strings":{"shape":0,"morphLfo":0.02,"uni":3,"det":0.18,"spr":1,"sub":0.05,"noise":0.006,"cut":785,"res":0.04,"env":300,"kt":0.8,"A":0.35,"D":2,"S":0.85,"R":1.4,"fA":0.385,"fD":2,"fS":0.6,"fR":1.4,"vib":0.051,"gain":1.127},
 "supersaw":{"shape":0,"morphLfo":0,"uni":7,"det":0.22,"spr":1,"sub":0.25,"noise":0.006,"cut":883,"res":0.04,"env":-283,"kt":0.8,"A":0.09,"D":2,"S":0.85,"R":1,"fA":0.099,"fD":3.2,"fS":0.6,"fR":1,"vib":0,"gain":0.415},
 "pulse lead":{"shape":5,"morphLfo":0,"uni":1,"det":0,"spr":0.5,"sub":0.05,"noise":0.006,"cut":824,"res":0.08,"env":461,"kt":0.8,"A":0.025,"D":2,"S":0.85,"R":0.5,"fA":0.028,"fD":1,"fS":0.6,"fR":0.5,"vib":0.085,"gain":0.508},
 "sub organ":{"shape":6,"morphLfo":0,"uni":1,"det":0,"spr":0.5,"sub":0.05,"noise":0.006,"cut":2000,"res":0.06,"env":500,"kt":0.45,"A":0.04,"D":2,"S":0.85,"R":0.8,"fA":0.044,"fD":2,"fS":0.6,"fR":0.8,"vib":0,"gain":0.444},
 "infernal brass":{"shape":0,"morphLfo":0,"uni":4,"det":0.16,"spr":1,"sub":0.05,"noise":0.006,"cut":432,"res":0.09,"env":345,"kt":0.8,"A":0.25,"D":2,"S":0.85,"R":1.2,"fA":0.275,"fD":2.4,"fS":0.6,"fR":1.2,"vib":0,"gain":0.449},
 "bees":{"shape":0,"morphLfo":0.02,"uni":1,"det":0,"spr":0.5,"sub":0.05,"noise":0.006,"cut":687,"res":0.04,"env":300,"kt":0.8,"A":0.3,"D":2,"S":0.85,"R":1,"fA":0.33,"fD":2,"fS":0.6,"fR":1,"vib":0,"gain":0.848},
 "abyss choir":{"shape":2,"morphLfo":0.06,"uni":4,"det":0.12,"spr":1,"sub":0.3,"noise":0.006,"cut":2000,"res":0.06,"env":500,"kt":0.45,"A":1.4,"D":2,"S":0.85,"R":3.5,"fA":1.54,"fD":2,"fS":0.6,"fR":3.5,"vib":0,"gain":0.493}});
window.ASCP=ASCP;window.VENG='asc';
{let node=null,boot=null;const live={};const mount=()=>boot||(boot=A.ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([ASCVW],{type:'application/javascript'}))).then(()=>{
    node=new AudioWorkletNode(A.ctx,'bd-ascv',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2],processorOptions:{voices:MOBILE?6:12}});node.connect(A.vBus);window.ASCVN=node;return node}).catch(e=>{boot=null;throw e}));
  const uses=V=>V&&ASCP[V.n]&&window.VENG!=='v2';
  const on0=noteOn,off0=noteOff;
  noteOn=(id,i,vel=1)=>{const V=VOX[S.voice];if(!uses(V))return on0(id,i,vel);if(!A.ctx||live[id])return;
    const f=(KEYHZ[id]||degFreq(i))*Math.pow(2,V.oct||0),P=ASCP[V.n];live[id]={i};flash(i,true);
    const send=n=>{if(live[id])n.port.postMessage({t:'on',id,f,v:Math.min(1,vel)*(P.tr||1),P})};if(node)send(node);else mount().then(send).catch(()=>{if(live[id])flash(live[id].i,false);delete live[id]})};
  noteOff=(id,i)=>{if(!live[id])return off0(id,i);flash(live[id].i,false);delete live[id];if(node)node.port.postMessage({t:'off',id})};
  {const w=setInterval(()=>{if(!A.ctx||!A.vBus)return;clearInterval(w);if(uses(VOX[S.voice]))mount().catch(()=>{})},400);
    const sv0=setVoice;setVoice=function(i){const r=sv0.apply(this,arguments);if(A.ctx&&uses(VOX[S.voice]))mount().catch(()=>{});return r}}
  window.ASCV={mount,live,get node(){return node}}}

/* ================= UNDINE AND LODESTONE: the keys of Wet and Magnetism =================
   Wet: each note is a drop: a soft sine that rises into its pitch the way a
   bubble does, a quiet body under it, a faint octave shimmer, and two or three smaller drops falling after it, an octave or
   a twelfth up, every one in tune. Magnetism: a grain bed, which cuts its own tones into short moving grains that follow
   the chord: each held note is a cloud of short FM grains at the note,
   its octaves and fifth, scattered across the ears, over a soft core so the pitch stays clear. Both play into the keys bus,
   so the keys' room, echo and chorus apply. Levels set by measurement. */
const LODEW=`class L extends AudioWorkletProcessor{constructor(){super();this.v=new Map();this.g=[];this.sr=sampleRate;this.lp=[0,0];
  this.port.onmessage=e=>{const m=e.data;if(m.t==='on')this.v.set(m.id,{f:m.f,lv:m.v,e:0,tg:1,a:m.a,r:m.r,ph:0,nx:0,den:m.den});else if(m.t==='off'){const x=this.v.get(m.id);if(x)x.tg=0}else if(m.t==='all')this.v.forEach(x=>x.tg=0)}}
  grain(x){const R=[1,1,1,2,2,.5,1.5,3],r=R[Math.random()*R.length|0],len=(.025+Math.random()*.065)*this.sr,c=Math.cos(Math.random()*Math.PI*.5+Math.PI*.25*(Math.random()<.5?-1:1)*.9);
    const p=Math.random()*1.4-.7;this.g.push({f:x.f*r*Math.pow(2,(Math.random()-.5)*.006),n:0,len,ph:Math.random()*6.283,I:.4+Math.random()*1.3,mr:Math.random()<.5?1:2,a:x.lv*(r>2?.45:r>1?.7:1)*(.55+Math.random()*.45),x,L:Math.cos((p+1)*Math.PI/4),R:Math.sin((p+1)*Math.PI/4)})}
  process(_,o){const L=o[0][0],R=o[0][1]||o[0][0],n=L.length,sr=this.sr;L.fill(0);if(R!==L)R.fill(0);if(!this.v.size&&!this.g.length)return true;
    for(const [id,x] of this.v){const step=x.tg?1/(x.a*sr):1/(x.r*sr);
      for(let i=0;i<n;i++){x.e+=x.tg?(1-x.e)*step*3:-x.e*step*3;const s=Math.sin(x.ph)*x.lv*.32*x.e;x.ph+=6.2832*x.f/sr;if(x.ph>6.2832)x.ph-=6.2832;L[i]+=s;R[i]+=s;
        if(--x.nx<=0){if(x.e>.02)this.grain(x);x.nx=sr/(x.den*(.7+Math.random()*.6))}}
      if(!x.tg&&x.e<.0005)this.v.delete(id)}
    const keep=[];for(const g of this.g){const env=g.x.e;for(let i=0;i<n&&g.n<g.len;i++,g.n++){const w=.5-.5*Math.cos(6.2832*g.n/g.len),ph=g.ph+6.2832*g.f*g.n/sr,s=Math.sin(ph+g.I*w*Math.sin(ph*g.mr))*w*g.a*env;L[i]+=s*g.L;R[i]+=s*g.R}if(g.n<g.len)keep.push(g)}this.g=keep;
    const k=.38;for(let i=0;i<n;i++){this.lp[0]+=k*(L[i]-this.lp[0]);L[i]=this.lp[0];if(R!==L){this.lp[1]+=k*(R[i]-this.lp[1]);R[i]=this.lp[1]}}return true}}registerProcessor('bd-lode',L)`;
VOX.push({n:'undine',fam:'ascension realms',drop:1,a:.006,r:1.6,trim:1});VOICES.push('undine');
VOX.push({n:'lodestone',fam:'ascension realms',grain:1,a:.09,r:1.4,den:46,trim:1});VOICES.push('lodestone');
{const DROP={trim:.95},LODE={trim:1};/* measured 2026-12-04: a held drop peaks near 0.2, a held lodestone note sits near 0.055 */let lode=null,boot=null;const live={};
  const mount=()=>boot||(boot=A.ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([LODEW],{type:'application/javascript'}))).then(()=>{
    lode=new AudioWorkletNode(A.ctx,'bd-lode',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2]});lode.connect(A.vBus);return lode}).catch(e=>{boot=null;throw e}));
  /* one drop: rises from below into f in t1 seconds, then rings away (or holds softly while the key is down) */
  const blip=(ctx,t,f,lv,dec,pan,out,hold)=>{const o=ctx.createOscillator(),g=ctx.createGain(),p=ctx.createStereoPanner();o.frequency.setValueAtTime(f*.74,t);o.frequency.exponentialRampToValueAtTime(f,t+.038);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(lv,t+.007);g.gain.setTargetAtTime(hold?lv*.3:0,t+.012,dec);p.pan.value=pan;o.connect(g).connect(p).connect(out);o.start(t);if(!hold)o.stop(t+.012+dec*8);return {o,g}};
  const on0=noteOn,off0=noteOff;
  noteOn=(id,i,vel=1)=>{const V=VOX[S.voice];if(!V||!(V.drop||V.grain))return on0(id,i,vel);if(!A.ctx||live[id])return;
    const ctx=A.ctx,t=ctx.currentTime,f=(KEYHZ[id]||degFreq(i))*Math.pow(2,V.oct||0),pan=clamp((i-7)/9,-.7,.7),soft=Math.min(1,Math.pow(520/f,.5)),rel=(V.r||1.5)*Math.pow(2,(S.rel-.5)*4);
    {const hk=Object.keys(live);if(hk.length>=(MOBILE?5:10))noteOff(hk[0])}
    flash(i,true);pluck=1;
    if(V.drop){const lv=.5*DROP.trim*vel*soft,out=ctx.createGain(),lp=ctx.createBiquadFilter();lp.type='lowpass';lp.frequency.value=clamp(f*5,1800,4200);lp.Q.value=.5;out.connect(lp).connect(A.vBus);
      const main=blip(ctx,t,f,lv,.28,pan,out,true),body=ctx.createOscillator(),bg=ctx.createGain(),sh=ctx.createOscillator(),sg=ctx.createGain(),os=[main.o,body,sh];
      body.type='triangle';body.frequency.value=f;bg.gain.setValueAtTime(0,t);bg.gain.linearRampToValueAtTime(lv*.22,t+.05);bg.gain.setTargetAtTime(lv*.12,t+.05,.6);body.connect(bg).connect(out);body.start(t);
      sh.frequency.value=f*2*Math.pow(2,4/1200);sg.gain.setValueAtTime(0,t);sg.gain.linearRampToValueAtTime(lv*.12,t+.02);sg.gain.setTargetAtTime(0,t+.02,.5);sh.connect(sg).connect(out);sh.start(t);
      const n=2+(Math.random()<.5?1:0);for(let k=0;k<n;k++){const d=.07+k*.09+Math.random()*.08,r=[2,3,2,4][Math.random()*4|0];blip(ctx,t+d,f*r,lv*(.22-.05*k)*(r>2?.7:1),.07+Math.random()*.05,clamp(pan+(Math.random()-.5)*.9,-.9,.9),out,false)}
      live[id]={i,out,os,gs:[main.g,bg],rel}}
    else{const go=n=>{if(live[id]&&live[id].wait)n.port.postMessage({t:'on',id,f,v:.32*LODE.trim*vel*soft,a:V.a,r:rel,den:MOBILE?Math.round(V.den*.6):V.den})};
      live[id]={i,wait:1,rel};if(lode)go(lode);else mount().then(go).catch(()=>{})}};
  noteOff=(id,i)=>{const h=live[id];if(!h)return off0(id,i);delete live[id];flash(h.i,false);const t=A.ctx.currentTime;
    if(h.out){h.gs.forEach(g=>{holdP(g.gain,t);g.gain.setTargetAtTime(0,t,h.rel/3)});h.os.forEach(o=>{try{o.stop(t+h.rel*2.2)}catch(_){}});setTimeout(()=>{try{h.out.disconnect()}catch(_){}},h.rel*2400+300)}
    else if(lode)lode.port.postMessage({t:'off',id})};
  window.WETMAG={DROP,LODE,live,get lode(){return lode}}}

/* ================= HOURGLASS: the keys of Sand =================
   Each held note pours a steady stream of tiny grains, every one a soft ping at the note or one of its harmonics with a breath
   of grit, falling at random like sand through the neck of an hourglass, over a quiet tone so the pitch stays clear. The
   stream wanders a little across the ears. Let go and it thins out to the last few grains. Rounded 3 ms fronts and a gentle two-stage lowpass near 2.6 kHz,
   so it trickles instead of clicking. Into the keys bus. Level set by measurement. */
const HOURW=`class H extends AudioWorkletProcessor{constructor(){super();this.v=new Map();this.g=[];this.sr=sampleRate;this.lp=[0,0,0,0];
  this.port.onmessage=e=>{const m=e.data;if(m.t==='on')this.v.set(m.id,{f:m.f,lv:m.v,e:0,tg:1,a:m.a,r:m.r,ph:0,nx:0,den:m.den,d:1,pan:Math.random()*.8-.4,cap:m.cap||2800,grit:m.grit==null?.05:m.grit});else if(m.t==='off'){const x=this.v.get(m.id);if(x)x.tg=0}else if(m.t==='all')this.v.forEach(x=>x.tg=0);else if(m.t==='end'){this.v.forEach(x=>x.tg=0);this.dead=true}}}
  grain(x){const R=[1,1,2,2,3,1.5,2,4],sr=this.sr;let r=R[Math.random()*R.length|0];if(x.f*r>x.cap)r=1;const tau=(.008+Math.random()*.018)*sr,len=Math.round(tau*6),at=Math.round(.003*sr);
    x.pan=Math.max(-.6,Math.min(.6,x.pan+(Math.random()-.5)*.08));const p=Math.max(-.85,Math.min(.85,x.pan+(Math.random()-.5)*.5));
    const a=x.lv*(r>=3?.55:r>1?.8:1)*(.4+Math.random()*.6)*(x.tg?1:.6+.4*x.d);
    this.g.push({w:6.2832*x.f*r*Math.pow(2,(Math.random()-.5)*.004)/sr,ph:Math.random()*6.283,n:0,len,at,dk:Math.exp(-1/tau),dn:Math.exp(-1/(.003*sr)),env:1,ne:1,gr:x.grit,a,L:Math.cos((p+1)*Math.PI/4),R:Math.sin((p+1)*Math.PI/4)})}
  process(_,o){const L=o[0][0],R=o[0][1]||o[0][0],n=L.length,sr=this.sr;L.fill(0);if(R!==L)R.fill(0);if(!this.v.size&&!this.g.length)return !this.dead;
    for(const [id,x] of this.v){const as=1/(x.a*sr),rs=1/(x.r*sr);
      for(let i=0;i<n;i++){if(x.tg)x.e+=(1-x.e)*as*3;else{x.e-=x.e*rs*3;x.d-=x.d*rs*2}
        const s=(Math.sin(x.ph)+.12*Math.sin(2*x.ph))*x.lv*.2*x.e;x.ph+=6.2832*x.f/sr;if(x.ph>6.2832)x.ph-=6.2832;L[i]+=s;R[i]+=s;
        if(--x.nx<=0){const rate=x.den*(x.tg?Math.min(1,x.e*1.5):x.d);if(rate>1.5)this.grain(x);x.nx=rate>1.5?-Math.log(1-Math.random())*sr/rate:sr*.05}}
      if(!x.tg&&x.e<.0005&&x.d<.02)this.v.delete(id)}
    const keep=[];for(const g of this.g){for(let i=0;i<n&&g.n<g.len;i++,g.n++){const atk=g.n<g.at?g.n/g.at:1;g.env*=g.dk;g.ne*=g.dn;const s=(Math.sin(g.ph)*g.env+(Math.random()*2-1)*g.gr*g.ne)*atk*atk*g.a;g.ph+=g.w;L[i]+=s*g.L;R[i]+=s*g.R}if(g.n<g.len)keep.push(g)}this.g=keep;
    const k=.32,q=this.lp;for(let i=0;i<n;i++){q[0]+=k*(L[i]-q[0]);q[2]=(q[2]||0)+k*(q[0]-(q[2]||0));L[i]=q[2];if(R!==L){q[1]+=k*(R[i]-q[1]);q[3]=(q[3]||0)+k*(q[1]-(q[3]||0));R[i]=q[3]}}return true}}registerProcessor('bd-hour',H)`;
VOX.push({n:'hourglass',fam:'ascension realms',hour:1,a:.25,r:1.6,den:90,trim:1});VOICES.push('hourglass');
/* one module for the keys and the Sand stone's Hourglass sound; a stone's node ends itself with {t:'end'} */
window.HOURMOD=()=>window.__hourMod||(window.__hourMod=A.ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([HOURW],{type:'application/javascript'}))).catch(e=>{window.__hourMod=null;throw e}));
{const HG={trim:1.45};/* measured 2026-12-04: a held note near 0.056 at the keys bus; 14.9 dB clear of the Sand stone */let node=null,boot=null;const live={};
  const mount=()=>boot||(boot=HOURMOD().then(()=>{
    node=new AudioWorkletNode(A.ctx,'bd-hour',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2]});node.connect(A.vBus);return node}).catch(e=>{boot=null;throw e}));
  const on0=noteOn,off0=noteOff;
  noteOn=(id,i,vel=1)=>{const V=VOX[S.voice];if(!V||!V.hour)return on0(id,i,vel);if(!A.ctx||live[id])return;
    const f=(KEYHZ[id]||degFreq(i))*Math.pow(2,V.oct||0),soft=Math.min(1,Math.pow(520/f,.5)),rel=(V.r||1.5)*Math.pow(2,(S.rel-.5)*4);
    {const hk=Object.keys(live);if(hk.length>=(MOBILE?5:10))noteOff(hk[0])}
    flash(i,true);pluck=1;live[id]={i};
    const go=n=>{if(live[id])n.port.postMessage({t:'on',id,f,v:.3*HG.trim*vel*soft,a:V.a,r:rel,den:MOBILE?Math.round(V.den*.6):V.den})};
    if(node)go(node);else mount().then(go).catch(()=>{})};
  noteOff=(id,i)=>{const h=live[id];if(!h)return off0(id,i);delete live[id];flash(h.i,false);if(node)node.port.postMessage({t:'off',id})};
  window.HOURGLASS={HG,live,get node(){return node}}}

/* ================= DUNE SITAR: the keys of Sand =================
   A plucked string, modelled (Karplus-Strong): a soft noise pluck rings in a tuned delay line. The jawari, the sitar's curved
   bridge, is a soft limit inside the loop: while the string swings wide it brushes the bridge and buzzes, and the
   buzz fades as the note dies, the 'jiii' of a sitar. Each note scoops up into pitch, and a note played within half a second of the last slides over from it
   (meend). Seven sympathetic strings (taraf), tuned to the board's scale and spread wide, are fed by everything played and
   ring on softly after. A gentle two-stage lowpass near 2.7 kHz keeps it warm. Into the keys bus; level set by measurement. */
const SITW=`class S extends AudioWorkletProcessor{constructor(){super();this.sr=sampleRate;this.v=new Map();this.t=[];this.lp=[0,0,0,0];this.tf='';this.tp={on:0,g:0,s:[],k:0,nx:0,key:''};
  this.port.onmessage=e=>{const m=e.data;if(m.t==='on')this.v.set(m.id,this.mk(m));else if(m.t==='off'){const x=this.v.get(m.id);if(x)x.rd=Math.exp(-6.9/(m.r*this.sr))}
    else if(m.t==='tarb')this.tune(m.f);else if(m.t==='tp')this.tpSet(m);else if(m.t==='all')this.v.forEach(x=>{x.rd=Math.exp(-6.9/(.4*this.sr))})}}
  tpSet(m){const T=this.tp;T.on=m.on?1:0;if(!m.on)return;T.v=m.v;const k=m.f.map(f=>f.toFixed(1)).join();if(k!==T.key){T.key=k;T.s=m.f.map((f,i)=>{const s=this.str(f,7);s.cur=f;s.th=.1*m.v;s.c=.72;s.pan=[-.35,.15,-.15,.35][i];return s});T.nx=0}}
  tpPluck(s){const len=Math.floor(this.sr/s.f);let a=0;for(let j=0;j<len;j++){const w=Math.sin(Math.PI*j/len);a+=.25*((Math.random()*2-1)-a);const ix=((s.w-len+j)%s.N+s.N)%s.N;s.buf[ix]+=a*w*this.tp.v*1.3}}
  str(f,sus){const sr=this.sr,N=Math.ceil(sr/(f*.97))+4;return {buf:new Float32Array(N),N,w:0,f,z:0,g:Math.pow(.001,1/(sus*sr))}}
  tune(fs){const k=fs.map(f=>f.toFixed(1)).join();if(k===this.tf)return;this.tf=k;this.t=fs.map((f,i)=>Object.assign(this.str(f,9),{pan:(i%2?1:-1)*(.35+.1*i)}))}
  mk(m){const sr=this.sr,f0=m.f0||m.f*Math.pow(2,-25/1200),s=this.str(Math.min(f0,m.f),m.sus);s.f=m.f;s.f0=f0;s.gn=0;s.glN=Math.round((m.gl||.07)*sr);s.rd=1;s.amp=1;s.lv=m.v;s.th=.22*m.v*Math.max(1,Math.sqrt(m.f/300));s.c=m.c;
    const len=Math.floor(sr/f0);let a=0;for(let i=0;i<len;i++){const w=Math.sin(Math.PI*i/len);a+=.4*((Math.random()*2-1)-a);s.buf[i]=a*w*m.v*1.6}s.w=len;
    s.L=Math.cos((m.p+1)*Math.PI/4);s.R=Math.sin((m.p+1)*Math.PI/4);return s}
  step(s,inp,c,bridge){const N=s.N,D=this.sr/s.cur-(1-c)/c;let r=s.w-D;while(r<0)r+=N;const i0=r|0,fr=r-i0,i1=(i0+1)%N,x=s.buf[i0]*(1-fr)+s.buf[i1]*fr;
    s.z+=c*(x-s.z);let y=s.z*s.g;if(bridge){const a=Math.abs(y);if(a>s.th)y=Math.sign(y)*(s.th+(a-s.th)*.4)}s.dc=(s.dc||0)+.0005*(y-(s.dc||0));y-=s.dc;s.buf[s.w]=y+inp;s.w=(s.w+1)%N;return y}
  process(_,o){const L=o[0][0],R=o[0][1]||o[0][0],n=L.length;L.fill(0);if(R!==L)R.fill(0);if(!this.v.size&&!this.t.length)return true;
    for(let i=0;i<n;i++){let mono=0,l=0,r=0;
      for(const [id,s] of this.v){if(s.gn<s.glN){s.cur=s.f0*Math.pow(s.f/s.f0,s.gn/s.glN);s.gn++}else s.cur=s.f;s.amp*=s.rd;const y=this.step(s,0,s.c,true)*s.amp;mono+=y;l+=y*s.L;r+=y*s.R}
      const T=this.tp;T.g+=((T.on?1:0)-T.g)*.00002;if(T.s.length&&(T.on||T.g>1e-4)){if(T.on&&--T.nx<=0){this.tpPluck(T.s[T.k%T.s.length]);T.k++;T.nx=this.sr*1.2*(.95+Math.random()*.1)}
        for(const s of T.s){const y=this.step(s,0,s.c,true)*T.g;mono+=y*.3;l+=y*Math.cos((s.pan+1)*Math.PI/4);r+=y*Math.sin((s.pan+1)*Math.PI/4)}}
      let tl=0,tr=0;for(const t of this.t){t.cur=t.f;const y=this.step(t,mono*.006,.55,false);const pl=Math.cos((t.pan+1)*Math.PI/4),pr=Math.sin((t.pan+1)*Math.PI/4);tl+=y*pl;tr+=y*pr}
      l+=tl*.8;r+=tr*.8;const k=.3,q=this.lp;q[0]+=k*(l-q[0]);q[2]+=k*(q[0]-q[2]);q[1]+=k*(r-q[1]);q[3]+=k*(q[1]-q[3]);L[i]=q[2];if(R!==L)R[i]=q[3]}
    for(const [id,s] of this.v)if(s.amp<1e-4||(s.rd<1&&s.amp<1e-3))this.v.delete(id);return true}}registerProcessor('bd-sitar',S)`;
VOX.push({n:'dune sitar',fam:'ascension realms',sitar:1,r:1.2,trim:1});VOICES.push('dune sitar');
{let wake=()=>{};const ST={trim:5.6};/* measured 2026-12-04: a held note near 0.06 over its first 1.5 s, under 1% above 3.5 kHz, about 13 dB clear of the Sand stone */let node=null,boot=null;const live={};
  const mount=()=>boot||(boot=A.ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([SITW],{type:'application/javascript'}))).then(()=>{
    node=new AudioWorkletNode(A.ctx,'bd-sitar',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2]});node.connect(A.vBus);return node}).catch(e=>{boot=null;throw e}));
  const on0=noteOn,off0=noteOff;
  let lastF=0,lastT=0;
  noteOn=(id,i,vel=1)=>{const V=VOX[S.voice];if(!V||!V.sitar)return on0(id,i,vel);if(!A.ctx||live[id])return;
    const f=(KEYHZ[id]||degFreq(i))*Math.pow(2,V.oct||0),soft=Math.min(1,Math.pow(400/f,.4)),rel=(V.r||1.2)*Math.pow(2,(S.rel-.5)*4),pan=clamp((i-7)/12,-.5,.5);
    /* meend: a note played within half a second of the last one slides over from it, as a sitar player pulls the string; otherwise it scoops up from below */
    const now=A.ctx.currentTime,leg=lastF&&now-lastT<.5&&Math.abs(Math.log2(lastF/f))<1&&Math.abs(lastF-f)>1,f0=leg?lastF:f*Math.pow(2,-40/1200),gl=leg?clamp(.12+Math.abs(Math.log2(lastF/f))*.25,.12,.3):.09;lastF=f;lastT=now;
    {const hk=Object.keys(live);if(hk.length>=(MOBILE?5:10))noteOff(hk[0])}
    flash(i,true);pluck=1;live[id]={i,rel};
    const go=n=>{if(!live[id])return;n.port.postMessage({t:'tarb',f:[0,1,2,3,4,5,7].map(d=>degFreq(d))});
      wake();n.port.postMessage({t:'on',id,f,f0,gl,v:.35*ST.trim*vel*soft,sus:clamp(3.2*Math.pow(220/f,.25),1.6,4.5),c:clamp(.6+f/2600,.6,.92),p:pan})};
    if(node)go(node);else mount().then(go).catch(()=>{})};
  noteOff=(id,i)=>{const h=live[id];if(!h)return off0(id,i);delete live[id];flash(h.i,false);if(node)node.port.postMessage({t:'off',id,r:h.rel});tpRest()};
  /* the tanpura: four plucked drone strings under the sitar, Pa Sa Sa and low Sa, one every 1.2 s with a heavy
     jawari buzz. It wakes with the first note, rests 12 s after the last, and has its own switch in the keys bar while the sitar plays. */
  let tpOn=true,tpLive=false,tpT=null;try{tpOn=localStorage.getItem('bd-tanpura')!=='0'}catch(_){}
  const TPV=.7;/* measured 2026-12-04: the drone near 0.028 at the keys bus, about 6 dB under one sitar note */
  const tpF=()=>{const sa=degFreq(0)/2,sc=typeof curScale==='function'?curScale():[1],has=r=>sc.some(x=>Math.abs(Math.log2(x/r))<.01);return [has(1.5)?sa*1.5:has(4/3)?sa*4/3:sa*2,sa*2,sa*2,sa]};
  const tpSleep=()=>{clearTimeout(tpT);if(node&&tpLive)node.port.postMessage({t:'tp',on:0});tpLive=false};
  const tpRest=()=>{if(!tpLive)return;clearTimeout(tpT);tpT=setTimeout(()=>{if(!Object.keys(live).length)tpSleep()},12000)};
  let tpMul=.5;/* the tanpura's own level, for the one mixer; .5 is as measured */
  wake=()=>{if(!node||!tpOn)return;node.port.postMessage({t:'tp',on:1,f:tpF(),v:.35*ST.trim*TPV*2*tpMul});tpLive=true;clearTimeout(tpT)};
  const tb=document.createElement('button');tb.className='pill kmode';tb.id='bTanpura';tb.title='The tanpura: a soft drone of plucked strings under the sitar while you play';tb.textContent='tanpura';
  const tpaint=()=>{const sit=!!(VOX[S.voice]&&VOX[S.voice].sitar);tb.style.display=sit?'':'none';tb.classList.toggle('on',tpOn)};
  tb.onclick=e=>{e.stopPropagation();tpOn=!tpOn;try{localStorage.setItem('bd-tanpura',tpOn?'1':'0')}catch(_){}tpaint();if(!tpOn)tpSleep();else if(Object.keys(live).length)wake();say('tanpura · '+(tpOn?'on, under the sitar while you play':'off'))};
  {const kb=document.getElementById('keysBar');if(kb)kb.append(tb)}tpaint();
  const sv1=setVoice;setVoice=function(){const r=sv1.apply(this,arguments);tpaint();if(!(VOX[S.voice]&&VOX[S.voice].sitar))tpSleep();return r};
  const ra1=resetAll;resetAll=function(){tpSleep();return ra1.apply(this,arguments)};
  {const bl=document.getElementById('bBlank');if(bl)bl.addEventListener('click',tpSleep)}
  window.SITAR={ST,live,get node(){return node},tanpura:{get on(){return tpOn},get live(){return tpLive},wake:()=>wake(),sleep:tpSleep,get level(){return tpMul},setLevel:v=>{tpMul=v;if(tpLive&&node)node.port.postMessage({t:'tp',on:1,f:tpF(),v:.35*ST.trim*TPV*2*tpMul})}}}}

/* ================= CHORDS AND MAGIC CHORDS: the keyboard modes of Black Dragon: Ascension =================
   Notes plays one note a key. Chords builds a chord on each key from the scale (d, d+2, d+4). Magic makes every key play
   the chord the Dream is on at that moment (a chord spell in the Dragon stone), walking up through its inversions along
   the keyboard, so a key can never land outside it. With no Dream playing, each group of keys takes the next chord of
   the Float spell in the state's own scale. Ported from Ascension's Performer.h (chordDegs, chordOn). */
EASE.add('e:dragon:9');EASE.add('e:dragon:10');EASE.add('e:dragon:15');['e:lust:6','e:freeze:3','e:magic:2','e:freeze:1'].forEach(id=>EASE.add(id));/* the brightest of Ascension's realms */
{let CM=0,paintM=()=>{};const CO={bass:false,spread:0,strum:0};const MODES=['one note','chords','magic'],FLOAT=[[0,2,4,6],[1,3,5,7],[-2,2,4,7],[3,5,7,9],[0,4,6,9]],timers={};
  const voxSync=()=>{const v=$('#vox');if(v&&v._sync)v._sync()};
  const bar=$('#keysBar');if(bar){const b=document.createElement('button');b.className='pill kmode';b.id='bChordM';b.title='One note, chords or magic: magic keeps every key in one sweet chord, so whatever you press fits';
    const paint=()=>{b.textContent=MODES[CM];b.classList.toggle('on',CM>0);$('#keys')&&$('#keys').classList.toggle('magic',CM===2)};paint();paintM=paint;
    b.onclick=()=>{CM=(CM+1)%3;paint();voxSync();say('keys · '+MODES[CM]+(CM===2?(window.DREAM?' · on the Dream\'s chord':' · always in key'):''))};bar.append(b)}
  const st=document.createElement('style');st.textContent='#keys.magic .key{box-shadow:inset 0 0 18px rgba(255,190,140,.22)}#keys.magic .key.on{box-shadow:inset 0 0 26px rgba(255,210,170,.6),0 0 26px rgba(255,255,255,.3)}';document.head.append(st);
  const isKey=id=>typeof id==='string'&&/^[kpm]/.test(id)&&!id.includes('~');
  /* the notes of one key: a list of [degree, exact Hz or 0, level] */
  const build=(id,d)=>{const L=scaleLen();
    if(CM===1)return[0,2,4].map(k=>[d+k,0,1]);
    const D=window.DREAM;if(!D)return sweet(d);const n=D.n,fold=ch=>[...new Set(ch.map(c=>((c%n)+n)%n))].sort((a,b)=>a-b);
    let pc=fold(D?D.ch:FLOAT[0]);const m=pc.length;if(!D){const grp=Math.floor(d/m);pc=fold(FLOAT[((grp%FLOAT.length)+FLOAT.length)%FLOAT.length])}
    const s0=((d%m)+m)%m,o=Math.floor(d/m),out=[];for(let k=0;k<Math.min(3,m);k++){const ix=s0+k;out.push(pc[ix%m]+(Math.floor(ix/m)+o)*n)}out.push(out[0]+n);
    return out.map((g,k)=>[g,D?D.dg(g,2):0,k===3?.55:1])};
  /* Magic with no Dream playing: every key plays the same sweet chord, pure just-intonation triads on the state's root, so
     any keys held together agree. Each key plays the inversion whose lowest note sits at or just under the key's own pitch,
     so the chord follows the keyboard's register. The chord moves on only when a new phrase starts (nothing held, a few
     seconds since the last change), along a ring where each chord shares a note or two with the next: I iii vi IV in a
     major mood, i III VI iv in a minor one, open fifths and fourths where the scale has no third. */
  const PROG={maj:[[1,5/4,3/2],[5/4,3/2,15/8],[1,5/4,5/3],[1,4/3,5/3]],min:[[1,6/5,3/2],[6/5,3/2,9/5],[1,6/5,8/5],[1,4/3,8/5]],
    open:[[1,3/2],[1,9/8,3/2],[1,4/3,3/2],[1,4/3,16/9]]};
  let MCI=-1,MCT=-1e9;const mood=()=>{const sc=STATES[S.state].scale,has=x=>sc.some(v=>Math.abs(v/x-1)<.004);return has(5/4)?'maj':has(6/5)?'min':'open'};
  /* the chords are built from the scale the keys play: a ring of triads on its degrees (I iii vi IV in a seven-note
     scale), or root with fifth and fourth in a scale of three or four notes, so magic never retunes a key away from the stone */
  const sweet=d=>{const sc=curScale(),n=sc.length,has=x=>sc.some(v=>Math.abs(v/x-1)<.004);let ch;
    if(n>=5){const R=[0,2,5,3],r0=R[((MCI%4)+4)%4];ch=[0,2,4].map(k=>{const g=r0+k;return sc[g%n]*Math.pow(2,Math.floor(g/n))})}
    else ch=MCI%2?[1,has(4/3)?4/3:sc[1]]:[1,has(3/2)?3/2:sc[n-1]];const f=degFreq(d);let base=S.fc*2;while(base<150)base*=2;while(base>330)base/=2;
    const tones=[];for(let o=-3;o<5;o++)ch.forEach(r=>tones.push(base*r*Math.pow(2,o)));tones.sort((x,y)=>x-y);
    let j=0;while(j+1<tones.length&&tones[j+1]<=f*1.03)j++;const out=[tones[j],tones[j+1],tones[j+2]];if(ch.length<3)out[2]=out[0]*2;
    return out.map(hz=>[d,hz,1]).concat([[d,out[0]*2,.55]])};
  const on0=noteOn,off0=noteOff;
  noteOn=(id,i,vel=1)=>{if(!CM||!isKey(id))return on0(id,i,vel);
    if(CM===2&&!window.DREAM){const now=performance.now();if(!Object.keys(timers).length&&now-MCT>3500){MCI++;MCT=now}}const L=scaleLen(),notes=build(id,i).map(x=>x.slice());
    /* key options, as in Ascension: spread opens the chord (every other note up an octave, wide lifts the third note too),
       bass adds the lowest note an octave down, strum rolls the notes in */
    const up=x=>{if(x[1])x[1]*=2;else x[0]+=L};if(CO.spread>0&&notes.length>2){up(notes[1]);if(CO.spread>1&&notes[2])up(notes[2])}
    if(CO.bass&&notes.length){const r=notes[0];notes.push(r[1]?[r[0],r[1]/2,.8]:[r[0]-L,0,.8])}
    const v=Math.min(1,vel/Math.sqrt(notes.length)*1.15),roll=CM===2?Math.max(12,CO.strum*70):CO.strum*70;
    (timers[id]||[]).forEach(clearTimeout);timers[id]=[];
    notes.forEach(([g,hz,lv],k)=>{const nid=id+'~'+k,go=()=>{if(hz)KEYHZ[nid]=hz;else delete KEYHZ[nid];on0(nid,g,v*lv)};if(k&&roll)timers[id].push(setTimeout(go,k*roll));else go()})};
  noteOff=(id,i)=>{if(!isKey(id)||(!CM&&!timers[id]))return off0(id,i);(timers[id]||[]).forEach(clearTimeout);delete timers[id];for(let k=0;k<5;k++){off0(id+'~'+k,i);delete KEYHZ[id+'~'+k]}off0(id,i)};
  window.CHORDS={get mode(){return CM},set mode(v){CM=v;paintM();voxSync()},opts:CO,set(k,v){if(k in CO){CO[k]=v;voxSync()}}}}

/* ================= THE SONG KEYS: A OR B =================
   A plays the keyboard voices as before. B plays the chosen stone's own song: each key holds one piece cut from the song's
   synth, keys, strings, brass, winds, guitar or backing vocals, as it was made (not re-pitched), low keys to high keys by
   the pitch measured in each piece. A piece starts on its own attack, rings while the key is held and fades on release.
   The pieces sit beside the song's stems, gem-songs/<id>/keys/ (keys.json lists them). With no stone chosen, the song
   playing is used. Chord modes play the one piece. Kept in localStorage 'bd-keysab'. */
{const KEY='bd-keysab',BASE='https://animuscult.github.io/black-dragon-v2-songs/',TRIM=1.9;/* measured: a piece near the level of one A note */
  let on=false,cur=null,bufs=[],loading=null;const live={};
  try{on=localStorage.getItem(KEY)==='b'}catch(_){}
  const get=p=>fetch(BASE+p).then(r=>{if(!r.ok)throw new Error(r.status);return r}).catch(()=>fetch('media/audio/'+p));
  const songId=()=>{const S2=window.SONG;if(!S2)return null;return (ENV&&S2.SONGFOR&&S2.SONGFOR[ENV])||S2.cur||null};
  /* only one song's pieces are kept, so a phone holds about 30 MB at most */
  const load=id=>{if(!id||!A.ctx)return Promise.resolve();if(id===cur&&bufs.length)return Promise.resolve();if(loading&&loading.id===id)return loading.p;
    const p=get('gem-songs/'+id+'/keys/keys.json').then(r=>r.json()).then(list=>Promise.all(list.map((_,k)=>get('gem-songs/'+id+'/keys/k'+String(k).padStart(2,'0')+'.mp3')
      .then(r=>r.arrayBuffer()).then(b=>A.ctx.decodeAudioData(b)).catch(()=>null)))).then(bs=>{if(loading&&loading.id===id){cur=id;bufs=bs;loading=null}}).catch(()=>{loading=null});
    loading={id,p};return p};
  const play=(id,i,vel)=>{const n=bufs.length,b=n?bufs[((i%n)+n)%n]:null;if(!b)return;const ctx=A.ctx,t=ctx.currentTime,src=ctx.createBufferSource(),g=ctx.createGain();
    src.buffer=b;const a=Math.max(.004,.008*Math.pow(2,(S.att-.5)*4));g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(TRIM*clamp(vel==null?1:vel,0,1),t+a);
    src.connect(g).connect(A.vBus);src.start(t);live[id]={src,g,i};flash(i,true);src.onended=()=>{if(live[id]&&live[id].src===src){delete live[id];flash(i,false)}try{g.disconnect()}catch(_){}}};
  const on0=noteOn,off0=noteOff;
  /* a piece still loading plays only if its key is still down when it arrives */
  const down=new Set();
  noteOn=(id,i,vel=1)=>{if(!on||typeof i!=='number')return on0(id,i,vel);if(!A.ctx||live[id]||String(id).includes('~'))return;down.add(id);
    const sid=songId();if(sid!==cur||!bufs.length)load(sid).then(()=>{if(down.has(id))play(id,i,vel)});else play(id,i,vel)};
  noteOff=(id,i)=>{down.delete(id);const h=live[id];if(!h)return off0(id,i);delete live[id];const t=A.ctx.currentTime,rel=1.5*Math.pow(2,(S.rel-.5)*4);
    holdP(h.g.gain,t);h.g.gain.setTargetAtTime(0,t,rel/3);try{h.src.stop(t+rel*2)}catch(_){}flash(h.i,false)};
  /* the switch: a small capsule, A and B, the lit side glows in the stone's colour */
  const css=document.createElement('style');css.textContent=`
  #keysBar #bAB{display:inline-flex;align-items:center;gap:0;padding:2px!important;min-width:0!important;min-height:0!important;height:28px;align-self:center;border-radius:99px;position:relative;cursor:pointer;
    background:linear-gradient(180deg,rgba(255,255,255,.06),rgba(0,0,0,.25));border:1px solid color-mix(in srgb,var(--thL,#f2a) 55%,transparent);box-shadow:inset 0 1px 2px rgba(0,0,0,.5)}
  #bAB span{position:relative;z-index:1;width:26px;line-height:24px;text-align:center;font-family:Michroma,sans-serif;font-size:10px;letter-spacing:0;color:rgba(255,240,236,.45);transition:color .25s}
  #bAB::before{content:'';position:absolute;top:2px;bottom:2px;left:2px;width:26px;border-radius:99px;transition:translate .28s cubic-bezier(.3,1.4,.5,1);
    background:radial-gradient(circle at 40% 30%,color-mix(in srgb,var(--thL,#f9c) 70%,white),var(--th,#c25) 70%);box-shadow:0 0 10px color-mix(in srgb,var(--th,#c25) 70%,transparent),inset 0 1px 1px rgba(255,255,255,.5)}
  #bAB.b::before{translate:26px 0}
  #bAB:not(.b) span:first-child,#bAB.b span:last-child{color:#1c0710;text-shadow:0 1px 0 rgba(255,255,255,.35)}
  @media (max-width:1000px),(pointer:coarse){#keysBar #bAB{height:44px}#bAB span{width:38px;line-height:40px;font-size:12px}#bAB::before{width:38px}#bAB.b::before{translate:38px 0}}`;
  document.head.appendChild(css);
  const bar=$('#keysBar');if(bar){const b=document.createElement('button');b.id='bAB';b.type='button';b.innerHTML='<span>A</span><span>B</span>';
    const paint=()=>{b.classList.toggle('b',on);b.setAttribute('aria-pressed',on);b.setAttribute('aria-label',on?'Keys play the song (B). Press for the synth (A).':'Keys play the synth (A). Press for the song (B).');
      b.title='A: the synth voices. B: the stone\'s song, a piece of it on each key.'};
    b.onclick=()=>{on=!on;try{localStorage.setItem(KEY,on?'b':'a')}catch(_){}paint();if(on)load(songId());
      say(on?'keys · B · the song · '+((window.SONG&&SONG.SONGS&&SONG.SONGS[songId()]||{}).name||''):'keys · A · '+vDisp((VOX[S.voice]||VOX[0]).n))};
    const cm=$('#bChordM');if(cm)cm.after(b);else bar.append(b);paint()}
  /* a new stone brings its song's pieces while B is on */
  document.addEventListener('click',e=>{if(!on||!e.target.closest||!e.target.closest('#stones,#jwPage'))return;setTimeout(()=>load(songId()),600)},true);
  window.KEYSAB={get on(){return on},get song(){return cur},get count(){return bufs.filter(Boolean).length},load:()=>load(songId())}}

/* ================= THE MONAD'S VOICE, from Black Dragon: Ascension (MonadVoice.h, 2026-11-28) =================
   Held, the Monad climbs for ever; let go, it sinks. Six octave-spaced layers of detuned saws on the root and its fifth
   (no third), under a resonant low-pass that pumps like a slow wah, a steady sub felt in the chest, soft clipping, and a
   character for the stone underneath. It replaces the clean stage tones and stage bells, which Ascension removed as too
   sweet; the noise riser stays. A line-for-line port of the C++, run as its own audio processor. */
const MONW=`const TAU=6.283185307179586;
class M extends AudioWorkletProcessor{constructor(){super();this.SR=sampleRate;this.rev=0;this.root=136.1;this.realm=0;this.seed=0x9e3779b9;this.blip=Array.from({length:10},()=>({on:false}));
 this.cb=[0,0,0,0];this.bc=[.1,1,0,.1,1,0];this.next=0;this.dub=-1;this.dubAmp=0;this.tt=0;this.brPh=0;this.humPh=0;this.humGate=0;this.humF=100;
 this.lvl=0;this.pos=0;this.lfo=0;this.dir=1;this.lastRev=0;this.subPh=0;this.ph=new Float64Array(24);this.svf=[0,0,0,0];this.dcL=0;this.dcR=0;this.dcxL=0;this.dcxR=0;
 this.heavy=1;this.gr=Array.from({length:10},()=>({on:false}));this.grNext=0;
 this.port.onmessage=e=>{const m=e.data;if(m.heavy!=null)this.heavy=m.heavy;if(m.rev!=null)this.rev=m.rev;if(m.root)this.root=m.root;if(m.realm!=null)this.realm=m.realm}}
 rnd(){let s=this.seed;s^=s<<13;s>>>=0;s^=s>>>17;s^=s<<5;s>>>=0;this.seed=s;return (s&0xffffff)/16777216}
 rr(a,b){return a+(b-a)*this.rnd()}
 spawn(kind,f,secs,amp,slideTo=1,slideSecs=1,ratio=1,idx=0){for(const b of this.blip)if(!b.on){Object.assign(b,{on:true,kind,ph:0,mph:0,f,amp,dec:Math.exp(-1/(secs*this.SR)),fm:Math.pow(slideTo,1/(slideSecs*this.SR)),pan:this.rr(-.7,.7),ratio,idx});return}}
 beat(a){this.spawn(0,64,.1,a,.55,.12);this.blip[0].pan*=.1}
 bed(c1,q1,g1,c2,q2,g2){const S=this.SR;this.bc=[Math.tan(Math.PI*Math.min(c1,S*.4)/S),1/q1,g1,Math.tan(Math.PI*Math.min(c2,S*.4)/S),1/q2,g2]}
 character(n,rev,root){const dt=n/this.SR;this.tt+=dt;this.next-=dt;this.humGate=0;const busy=.5+rev*1.5,due=this.next<=0,tt=this.tt,R=this.realm;
  if(this.dub>=0){this.dub-=dt;if(this.dub<0)this.beat(this.dubAmp*.75)}
  this.brPh+=dt*((R===12?.16:.28)+(R===12?.14:.3)*rev);if(this.brPh>=1)this.brPh-=1;const br=Math.pow(.5-.5*Math.cos(this.brPh*TAU),1.5),inb=this.brPh<.5?1:0;
  switch(R){
   case 0:this.bed(900+500*Math.sin(tt*.8),3,.5,2400+900*Math.sin(tt*.45+1),5,.25);break;
   case 1:this.bed(3500,1.5,.1*(.6+.4*Math.sin(tt*9)),700,1,.12);if(due){this.spawn(0,this.rr(150,320),.05,.5,.93,.05);this.next=this.rr(.25,.9)/busy}break;
   case 2:this.bed(420,.8,.32,1500,1,.06);if(due){this.spawn(0,this.rr(250,700),.07,.45,2.2,.07);this.next=this.rr(.05,.35)/busy}break;
   case 3:this.bed(500+400*Math.sin(tt*1.3)+300*Math.sin(tt*.36),6,.6,1800,2,.15);break;
   case 4:{const w=3000*Math.pow(2,-((tt*.05)%1)*2);this.bed(w,20,.12,150,1,.2);if(due){this.spawn(2,90,.09,.5,1,1,7.1,3);this.next=.5/(1+rev*3)}}break;
   case 5:this.bed(5200,1,.06,120,2,.1);this.humGate=this.rnd()<.55+.3*rev?.22:0;if(due){this.spawn(1,this.rr(2500,6000),.012,.5);this.next=this.rr(.02,.25)/busy}break;
   case 6:this.bed(140,1,.35,600,1,.04);if(due){this.dubAmp=.9;this.beat(.9);this.dub=.22;this.next=60/(50+rev*70)}break;
   case 7:this.bed(90,1,.9,2200,8,.1*(.5+.5*Math.sin(tt*5.3)*Math.sin(tt*1.7)));if(due){this.spawn(2,root/2,2.5,.5,1,1,1.41,2.5);this.next=this.rr(2.5,5)/busy}break;
   case 8:this.bed(5000,1,.04,300,1,.1);if(due){this.spawn(2,this.rr(900,1900),.25,.25,1,1,2.76,1.5);this.next=this.rr(.15,.8)/busy}break;
   case 9:this.bed(6500,1,.15*(.6+.4*Math.sin(tt*.9)),900,4,.12);if(due){this.spawn(1,this.rr(1800,4200),.03,.6);if(this.rnd()<.4)this.spawn(0,this.rr(2500,3800),.5,.1);this.next=this.rr(.3,1.6)/busy}break;
   case 10:this.bed(inb>0?1100:700,2.5,1*br,2600,3,.3*br);if(due){this.dubAmp=.35;this.beat(.35);this.dub=.24;this.next=60/(58+rev*50)}break;
   case 11:{const iv=[1,1.414,1.5,2,2.828];this.bed(4200+1500*Math.sin(tt*5.6),9,.1,400,1,.05);if(due){this.spawn(0,root*8*iv[(this.rnd()*5|0)%5],.35,.16,.5,.4);this.next=this.rr(.08,.3)/busy}}break;
   case 13:{const g=.5+.5*Math.sin(tt*.23)*Math.sin(tt*.61+1.3);this.bed(1700+1300*g,1.4,.06+.22*g,340,.9,.2+.12*g);if(due){if(this.rnd()<.3)this.spawn(0,46,.14,.5,.55,.14);this.spawn(1,this.rr(3500,7500),.008,.12+.2*g);this.next=this.rr(.04,.3)/busy}}break;
   default:this.bed(inb>0?260:180,1.2,1.6*br,900,1,.25*br);if(due){this.spawn(1,this.rr(1500,4000),.015,.3);this.next=this.rr(.05,.4)/busy}}
  this.humF=root}
 static bp(s,i,x,g,k){const hp=(x-(k+g)*s[i]-s[i+1])/(1+k*g+g*g),b=g*hp+s[i];s[i]=g*hp+b;const lo=g*b+s[i+1];s[i+1]=g*b+lo;return b}
 static lp(s,i,x,g,k){const hp=(x-(2*k+g)*s[i]-s[i+1])/(1+2*k*g+g*g),b=g*hp+s[i];s[i]=g*hp+b;const lo=g*b+s[i+1];s[i+1]=g*b+lo;return lo}
 static blep(t,dt){if(t<dt){t/=dt;return t+t-t*t-1}if(t>1-dt){t=(t-1)/dt;return t*t+t+t+1}return 0}
 saw(k,f){const dt=f/this.SR;let p=this.ph[k]+dt;if(p>=1)p-=1;this.ph[k]=p;return 2*p-1-M.blep(p,dt)}
 charSample(){const nz=this.rnd()*2-1,bc=this.bc,b1=M.bp(this.cb,0,nz,bc[0],bc[1])*bc[2],b2=M.bp(this.cb,2,nz,bc[3],bc[4])*bc[5],nzg=1-.5*this.heavy;let l=(b1+.6*b2)*nzg,r=(.6*b1+b2)*nzg;
  if(this.humGate>0){this.humPh+=this.humF/this.SR;if(this.humPh>=1)this.humPh-=1;const h=(2*this.humPh-1)*this.humGate;l+=h;r+=h}
  for(const b of this.blip)if(b.on){b.ph+=b.f/this.SR;if(b.ph>=1)b.ph-=1;b.f*=b.fm;b.amp*=b.dec;if(b.amp<1e-4){b.on=false;continue}let x;
   if(b.kind===0)x=Math.sin(b.ph*TAU);else if(b.kind===1)x=(this.rnd()*2-1)*.7+Math.sin(b.ph*TAU)*.5;else{b.mph+=b.f*b.ratio/this.SR;if(b.mph>=1)b.mph-=1;x=Math.sin(b.ph*TAU+b.idx*b.amp*2*Math.sin(b.mph*TAU))}
   x*=b.amp;l+=x*(1-b.pan)*.7;r+=x*(1+b.pan)*.7}return[l,r]}
 process(ins,outs){const o=outs[0],L=o[0],R=o[1]||o[0],n=L.length,SR=this.SR,rev=this.rev,root=this.root;
  const d=rev-this.lastRev;this.lastRev=rev;if(d>2e-5)this.dir=1;else if(d<-2e-5)this.dir=-1;if(rev<1e-4&&this.lvl<1e-4)return true;
  const base=Math.max(10,root/8);this.character(n,rev,root);const hv=this.heavy;
  this.grNext-=n/SR;if(hv&&rev>.02&&this.grNext<=0){const RT=[.5,1,1,1.5,2,2,3,4];for(const g of this.gr)if(!g.on){Object.assign(g,{on:true,ph:0,t:0,len:Math.round(this.rr(.025,.11)*SR),f:root*RT[(this.rnd()*8)|0]*Math.pow(2,this.rr(-8,8)/1200),amp:this.rr(.5,1),pan:this.rr(-.8,.8)});break}this.grNext=this.rr(.5,1.5)/(6+30*rev)}const rate=this.dir*(.035+.12*rev),wahHz=1.4+2.2*rev,drive=(1.6+2.4*rev)*(1+.25*hv),cL=1-Math.exp(-1/(.09*SR)),hpC=1-TAU*18/SR,s=this.svf;
  for(let i=0;i<n;i++){this.lvl+=(rev-this.lvl)*cL;this.pos+=rate/SR;if(this.pos>=1)this.pos-=1;else if(this.pos<0)this.pos+=1;this.lfo+=wahHz/SR;if(this.lfo>=1)this.lfo-=1;
   const w0=.5-.5*Math.cos(this.lfo*TAU),wah=w0*Math.sqrt(w0);let sl=0,sr=0;
   if(hv)for(const g of this.gr)if(g.on){if(++g.t>=g.len){g.on=false;continue}g.ph+=g.f/SR;if(g.ph>=1)g.ph-=1;const e=Math.sin(Math.PI*g.t/g.len),x=(Math.sin(g.ph*TAU)+.4*Math.sin(2*g.ph*TAU)+.2*Math.sin(3*g.ph*TAU))*e*e*g.amp*.9;sl+=x*(1-g.pan);sr+=x*(1+g.pan)}
   for(let k=0;k<6;k++){const x=(k+this.pos)/6,win=.5-.5*Math.cos(x*TAU),f=base*Math.pow(2,k+this.pos);if(f>SR*.2)continue;const g=win*win/(1+Math.pow(f/150,1.3));
    const a=this.saw(k*4,f),b=this.saw(k*4+1,f*1.0045),c=this.saw(k*4+2,f*1.498),e=this.saw(k*4+3,f*1.498*.9962);sl+=g*(a+.55*c+.3*b);sr+=g*(b+.55*e+.3*a)}
   const fc=Math.min(SR*.2,70*Math.pow(2,.4+wah*(2+1.6*rev))),gq=Math.tan(Math.PI*fc/SR),kq=1/(2.6+2.2*rev);sl=M.lp(s,0,sl,gq,kq);sr=M.lp(s,2,sr,gq,kq);
   this.subPh+=root/4/SR;if(this.subPh>=1)this.subPh-=1;const sub=(Math.sin(this.subPh*TAU)+.5*Math.sin(this.subPh*2*TAU))*(.55+.45*w0)*(1+.7*hv);
   const amp=this.lvl*Math.sqrt(this.lvl)*(.72+.28*w0),l=Math.tanh((sl*1.1+sub*.55)*drive)*amp*.2,r=Math.tanh((sr*1.1+sub*.55)*drive)*amp*.2;
   this.dcL=l-this.dcxL+hpC*this.dcL;this.dcxL=l;this.dcR=r-this.dcxR+hpC*this.dcR;this.dcxR=r;
   const [cl,cr]=this.charSample(),cg=this.lvl*Math.sqrt(this.lvl)*.46;L[i]=this.dcL+cl*cg;if(R!==L)R[i]=this.dcR+cr*cg}
  return true}}
registerProcessor('bd-monad',M);`;
{/* V2's stones mapped to Ascension's realms (0 Dream .. 13 Sand, Dragon = 12) */
  const RLM={dream:0,nature:1,wet:2,breath:3,celestial:4,universe:4,magnetism:5,blood:6,animal:6,freeze:9,lust:10,heat:12,dragon:12,magic:11,sand:13,wyrm:7};
  let node=null,boot=null;const realm=()=>RLM[typeof ENV==='string'?ENV:(ENV&&ENV.id)]??0;
  const make=()=>boot||(boot=A.ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([MONW],{type:'application/javascript'}))).then(()=>{node=new AudioWorkletNode(A.ctx,'bd-monad',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2]});const g=gn(A.ctx,MONAD_TRIM);trimG=g;node.connect(g);g.connect(MB('monBus'));g.connect(A.verb);return node}));
  const MONAD_TRIM=.6,MONAD_HEAVY=.85;/* the full Monad sits at about 0.075 RMS, loud enough to be felt, under the ceiling */
  /* heavier and grainier, except while the Umbra journey drives it: Umbra plays as made */
  let trimG=null;const umb=()=>!!(window.UMBRAJ&&UMBRAJ.mon);
  let iv=null;const drive=()=>{if(!node)return;const r=window.REVV||0,hv=umb()?0:1;node.port.postMessage({rev:r,root:hBase(),realm:realm(),heavy:hv});if(trimG)trimG.gain.setTargetAtTime(hv?MONAD_HEAVY:MONAD_TRIM,A.ctx.currentTime,.1);if(!r&&!REV){clearInterval(iv);iv=null}};
  const start0=revStart;revStart=function(){const was=!!REV;start0.apply(this,arguments);if(!REV||was||!A.ctx||!A.ctx.audioWorklet)return;
    make().then(()=>{drive();if(!iv)iv=setInterval(drive,50)}).catch(()=>{})};
  /* the stage tones and stage bells are no longer struck: the voice carries the rise */
  revTick=function(){if(!REV)return;const el=(performance.now()-REV.t0)/1000,st=Math.min(4,Math.floor(el/1.8)),R=Math.min(1,el/9);window.REVV=R;pluck=Math.max(pluck,.35+R);
    if(st>REV.st){REV.st=st;$('#monP').textContent=STAGES[st];say(`monad · ${STAGES[st]} · the number ${[1,2,3,4,10][st]}`)}$('#monN').textContent=Math.round(R*100)};
  window.MONADV={get node(){return node},realm}}

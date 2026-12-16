/* Black Dragon · 04-board.js: tunings, reset and volume, the mixer, sessions, dice, the sand plate, the Proof screen, video, silence, the audio readout.
   A plain script, loaded after 03-rituals.js; every file shares one global scope (see js/README.md). */

/* ================= tunings, as in Black Dragon 01 ================= */
const PHI=(1+Math.sqrt(5))/2,fold=x=>{while(x>=2)x/=2;while(x<1)x*=2;return x};
const TUN=[['by state',null],['pythagorean',[1,9/8,81/64,3/2,27/16]],['tetractys',[1,4/3,3/2]],['overtones',[1,9/8,5/4,11/8,3/2,13/8,7/4,15/8]],['siamese 7',[0,1,2,3,4,5,6].map(k=>Math.pow(2,k/7))],
  ['hirajoshi',[1,9/8,6/5,3/2,8/5]],['phi spiral',[0,1,2,3,4].map(k=>fold(Math.pow(PHI,k))).sort((a,b)=>a-b)],['timaeus',[1,9/8,81/64,4/3,3/2,27/16,243/128]],['miyako-bushi',[1,16/15,4/3,3/2,8/5]]];
/* the keys start on the pythagorean scale */
/* three modes for the realms (2026-11-27), at the end so saved sessions keep their tuning numbers */
TUN.push(['locrian',[1,16/15,6/5,4/3,64/45,8/5,9/5]],['phrygian',[1,16/15,6/5,4/3,3/2,8/5,9/5]],['minor pentatonic',[1,6/5,4/3,3/2,9/5]]);
/* four more for the stones (2026-11-28), again at the end */
TUN.push(['just major',[1,9/8,5/4,3/2,5/3]],['lydian',[1,9/8,5/4,45/32,3/2,5/3,15/8]],['dorian',[1,9/8,6/5,4/3,3/2,5/3,9/5]],['double harmonic',[1,16/15,5/4,4/3,3/2,8/5,15/8]]);
const DEFTUN=Math.max(0,TUN.findIndex(t=>t[0]==='pythagorean'));let tun=DEFTUN;
/* the one scale everything tonal plays in: the keys' scale when one is chosen (a stone sets its own), else the state's.
   Stone pads, grooves and magic chords read it too, so they agree with the keys */
function curScale(){return (TUN[tun]&&TUN[tun][1])||STATES[S.state].scale}
{const d0=degFreq;degFreq=i=>{const sc=TUN[tun][1];if(!sc)return d0(i);const n=sc.length;let base=S.fc*2;while(base<150)base*=2;while(base>330)base/=2;return base*sc[((i%n)+n)%n]*Math.pow(2,Math.floor(i/n))}}
/* the scale the keys play: chosen in step 4 of the instruments page */
function setTun(i){tun=clamp(i|0,0,TUN.length-1);const v=$('#vox');if(v&&v._sync)v._sync();say('scale · '+TUN[tun][0])}

/* ================= reset and volume ================= */
const DEF={...S,layers:{}};
function resetAll(){
  stopRun(true);revStop();if(possess)$('#bPossess').click();if(desc)stopDescent();if(silenced)silence(false);
  if(A.ctx){const t=A.ctx.currentTime;Object.keys(held).forEach(k=>{const h=held[k];holdP(h.g.gain,t);h.g.gain.setTargetAtTime(0,t,.05);h.os.forEach(o=>{try{o.stop(t+.4)}catch(_){}});delete held[k]});$$('.key.on').forEach(k=>k.classList.remove('on'))}
  if(ENV)setEnv(null);clearLayers();const vol=S.vol;Object.assign(S,DEF,{layers:{},vol});window.VMODE=null;FORGED=null;$('#seal').setAttribute('points','');$('#sealDot').setAttribute('opacity',0);
  setState(STATES.findIndex(x=>x.id==='hypnagogia'));tun=DEFTUN;kOct=0;kVel=1;if(window.CHORDS){CHORDS.mode=0;CHORDS.set('bass',false);CHORDS.set('spread',0);CHORDS.set('strum',0)}setVoice(window.DEFVOICE||0);$$('.tn').forEach((x,i)=>x.classList.toggle('on',!i));paintKnobs();applyAll();
  $('#bBreath').classList.toggle('on',S.breath);$('#bTide').classList.toggle('on',S.tide);$('#bPresets').textContent='presets';paintHeal();DR.forEach(d=>$('#'+d).hidden=true);say('reset · the board is back to its starting places')}
$('#bReset').onclick=resetAll;
const volIn=$('#vol');volIn.value=S.vol;volIn.addEventListener('input',()=>{S.vol=+volIn.value;if(knobEls.vol)knobEls.vol.style.setProperty('--v',S.vol);if(A.ctx&&!silenced)A.vol.gain.setTargetAtTime(S.vol,A.ctx.currentTime,.03);say('volume · '+Math.round(S.vol*100))});
{const f=paintKnobs;paintKnobs=()=>{f();volIn.value=S.vol}}
$('#knobs').addEventListener('pointermove',()=>{volIn.value=S.vol});
{const f=paintBank;paintBank=()=>{f();paintHeal()}}

/* ================= phones: no text selection or callout on the keys, and keep the screen awake ================= */
['touchstart','contextmenu','selectstart'].forEach(ev=>{['#keys','#monad','#stones','#pads','#tabs','#knobs'].forEach(q=>$(q).addEventListener(ev,e=>{if(ev!=='touchstart'||q==='#keys'||q==='#monad')e.preventDefault()},{passive:false}))});
let wake=null;const keepAwake=()=>{if(navigator.wakeLock&&!wake&&!document.hidden)navigator.wakeLock.request('screen').then(w=>{wake=w;w.addEventListener('release',()=>{wake=null})}).catch(()=>{})};
addEventListener('pointerdown',keepAwake);document.addEventListener('visibilitychange',keepAwake);

buildHeal();buildAllProgs();buildRites();buildForge();

/* header: the action buttons share a row with the sounding-now strip so the readout line has room */
{const row=document.createElement('div');row.id='row2';$('#live').before(row);row.append($('#live'));const acts=document.createElement('div');acts.className='acts';
  ['bFilm','bPossess','bDescent','bTide','bBreath','bRec','bSave','bLoad','fLoad','bHide'].forEach(id=>{const x=$('#'+id);if(x)acts.append(x)});row.append(acts)}

/* ================= THE MIXER: five faders with level lights, as in Black Dragon 01 ================= */
/* the keys sit about 4 dB under the songs at the middle of their level (.3 on the voice bus, KTRIM 1.02 on the Ascension key engine) */
const MXB=[['keys','vBus',.3],['world','bankBus',1.3],['tones','toneBus',1],['monad','monBus',1],['rites','riteBus',1]],MXA={};
function applyMix(){if(!A.ctx)return;MXB.forEach(([k,b,base])=>{if(k==='monad'||k==='rites')MB(b);A[b].gain.setTargetAtTime(base*MIX[k]*2,A.ctx.currentTime,.04)})}
{const d=document.createElement('div');d.className='jelly drawer';d.id='mixer';d.hidden=true;$('#forge').after(d);DR.push('mixer');
  d.innerHTML='<button class="pill dclose">close</button><h3>Mixer</h3><p class="vh">Five faders. Keys are what you play; world is every stone and bank sound; tones are the beat and the healing table; then the Monad and the rites. The middle is the normal level.</p>'
    +MXB.map(([k])=>`<label class="mrow"><span>${k}</span><input type="range" min="0" max="1" step=".01" value="${MIX[k]}" data-k="${k}" aria-label="${k} level"><div class="meter"><i data-m="${k}"></i></div></label>`).join('')
    +'<button class="vb" id="mxReset" style="margin-top:12px">all faders to the middle</button>';
  d.querySelector('.dclose').onclick=()=>{d.hidden=true};
  d.addEventListener('input',e=>{const k=e.target.dataset.k;if(k){MIX[k]=+e.target.value;applyMix();say(`${k} · ${Math.round(MIX[k]*200)}`)}});
  d.querySelector('#mxReset').onclick=()=>{MXB.forEach(([k])=>{MIX[k]=.5;d.querySelector(`input[data-k=${k}]`).value=.5});applyMix();say('mixer · all faders to the middle')};
  const b=document.createElement('button');b.className='pill';b.id='bMixer';b.textContent='mixer';$('.rside').insertBefore(b,$('#bPresets'));b.onclick=e=>{e.stopPropagation();openDr('mixer')};
  const buf=new Uint8Array(256);
  setInterval(()=>{if(d.hidden||!A.ctx)return;MXB.forEach(([k,bn])=>{if(!A[bn])return;if(!MXA[k]){MXA[k]=A.ctx.createAnalyser();MXA[k].fftSize=256;A[bn].connect(MXA[k])}
    MXA[k].getByteTimeDomainData(buf);let p=0;for(const v of buf)p=Math.max(p,Math.abs(v-128));d.querySelector(`i[data-m=${k}]`).style.width=Math.min(100,p/128*160)+'%'})},90)}

/* ================= sessions: one shape for files and for the three save slots ================= */
function snapshot(){return JSON.parse(JSON.stringify({...S,black_dragon:2,saved:new Date().toISOString(),state:STATES[S.state].id,voiceName:VOICES[S.voice],tun,recipe,mix:MIX}))}
function applySession(d){
  if(!d||d.black_dragon!==2)throw new Error('not a session');stopRun(true);
  for(const k of Object.keys(S))if(k in d&&typeof d[k]===typeof S[k])S[k]=d[k];if(!S.layers||typeof S.layers!=='object')S.layers={};
  if(d.voiceName&&VOICES.includes(d.voiceName))S.voice=VOICES.indexOf(d.voiceName);S.voice=clamp(S.voice|0,0,VOX.length-1);S.beat=clamp(S.beat,.5,40);
  /* a file or a link can't open past the dials' own range (2026-11-28) */['vol','echo','att','rel','speed','twist','mirrors','warp','hue','split','grain','lens','tone','body','air','close','space','vision','veil','trails'].forEach(k=>{if(typeof S[k]==='number')S[k]=clamp(isFinite(S[k])?S[k]:0,0,1)});if(typeof S.fc==='number')S.fc=clamp(isFinite(S.fc)?S.fc:136.1,20,1000);for(const k in S.layers){const v=+S.layers[k];if(!isFinite(v)||!Object.hasOwn(BK,k))delete S.layers[k];else S.layers[k]=clamp(v,0,1)}
  if(d.mix)Object.keys(MIX).forEach(k=>{if(typeof d.mix[k]==='number'&&isFinite(d.mix[k]))MIX[k]=clamp(d.mix[k],0,1)});if(!['binaural','monaural','isochronic'].includes(S.mode))S.mode='binaural';if(Number.isInteger(d.tun)&&TUN[d.tun])tun=d.tun;if(Number.isInteger(d.recipe)&&RECIPES[d.recipe])recipe=d.recipe;
  const i=STATES.findIndex(s=>s.id===d.state);setState(i<0?0:i,true);paintKnobs();if(A.ctx)bankSync();else paintBank();setEnv(S.env||null,false);setVoice(S.voice);
  $('#bBreath').classList.toggle('on',S.breath);$('#bTide').classList.toggle('on',S.tide);$$('.tn').forEach((x,j)=>x.classList.toggle('on',j===tun));
  $$('#mixer input').forEach(x=>{x.value=MIX[x.dataset.k]});applyMix();buildHeal()}
$('#bSave').onclick=()=>save(new Blob([JSON.stringify(snapshot(),null,1)],{type:'application/json'}),'black-dragon-'+stamp()+'.dragon');
function readSession(f){f.text().then(t=>{applySession(JSON.parse(t));say('session loaded')}).catch(()=>say('that file is not a black dragon session. choose a .dragon file'))}
$('#fLoad').onchange=e=>{if(e.target.files[0])readSession(e.target.files[0]);e.target.value=''};
/* share the board by link: the whole board (state, beat, carrier, stone and its sounds, mix, voice, visualizer) packed
   and compressed into the address after the #. Nothing is sent anywhere; the link carries it all. */
{const b64=b=>{let t='';for(let i=0;i<b.length;i++)t+=String.fromCharCode(b[i]);return btoa(t).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'')},
    unb64=t=>Uint8Array.from(atob(t.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0)),
    pipe=async(bytes,T)=>new Uint8Array(await new Response(new Blob([bytes]).stream().pipeThrough(T)).arrayBuffer());
  const pack=async o=>{const raw=new TextEncoder().encode(JSON.stringify(o));return window.CompressionStream?'z'+b64(await pipe(raw,new CompressionStream('deflate-raw'))):'j'+b64(raw)};
  const unpack=async t=>{const raw=unb64(t.slice(1));return JSON.parse(new TextDecoder().decode(t[0]==='z'?await pipe(raw,new DecompressionStream('deflate-raw')):raw))};
  const btn=document.createElement('button');btn.className='pill';btn.id='bShare';btn.textContent='share link';
  btn.title='Copy a link that opens this exact board: state, beat, carrier, stone, mix, voice and visualizer';$('#bSave').after(btn);
  btn.onclick=async e=>{e.stopPropagation();const o=snapshot();delete o.saved;o.film=film;const url=location.href.split('#')[0]+'#b='+await pack(o);history.replaceState(null,'',url);
    try{await navigator.clipboard.writeText(url);say('link copied · it opens this board as it is now')}catch(_){say('the link is in the address bar · copy it from there')}};
  if(location.hash.startsWith('#b='))unpack(location.hash.slice(3)).then(d=>{applySession(d);if(Number.isInteger(d.film)&&FILMS[d.film])window.SHAREFILM=d.film;say('board opened from a link')}).catch(()=>say('that link could not be read'))}
let SLOTS=[null,null,null];try{const v=JSON.parse(localStorage.getItem('bd2-slots'));if(Array.isArray(v))SLOTS=[0,1,2].map(i=>v[i]||null)}catch(_){}
{const acts=$('.acts'),names=['I','II','III'];
  names.slice().reverse().forEach(nm=>{const i=names.indexOf(nm),b=document.createElement('button');b.className='pill slot';b.textContent=nm;b.title='Save slot '+nm+'. Press an empty slot to store the whole board; press a lit one to return to it; hold to store over it.';acts.insertBefore(b,acts.firstChild);
    let tm=null,held=false;const store=()=>{SLOTS[i]=snapshot();try{localStorage.setItem('bd2-slots',JSON.stringify(SLOTS))}catch(_){}paint();say('saved to slot '+nm)};
    b.addEventListener('pointerdown',()=>{held=false;tm=setTimeout(()=>{held=true;store()},650)});
    b.addEventListener('pointerup',()=>{clearTimeout(tm);if(held)return;if(SLOTS[i]){try{applySession(SLOTS[i]);say('slot '+nm+' recalled')}catch(_){say('slot '+nm+' could not be read')}}else store()});
    b.addEventListener('pointerleave',()=>clearTimeout(tm))});
  function paint(){[...acts.querySelectorAll('.slot')].forEach(b=>b.classList.toggle('on',!!SLOTS[names.indexOf(b.textContent)]))}paint()}

/* ================= journey lengths, dice and freeze ================= */
{const el=$('#trance'),box=document.createElement('div');box.innerHTML='<h4>Journey</h4><p class="vh">A slow glide from alert beta down to deep delta, as in Black Dragon 01.</p><div class="vg">'+[15,30,45].map(m=>`<button class="vb jr" data-m="${m}">${m} minutes</button>`).join('')+'<button class="vb" id="jrStop">stop the journey</button></div>';
  el.querySelector('.vh').after(box);box.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();if(b.id==='jrStop'){stopDescent();say('journey stopped');return}
    stopRun(true);S.beat=18;paintDial();applyBeat();desc={t0:performance.now(),from:18,to:1.5,dur:+b.dataset.m*60e3};$('#bDescent').classList.add('on');el.hidden=true;say(`journey · ${b.dataset.m} minutes · beta to delta`)})}
{const kt=$('.ktabs'),mk=(id,txt,title)=>{const b=document.createElement('button');b.className='pill mini';b.id=id;b.textContent=txt;b.title=title;kt.append(b);return b};
  mk('bDice','dice','Throw the vision dials and the picture behind them').onclick=()=>{const r=(a,b)=>+(a+Math.random()*(b-a)).toFixed(2);
    /* the picture is thrown too, unless your own video is playing */
    if(!($('#bOwn')&&$('#bOwn').classList.contains('on'))&&FILMS.length>1){let n=film;while(n===film)n=Math.random()*FILMS.length|0;setFilm(n)}Object.assign(S,{vision:r(.3,1),trails:r(0,.8),twist:r(0,.6),mirrors:Math.random()<.5?0:r(.1,.9),warp:r(0,.6),hue:Math.random()<.5?0:r(0,1),split:r(.1,.8),speed:r(.15,.8),lens:r(.3,.75)});S.rot=S.vision;
    window.VMODE=Math.random()*6|0;paintKnobs();applyAll();say('dice · the vision and its picture are thrown')};
  const fz=mk('bFreeze','freeze','Hold the vision still');fz.onclick=()=>{window.FREEZE=!window.FREEZE;fz.classList.toggle('on',!!window.FREEZE);say(window.FREEZE?'freeze · the vision is held':'freeze off')}}

/* ================= the sand plate: cymatics in real grains, inside the centre dial =================
   Rebuilt from Black Dragon 01's great screen. In 1787 Ernst Chladni bowed sand-strewn plates: the sand leaps where the
   plate moves and comes to rest on the lines that stay still. Here every grain is its own body. The tone you hear (the key
   you just played, else the strongest tone on the measured channel) chooses the figure; loudness shakes the grains, a note
   kicks them into the air, silence lets them lie. Four plates, five tone recipes and fifteen visions, as on 01. */
let TAP=null;const SL=new Float32Array(2048),SR=new Float32Array(2048);
function sigilTap(){if(TAP)return TAP;if(!A.ctx||!A.toneBus)return null;
  const sp=A.ctx.createChannelSplitter(2),l=A.ctx.createAnalyser(),r=A.ctx.createAnalyser();l.fftSize=r.fftSize=2048;A.toneBus.connect(sp);sp.connect(l,0);sp.connect(r,1);return TAP={l,r}}
{const c=$('#cym'),bar=$('#cymBar');
  const gl=c.getContext('webgl',{alpha:true,premultipliedAlpha:true,antialias:false,preserveDrawingBuffer:true})||NOGL();
  const SHP=['square','circle','hexagram','quasicrystal'],TONES=['pure','glass','choir','bowl','tetractys'],TH=[1,3,3,4,4],
    VISN=['plate','spiral','tunnel','kaleido','echo','hypnodisc','mandala','vortex','liquid','hyperspace','lotus','fractal','womb mandala','heptagram','kaen'],
    TM=[[0,1,2,3,4,5,6,7],[0,2,4,6,8,10,12,14],[0,1,1,2,3,3,4,5],[0,2,4,6,9,12,15,19],[0,1,2,3,5,7,8,11]],
    TN=[[0,1,2,3,4,5,6,7],[0,2,4,6,8,10,12,14],[0,0,1,1,2,2,3,3],[0,1,3,4,6,8,10,12],[0,1,1,2,3,4,4,6]],
    NAGA=['Ananta','Vasuki','Takshaka','Mucalinda','Virupaksha','Karkotaka','Shesha','Upananda','Nanda','Airavata','Padma','Mahapadma','Shankha','Kulika'];
  const PI=Math.PI,TAU=PI*2,N=MOBILE?9000:26000,G=MOBILE?128:160,E=1.3,SQ=.7071;
  let on=false,big=false,shape=1,tone=0,vis=0,mode=null,hz=0,keyHz=0,keyT=0,kick=0,reading=null,keep=false,lastF=0,tint=[1,.7,.33],lastTint=0,T=0,sharp=27,
    cBeat=0,cLvl=0,cRev=0,cZ=1,grid=null;
  const pos=new Float32Array(N*2),seed=new Float32Array(N);
  const scatter=i=>{if(shape===0&&vis===0){pos[i*2]=(Math.random()*2-1)*SQ;pos[i*2+1]=(Math.random()*2-1)*SQ}else{const r=Math.sqrt(Math.random()),a=Math.random()*TAU;pos[i*2]=r*Math.cos(a);pos[i*2+1]=r*Math.sin(a)}};
  for(let i=0;i<N;i++){seed[i]=Math.random();const r=Math.sqrt(Math.random()),a=Math.random()*TAU;pos[i*2]=r*Math.cos(a);pos[i*2+1]=r*Math.sin(a)}
  const b=document.createElement('button');b.className='pill';b.id='bScope';b.textContent='cymatics';
  b.title='Sand on a plate inside the Monad. The tone you hear gathers the grains into its figure; a note kicks them into the air.';$('#bTone').before(b);
  bar.innerHTML='<span id="cymRead"></span><button id="cymShape" title="Change the plate"></button><span class="cymV"><button id="cymVp" title="Previous vision">‹</button><button id="cymVis" title="Change the vision"></button><button id="cymVn" title="Next vision">›</button></span><button id="cymTone" title="Change the tone recipe"></button><button id="cymBig" title="Lift the plate out of the dial, or set it back"></button><button id="cymKeep" title="Save this figure as an image">keep</button><button id="cymX" title="Close cymatics">close</button>';
  const rd=$('#cymRead'),bShape=$('#cymShape'),bVis=$('#cymVis'),bTone=$('#cymTone'),bBig=$('#cymBig');
  /* three ways to watch the sound, as the pearl of Black Dragon 01 had: the sand, a ring of the spectrum, and the scribble
     the two ears draw against each other (left across, right up). The ring and the scribble read the whole mix. */
  const VIEWS=['sand','ring','scribble'],bView=document.createElement('button');bView.id='cymView';bView.title='Sand, the ring of the spectrum, or the scribble of the two ears';rd.after(bView);const bCol=document.createElement('button');bCol.id='cymCol';bCol.title='Colour the sand from the film that is playing, or keep it white';bView.after(bCol);
  let view=0,an2=null,lv2=new Float32Array(72),pk2=.05;const c2=document.createElement('canvas');c2.id='cym2';c2.hidden=true;const x2=c2.getContext('2d'),
    tl2=new Float32Array(2048),tr2=new Float32Array(2048),fd2=new Float32Array(1024);
  const ans2=()=>{if(an2||!A.ctx||!A.out)return an2;const sp=A.ctx.createChannelSplitter(2),l=A.ctx.createAnalyser(),r=A.ctx.createAnalyser();l.fftSize=r.fftSize=2048;l.smoothingTimeConstant=.7;A.out.connect(sp);sp.connect(l,0);sp.connect(r,1);return an2={l,r}};
  const draw2=dt=>{const W=c2.width;if(!W)return;const a=ans2(),tc=k=>`rgba(${Math.round(tint[0]*255)},${Math.round(tint[1]*255)},${Math.round(tint[2]*255)},${k})`;
    x2.setTransform(1,0,0,1,0,0);x2.save();x2.beginPath();x2.arc(W/2,W/2,W/2,0,TAU);x2.clip();
    if(view===1){x2.clearRect(0,0,W,W);x2.translate(W/2,W/2);if(a){a.l.getFloatFrequencyData(fd2)}const sr=A.ctx?A.ctx.sampleRate:48000,r1=W*.19;
      x2.beginPath();x2.arc(0,0,r1*.94,0,TAU);x2.strokeStyle=tc(.35);x2.lineWidth=W*.004;x2.stroke();x2.lineCap='round';x2.lineWidth=W*.013;x2.shadowColor=tc(.8);x2.shadowBlur=W*.02;
      for(let i=0;i<72;i++){const f=40*Math.pow(200,i/72),b=Math.min(1023,Math.round(f/(sr/2)*1024)),v=a?clamp((fd2[b]+96)/66,0,1):0;lv2[i]=Math.max(v,lv2[i]-dt*1.4);const u=lv2[i],an=i/72*TAU-PI/2,r2=r1+W*(.015+u*.27);
        x2.beginPath();x2.moveTo(Math.cos(an)*r1,Math.sin(an)*r1);x2.lineTo(Math.cos(an)*r2,Math.sin(an)*r2);x2.strokeStyle=u>.6?`rgba(255,240,236,${.55+u*.4})`:tc(.45+u*.55);x2.stroke()}}
    else{x2.globalCompositeOperation='destination-out';x2.fillStyle='rgba(0,0,0,.22)';x2.fillRect(0,0,W,W);x2.globalCompositeOperation='lighter';
      if(a){a.l.getFloatTimeDomainData(tl2);a.r.getFloatTimeDomainData(tr2);let m=0;for(let i=0;i<2048;i++)m=Math.max(m,Math.abs(tl2[i]),Math.abs(tr2[i]));pk2=Math.max(m,pk2*Math.exp(-dt*.8),.02);
        const g=W*.34/pk2;x2.translate(W/2,W/2);x2.rotate(-PI/4);x2.beginPath();for(let i=0;i<2048;i+=2){const x=tl2[i]*g,y=-tr2[i]*g;i?x2.lineTo(x,y):x2.moveTo(x,y)}
        x2.strokeStyle=tc(.85);x2.lineWidth=Math.max(1,W/260);x2.shadowColor=tc(.9);x2.shadowBlur=W*.015;x2.stroke()}}
    x2.restore()};
  const setView=v=>{view=v;c.style.opacity=view?0:1;c2.hidden=!on||!view;x2.setTransform(1,0,0,1,0,0);x2.clearRect(0,0,c2.width,c2.height);label();say('cymatics · '+['the sand','the ring of the spectrum','the scribble of the two ears'][view])};
  bView.onclick=()=>setView((view+1)%3);
  bCol.onclick=()=>{vm=vm?0:1;label();say(vm?'the sand takes the colours of the film':'the sand is white')};
  /* the grains are drawn as points */
  let P=null,U={},bufP=null,VT=null,vidT=0,vm=1,vmNow=0;
  /* the sand takes its colour from the picture that is playing: the screen is shrunk to a 32 by 32 map a few times a second
     and each grain wears the colour beneath it, the map turning and rippling slowly so the colour undulates */
  const vsC=document.createElement('canvas');vsC.width=vsC.height=32;const vsX=vsC.getContext('2d',{willReadFrequently:false});
  if(gl){const sh=(t,s)=>{const o=gl.createShader(t);gl.shaderSource(o,s);gl.compileShader(o);if(!gl.getShaderParameter(o,gl.COMPILE_STATUS))console.error(gl.getShaderInfoLog(o));return o};
    P=gl.createProgram();
    gl.attachShader(P,sh(gl.VERTEX_SHADER,`attribute vec2 p;attribute float s;uniform float uSize,uT,uKick;uniform vec3 uTint;varying vec3 vC;varying vec2 vP;
void main(){gl_Position=vec4(p.x*.985,-p.y*.985,0.,1.);vP=p;float h=fract(s*7.13);
  vec3 sand=mix(vec3(1.),vec3(.93,.95,1.),h)+uTint*0.;
  float br=.72+.28*fract(s*13.7);float tw=step(.955,s)*pow(.5+.5*sin(uT*(2.+h*7.)+h*80.),8.)*1.8;
  vC=sand*(br+tw+uKick*.35);gl_PointSize=uSize*(.75+.65*fract(s*5.3));}`));
    gl.attachShader(P,sh(gl.FRAGMENT_SHADER,`precision mediump float;varying vec3 vC;varying vec2 vP;uniform sampler2D uVid;uniform float uVm,uTf;
void main(){vec2 q=gl_PointCoord-.5;float d=length(q),a=smoothstep(.5,.3,d);float lit=1.-.12*smoothstep(0.,.55,length(q+vec2(.13,.13)));
  float an=uTf*.05+.35*sin(uTf*.13+length(vP)*3.);vec2 w=mat2(cos(an),-sin(an),sin(an),cos(an))*vP*.82;w+=.07*vec2(sin(uTf*.31+vP.y*4.),cos(uTf*.27+vP.x*4.));
  vec3 f=texture2D(uVid,clamp(w*.5+.5,0.,1.)).rgb;float mc=max(max(f.r,f.g),f.b);vec3 hue=f/max(mc,.02);hue=mix(vec3(1.),hue,smoothstep(.04,.18,mc));vec3 col=mix(vec3(1.),hue,uVm);
  gl_FragColor=vec4(vC*col*lit*a,a);}`));
    gl.linkProgram(P);gl.useProgram(P);
    const bs=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bs);gl.bufferData(gl.ARRAY_BUFFER,seed,gl.STATIC_DRAW);const ls=gl.getAttribLocation(P,'s');gl.enableVertexAttribArray(ls);gl.vertexAttribPointer(ls,1,gl.FLOAT,false,0,0);
    bufP=gl.createBuffer();gl.bindBuffer(gl.ARRAY_BUFFER,bufP);gl.bufferData(gl.ARRAY_BUFFER,pos,gl.DYNAMIC_DRAW);const lp=gl.getAttribLocation(P,'p');gl.enableVertexAttribArray(lp);gl.vertexAttribPointer(lp,2,gl.FLOAT,false,0,0);
    ['uSize','uT','uKick','uTint','uVid','uVm','uTf'].forEach(n=>U[n]=gl.getUniformLocation(P,n));
    VT=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,VT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1,1,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array([255,255,255,255]));
    [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T].forEach(k=>gl.texParameteri(gl.TEXTURE_2D,k,gl.CLAMP_TO_EDGE));gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,gl.LINEAR);gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE_MINUS_SRC_ALPHA)}
  /* Bessel functions of the first kind, tabled once per order: the round plate's rings */
  const JT={},JDX=.04,JLEN=3600;
  const besT=n=>{if(JT[n])return JT[n];const a=new Float32Array(JLEN);for(let i=0;i<JLEN;i++){const x=i*JDX;let s=0;for(let k=0;k<48;k++){const t=(k+.5)*PI/48;s+=Math.cos(n*t-x*Math.sin(t))}a[i]=s/48}return JT[n]=a};
  const besJ=(tb,x)=>{const f=x/JDX,i=f|0;if(i>=JLEN-1)return 0;return tb[i]+(tb[i+1]-tb[i])*(f-i)};
  const qOf=n=>clamp(Math.round(n)+4,5,12);
  const plateCPU=(x,y,m,n)=>{if(shape===0){const u=x*.5+.5,v=y*.5+.5;return Math.cos(n*PI*u)*Math.cos(m*PI*v)-Math.cos(m*PI*u)*Math.cos(n*PI*v)}
    if(shape===1){const r=Math.hypot(x,y),xx=(m+.5*n+.25)*PI*.9*r;return besJ(besT(n),xx)*Math.cos(n*Math.atan2(y,x))*Math.max(1,Math.sqrt(xx*1.57))*1.25}
    if(shape===2){let s=0;for(let i=0;i<3;i++){const an=i*PI/3,dx=Math.cos(an),dy=Math.sin(an);s+=Math.cos(m*PI*(x*dx+y*dy))-Math.cos(n*PI*(-x*dy+y*dx)*.866)}return s/3}
    const Q=qOf(n);let s=0;for(let i=0;i<Q;i++){const an=i*PI/Q;s+=Math.cos(m*PI*.7*(x*Math.cos(an)+y*Math.sin(an)))}return s/(Q*.5)};
  /* the plate's motion, laid on a grid whenever the figure changes; the grains read it as they move */
  const build=()=>{if(!mode){grid=null;return}const [m,n]=mode,H=shape===1?Math.min(TH[tone],3):TH[tone];grid=grid||new Float32Array(G*G);let tot=0;const hs=[];
    for(let h=0;h<H;h++){let w=Math.pow(.6,h);if(tone===1)w/=1+h*.3;tot+=w;hs.push([m+TM[tone][h]*(shape===3?.5:1),n+(shape===1||shape===3?0:TN[tone][h]),w])}
    for(let j=0;j<G;j++){const y=(j/(G-1)*2-1)*E;for(let i=0;i<G;i++){const x=(i/(G-1)*2-1)*E;let s=0;for(let h=0;h<H;h++)s+=hs[h][2]*plateCPU(x,y,hs[h][0],hs[h][1]);grid[j*G+i]=s/tot}}
    sharp=30-21*Math.min(1,H/8)};
  const samp=(x,y)=>{let u=x/E*.5+.5,v=y/E*.5+.5;u-=Math.floor(u*.5)*2;if(u>1)u=2-u;v-=Math.floor(v*.5)*2;if(v>1)v=2-v;
    const fx=u*(G-1),fy=v*(G-1);let ix=fx|0,iy=fy|0;if(ix>G-2)ix=G-2;if(iy>G-2)iy=G-2;const ax=fx-ix,ay=fy-iy,k=iy*G+ix;
    const a=grid[k],b2=grid[k+1],c2=grid[k+G],d=grid[k+G+1];return a+(b2-a)*ax+(c2-a+(a-b2-c2+d)*ax)*ay};
  const HX=new Float32Array(7),HY=new Float32Array(7);let par=0;const fr=x=>x-Math.floor(x),md=(x,m)=>x-Math.floor(x/m)*m,SEG=6,SPD=.25;
  const segD=(px,py,ax,ay,bx,by)=>{const vx=bx-ax,vy=by-ay,wx=px-ax,wy=py-ay,h=clamp((wx*vx+wy*vy)/(vx*vx+vy*vy),0,1);return Math.hypot(wx-vx*h,wy-vy*h)};
  /* the field a grain feels at a place: 01's fifteen visions, each a way of folding the plate */
  const F=(x,y)=>{if(!grid)return 0;const t=T;let px=x*cZ,py=y*cZ;const sc=1/(1+.03*cBeat+cLvl*.03+cRev*.05*Math.sin(t*7));px*=sc;py*=sc;
    let r=Math.hypot(px,py),a=Math.atan2(py,px);
    if(cRev>.75){const sg=TAU/(6+Math.floor(cRev*6));let aa=md(a+t*.2,sg);aa=Math.abs(aa-sg*.5);const k=Math.min(1,(cRev-.75)*4);px+=(r*Math.cos(aa)-px)*k;py+=(r*Math.sin(aa)-py)*k;a=Math.atan2(py,px)}
    let qx=px,qy=py,f;
    switch(vis){
      case 1:a+=r*3.2-t*.4;qx=r*Math.cos(a);qy=r*Math.sin(a);break;
      case 2:case 6:case 9:{if(vis===6){const sg=TAU/SEG;a=md(a,sg);a=Math.abs(a-sg*.5)}
        const lx=a/PI*SEG*.5,ly=vis===9?.35/(r+.02)+t*SPD*2:Math.log(r+1e-4)*1.1-t*SPD;qx=fr(lx)*2-1;qy=fr(ly)*2-1;break}
      case 3:{const sg=TAU/SEG;a=md(a+t*.05,sg);a=Math.abs(a-sg*.5);const k=1+.25*Math.sin(t*.2);qx=r*Math.cos(a)*k;qy=r*Math.sin(a)*k;break}
      case 7:a+=1.2*Math.sin(t*.3)/(r+.35);r+=.05*Math.sin(r*18-t*3);qx=r*Math.cos(a);qy=r*Math.sin(a);break;
      case 8:for(let i=0;i<3;i++){const dx=.26*Math.sin(qy*2.7+t*.7+i),dy=.26*Math.cos(qx*2.3-t*.6+i*1.7);qx+=dx;qy+=dy}break;
      case 10:{const k=SEG*.5,rr=r*(1+.35*Math.cos(SEG*a+t*.3))*1.2;qx=rr*Math.cos(a*k*.5);qy=rr*Math.sin(a*k*.5);break}
      case 11:for(let i=0;i<4;i++){qx=Math.abs(qx)-.45;qy=Math.abs(qy)-.35;const an=t*.07*SPD+i*.6,cs=Math.cos(an),sn=Math.sin(an),nx=(cs*qx-sn*qy)*1.25;qy=(sn*qx+cs*qy)*1.25;qx=nx}break;
      case 12:{const d=Math.max(Math.abs(px),Math.abs(py));if(r<.42){const sg=PI/4;let aa=md(a+t*.03,sg);aa=Math.abs(aa-sg*.5);const rr=r*(1+.35*Math.cos(8*a))*2.2;qx=rr*Math.cos(aa);qy=rr*Math.sin(aa)}
        else{const side=Math.abs(px)>Math.abs(py)?py/d:px/d;qx=(fr(d*4-t*.05)*2-1)*1.1;qy=side*1.65}break}
      case 13:{const sg=TAU/7;let aa=md(a+t*.04,sg);aa=Math.abs(aa-sg*.5);qx=r*Math.cos(aa)*1.35;qy=r*Math.sin(aa)*1.35;break}
      case 14:{const fx=px*2.2,fy=py*2.2-t*(.6+SPD),n1=.5+.25*Math.sin(fx*1.7+1.3*Math.sin(fy*1.3+t*.2))+.25*Math.sin(fy*2.1+fx*.7);qx=px*1.15+(n1-.5)*.55;qy=py*1.15-n1*.45;break}}
    if(vis===4){const c1=Math.cos(t*.1)*1.618,s1=Math.sin(t*.1)*1.618,c2=Math.cos(-t*.13)*2.618,s2=Math.sin(-t*.13)*2.618;
      f=(samp(qx,qy)*.6+samp(c1*qx-s1*qy,s1*qx+c1*qy)*.3+samp(c2*qx-s2*qy,s2*qx+c2*qy)*.2)/1.1}
    else f=samp(qx,qy);
    if(vis===5){const v=3*a/TAU+2.4*Math.log(r+1e-3)-t*.5;f=f*.4+(Math.abs(fr(v)-.5)*2-.5)*.9}
    else if(vis===13){let hp=1;for(let i=0;i<7;i++){const j=(i+3)%7,d=segD(px,py,HX[i],HY[i],HX[j],HY[j]);if(d<hp)hp=d}
      hp=Math.min(hp,Math.abs(r-.86));f=Math.min(Math.abs(f),hp*7)}
    return f};
  /* the figure a pitch rings: m²+n² rises with frequency, as on 01's plate */
  const modeFor=f=>{const Tq=(f<60?f*16:f)/18;let best=[2,1],be=1e9;for(let m=1;m<=14;m++)for(let n=(shape===0?1:0);n<m;n++){const e=Math.abs(m*m+n*n-Tq)+m*.001;if(e<be){be=e;best=[m,n]}}return best};
  const read=(m,n)=>{let fold=1,mirror=false,grp;
    if(shape===1){fold=n===0?0:2*n;grp=n===0?'D∞':'D'+fold}else if(shape===3){const Q=qOf(n);fold=Q%2?2*Q:Q;grp='D'+fold}
    else{const samp2=[];for(let ri=1;ri<=5;ri++)for(let ai=0;ai<72;ai++)samp2.push([ri/6*.9,ai/72*TAU]);
      const fv=(r,a)=>plateCPU(r*Math.cos(a),r*Math.sin(a),m,n),base=samp2.map(([r,a])=>fv(r,a)),e0=base.reduce((s,v)=>s+v*v,0)||1;
      for(let k=12;k>=2;k--){let cc=0;samp2.forEach(([r,a],i)=>cc+=base[i]*fv(r,a+TAU/k));if(Math.abs(cc)/e0>.97){fold=k;break}}
      let mc2=0;samp2.forEach(([r,a],i)=>mc2+=base[i]*fv(r,-a));mirror=Math.abs(mc2)/e0>.97;grp=(mirror?'D':'C')+fold}
    return{m,n,grp,name:NAGA[(m*5+n*3+shape*7+tone*11)%NAGA.length]}};
  const setHz=f=>{hz=f;const nm=modeFor(f);if(!mode||nm[0]!==mode[0]||nm[1]!==mode[1]){mode=nm;build();reading=read(nm[0],nm[1]);kick=Math.max(kick,.55)}};
  const rebuild=()=>{if(hz){mode=modeFor(hz);build();reading=read(mode[0],mode[1])}kick=1;label()};
  /* the strongest tone on the tone channel, measured from the Proof analyser */
  const fb=new Float32Array(16384);
  const measure=()=>{if(!A.ctx||!A.anL)return 0;A.anL.getFloatFrequencyData(fb);const bw=A.ctx.sampleRate/A.anL.fftSize,a=Math.round(30/bw),z=Math.round(2000/bw);let k=a;
    for(let i=a;i<=z;i++)if(fb[i]>fb[k])k=i;if(fb[k]<-75)return 0;const y0=fb[k-1],y1=fb[k],y2=fb[k+1],d=(y0-y2)/(2*(y0-2*y1+y2)||1);return(k+clamp(d,-.5,.5))*bw};
  /* a key played takes the plate at once and holds it a few seconds; then the measured tone takes it back */
  /* every key leaves its own sigil: the figure its pitch rings on the plate, drawn faint in the Monad's glass, blooming and
     fading over about two seconds. Each figure is drawn once and kept (at most twenty), and the glass only animates while
     a sigil is fading, so it costs nothing at rest. */
  const sg=document.createElement('canvas');sg.id='kSig';$('#monad').prepend(sg);const sx2=sg.getContext('2d'),SIGC=new Map(),live=[];let sgRun=false;
  const sigImg=(m,n)=>{const k=shape+':'+m+':'+n;if(SIGC.has(k)){const im=SIGC.get(k);SIGC.delete(k);SIGC.set(k,im);return im}
    const R0=128,o=document.createElement('canvas');o.width=o.height=R0;const x=o.getContext('2d'),id=x.createImageData(R0,R0),v=new Float32Array(R0*R0);let mx=1e-6;
    for(let j=0;j<R0;j++)for(let i=0;i<R0;i++){const px=i/(R0-1)*2-1,py=j/(R0-1)*2-1,r=px*px+py*py;const f=r>1?0:plateCPU(px,py,m,n);v[j*R0+i]=f;if(r<=1)mx=Math.max(mx,Math.abs(f))}
    for(let j=0;j<R0;j++)for(let i=0;i<R0;i++){const px=i/(R0-1)*2-1,py=j/(R0-1)*2-1,r=Math.sqrt(px*px+py*py);if(r>.98)continue;const a=1-clamp(Math.abs(v[j*R0+i])/mx/.11,0,1),q=(j*R0+i)*4;
      id.data[q]=id.data[q+1]=id.data[q+2]=255;id.data[q+3]=Math.round(255*a*a*(1-Math.pow(r,6)))}
    x.putImageData(id,0,0);SIGC.set(k,o);if(SIGC.size>20)SIGC.delete(SIGC.keys().next().value);return o};
  const sgDraw=()=>{const now=performance.now();for(let i=live.length-1;i>=0;i--)if(now-live[i].t>2400)live.splice(i,1);
    const W=sg.width;sx2.setTransform(1,0,0,1,0,0);sx2.globalCompositeOperation='source-over';sx2.clearRect(0,0,W,W);
    if(!live.length){sgRun=false;return}requestAnimationFrame(sgDraw);
    live.forEach(o=>{const age=(now-o.t)/1000,a=Math.min(1,age/.08)*Math.exp(-age*1.6)*o.g;sx2.save();sx2.translate(W/2,W/2);sx2.rotate(o.r+age*.12);const sc=W*(.98+age*.05);sx2.globalAlpha=a;sx2.drawImage(o.im,-sc/2,-sc/2,sc,sc);sx2.restore()});
    sx2.globalAlpha=1;sx2.globalCompositeOperation='source-atop';const m=/#?([0-9a-f]{6})/i.exec(window.ENVCOL||getComputedStyle(document.documentElement).getPropertyValue('--b')||'');
    sx2.fillStyle=m?'#'+m[1]:'#f2455c';sx2.fillRect(0,0,W,W);sx2.fillStyle='rgba(255,255,255,.3)';sx2.fillRect(0,0,W,W);sx2.globalCompositeOperation='source-over'};
  const keySig=(id,i,vel)=>{if(window.KSIG===false)return;const V=VOX[S.voice]||VOX[0],f=(KEYHZ[id]||degFreq(i))*Math.pow(2,V.oct||0);if(!(f>0))return;
    const r=$('#monad').getBoundingClientRect();if(r.width<40)return;const px=Math.min(320,Math.round(r.width*.76*Math.min(devicePixelRatio||1,2)));if(sg.width!==px)sg.width=sg.height=px;
    const [m,n]=modeFor(f);live.push({im:sigImg(m,n),t:performance.now(),g:.32+.25*Math.min(1,vel),r:Math.random()*.4-.2});if(live.length>5)live.shift();if(!sgRun){sgRun=true;requestAnimationFrame(sgDraw)}};
  /* called once per key press from the last hook on the keys (end of this file), so every voice reaches it, Ascension's too */
  window.CYMKEY=(id,i,vel=1)=>{try{keySig(id,i,vel)}catch(_){}if(!on||!A.ctx)return;const V=VOX[S.voice]||VOX[0],f=degFreq(i)*Math.pow(2,V.oct||0);if(!(f>0))return;
    keyHz=f;keyT=performance.now();kick=Math.max(kick,.6+.4*Math.min(1,vel));setHz(f);label()};
  const label=()=>{bShape.textContent='plate · '+SHP[shape];bVis.textContent=VISN[vis];bTone.textContent='tone · '+TONES[tone];bBig.textContent=big?(MOBILE?'set in dial':'set in the Monad'):'lift out';bView.textContent='view · '+VIEWS[view];bCol.textContent=vm?'colour · film':'colour · white';
    rd.textContent=!A.ctx?'the sand wakes with the sound':!reading?'waiting for a tone':`${hz.toFixed(1)} Hz · figure ${reading.m},${reading.n} · ${reading.grp} · ${reading.name}`};
  let box={x:0,y:0,s:0,v:false};
  const place=()=>{let cx,cy,s,v=true;
    if(big&&bar.parentElement!==document.body){document.body.append(bar);bar.classList.remove('dock')}
    if(big){cx=innerWidth/2;if(MOBILE){const top=12,bot=bar.getBoundingClientRect().top-8||innerHeight;cy=(top+bot)/2;s=Math.min(innerWidth*.96,bot-top)}else{s=Math.min(innerWidth*.8,innerHeight-236);cy=62+s/2}}
    else if(!MOBILE){/* on a computer the plate is set inside the Monad, and its controls wait in the panel beside the Proof */
      const d=$('#monad').getBoundingClientRect();v=d.width>40;cx=d.left+d.width/2;cy=d.top+d.height/2;s=d.width*.82;const dk=$('#cymDock');
      if(dk&&bar.parentElement!==dk){dk.append(bar);bar.classList.add('dock');bar.style.left=bar.style.top=''}
      else if(!dk&&bar.parentElement!==document.body){document.body.append(bar);bar.classList.remove('dock')}
      if(!dk){const bw=bar.offsetWidth,bh=bar.offsetHeight;bar.style.left=clamp(cx,bw/2+6,innerWidth-bw/2-6)+'px';bar.style.top=Math.max(4,d.top-bh-6)+'px'}}
    else{const d=$('#dial').getBoundingClientRect();v=d.width>40;cx=d.left+d.width/2;cy=d.top+d.height/2;s=d.width*.7;
      if(!MOBILE&&v){const side=d.top-$('.acts').getBoundingClientRect().bottom<50;bar.classList.toggle('side',side);const bw=bar.offsetWidth,bh=bar.offsetHeight;
        if(side){bar.style.left=(d.right+8)+'px';bar.style.top=Math.max(4,cy-bh/2)+'px'}else{bar.style.left=clamp(cx,bw/2+6,innerWidth-bw/2-6)+'px';bar.style.top=Math.max(4,d.top-bh-6)+'px'}}}
    if(MOBILE){const sb=big||$('.hud').dataset.tab==='more';if(bar.hidden===sb)bar.hidden=!sb}
    if(v!==box.v){box.v=v;c.style.visibility=c2.style.visibility=v?'visible':'hidden'}
    if(!v)return false;
    if(Math.abs(box.s-s)>1||Math.abs(box.x-cx)>1||Math.abs(box.y-cy)>1){box.x=cx;box.y=cy;box.s=s;const dp=Math.min(devicePixelRatio||1,2);
      c.style.width=c.style.height=s+'px';c.style.left=(cx-s/2)+'px';c.style.top=(cy-s/2)+'px';const px=Math.round(s*dp);if(c.width!==px)c.width=c.height=px;
      c2.style.width=c2.style.height=s+'px';c2.style.left=(cx-s/2)+'px';c2.style.top=(cy-s/2)+'px';if(c2.width!==px)c2.width=c2.height=px}
    return true};
  const draw=now=>{if(!on)return;requestAnimationFrame(draw);tick(now)};
  const tick=now=>{if(!gl)return;const dt=Math.min(.05,(now-(draw.l||now))/1000);draw.l=now;if(!place())return;T+=dt;
    if(view){if(now-lastTint>700){lastTint=now;const m=/#?([0-9a-f]{6})/i.exec(window.ENVCOL||getComputedStyle(document.documentElement).getPropertyValue('--b')||'');if(m){const v=parseInt(m[1],16);tint=[(v>>16)/255,(v>>8&255)/255,(v&255)/255]}}draw2(dt);return}
    if(now-lastF>120){lastF=now;if(keyHz&&now-keyT>3200)keyHz=0;if(!keyHz){const f=measure();if(f)setHz(f)}label()}
    if(now-lastTint>700){lastTint=now;const m=/#?([0-9a-f]{6})/i.exec(window.ENVCOL||getComputedStyle(document.documentElement).getPropertyValue('--b')||'');if(m){const v=parseInt(m[1],16);tint=[(v>>16)/255,(v>>8&255)/255,(v&255)/255]}}
    /* how hard the plate is shaking: silence leaves the sand lying, loudness makes it dance, the beat rocks it */
    const L=A.ctx?lvl:0,rev=window.REVV||0,beat=S.beat||0,wake=clamp((L-.004)/.04,0,1);kick*=Math.exp(-dt*5);
    cLvl=L;cRev=rev;cBeat=beat<20?Math.sin(TAU*beat*T):0;cZ=shape===0&&vis===0?1/SQ:1;
    const sq=shape===0&&vis===0,move=(wake*(.55+L*1.6)*(1+.45*cBeat*(beat<14?1:0))+kick*2.6+rev*1.2)*Math.min(2,dt*60),heat=sharp/(1+kick*5+rev*1.5+L*.6);
    if(vis===13)for(let i=0;i<7;i++){const a1=-PI*.5+i*TAU/7+T*.04;HX[i]=.82*Math.cos(a1);HY[i]=.82*Math.sin(a1)}
    const hv=vis===4||vis===8||vis===11||vis===13?2:1;par^=1;
    if(move>.002)for(let i=hv>1?par:0;i<N;i+=hv){const k=i*2,x=pos[k],y=pos[k+1],f0=Math.abs(F(x,y)),st=((.004+.06*(f0>1?1:f0))*move+kick*.012)*(hv>1?1.5:1),
        nx=x+(Math.random()*2-1)*st,ny=y+(Math.random()*2-1)*st;
      if(sq?(nx>SQ||nx<-SQ||ny>SQ||ny<-SQ):(nx*nx+ny*ny>1))continue;
      const f1=Math.abs(F(nx,ny));if(f1<=f0||Math.random()<Math.exp((f0-f1)*heat)){pos[k]=nx;pos[k+1]=ny}}
    gl.viewport(0,0,c.width,c.height);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.useProgram(P);gl.bindBuffer(gl.ARRAY_BUFFER,bufP);gl.bufferSubData(gl.ARRAY_BUFFER,0,pos);
    gl.uniform1f(U.uSize,Math.max(1.3,c.width/(MOBILE?210:250)));gl.uniform1f(U.uT,T);gl.uniform1f(U.uKick,Math.min(1,kick));gl.uniform3f(U.uTint,tint[0],tint[1],tint[2]);
    if(now-vidT>140){vidT=now;/* the picture as it is on screen (the visualizer canvas, read in the same frame it was drawn), else the raw film */const fv=$('#field'),v=fv&&fv.width?fv:$('#veil');if(vm&&v&&(v===fv||(v.readyState>=2&&v.videoWidth))){try{vsX.drawImage(v,0,0,32,32);gl.bindTexture(gl.TEXTURE_2D,VT);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,vsC)}catch(_){}}}
    vmNow+=(vm-vmNow)*Math.min(1,dt*2.5);gl.activeTexture(gl.TEXTURE0);gl.bindTexture(gl.TEXTURE_2D,VT);gl.uniform1i(U.uVid,0);gl.uniform1f(U.uVm,vmNow*.92);gl.uniform1f(U.uTf,T%1000);gl.drawArrays(gl.POINTS,0,N);
    if(keep){keep=false;const o=document.createElement('canvas');o.width=o.height=1080;const x=o.getContext('2d');x.fillStyle='#050406';x.fillRect(0,0,1080,1080);
      x.beginPath();x.arc(540,500,452,0,TAU);x.fillStyle='#0b090d';x.fill();x.drawImage(c,90,50,900,900);
      x.fillStyle='rgba(255,205,210,.92)';x.textAlign='center';x.font='600 44px "Grenze Gotisch"';x.fillText(reading?reading.name:'Black Dragon',540,1010);
      x.font='17px "Texturina"';x.fillText(`${SHP[shape]} plate · ${VISN[vis]} · ${TONES[tone]} · ${hz.toFixed(1)} Hz`,540,1048);
      o.toBlob(bl=>{save(bl,'black-dragon-sand-'+(reading?reading.name.toLowerCase()+'-':'')+hz.toFixed(1)+'hz.png');say('figure kept · '+(reading?reading.name:'saved'))},'image/png')}};
  const seat=()=>{c.classList.toggle('big',big);bar.classList.toggle('big',big);const inM=!big&&!MOBILE;c.classList.toggle('inMon',inM);c2.classList.toggle('inMon',inM);c2.classList.toggle('big',big);
    if(big)document.body.append(c);else if(inM)$('#monad').append(c);else $('#dial').before(c);c.after(c2);document.body.classList.toggle('cymOpen',on&&big&&MOBILE);
    if(big||MOBILE){bar.style.left='';bar.style.top='';bar.classList.remove('side')}box.s=0;box.v=null;label()};
  const set=v=>{on=v;c.hidden=bar.hidden=!v;c2.hidden=!v||!view;b.classList.toggle('on',v);document.body.classList.toggle('cymIn',v);big=v&&MOBILE;seat();
    if(v){lastF=0;draw.l=0;kick=1;requestAnimationFrame(draw);say(gl?'cymatics · the tone you hear gathers the sand':'this device cannot draw the plate')}else say('cymatics off')};
  b.onclick=()=>set(!on);$('#cymX').onclick=()=>set(false);$('#pads').addEventListener('click',e=>{if(e.target.closest('.cymGo')){e.stopPropagation();set(!on)}});$('#tabs').addEventListener('click',()=>{if(on&&big&&MOBILE){big=false;seat()}});
  bShape.onclick=()=>{shape=(shape+1)%4;if(shape===0&&vis===0)for(let i=0;i<N;i++){const x=pos[i*2],y=pos[i*2+1];if(x>SQ||x<-SQ||y>SQ||y<-SQ)scatter(i)}rebuild();say('plate · '+SHP[shape])};
  const stepVis=d=>{const was=shape===0&&vis===0;vis=(vis+d+VISN.length)%VISN.length;if(shape===0&&vis===0&&!was)for(let i=0;i<N;i++){const x=pos[i*2],y=pos[i*2+1];if(x>SQ||x<-SQ||y>SQ||y<-SQ)scatter(i)}kick=1;label();say('vision · '+VISN[vis])};
  bVis.onclick=$('#cymVn').onclick=()=>stepVis(1);$('#cymVp').onclick=()=>stepVis(-1);
  bTone.onclick=()=>{tone=(tone+1)%5;rebuild();say('tone · '+TONES[tone])};
  bBig.onclick=()=>{big=!big;seat();if(MOBILE&&!big&&window.goTab)goTab('play');say(big?'the plate is lifted out':MOBILE?'the plate is set in the dial · its controls wait in more':'the plate is set in the dial')};
  $('#cymKeep').onclick=()=>{if(!reading)return say('play a tone first, then keep its figure');keep=true};
  window.CYM={get on(){return on},set,tick,state:()=>({shape,tone,vis,mode,hz,kick,big,N})}}

/* ================= the small screen in Proof: spectrum, figure, seal ================= */
window.PEARL=0;
{const sp=$('#spec'),x=sp.getContext('2d'),names=['spectrum','figure','seal'],bl=new Float32Array(1024),br=new Float32Array(1024);sp.title='Press to change the view: spectrum, figure, seal';
  sp.addEventListener('click',()=>{window.PEARL=(window.PEARL+1)%3;say('proof screen · '+names[window.PEARL])});
  (function loop(){requestAnimationFrame(loop);if(!window.PEARL||!A.ctx)return;const W=sp.width,H=sp.height;x.clearRect(0,0,W,H);x.lineWidth=2;x.strokeStyle='#f2455c';x.beginPath();
    if(window.PEARL===1){const t=sigilTap();if(!t)return;t.l.getFloatTimeDomainData(SL);t.r.getFloatTimeDomainData(SR);const bl=SL.subarray(1024),br=SR.subarray(1024);let m=.02;for(let i=0;i<1024;i++)m=Math.max(m,Math.abs(bl[i]),Math.abs(br[i]));const k=H*.45/m;
      for(let i=0;i<1024;i++){const px=W/2+bl[i]*k,py=H/2-br[i]*k;i?x.lineTo(px,py):x.moveTo(px,py)}x.stroke()}
    else if(FORGED){const k=H*.9/176;FORGED.pts.forEach((pt,i)=>{const px=W/2+pt[0]*k,py=H/2+pt[1]*k;i?x.lineTo(px,py):x.moveTo(px,py)});x.stroke()}
    else{x.fillStyle='rgba(255,255,255,.6)';x.font='20px "Chakra Petch"';x.textAlign='center';x.fillText('forge a seal to see it here',W/2,H/2+7)}})()}

/* ================= video: a vertical clip of the glass with the sound, for sharing ================= */
let VREC=null;
{const b=document.createElement('button');b.className='pill';b.id='bVid';b.textContent='record video';b.title='Record a vertical 9:16 clip with sound. Press again to stop and save.';$('#bRec').after(b);
  b.onclick=()=>{
    if(VREC){VREC.stop();return}if(!A.ctx||!window.MediaRecorder)return say('this browser cannot record video');
    const c=document.createElement('canvas');c.width=720;c.height=1280;const x=c.getContext('2d'),dest=A.ctx.createMediaStreamDestination();A.vol.connect(dest);
    const stream=c.captureStream(30);dest.stream.getAudioTracks().forEach(t=>stream.addTrack(t));
    const mime=['video/mp4;codecs=avc1.42E01E,mp4a.40.2','video/mp4','video/webm;codecs=vp9,opus','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));if(!mime)return say('this browser cannot record video');
    const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:6e6}),chunks=[];rec.ondataavailable=e=>{if(e.data.size)chunks.push(e.data)};
    rec.onstop=()=>{window.afterFrame=null;try{A.vol.disconnect(dest)}catch(_){}VREC=null;b.classList.remove('on');b.textContent='record video';save(new Blob(chunks,{type:mime}),'black-dragon-'+stamp()+(mime.includes('mp4')?'.mp4':'.webm'));say('video saved')};
    window.afterFrame=()=>{const sw=Math.min(cv.width,cv.height*9/16),sh=sw*16/9,sx=(cv.width-sw)/2,sy=(cv.height-sh)/2;x.drawImage(cv,sx,sy,sw,sh,0,0,720,1280);
      x.fillStyle='rgba(255,255,255,.92)';x.textAlign='center';x.font='44px "Pirata One"';x.fillText('Black Dragon',360,1150);x.font='20px "Michroma"';x.fillText(`${STATES[S.state].name.toLowerCase()} · ${S.beat} hz`,360,1196)};
    rec.start(1000);VREC=rec;b.classList.add('on');b.textContent='stop video';say('recording video · up to ten minutes');setTimeout(()=>{if(VREC===rec)rec.stop()},600000)}}

applyMix();document.addEventListener('pointerdown',()=>setTimeout(applyMix,400),{once:true});

/* ================= the intro: the live effect shows itself off until you step through the lens ================= */
{const en=$('#enter'),g=$('#gateVid');g.removeAttribute('src');try{g.load()}catch(_){}
  /* at the entrance the orb sits in the middle of the screen, the eye of the visual's portal; lifted only if the title would touch it */
  const place=()=>{const b=$('#dial').getBoundingClientRect();if(!b.width)return;let cx=b.left+b.width/2,cy=b.top+b.height/2;
    if(!A.ctx){const r=b.width*.35,m=$('.gate-in .mark').getBoundingClientRect();cx=innerWidth/2;cy=innerHeight/2;if(m.height&&m.top>innerHeight*.45)cy=Math.min(cy,m.top-r-18);cy=Math.max(cy,r+10);window.GATEBOX={left:cx-b.width/2,top:cy-b.height/2,width:b.width,height:b.height}}else window.GATEBOX=null;
    en.style.left=cx+'px';en.style.top=cy+'px';en.style.width=en.style.height=(b.width*.7)+'px'};
  place();addEventListener('resize',place);setTimeout(place,400);setTimeout(place,1500);
  if(!A.ctx){$('#veil').play().catch(()=>{});const order=[1,2,3,0,5,2],t0=performance.now();window.VMODE=order[0];
    let lastSwap=performance.now();
    const demo=setInterval(()=>{if(A.ctx){clearInterval(demo);window.GATEBOX=null;window.VMODE=null;window.REVV=0;hintVis();RS_GRACE=performance.now()+12000;/* the instrument opens on the serpent, its signature, whatever the walk was showing */const sf=window.SHAREFILM;if(sf!=null){window.SHAREFILM=null;setFilm(sf)}else if(film!==0&&!($('#bOwn')&&$('#bOwn').classList.contains('on')))setFilm(0);return}
      /* walk through the visualizers too: a new one every four seconds, once the current one is actually playing */
      const v=$('#veil');if(performance.now()-lastSwap>4000&&v.readyState>=2&&!document.hidden){lastSwap=performance.now();setFilm(film+1)}
      const t=(performance.now()-t0)/1000,ph=(t%7)/7;window.VMODE=order[Math.floor(t/7)%order.length];window.REVV=ph>.8?Math.max(0,1-Math.abs(ph-.9)/.1)*.75:.12+.1*Math.sin(t*.5)},60)}}

/* ================= silence: empty the board so the sound is built up from nothing ================= */
/* silence puts everything away: no stone, no sounds chosen anywhere, no tone, body, air or closeness, no tide; the
   keys still play. Pause only quiets the device; reset returns to how it sounds at start-up. */
function blankAll(){window.BLANKING=true;try{resetAll()}finally{window.BLANKING=false}if(ENV)setEnv(null);clearLayers();Object.assign(S,{tone:0,body:0,air:0,close:0,tide:false});paintKnobs();applyAll();$('#bTide').classList.toggle('on',false);if(typeof paintLive==='function')paintLive();
  say('silence · the board is empty. add a stone, a tone or a dial, or just play')}
$('#bBlank').onclick=blankAll;

/* a back step for the films, now that there are many */
{const b=document.createElement('button');b.className='pill';b.id='bFilmPrev';b.textContent='‹';b.title='Previous visualizer';b.setAttribute('aria-label','Previous visualizer');$('#bFilm').before(b);
  b.onclick=()=>{setFilm(film-1);$('#veil').play().catch(()=>{})};$('#bFilm').title='Next visualizer'}
/* your own video in the visualizer: played straight from the device, never sent anywhere, gone on refresh */
{const b=document.createElement('button'),inp=document.createElement('input'),v=$('#veil');let own=null;
  b.className='pill';b.id='bOwn';b.textContent='your video';b.title='Play a video from your device in the visualizer. It is not uploaded or saved; it is gone when you refresh.';
  inp.type='file';inp.accept='video/*';inp.hidden=true;document.body.appendChild(inp);$('#bFilm').after(b);
  b.onclick=()=>inp.click();
  inp.onchange=()=>{const f=inp.files&&inp.files[0];inp.value='';if(!f)return;
    if(!v.canPlayType(f.type||'video/mp4')&&f.type){say('this device cannot play that kind of video');return}
    if(own)URL.revokeObjectURL(own);own=URL.createObjectURL(f);clearTimeout(filmWatch);try{if(filmAbort){filmAbort.abort();filmAbort=null}if(filmNext){URL.revokeObjectURL(filmNext.u);filmNext=null}}catch(_){}
    try{v.pause()}catch(_){}v.muted=true;v.loop=true;v.src=own;v.load();const q=v.play();if(q&&q.catch)q.catch(()=>{});
    $('#bFilm').textContent='visualizer · yours';b.classList.add('on')};
  const mine=()=>!!own&&(v.currentSrc||v.src||'')===own;
  v.addEventListener('playing',()=>{if(mine())say('your video · this session only, not saved');else b.classList.remove('on')});
  v.addEventListener('error',()=>{if(mine()){say('that video would not play. try an mp4');b.classList.remove('on')}})}

/* on arrival the visualizer button glows until it is first used */
function hintVis(){const b=$('#bFilm'),p=$('#bFilmPrev'),m=$('#tabs [data-t=more]'),off=()=>{b.classList.remove('nudge');m.classList.remove('nudge');b.removeEventListener('click',off);p.removeEventListener('click',off)};
  b.classList.add('nudge');m.classList.add('nudge');b.addEventListener('click',off);p.addEventListener('click',off);setTimeout(()=>say('press visualizer to change the picture'),1400)}

/* ================= audio health readout: add ?diag to the address to see it ================= */
if(/[?&]diag\b/.test(location.search)){
  const box=document.createElement('div');box.id='diag';box.style.cssText='position:fixed;left:10px;bottom:10px;z-index:99999;background:rgba(0,0,0,.86);color:#9f9;font:11px/1.5 ui-monospace,Menlo,monospace;padding:10px 12px;border:1px solid #3a3;border-radius:6px;white-space:pre;pointer-events:none;max-width:92vw';
  box.textContent='audio health · enter the instrument to begin';document.body.appendChild(box);
  const src="class H extends AudioWorkletProcessor{constructor(){super();this.s={gap:0,late:0,clip:0,peak:0,calls:0};this.last=0;this.th=30;this.port.onmessage=e=>{if(e.data&&e.data.th){this.th=e.data.th;return}this.port.postMessage(this.s);this.s={gap:0,late:0,clip:0,peak:0,calls:0}}}process(i){const n=Date.now(),s=this.s;if(this.last){const g=n-this.last;if(g>s.gap)s.gap=g;if(g>this.th)s.late++}this.last=n;s.calls++;for(let c=0;c<i[0].length;c++){const b=i[0][c];for(let k=0;k<b.length;k++){const a=Math.abs(b[k]);if(a>=.999)s.clip++;if(a>s.peak)s.peak=a}}return true}}registerProcessor('health',H)";
  const tot={late:0,clip:0,gap:0,sec:0};
  const wait=setInterval(()=>{if(!A.ctx)return;clearInterval(wait);const ctx=A.ctx;
    ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([src],{type:'text/javascript'}))).then(()=>{const h=new AudioWorkletNode(ctx,'health');A.vol.connect(h);/* a dropout is a gap longer than the buffer allows: with a large buffer (iPhone) the browser delivers in batches */const th=Math.max(30,Math.round((ctx.baseLatency||0)*1000*1.6+12));h.port.postMessage({th});const pic={n:0,fps:0,stall:0,worst:0,last:0,t0:performance.now()};document.addEventListener('visibilitychange',()=>{pic.last=0;pic.n=0;pic.t0=performance.now()});(function fr(t){requestAnimationFrame(fr);if(pic.last){const g=t-pic.last;if(g>70)pic.stall++;if(g>pic.worst)pic.worst=Math.round(g)}pic.last=t;pic.n++;if(t-pic.t0>=1000){pic.fps=Math.round(pic.n*1000/(t-pic.t0));pic.n=0;pic.t0=t}})(performance.now());
      h.port.onmessage=e=>{const s=e.data;tot.late+=s.late;tot.clip+=s.clip;tot.gap=Math.max(tot.gap,s.gap);tot.sec++;
        const ua=navigator.userAgent,br=/Edg\//.test(ua)?'Edge':/Firefox\//.test(ua)?'Firefox':/Chrome\//.test(ua)?'Chrome':/Safari\//.test(ua)?'Safari':'other';
        box.style.color=tot.late||tot.clip?'#f46':'#9f9';box.style.borderColor=tot.late||tot.clip?'#b23':'#3a3';
        box.textContent=`audio health · ${br} · ${ctx.sampleRate} Hz · ${ctx.state}\nbuffer ${(ctx.baseLatency*1000||0).toFixed(1)} ms · output delay ${((ctx.outputLatency||0)*1000).toFixed(0)} ms\naudio dropouts   ${tot.late}   (longest gap ${tot.gap} ms, limit ${th})\npicture          ${pic.fps} fps · stalls ${pic.stall} (worst ${pic.worst} ms)\nclipped samples  ${tot.clip}   peak now ${s.peak.toFixed(2)}\nsounds playing   ${Object.keys(act).length} world · ${Object.keys(held).length} keys\nrunning ${tot.sec} s${TEST?' · test '+TEST:''}`};
      setInterval(()=>h.port.postMessage(0),1000)}).catch(()=>{box.textContent='audio health · this browser would not start the probe'})},500)}

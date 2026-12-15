/* Black Dragon II · 02-env.js: the stones: their sounds, levels, scales, the stone panel, sounding now and the mobile tabs.
   A plain script, loaded after 01-bank.js; every file shares one global scope (see js/README.md). */

/* Black Dragon II: the ten stone environments, the pad grid, the big Monad button, the readout line,
   and the wider frequency library. Loaded after bank.js and shares its globals. */

/* noise beds sit 3 dB under the synth on every stone; Umbra and its journey play as made */
const NCUT=()=>(typeof S!=='undefined'&&('umbra' in S.layers||window.UMBPRE))?1:.708;
/* ---------- primitives: every environment sound is a few of these ---------- */
function prim(ctx,out,L,s){
  const g0=s.g==null?.5:s.g;
  switch(s.k){
  case 'bed':{const g0=(s.g==null?.5:s.g)*NCUT(),src=loopN(ctx,NB[s.n||'pink']),f=bq(ctx,s.ft||'lowpass',s.f||800,s.q),g=gn(ctx,g0);src.connect(f).connect(g);let o=g;
    if(s.pan){const p=ctx.createStereoPanner();g.connect(p);o=p;L.src.push(lfo(ctx,s.pan,.9,p.pan))}o.connect(out);L.src.push(src);
    if(s.lfo)L.src.push(lfo(ctx,s.lfo[0],s.lfo[1]*g0,g.gain));if(s.sw)L.src.push(lfo(ctx,s.sw[0],s.sw[1],f.frequency));
    if(s.am){const m=ctx.createOscillator(),mg=gn(ctx,g0*.5);m.type='square';m.frequency.value=s.am;m.connect(mg).connect(g.gain);m.start();L.src.push(m)}break}
  case 'drone':{const list=s.r||s.f,n=list.length;list.forEach((v,i)=>{const o=ctx.createOscillator(),g=gn(ctx,g0/n),p=ctx.createStereoPanner();o.type=s.w||'sine';
    o.frequency.value=s.r?v*hReg(s.reg):v;p.pan.value=n>1?(i/(n-1)-.5)*(s.wide==null?1:s.wide):0;let nd=o;if(s.lp){const f=bq(ctx,'lowpass',s.lp,s.lq);o.connect(f);nd=f}
    nd.connect(g).connect(p).connect(out);o.start();L.src.push(o);if(s.trem)L.src.push(lfo(ctx,s.trem[0]*(1+i*.07),s.trem[1]*g0/n,g.gain));
    if(s.vib)L.src.push(lfo(ctx,s.vib[0]*(1+i*.13),s.vib[1],o.frequency));if(s.r)(L.fol=L.fol||[]).push([o,v,s.reg])});break}
  case 'ping':{const tk=s.tick||120;L.every(tk,t=>{if(Math.random()>s.rate*tk/1000)return;
    const f=s.deg?degFreq(s.deg[0]+(Math.random()*(s.deg[1]-s.deg[0]+1)|0))*(s.oct||1):s.f[0]+Math.random()*(s.f[1]-s.f[0]),pan=s.pan==null?Math.random()*1.6-.8:s.pan;
    ping(ctx,out,t+Math.random()*.05,f,f*(s.drop||1),s.d||.3,g0,pan,s.att,s.w);if(s.h)ping(ctx,out,t,f*s.h,f*s.h*(s.drop||1),(s.d||.3)*.45,g0*.35,pan,s.att)});break}
  case 'burst':{const tk=s.tick||70;L.every(tk,t=>{if(Math.random()>s.rate*tk/1000)return;for(let j=0;j<(s.n||1);j++)
    blip(ctx,out,t+Math.random()*.06+j*(s.gap||.03),s.f[0]+Math.random()*(s.f[1]-s.f[0]),s.q||3,s.d[0]+Math.random()*(s.d[1]-s.d[0]),g0*(.5+Math.random()),s.pan)});break}
  case 'glide':{let next=0;L.every(300,t=>{if(t<next)return;next=t+s.ev[0]+Math.random()*s.ev[1];for(let j=0;j<(s.n||1);j++){
    const f=s.f[0]+Math.random()*(s.f[1]-s.f[0]),d=s.d[0]+Math.random()*(s.d[1]-s.d[0]),tt=t+j*(s.gap||.6)*(.5+Math.random()),o=ctx.createOscillator(),g=ctx.createGain(),p=ctx.createStereoPanner(),to=s.to||[1];
    o.type=s.w||'sine';p.pan.value=Math.random()*1.4-.7;o.frequency.setValueAtTime(f,tt);to.forEach((m,i)=>o.frequency.exponentialRampToValueAtTime(f*m,tt+d*(i+1)/to.length));
    g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(g0,tt+d*.25);g.gain.setValueAtTime(g0,tt+d*.7);g.gain.exponentialRampToValueAtTime(.0005,tt+d+.5);let nd;
    if(s.form){nd=ctx.createGain();[[730,1],[1090,.5],[2440,.2]].forEach(([ff,l])=>o.connect(bq(ctx,'bandpass',ff*s.form,7)).connect(gn(ctx,l*3)).connect(nd))}else{nd=bq(ctx,'lowpass',s.lp||2400);o.connect(nd)}
    if(s.am){const m=ctx.createOscillator(),mg=gn(ctx,g0*.6);m.type='sawtooth';m.frequency.value=s.am;m.connect(mg).connect(g.gain);m.start(tt);m.stop(tt+d+.6)}
    nd.connect(g).connect(p).connect(out);o.start(tt);o.stop(tt+d+.6)}});break}
  case 'beat':{let next=0,bpm=s.bpm,dir=1;L.every(60,t=>{if(t<next-.12)return;if(next<t)next=t+.05;const per=60/bpm;
    (s.pat||[0]).forEach((off,i)=>ping(ctx,out,next+off*per,s.f*(i?.86:1),s.f*.55,s.d||.14,g0*(i?.7:1),0,.008));
    /* quickens to the top, then eases back down more quickly than it rose, and begins again */
    if(s.acc){bpm+=dir>0?s.acc[0]:-s.acc[0]*2.5;if(bpm>=s.acc[1])dir=-1;else if(bpm<=s.bpm){bpm=s.bpm;dir=1}}next+=per});break}
  case 'swell':{let next=0,side=1;L.every(100,t=>{if(t<next)return;const per=s.per[0]+Math.random()*(s.per[1]-s.per[0]);next=t+per;
    const d=per*(s.duty||.8),src=ctx.createBufferSource(),f=bq(ctx,s.ft||'bandpass',s.f[0],s.q||1),g=ctx.createGain(),p=ctx.createStereoPanner();src.buffer=NB[s.n||'pink'];
    f.frequency.setValueAtTime(s.f[0],t);f.frequency.linearRampToValueAtTime(s.f[1],t+d*.5);f.frequency.linearRampToValueAtTime(s.f[2]==null?s.f[0]:s.f[2],t+d);
    /* the noise loops (the clip is shorter than a long breath, and used to stop dead halfway up), and the breath swells on smooth curves, not straight ramps */src.loop=true;{const r=s.rise||.45,c=new Float32Array(96);for(let i=0;i<96;i++){const x=i/95;c[i]=g0*(x<r?Math.pow(Math.sin(Math.PI/2*x/r),2):Math.pow(Math.cos(Math.PI/2*(x-r)/(1-r)),2))}g.gain.value=0;g.gain.setValueCurveAtTime(c,t,d)}side=-side;
    if(s.pan==='move'){p.pan.setValueAtTime(-.9*side,t);p.pan.linearRampToValueAtTime(.9*side,t+d)}else p.pan.value=s.pan==='alt'?side*.8:(s.pan||0);
    src.connect(f).connect(g).connect(p).connect(out);src.start(t,Math.random()*3,d+.05)});break}
  case 'pulse':{const gg=gn(ctx,g0);gg.connect(out);G.pulse(s.f,s.rate)(ctx,gg,L);break}
  /* the Dream of Black Dragon: Ascension: chords that play themselves on a just scale, moving every few seconds, a bass an
     octave under the root, and soft sparks of the scale above. Its tables come straight from Ascension's four spells. */
  /* the spell plays on the board's root, moved by octaves to sit near its own.
     Each spell had a fixed root (Float 136.1, Choir 128, Rise 144, Deep 108); Dragon starts Float and Choir together, a semitone
     apart, and any state, realm or stone that moved the carrier left the spells out of tune with the keys. */
  case 'chords':{const T=s.t,n=T.length,rt=()=>{let r=S.fc||s.root;while(r<s.root/1.4142)r*=2;while(r>s.root*1.4142)r/=2;return r},dg=(d,m)=>rt()*T[((d%n)+n)%n]*Math.pow(2,Math.floor(d/n))*m;let ci=0,next=0,live=[];
    const voice=(f,g,t,w,pan)=>{const o=ctx.createOscillator(),o2=ctx.createOscillator(),lp=bq(ctx,'lowpass',Math.min(2200,f*4),.5),gg=ctx.createGain(),p=ctx.createStereoPanner();
      o.type=w;o2.type='sine';o.frequency.value=f;o2.frequency.value=f*1.0035;o.connect(lp);o2.connect(lp);lp.connect(gg).connect(p).connect(out);p.pan.value=pan;
      gg.gain.setValueAtTime(0,t);gg.gain.linearRampToValueAtTime(g,t+s.att);o.start(t);o2.start(t);
      if(s.vib){const v=ctx.createOscillator(),vg=gn(ctx,f*.004);v.frequency.value=4.6+Math.random();v.connect(vg);vg.connect(o.frequency);vg.connect(o2.frequency);v.start(t);return{gg,os:[o,o2,v]}}
      return{gg,os:[o,o2]}};
    const free=(v,t)=>{v.gg.gain.cancelScheduledValues(t);v.gg.gain.setValueAtTime(v.gg.gain.value,t);v.gg.gain.linearRampToValueAtTime(0,t+s.rel);v.os.forEach(o=>o.stop(t+s.rel+.1))};
    let eng=null,dead=false;if(s.fx&&typeof ASC!=='undefined')ASC.make(s.fx).then(nd=>{if(dead){nd.port.postMessage({t:'end'});return}eng=nd;const eg=gn(ctx,g0*(s.eg||1));nd.connect(eg).connect(out);
      /* the Dream spells panel can turn this engine's dials while it plays */const DE=window.DENG||(window.DENG=new Set());DE.add(nd);if(window.DOVR&&Object.keys(DOVR).length)nd.port.postMessage({t:'setMany',v:DOVR});
      L.src.push({stop(){DE.delete(nd);try{nd.port.postMessage({t:'panic'});nd.port.postMessage({t:'end'});nd.disconnect()}catch(_){}}})}).catch(()=>{});
    L.src.push({stop(){dead=true;live.forEach(v=>v.os.forEach(o=>{try{o.stop()}catch(_){}}));if(window.DREAM&&window.DREAM.L===L)window.DREAM=null}});
    L.every(200,t=>{if(t<next)return;next=t+(s.ev[0]+Math.random()*(s.ev[1]-s.ev[0]))*(window.DDRIFT||1);live.forEach(v=>free(v,t));live=[];
      if(eng){const ch=s.ch[ci++%s.ch.length];window.DREAM={ch,all:s.ch,ci:(ci-1)%s.ch.length,dg,n,L};eng.port.postMessage({t:'offPrefix',pre:'d'});
        ch.forEach((d,i)=>eng.port.postMessage({t:'on',id:'d'+ci+'_'+i,f:dg(d,1),v:.8*(1-i*.08),p:s.patch||'pad'}));eng.port.postMessage({t:'on',id:'d'+ci+'_b',f:dg(ch[0],.5),v:.8,p:'bass'});return}
      const ch=s.ch[ci++%s.ch.length],k=ch.length+1;window.DREAM={ch,all:s.ch,ci:(ci-1)%s.ch.length,dg,n,L};
      ch.forEach((d,i)=>live.push(voice(dg(d,1),g0/k*(1-i*.08),t,s.w||'triangle',k>2?(i/(ch.length-1)-.5)*.9:0)));live.push(voice(dg(ch[0],.5),g0/k*1.1,t,'sine',0));
      if(s.spark){const m=Math.random()<.3?3:1,b0=7+(Math.random()*7|0);for(let j=0;j<m;j++){const f=dg(b0+j*2,2);ping(ctx,out,t+1.2+Math.random()*(next-t-3)+j*.18,f,f,3+Math.random()*3,g0*.07,Math.random()*1.6-.8,.4)}}});break}
  case 'v1':v1env(ctx,out,L,s.layers);break;
  case 'shep':{const N=7,os=[];for(let k=0;k<N;k++){const o=ctx.createOscillator(),g=gn(ctx,0);o.connect(g).connect(out);o.start();os.push({o,g});L.src.push(o)}
    const t0=ctx.currentTime;L.every(50,t=>{const ph=(t-t0)*.035*s.dir;os.forEach(({o,g},k)=>{const pos=((k+ph)%N+N)%N;o.frequency.setTargetAtTime(32*Math.pow(2,pos),t,.03);g.gain.setTargetAtTime(g0*Math.exp(-Math.pow(pos-N/2,2)/2.4),t,.05)})});break}
  }
}
/* a drone that follows the root but keeps its own height: the root moved by octaves to sit near reg Hz (Celestial's choirs, 2026-12-03) */
const hReg=rg=>{let b=hBase();if(rg){while(b<rg/1.4142)b*=2;while(b>rg*1.4142)b/=2}return b};
const B=(n,f,g,o)=>({k:'bed',n,f,g,...o}),D=(f,g,o)=>({k:'drone',f,g,...o}),DRN=(r,g,o)=>({k:'drone',r,g,...o}),PI=(rate,f,d,g,o)=>({k:'ping',rate,f,d,g,...o}),
  BU=(rate,f,d,g,o)=>({k:'burst',rate,f,d,g,...o}),GL=(ev,f,to,d,g,o)=>({k:'glide',ev,f,to,d,g,...o}),HB=(bpm,g,o)=>({k:'beat',bpm,f:70,g,pat:[0,.28],...o}),
  SW=(per,f,g,o)=>({k:'swell',per,f,g,...o}),PU=(f,rate,g)=>({k:'pulse',f,rate,g}),CIC={k:'bed',n:'white',ft:'bandpass',f:6200,q:9,g:3,am:112,lfo:[.05,.4]};

const ASC_T={lucid:[1,9/8,5/4,45/32,3/2,5/3,15/8],timaeus:[1,9/8,81/64,4/3,3/2,27/16,243/128],overtones:[1,9/8,10/8,11/8,12/8,13/8,14/8,15/8],hirajoshi:[1,9/8,6/5,3/2,8/5],pythagorean:[1,9/8,81/64,3/2,27/16]};
const CH=(t,root,ch,ev,g,o)=>({k:'chords',t:ASC_T[t],root,ch,ev,g,att:2.6,rel:3.2,...o});
/* ---------- Black Dragon 01's layer engine, so the realms Ascension wrote in 01's vocabulary play as written ----------
   A port of 01's buildEnv, evPlay and dreamTick (v11). The scale is the state's own, the root is the stone's base tone. */
const V1VOW={A:[800,1150,2900],E:[400,1700,2600],'Ē':[550,1900,2500],I:[280,2250,2900],O:[450,800,2830],U:[325,700,2530],'Ō':[400,640,2400]};
function v1env(ctx,out,L,layers){const TAU=Math.PI*2,Rn=a=>Array.isArray(a)?a[0]+Math.random()*(a[1]-a[0]):a,root=()=>hBase(),scl=()=>typeof curScale==='function'?curScale():STATES[S.state].scale,
  g_=v=>gn(ctx,v),filt=(t,f,q=1)=>bq(ctx,t,f,q),pan=v=>{const p=ctx.createStereoPanner();p.pan.value=clamp(v,-1,1);return p},lf=(r,d,p)=>{const o=lfo(ctx,r,d,p);L.src.push(o);return o},
  src=n=>{const s=loopN(ctx,NB[n]||NB.pink);L.src.push(s);return s},osc=(type,f)=>{const o=ctx.createOscillator();o.type=type||'sine';o.frequency.value=f;o.start();L.src.push(o);return o},
  degF=(deg,oct)=>{const sc=scl(),n=sc.length;return root()*oct*sc[((deg%n)+n)%n]*Math.pow(2,Math.floor(deg/n))},
  scaleF=oct=>{const sc=scl();return root()*sc[Math.random()*sc.length|0]*(Array.isArray(oct)?(Math.random()<.5?oct[0]:oct[1]):oct)},
  hrtf=(x,y,z)=>{const p=ctx.createPanner();p.panningModel=MOBILE?'equalpower':'HRTF';p.distanceModel='inverse';p.refDistance=1;p.rolloffFactor=.5;if(p.positionX){p.positionX.value=x;p.positionY.value=y;p.positionZ.value=z}else p.setPosition(x,y,z);return p},
  setPos=(p,x,y,z)=>{const t=ctx.currentTime;if(p.positionX){p.positionX.setTargetAtTime(x,t,.07);p.positionY.setTargetAtTime(y,t,.07);p.positionZ.setTargetAtTime(z,t,.07)}else p.setPosition(x,y,z)},
  ping1=(f,dur,vol,f2,type,p,delay)=>{const t=ctx.currentTime+delay,o=ctx.createOscillator(),g=g_(0);o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+dur*.4);
    g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(vol,t+.005);g.gain.exponentialRampToValueAtTime(.0001,t+dur);o.connect(g).connect(pan(p)).connect(out);o.start(t);o.stop(t+dur+.05)};
  const evPlay=(e,delay)=>{const t=ctx.currentTime+delay,p=Math.random()*1.6-.8;
    switch(e.k){
    case 'ping':{const f=e.scale?scaleF(e.scale):e.rel?root()*e.rel:Rn(e.f),d=Rn(e.d);ping1(f,d,e.g,e.drop?f*e.drop:0,e.w,p,delay);if(e.h)ping1(f*e.h,d*.6,e.g*.4,0,'sine',p,delay);break}
    case 'shimmer':{const oc=Array.isArray(e.oct)?e.oct[Math.random()*e.oct.length|0]:e.oct,f=degF(Math.random()*7|0,oc),d=Rn(e.d),ra=Math.random()*TAU,pn=hrtf(Math.cos(ra)*1.6,Math.random()*1.2-.3,Math.sin(ra)*1.6),g=g_(0);
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(e.g,t+.03);g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(pn).connect(out);
      [[1,1],[2.01,.3],[3.98,.08]].forEach(([r,a])=>{const o=ctx.createOscillator();o.frequency.value=f*r;o.connect(g_(a)).connect(g);o.start(t);o.stop(t+d+.1)});break}
    case 'music':{const sc=scl().length,n=4+(Math.random()*4|0);let deg=Math.random()*sc|0;const pp=Math.random()*1.2-.6;
      for(let j=0;j<n;j++){const tt=t+j*.42*(1+Math.random()*.15),f=degF(deg,4),g=g_(0),pn=pan(pp+j*.06);g.gain.setValueAtTime(0,tt);g.gain.linearRampToValueAtTime(e.g,tt+.004);g.gain.exponentialRampToValueAtTime(.0001,tt+2.4);g.connect(pn).connect(out);
        [[1,'triangle',1],[2,'sine',.25],[4.02,'sine',.12]].forEach(([r,ty,a])=>{const o=ctx.createOscillator();o.type=ty;o.frequency.value=f*r;o.connect(g_(a)).connect(g);o.start(tt);o.stop(tt+2.5)});
        deg+=[-2,-1,1,1,2,3][Math.random()*6|0];deg=clamp(deg,0,sc*2-1)}break}
    case 'whisper':{const vk=Object.keys(V1VOW),v1=V1VOW[vk[Math.random()*vk.length|0]],v2=V1VOW[vk[Math.random()*vk.length|0]],d=.7+Math.random()*1.1,ra=Math.random()*TAU,rr=.5+Math.random()*.5;
      const n=ctx.createBufferSource();n.buffer=NB.white;const g=g_(0),pn=hrtf(Math.cos(ra)*rr,Math.random()*.4-.1,Math.sin(ra)*rr);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(e.g,t+.25);g.gain.setValueAtTime(e.g,t+d*.6);g.gain.linearRampToValueAtTime(0,t+d);
      [0,1].forEach(j=>{const bp=filt('bandpass',v1[j],14);bp.frequency.setValueAtTime(v1[j],t);bp.frequency.linearRampToValueAtTime(v2[j],t+d);n.connect(bp).connect(g_(j?.6:1)).connect(g)});g.connect(pn).connect(out);n.loop=true;n.start(t,Math.random()*3,d+.1);break}
    case 'glassh':{const f=degF(Math.random()*9|0,2),g=g_(0),pp=Math.random()*1.4-.7;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(e.g,t+.35);g.gain.exponentialRampToValueAtTime(.0001,t+5.5);g.connect(pan(pp)).connect(out);
      const vb=ctx.createOscillator();vb.frequency.value=5.5;const vg=g_(4);vb.connect(vg);vb.start(t);vb.stop(t+5.6);
      [[1,1],[2,.22],[3,.08]].forEach(([r,a])=>{const o=ctx.createOscillator();o.frequency.value=f*r;vg.connect(o.detune);o.connect(g_(a)).connect(g);o.start(t);o.stop(t+5.6)});break}
    case 'thump':ping1(e.f,e.d||.25,e.g,e.f*.7,'sine',0,delay);break;
    case 'burst':{const n=ctx.createBufferSource();n.buffer=NB[e.n||'white']||NB.white;const a=e.a||.002,d=Rn(e.d),g=g_(0);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(e.g,t+a);g.gain.exponentialRampToValueAtTime(.0005,t+a+d);n.connect(filt('bandpass',Rn(e.f),e.q||1)).connect(g).connect(pan(p)).connect(out);n.loop=true;n.start(t,Math.random()*3,a+d+.05);break}
    case 'chirp':{const f=Rn(e.f),n=Math.round(Rn(e.n||1)),sw=Rn(e.sw||1);for(let i=0;i<n;i++)ping1(f,e.d,e.g,f*sw,e.w,p,delay+i*e.d*1.4);break}
    case 'glide':{const o=ctx.createOscillator();o.type=e.w||'sine';const f=Rn(e.f),d=Rn(e.d),g=g_(0);o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(f*Rn(e.sw),t+d);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(e.g,t+d*.3);g.gain.linearRampToValueAtTime(0,t+d);
      if(e.fm)o.connect(filt('bandpass',f*e.fm,4)).connect(g);else o.connect(g);g.connect(pan(p)).connect(out);o.start(t);o.stop(t+d+.1);break}
    case 'zap':{const o=ctx.createOscillator();o.type='sawtooth';const d=Rn(e.d),g=g_(0);for(let j=0;j<10;j++)o.frequency.setValueAtTime(Rn(e.f),t+j*d/10);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(e.g,t+.005);g.gain.setValueAtTime(e.g,t+d*.8);g.gain.linearRampToValueAtTime(0,t+d);o.connect(filt('highpass',600)).connect(g).connect(pan(p)).connect(out);o.start(t);o.stop(t+d+.05);break}}};
  const evs=[],chords=[],chordsP=[],orbits=[],shep=[];
  layers.forEach(Ly=>{switch(Ly.k){
    case 'bed':{const nk=NCUT(),n=src(Ly.n),f=filt(Ly.ft||'lowpass',Ly.f,Ly.q||1),g=g_(Ly.g*nk);n.connect(f).connect(g).connect(out);/* a swell never takes the level below silence, as in Ascension (a deeper one would flip the sound and throb twice a cycle) */if(Ly.lfo)lf(Ly.lfo[0],Math.min(Ly.lfo[1],Ly.g*.97)*nk,g.gain);if(Ly.sw)lf(Ly.sw[0],Ly.sw[1],f.frequency);break}
    /* Hourglass (Sand): sand pouring through the neck of a glass. Two or three tones of the board's scale, each a
       stream of tiny tuned grains (the keys' hourglass engine); every few seconds one tone trickles out and a new one starts */
    case 'hourglass':{const g=g_(Ly.g);g.connect(out);let node=null,dead=false,k=0;const ids=[],N=Ly.n||3,DEG=[0,2,4,7,9,11];
      const turn=()=>{if(dead||!node)return;if(ids.length>=N)node.port.postMessage({t:'off',id:ids.shift()});const id='s'+(k++);ids.push(id);
        node.port.postMessage({t:'on',id,f:degF(DEG[Math.random()*DEG.length|0],Ly.oct||2),v:.3,a:Ly.a||3,r:Ly.r||4,cap:1400,grit:.02,den:MOBILE?Math.round((Ly.den||40)*.6):(Ly.den||40)})};
      if(window.HOURMOD)HOURMOD().then(()=>{if(dead)return;node=new AudioWorkletNode(ctx,'bd-hour',{numberOfInputs:0,numberOfOutputs:1,outputChannelCount:[2]});node.connect(g);for(let j=0;j<N;j++)setTimeout(turn,j*700)}).catch(()=>{});
      L.tm.push(setInterval(turn,(Ly.every||9)*1000));
      L.src.push({stop(){dead=true;if(node){const nd=node;nd.port.postMessage({t:'end'});setTimeout(()=>{try{nd.disconnect()}catch(_){}},(Ly.r||4)*3000)}}});break}
    case 'drone':{const g=g_(Ly.g),fl=filt(Ly.ft||'lowpass',Ly.ff||4000,.7);fl.connect(g).connect(out);(Ly.rel?Ly.rel.map(r=>root()*r):Ly.f).forEach(x=>{const o=osc(Ly.w,x);if(Ly.vib)lf(Ly.vib[0],Ly.vib[1],o.detune);if(Ly.swf)lf(Ly.swf[0],Ly.swf[1],o.frequency);o.connect(fl)});if(Ly.am)lf(Ly.am[0],Ly.g*Ly.am[1],g.gain);break}
    case 'choir':{const sc=scl();Ly.deg.forEach((deg,i)=>{const o=osc('sawtooth',root()*Ly.oct*sc[deg%sc.length]);o.detune.value=(i-1)*6;Ly.fm.forEach((ff,j)=>o.connect(filt('bandpass',ff,9)).connect(g_([1,.5,.2][j]*Ly.g*4)).connect(pan((i-1)*.6)).connect(out));lf(5+i*.3,6,o.detune);chords.push({o,deg,oct:Ly.oct})});break}
    case 'pad':{const lp=filt('lowpass',Ly.cut,.6),g=g_(Ly.g);lp.connect(g).connect(out);const vs=[],vib=osc('sine',.17),vg=g_(6);vib.connect(vg);
      Ly.deg.forEach((deg,i)=>{const p=pan(Ly.deg.length>1?(i/(Ly.deg.length-1)*2-1)*.75:0);p.connect(lp);[-11,2,13].forEach((dt,j)=>{const o=osc(j===1?'triangle':'sawtooth',degF(deg,Ly.oct));o.detune.value=dt;vg.connect(o.detune);o.connect(g_(j===1?.55:.28)).connect(p);vs.push({o,deg})})});
      lf(.045+Math.random()*.03,Ly.cut*.35,lp.frequency);if(Ly.am)lf(Ly.am,Ly.g*.7,g.gain);chordsP.push({vs,oct:Ly.oct,drift:Ly.drift||20,next:ctx.currentTime+(Ly.drift||20)});break}
    case 'orbit':{const pn=hrtf(Ly.rad,0,0),g=g_(Ly.g);g.connect(pn).connect(out);
      if(Ly.src==='choir'){const f=degF(Ly.deg,Ly.oct),mix=g_(1);[0,7,-5].forEach(dt=>{const o=osc('sawtooth',f);o.detune.value=dt;lf(5+Math.random(),7,o.detune);o.connect(mix)});
        [[700,8,2.2],[1100,9,1.2],[2700,10,.5]].forEach(([ff,q,a],j)=>{const bp=filt('bandpass',ff,q);mix.connect(bp).connect(g_(a)).connect(g);if(!j)lf(.09,260,bp.frequency);if(j===1)lf(.07,320,bp.frequency)})}
      else if(Ly.src==='air'){const n=src('pink'),bp=filt('bandpass',Ly.f,3);n.connect(bp).connect(g);lf(.11,Ly.f*.3,bp.frequency)}
      else{const o=osc('sine',degF(Ly.deg||0,Ly.oct||4)),am=g_(.6);o.connect(am).connect(g);lf(4,.4,am.gain)}
      orbits.push({pn,a:Math.random()*TAU,rate:Ly.rate,rad:Ly.rad});break}
    case 'shepard':{const g=g_(Ly.g),n=8,ps=[];g.connect(out);
      for(let k=0;k<n;k++){const gk=g_(0),oL=osc('sine',100),oR=osc('sine',100);oL.connect(pan(-.8)).connect(gk);oR.connect(pan(.8)).connect(gk);gk.connect(g);ps.push({oL,oR,gk,last:-9})}
      shep.push({ps,ph:Math.random(),rate:Ly.rate,dir:Ly.dir||1,n});break}
    default:evs.push({...Ly,next:0})}});
  L.every(50,()=>{const t=ctx.currentTime;
    chordsP.forEach(c=>{if(t>=c.next){c.next=t+c.drift*(.7+Math.random()*.6);const sh=[0,3,4,5,-2,2,-3][Math.random()*7|0];c.vs.forEach(v=>v.o.frequency.setTargetAtTime(degF(v.deg+sh,c.oct),t,2.6))}});
    orbits.forEach(o=>{o.a+=o.rate*TAU*.05*(.35+.3*2.2);setPos(o.pn,Math.cos(o.a)*o.rad,Math.sin(o.a*.7)*.45,Math.sin(o.a)*o.rad)});
    shep.forEach(c=>{c.ph=(c.ph+c.rate*.05*c.dir+1)%1;const n=c.n,base=root()/8;c.ps.forEach((p,k)=>{const oc=(k+c.ph)%n,f=base*Math.pow(2,oc),amp=Math.exp(-Math.pow(oc-n/2,2)/(2*Math.pow(n/5,2)));
      if(Math.abs(oc-p.last)>1){p.oL.frequency.setValueAtTime(f,t);p.oR.frequency.setValueAtTime(f+(S.beat||0)*.5,t)}else{p.oL.frequency.setTargetAtTime(f,t,.06);p.oR.frequency.setTargetAtTime(f+(S.beat||0)*.5,t,.06)}
      p.last=oc;p.gk.gain.setTargetAtTime(amp*.45,t,.08)})});
    evs.forEach(e=>{if(e.k==='beat'){if(t>=e.next){e.next=Math.max(e.next,t-.05)+60/e.bpm;(e.pat||[0]).forEach(o=>evPlay({...e,k:e.bell?'ping':'thump'},o+.05))}}
      else{const ex=(e.rate||0)*.05;let n=Math.floor(ex)+(Math.random()<ex%1?1:0);while(n--)evPlay(e,Math.random()*.05)}});
    if(chords.length&&Math.random()<.008){const sc=scl(),sh=Math.random()*sc.length|0;chords.forEach(c=>{const d=c.deg+sh;c.o.frequency.setTargetAtTime(root()*c.oct*sc[d%sc.length]*Math.pow(2,Math.floor(d/sc.length)),t,2.2)})}})}
/* ---------- the ten environments. Each stone holds sixteen sounds; sig are the three that start with it ---------- */
const ENVS=[
{id:'dream',n:'Dream',col:'#f6b9dc',line:'The soft country behind the eyes.',sig:[0,9,10],snd:[
 ["lucid",[{"k":"v1","layers":[{"k":"pad","deg":[0,2,4,7],"oct":1,"g":0.05,"cut":1500,"drift":18},{"k":"shimmer","rate":0.45,"oct":[4,8],"d":[4,7],"g":0.03},{"k":"drone","rel":[0.25],"g":0.05,"am":[0.07,0.5]}]}]],
 ["halo",[{"k":"v1","layers":[{"k":"orbit","src":"choir","deg":0,"oct":2,"rate":0.07,"rad":1.3,"g":0.045},{"k":"orbit","src":"choir","deg":4,"oct":2,"rate":-0.05,"rad":1.5,"g":0.035},{"k":"pad","deg":[0,4,7],"oct":0.5,"g":0.03,"cut":700,"drift":24}]}]],
 ["ascent",[{"k":"v1","layers":[{"k":"shepard","g":0.07,"rate":0.025,"dir":1},{"k":"pad","deg":[0,4],"oct":0.5,"g":0.022,"cut":600,"drift":30}]}]],
 ["glass harp",[{"k":"v1","layers":[{"k":"glassh","rate":0.4,"g":0.055},{"k":"bed","n":"pink","ft":"highpass","f":6000,"g":0.015}]}]],
 ["moon bowls",[{"k":"v1","layers":[{"k":"ping","rate":0.2,"scale":[1,2],"d":12,"g":0.15,"h":2.76},{"k":"drone","rel":[0.5,0.5036],"g":0.035}]}]],
 ["opal rain",[{"k":"v1","layers":[{"k":"bed","n":"white","ft":"bandpass","f":3200,"q":0.4,"g":0.1},{"k":"burst","rate":10,"f":[1500,6000],"q":6,"d":0.03,"g":0.18},{"k":"music","rate":0.07,"g":0.045},{"k":"pad","deg":[0,2,4],"oct":0.5,"g":0.02,"cut":800,"drift":20}]}]],
 ["starfield",[{"k":"v1","layers":[{"k":"shimmer","rate":1.3,"oct":[8,16],"d":[2,4],"g":0.02},{"k":"orbit","src":"air","f":3800,"rate":0.09,"rad":1.1,"g":0.07},{"k":"bed","n":"brown","f":80,"g":0.22,"lfo":[0.03,0.18]}]}]],
 ["hypnagogia",[{"k":"v1","layers":[{"k":"whisper","rate":0.35,"g":0.16},{"k":"pad","deg":[0,3,5],"oct":0.5,"g":0.028,"cut":520,"drift":20},{"k":"music","rate":0.04,"g":0.025}]}]],
 ["music box",[{"k":"v1","layers":[{"k":"music","rate":0.16,"g":0.065},{"k":"bed","n":"brown","f":500,"g":0.06}]}]],
 ["sea of milk",[{"k":"v1","layers":[{"k":"bed","n":"brown","f":600,"g":0.3,"lfo":[0.07,0.25]},{"k":"glide","rate":0.18,"f":[160,360],"sw":[0.6,1.6],"d":[2,4],"fm":2,"w":"sawtooth","g":0.15},{"k":"pad","deg":[0,4,9],"oct":0.5,"g":0.03,"cut":900,"drift":22}]}]],
 ["cloud bed",[{"k":"v1","layers":[{"k":"pad","deg":[0,2,4,6],"oct":0.5,"g":0.035,"cut":900,"drift":22},{"k":"orbit","src":"air","f":2600,"rate":0.06,"rad":1.4,"g":0.06},{"k":"shimmer","rate":0.25,"oct":[4,8],"d":[5,8],"g":0.02}]}]],
 ["delta sleep",[{"k":"v1","layers":[{"k":"pad","deg":[0,4,7],"oct":0.5,"g":0.04,"cut":650,"drift":26,"am":2},{"k":"bed","n":"pink","f":900,"g":0.08}]}]]]},
{id:'nature',n:'Nature',col:'#7ed6a0',line:'The living world outside the door.',sig:[2,1,11],snd:[
 ["forest rain",[{"k":"v1","layers":[{"k":"bed","n":"white","ft":"bandpass","f":3500,"q":0.4,"g":0.2},{"k":"burst","rate":18,"f":[1500,6000],"q":6,"d":0.03,"g":0.35},{"k":"bed","n":"pink","f":1200,"g":0.1}]}]],
 ["birdsong",[{"k":"v1","layers":[{"k":"chirp","rate":1.2,"f":[2500,5200],"n":[2,6],"d":0.06,"sw":[0.7,1.4],"g":0.07}]}]],
 ["creek",[{"k":"v1","layers":[{"k":"bed","n":"white","ft":"bandpass","f":1800,"q":0.8,"g":0.14,"sw":[0.3,600]},{"k":"burst","rate":25,"f":[800,3000],"q":10,"d":0.02,"g":0.12}]}]],
 ["crickets",[{"k":"v1","layers":[{"k":"chirp","rate":3,"f":[4000,5400],"n":[4,8],"d":0.025,"sw":1.04,"g":0.05},{"k":"chirp","rate":2,"f":[5200,6000],"n":[4,8],"d":0.025,"sw":1.04,"g":0.05}]}]],
 ["frogs",[{"k":"v1","layers":[{"k":"ping","rate":1.5,"f":[180,260],"d":0.12,"drop":0.55,"w":"triangle","g":0.25}]}]],
 ["leaf wind",[{"k":"v1","layers":[{"k":"bed","n":"pink","ft":"highpass","f":1500,"g":0.2,"lfo":[0.1,0.18]},{"k":"burst","rate":10,"f":[3000,8000],"q":2,"d":0.05,"g":0.05}]}]],
 ["storm",[{"k":"v1","layers":[{"k":"bed","n":"white","ft":"bandpass","f":3500,"q":0.4,"g":0.2},{"k":"burst","rate":18,"f":[1500,6000],"q":6,"d":0.03,"g":0.35},{"k":"burst","n":"brown","rate":0.05,"f":[60,200],"q":0.5,"d":[2,4],"a":0.05,"g":1.2}]}]],
 ["bees",[{"k":"v1","layers":[{"k":"drone","f":[220,224,441],"w":"sawtooth","g":0.02,"vib":[7,30],"ff":1200}]}]],
 ["owl night",[{"k":"v1","layers":[{"k":"chirp","rate":3,"f":[4000,5400],"n":[4,8],"d":0.025,"sw":1.04,"g":0.05},{"k":"chirp","rate":0.12,"f":[380,420],"n":2,"d":0.35,"sw":0.92,"g":0.2}]}]],
 ["waterfall",[{"k":"v1","layers":[{"k":"bed","n":"white","f":2500,"g":0.3},{"k":"bed","n":"brown","f":400,"g":0.3}]}]],
 ["woodpecker",[{"k":"v1","layers":[{"k":"chirp","rate":0.15,"f":[900,1100],"n":12,"d":0.018,"sw":1,"w":"square","g":0.12}]}]],
 ["earth hum",[{"k":"v1","layers":[{"k":"drone","f":[62.64,125.28],"g":0.08,"am":[7.83,0.6]}]}]],
 ['forest floor',[D([65.4,98,98.3],.4,{w:'triangle',lp:600,trem:[.06,.4]})]],
 ['reed drone',[DRN([1,1.5],.3,{w:'sawtooth',lp:900,vib:[.2,1.5],trem:[.09,.3]})]],
 ['canopy',[D([196,294,392.5],.18,{trem:[.05,.6],wide:1.6})]]]},
{id:'blood',n:'Blood',col:'#d8122f',line:'Pulse, iron and the red dark.',sig:[0,5,6],snd:[
 ['resting heart',[HB(56,.9)]],['quick heart',[HB(84,.8)]],['racing heart',[HB(118,.7)]],['two hearts',[HB(60,.8),HB(67,.6,{f:92})]],
 ['pulse in the ears',[SW([1,1],[90,260,90],.9,{n:'brown',ft:'lowpass',duty:.9})]],['vein hum',[D([55,55.6],.5,{trem:[1,.3]}),B('brown',140,.3)]],
 ['arterial rush',[B('brown',320,.6,{lfo:[1.1,.5]}),B('pink',1800,.06,{ft:'bandpass',q:.7,lfo:[1.1,.6]})]],['iron',[PI(.35,[70,180],5,.3,{h:2.76,att:.006}),PI(.2,[300,700],3,.1,{h:1.51,att:.004})]],
 ['thick drip',[PI(.5,[180,320],.16,.5,{drop:.55,att:.004})]],['womb',[B('brown',300,.6,{lfo:[1.13,.35]}),HB(68,.7)]],
 ['war drum',[{k:'beat',bpm:76,f:95,g:1,pat:[0,.5,.75],d:.3}]],['crimson',[DRN([1,1.2,1.5],.5,{w:'triangle',trem:[.07,.4]})]],
 ['bleed',[GL([5,5],[260,420],[.5],[5,8],.2,{w:'triangle'})]],['red tide',[SW([7,10],[200,700,200],.8,{n:'brown',ft:'lowpass'}),B('brown',120,.3)]],
 ['faint',[D([6200],.04,{trem:[.2,.6]}),HB(48,.5),B('pink',400,.1)]],['sacrifice',[{k:'beat',bpm:54,f:60,g:1,pat:[0],d:.5},PI(.12,[110,110],8,.25,{h:2.4,att:.01}),B('brown',200,.2)]],['blood chord',[DRN([.5,.6,.75],.35,{w:'sawtooth',lp:500,trem:[.06,.4]})]],['iron drone',[D([49,49.3,73.5],.5,{w:'triangle',lp:400,trem:[.9,.25]})]],['deep vein',[D([36.71,36.95],.7,{lp:160})]]]},
{id:'breath',n:'Breath',col:'#8fd4ff',line:'Air moving in and out of a body.',sig:[0,7,14],snd:[
 ['six breaths',[SW([10,10],[400,1100,400],.9,{duty:.95,rise:.42})]],['slow breathing',[SW([4.4,5],[300,700,300],.7,{duty:.85,rise:.4})]],['panting',[SW([.55,.7],[700,1600,700],.8,{duty:.8})]],
 ['close, left ear',[SW([3.6,4.4],[900,2400,900],.9,{pan:-.9,duty:.8})]],['close, right ear',[SW([3.3,4.1],[900,2400,900],.9,{pan:.9,duty:.8})]],
 ['sigh',[GL([6,6],[330,440],[.6],[1.4,2.2],.25,{w:'sawtooth',form:1}),SW([6,8],[1200,2200,600],.35,{duty:.3})]],
 ['whisper wind',[B('pink',1800,.5,{ft:'bandpass',q:1.2,sw:[.13,900],lfo:[.21,.5]})]],['the room breathes',[SW([5.5,6.5],[300,800,250],.35,{q:1.2,rise:.45})]],
 ['flute breath',[B('pink',440,1.6,{ft:'bandpass',q:18,lfo:[.12,.6]}),B('pink',660,1,{ft:'bandpass',q:18,lfo:[.09,.6]})]],['yawn',[GL([9,9],[500,640],[.45],[2.2,3],.22,{w:'sawtooth',form:1})]],
 ['ocean breath',[SW([8,9],[500,1500,500],.9,{q:2.2,duty:.95})]],['fire breath',[SW([.42,.46],[1400,2600,1400],.8,{duty:.5})]],
 ['choir breath',[B('pink',730,.9,{ft:'bandpass',q:7,lfo:[.1,.6]}),B('pink',1090,.5,{ft:'bandpass',q:7,lfo:[.1,.6]})]],['mouth',[BU(1.6,[1800,5200],[.004,.018],.9,{q:5})]],
 ['hum',[D([110,110.7,220],.5,{w:'triangle',lp:700,trem:[.1,.4]})]],['last breath',[SW([14,16],[900,1400,200],.9,{duty:.7,rise:.2}),B('brown',120,.2)]],['om',[D([68.05,136.1],.45,{w:'triangle',lp:900,trem:[.1,.4]})]],['breath choir',[DRN([1,1.5,2],.3,{w:'sawtooth',lp:1100,vib:[4.6,2.5],trem:[.1,.5]})]],['lungs',[D([98,147,196.4],.35,{w:'triangle',lp:700,trem:[.1,.35]})]]]},
{id:'magnetism',n:'Magnetism',col:'#7c5cff',line:'Fields, current and the hum in the walls.',sig:[4,6,13],snd:[
 ['mains, 60 Hz',[D([60,120,180],.6),D([240,360],.08,{w:'sawtooth',lp:900})]],['mains, 50 Hz',[D([50,100,150],.6),D([200,300],.08,{w:'sawtooth',lp:800})]],
 ['tesla coil',[D([120,121.5],.3,{w:'sawtooth',lp:2600,trem:[60,.6]}),BU(6,[2000,7000],[.002,.01],.6)]],['dynamo',[GL([4,3],[80,120],[4,1],[3,5],.25,{w:'sawtooth',lp:1800})]],
 ['earth field, 7.83',[PU(100,7.83,.7)]],['compass',[{k:'burst',rate:1,tick:1000,f:[2400,2600],d:[.01,.012],g:1.4,q:9,pan:0}]],
 ['lodestone',[D([98,98.5],.6),D([196,196.3],.25)]],['iron filings',[BU(22,[4000,9000],[.002,.006],.5,{q:4})]],['induction',[PU(200,8,.5),D([50],.3)]],
 ['scanner',[{k:'beat',bpm:210,f:420,g:.5,pat:[0],d:.06},{k:'beat',bpm:52,f:180,g:.6,pat:[0,.25,.5],d:.2}]],
 ['magnetic storm',[GL([2,3],[2000,5000],[1.4,.8],[2,4],.07,{}),B('violet',6000,.15,{ft:'highpass',lfo:[.1,.7]})]],['solenoid',[BU(2.2,[300,500],[.02,.03],1.2,{q:2}),D([60],.25)]],
 ['degauss',[GL([9,6],[900,1400],[.08],[1.2,1.8],.3,{w:'sawtooth',lp:3000}),BU(.12,[90,140],[.2,.3],1.5,{q:1,tick:500})]],
 ['field lines',[D([220,220.4,330,330.7],.5,{wide:1.6,trem:[.13,.6]})]],['wandering field',[D([440],.3,{vib:[.11,160]}),D([330],.2,{vib:[.07,90]})]],
 ['static cling',[PI(3,[300,900],.04,2,{att:.006})]]]},
{id:'heat',n:'Heat',col:'#f2401c',line:'Flame, steam and noon.',sig:[1,13,14],snd:[
 ['candle',[BU(1.4,[1800,5000],[.003,.012],.35),B('brown',300,.12)]],['campfire',[B('brown',240,.5,{lfo:[.6,.3]}),BU(9,[1200,6000],[.003,.02],.8,{q:1.5})]],
 ['hearth',[B('brown',140,.6,{lfo:[.1,.3]}),BU(1.5,[800,2500],[.01,.04],.25,{q:2})]],['bonfire',[B('brown',420,.9,{lfo:[.8,.3]}),B('pink',2500,.12,{ft:'bandpass',q:.6,lfo:[1.3,.5]}),BU(16,[1200,7000],[.003,.02],.9,{q:1.5})]],
 ['wildfire',[B('brown',700,1,{lfo:[.5,.3]}),B('pink',3000,.25,{ft:'bandpass',q:.5,lfo:[.9,.5]}),BU(26,[1000,8000],[.003,.03],1,{q:1.2})]],['glowing coals',[BU(.9,[2500,7000],[.003,.01],.5),PI(.15,[3000,5000],.4,.03,{drop:.7})]],
 ['lava',[B('brown',90,1.2,{lfo:[.2,.3]}),PI(.8,[60,140],.18,.5,{drop:1.8,att:.01})]],['steam',[SW([2.5,6],[3000,6000,4000],.7,{n:'white',ft:'highpass',duty:.5,rise:.1})]],
 ['geyser',[SW([9,14],[800,3500,1500],1,{n:'white',duty:.45,rise:.15}),B('brown',120,.4)]],['desert wind',[B('pink',900,.6,{ft:'bandpass',q:1,sw:[.09,500],lfo:[.06,.6]}),BU(5,[5000,9000],[.002,.005],.2)]],
 ['heat haze',[B('pink',2800,.2,{ft:'bandpass',q:1.5,sw:[.11,800],lfo:[.07,.5]}),D([98,98.35],.15,{trem:[.33,.5],lp:600})]],['boiling',[PI(9,[200,700],.07,.3,{drop:2,att:.006}),B('white',2500,.1,{ft:'highpass'})]],
 ['sauna',[SW([7,12],[4000,7000,5000],.6,{n:'white',ft:'highpass',duty:.25,rise:.05}),PI(.35,[900,1800],.09,.3,{drop:1.6}),B('brown',160,.2)]],
 ['kiln',[D([73,73.4,146],.6,{w:'triangle',trem:[.3,.3]}),B('brown',500,.3)]],['noon blaze',[D([126.22,252.44],.5,{trem:[.11,.4]}),B('pink',5000,.06,{ft:'highpass',lfo:[.3,.7]})]],
 ['fever',[D([311,317,466],.3,{vib:[.17,7],trem:[.4,.5]}),HB(96,.4)]],['molten',[D([41.2,41.45,82.4],.6,{w:'sawtooth',lp:220,trem:[.07,.5]})]],['ember drone',[D([110,165,165.4],.3,{w:'triangle',lp:700,trem:[.2,.3]})]],['forge hum',[DRN([.5,.75,1],.35,{w:'sawtooth',lp:600,vib:[.3,1.5]})]]]},
{id:'wet',n:'Ocean',col:'#19c8cf',line:'Everything water does.',sig:[1,16,10],snd:[
 ['drizzle',[B('white',5000,.18,{ft:'highpass'}),BU(8,[4000,9000],[.003,.008],.4,{q:6})]],['rain',[B('white',1400,.45,{ft:'highpass',lfo:[.07,.2]}),BU(26,[3000,9000],[.004,.014],.6,{q:6})]],
 ['downpour',[B('white',700,.9,{ft:'highpass'}),B('brown',300,.4),BU(40,[2000,8000],[.004,.016],.7,{q:5})]],['rain on glass',[PI(7,[1800,4200],.05,.3,{drop:.8,att:.002}),B('white',3000,.12,{ft:'highpass'})]],
 ['sea cave',[SW([5,9],[160,420,140],1.6,{n:'brown',ft:'lowpass',q:.8,rise:.55}),PI(.22,[70,130],2.2,.3,{drop:.75,att:.03})]],['cistern drips',[PI(.9,[600,1200],.9,.11,{drop:.55,att:.012}),B('brown',240,.24,{lfo:[.05,.4]})]],
 ['lake',[SW([3.5,5],[300,900,300],.7,{n:'brown',ft:'lowpass',pan:'alt'}),PI(.4,[500,1100],.08,.2,{drop:1.5})]],['surf',[SW([8,12],[300,2600,500],1,{ft:'lowpass',rise:.3}),B('brown',200,.3)]],
 ['underwater',[B('brown',380,.8,{q:1.2,lfo:[.21,.25]}),PI(2.5,[260,900],.08,.25,{drop:2.2,att:.006})]],['bubbles',[PI(7,[300,1400],.06,.3,{drop:2.4,att:.005})]],
 ['slow drip',[PI(.45,[900,2200],.09,.6,{drop:1.7,att:.004})]],['bath',[SW([2.5,3.5],[200,600,200],.5,{n:'brown',ft:'lowpass',q:.8}),PI(.5,[900,1600],.25,.08,{drop:.6,att:.01})]],
 ['steam shower',[B('white',3500,.4,{ft:'highpass'}),PI(4,[1500,3500],.05,.25,{drop:.8})]],['slick',[BU(2.2,[900,2600],[.01,.03],.8,{q:6}),PI(1.4,[500,1200],.05,.2,{drop:1.9})]],
 ['swamp',[PI(1.6,[150,500],.1,.4,{drop:2}),B('brown',260,.3),{k:'ping',rate:1.2,f:[820,940],d:.03,g:.15,w:'sawtooth'}]],['oil',[PI(.7,[90,220],.22,.6,{drop:1.9,att:.02}),B('brown',120,.3)]],['tide drone',[D([73.42,110,110.35],.5,{w:'triangle',lp:600,trem:[.08,.4]})]],['deep water',[D([55,55.25,82.4],.55,{w:'sawtooth',lp:260,trem:[.05,.5]})]],['drowned chord',[DRN([1,1.25,1.5],.4,{w:'triangle',lp:1100,vib:[.15,1.5],trem:[.06,.4]})]],['sea floor',[D([36.71,36.9],.7,{lp:180,trem:[.04,.5]})]]]},
{id:'universe',n:'Universe',col:'#4f6bff',line:'The sounds space would make if it could.',sig:[0,3,10],snd:[
 ['deep space',[D([36.7,55,55.3],.7,{trem:[.05,.5]}),B('brown',90,.4)]],['pulsar',[{k:'beat',bpm:84,f:880,g:.3,pat:[0],d:.05},{k:'burst',rate:1.4,tick:714,f:[3000,3200],d:[.01,.012],g:.6,q:9}]],
 ['far signal',[GL([2,3],[200,600],[3,.5],[3,5],.08,{lp:1800}),B('pink',1500,.1,{ft:'bandpass',q:3,sw:[.5,700]})]],['the sun',[B('pink',600,.7,{ft:'bandpass',q:.8,sw:[.05,350],lfo:[.08,.6]}),B('violet',7000,.1,{ft:'highpass',lfo:[.21,.8]})]],
 ['planet hum',[D([194.18,97.09],.5,{trem:[.1,.3]})]],['saturn rings',[PI(3,[2000,6000],1.6,.06,{h:1.5,att:.004}),D([147.85],.25)]],['black hole',[D([58.27,58.5,29.14],.9,{trem:[.03,.5]})]],
 ['first light',[B('white',3000,.25,{ft:'bandpass',q:.4}),B('pink',300,.15)]],['satellite',[{k:'beat',bpm:100,f:1400,g:.25,pat:[0,.5],d:.12}]],
 ['comet',[GL([7,7],[2500,4000],[.15],[3,5],.12,{}),B('violet',6000,.1,{ft:'highpass',lfo:[.14,.9]})]],['nebula',[DRN([3,3.02,4.49,6.03],.15,{trem:[.07,.6],vib:[.2,.6],lp:3000}),B('pink',1600,.06,{ft:'bandpass',q:6,sw:[.03,600]})]],
 ['stellar forge',[GL([5,5],[90,160],[6],[4,6],.2,{w:'triangle'}),BU(3,[3000,9000],[.003,.01],.3)]],['blood moon',[B('pink',500,1.2,{ft:'bandpass',q:6,pan:.11}),D([110],.2)]],
 ['gravity wave',[GL([7,5],[34,48],[5],[2,3],1.5,{lp:300})]],['the spheres',[D([126.22,141.27,221.23,144.72,183.58,147.85],.5,{wide:1.6,trem:[.05,.5]})]],['eclipse',[D([27.5,27.55],.4,{trem:[.03,.5]}),B('pink',3200,.02,{ft:'bandpass',q:1.5,lfo:[.02,.9]})]]]},
{id:'lust',n:'Obsession',col:'#ff2d73',line:'Heat under the skin.',sig:[0,1],snd:[
 ["breath on skin",[{"k":"v1","layers":[{"k":"whisper","rate":0.3,"g":0.12},{"k":"bed","n":"pink","ft":"bandpass","f":1100,"q":0.5,"g":0.09,"lfo":[0.21,0.08]}]}]],
 ["heartbeat close",[{"k":"v1","layers":[{"k":"beat","bpm":62,"f":52,"g":0.42,"pat":[0,0.28]},{"k":"bed","n":"brown","f":150,"g":0.14,"lfo":[0.1,0.06]}]}]],
 ["sighs",[{"k":"v1","layers":[{"k":"glide","rate":0.2,"f":[380,560],"sw":[0.55,0.8],"d":[1.4,2.6],"g":0.08},{"k":"bed","n":"pink","ft":"bandpass","f":1600,"q":0.4,"g":0.05,"lfo":[0.2,0.05]}]}]],
 ["velvet choir",[{"k":"v1","layers":[{"k":"choir","deg":[0,3,7],"oct":1,"fm":[650,1080,2650],"g":0.08},{"k":"pad","deg":[0,3],"oct":0.5,"g":0.03,"cut":600,"drift":26}]}]],
 ["moan",[{"k":"v1","layers":[{"k":"drone","f":[196,294],"w":"sawtooth","ff":640,"vib":[5,9],"am":[0.16,0.9],"g":0.03},{"k":"choir","deg":[0],"oct":0.5,"fm":[450,800,2830],"g":0.06}]}]],
 ["kiss",[{"k":"v1","layers":[{"k":"ping","rate":0.55,"f":[280,460],"d":0.14,"g":0.09,"drop":0.7},{"k":"whisper","rate":0.12,"g":0.07}]}]],
 ["touch",[{"k":"v1","layers":[{"k":"orbit","src":"air","f":3200,"rate":0.11,"rad":0.8,"g":0.07},{"k":"orbit","src":"air","f":1800,"rate":-0.07,"rad":1,"g":0.05}]}]],
 ["temptation",[{"k":"v1","layers":[{"k":"music","rate":0.1,"g":0.05},{"k":"drone","rel":[0.5,0.7071],"w":"triangle","ff":800,"g":0.03,"am":[0.07,0.5]}]}]],
 ["rising heat",[{"k":"v1","layers":[{"k":"shepard","g":0.05,"rate":0.022222222222222223,"dir":1},{"k":"pad","deg":[0,4],"oct":0.5,"g":0.03,"cut":700,"drift":30,"am":0.4}]}]],
 ["slow grind",[{"k":"v1","layers":[{"k":"beat","bpm":72,"f":46,"g":0.4,"pat":[0,0.62]},{"k":"glide","rate":0.3,"f":[70,120],"sw":[0.8,1.25],"d":[0.8,1.6],"fm":2,"w":"sawtooth","g":0.08}]}]],
 ["ecstasy",[{"k":"v1","layers":[{"k":"pad","deg":[0,4,7],"oct":2,"g":0.02,"cut":2600,"drift":14},{"k":"shimmer","rate":2,"oct":[4,8],"d":[1.5,3],"g":0.02},{"k":"beat","bpm":124,"f":58,"g":0.2,"pat":[0]}]}]],
 ["afterglow",[{"k":"v1","layers":[{"k":"pad","deg":[0,2,4,6],"oct":0.5,"g":0.04,"cut":800,"drift":30},{"k":"shimmer","rate":0.4,"oct":[2,4],"d":[4,8],"g":0.02},{"k":"bed","n":"pink","f":500,"g":0.04}]}]]]},
{id:'celestial',n:'Celestial',col:'#a865ec',line:'Light, height and voices far above.',sig:[1,16,10],/* softer and cloudier: cloud replaces cathedral air in the start-up trio */snd:[
 ['cathedral choir',[B('pink',730,.6,{ft:'bandpass',q:9}),DRN([1,1.0036,1.5,2],.35,{w:'sawtooth',lp:1400,trem:[.1,.3],reg:220})]],['high choir',[DRN([1,1.0023,1.5,2],.3,{w:'sine',lp:2200,trem:[.08,.5],vib:[4.6,1.2],reg:880})]],
 ['harp',[{k:'ping',rate:1.6,deg:[4,14],d:2.4,g:.25,att:.004,h:2}]],['crystal bowls',[{k:'ping',rate:.22,deg:[0,7],d:9,g:.3,att:.4,h:2.71,tick:300}]],
 ['glass bells',[{k:'ping',rate:.9,deg:[7,14],oct:2,d:3,g:.1,att:.003,h:2.76}]],['dawn light',[GL([3,4],[600,900],[1.5],[2.5,3.5],.08,{form:1.4}),B('pink',4000,.04,{ft:'highpass',lfo:[.08,.7]})]],
 ['starlight',[PI(.9,[0,0],3.2,.3,{deg:[7,14],att:.45,tick:300})]],['cathedral air',[B('pink',500,.4,{ft:'bandpass',q:.5,lfo:[.05,.4]}),B('brown',150,.2)]],
 ['organ',[DRN([.5,1,1.5,2,3],.6)]],['crown tone, 963',[D([963],.2),D([481.5],.2)]],['nimbus',[DRN([1,2,3,4,6,8],.6,{trem:[.06,.6],lp:1000,wide:1.6})]],
 ['dawn',[{k:'ping',rate:2.6,f:[2200,5200],d:.09,g:.12,drop:1.3},B('pink',3000,.05,{ft:'highpass'})]],['seraph',[{k:'shep',dir:1,g:.5}]],
 ['far bells',[{k:'ping',rate:.14,deg:[0,4],d:7,g:.25,att:.008,h:2.4,tick:300}]],['overtone halo',[DRN([4,5,6,8],.15,{trem:[.09,.6],lp:2400})]],
 ['ascension',[DRN([1,1.25,1.5,2,2.5,3],.5,{trem:[.06,.6]}),{k:'shep',dir:1,g:.2}]],
 ['cloud',[DRN([1,1.004,1.5,2,2.996],.45,{lp:1000,trem:[.04,.8],wide:1.8}),SW([7,11],[300,1100,400],.22,{n:'pink',ft:'bandpass',q:.6,pan:'move',rise:.5})]]]},
{id:'animal',n:'Raw',col:'#e3247a',line:'Fur, teeth and the call across the dark.',sig:[0,3,14],snd:[
 ['purring cat',[D([27,27.3],.9,{w:'sawtooth',lp:170,trem:[.42,.5]})]],['great cat',[D([20,20.2],1,{w:'sawtooth',lp:140,trem:[.3,.5]}),SW([3.4,4],[200,500,200],.4,{n:'brown',ft:'lowpass'})]],
 ['snarl',[GL([7,5],[70,95],[.85],[1.8,2.8],.4,{w:'sawtooth',lp:480,am:31})]],['wolf',[GL([13,10],[290,330],[1.6,1.55,1.1],[3,4],.3,{})]],['the pack',[GL([8,6],[260,360],[1.6,1.5,1.1],[3,4.5],.25,{n:3,gap:1.2})]],
 ['wings',[SW([2.4,3.6],[220,560,220],.55,{q:.7,pan:'move',rise:.4})]],['close heart',[HB(64,.55,{f:62}),B('brown',160,.12,{lfo:[.08,.4]})]],['stag',[GL([10,8],[140,180],[1.5,.8],[1.6,2.4],.4,{w:'sawtooth',form:.7,am:24})]],
 ['far hooves',[HB(52,.35,{f:58,pat:[0,.22,.5,.72],d:.2})]],['mating call',[GL([4,5],[180,320],[1.6,.7],[1.2,2],.5,{form:.9})]],
 ['in the grass',[B('pink',650,.22,{ft:'bandpass',q:.8,lfo:[.11,.5]}),BU(.7,[420,900],[.12,.3],.9,{q:1,n:2,gap:.18})]],['courtship',[GL([2,3],[700,1100],[1.3,.9,1.2],[.7,1.1],.12,{lp:2600,n:2,gap:.5})]],
 ['whale',[GL([9,9],[110,130],[2.1,1.4,.8],[4,5],.5,{lp:900})]],['serpent',[SW([6,9],[900,1900,1000],.22,{q:.7,duty:.8,rise:.5}),B('brown',120,.25,{lfo:[.05,.4]})]],
 ['musk',[D([55,82.6],.28,{w:'triangle',trem:[.07,.4],lp:400}),B('brown',220,.3,{lfo:[.06,.4]})]],['the stalk',[BU(.2,[380,900],[.04,.09],.8,{q:1.5,tick:400}),SW([3.8,4.6],[500,1100,500],.25,{duty:.8}),B('pink',300,.08)]],['den',[D([46.25,46.5,69.3],.55,{w:'sawtooth',lp:240,trem:[.3,.4]})]],['body heat',[D([82.4,123.5],.35,{w:'triangle',lp:500,trem:[.08,.4]})]],['night chord',[DRN([.5,.6,.75,.9],.4,{w:'triangle',lp:800,trem:[.05,.5]})]]]},
{id:'dragon',n:'Dragon',col:'#ff7a1e',line:'Fire, hoard and the gold beneath the mountain.',sig:[0,1,11],snd:[
 ['float',[CH('lucid',136.1,[[0,2,4,6],[1,3,5,7],[-2,2,4,7],[3,5,7,9],[0,4,6,9]],[10,15],.21,{eg:4,fx:{root:136.1,shape:1.3,bloom:.5,shimmer:.5,space:.72,echo:.18,drive:.2}})]],
 ['choir',[CH('overtones',128,[[0,4,7],[2,5,9],[0,3,7],[4,7,11]],[12,18],.18,{w:'sine',vib:1,att:3.4,patch:'choir',eg:5.2,fx:{root:128,shape:2.2,bloom:.62,shimmer:.78,space:.9,echo:.1,drive:.15}})]],
 ['rise',[CH('timaeus',144,[[0,2,4,7],[1,4,6,8],[2,4,7,9],[3,5,7,10]],[7,10],.22,{att:1.8,rel:2.4,eg:4,fx:{root:144,shape:5.2,bloom:.72,shimmer:.62,space:.66,echo:.38,drive:.3}})]],
 ['deep',[CH('hirajoshi',108,[[0,2,4],[-1,2,4],[0,3,5]],[18,26],.19,{w:'sine',att:4,rel:5,eg:4.5,fx:{root:108,shape:.4,bloom:.22,shimmer:.35,space:1,echo:.06,drive:.1}})]],
 /* the twelve Dragon soundscapes of Black Dragon: Ascension, written in this stone's own terms */
 ['furnace breath',[B('brown',240,.4,{lfo:[.11,.32]}),B('pink',520,.12,{ft:'bandpass',q:.5,lfo:[.11,.1]})]],
 ['dripstone',[PI(.5,[900,2200],.5,.14,{drop:.6}),B('brown',100,.32)]],
 ['the great heart',[HB(36,.5,{f:38,pat:[0,.2]}),DRN([.125],.07)]],
 ['black sky',[B('pink',700,.2,{ft:'bandpass',q:.5,sw:[.06,500],lfo:[.08,.1]}),B('brown',320,.3,{lfo:[.5,.3]})]],
 ['vast wings',[GL([1.4,1.2],[70,150],[.6],[.7,1.2],.26,{lp:900}),B('pink',380,.22,{lfo:[.5,.22]})]],
 ['sleeping gold',[PI(1.6,[2500,5500],.2,.08,{h:2.76,att:.01}),D([126.22,189.33],.075,{trem:[.05,.4]})]],
 ['ash and ember',[BU(6,[1500,4500],[.01,.04],.12,{q:3}),B('brown',300,.25,{lfo:[.3,.1]})]],
 ['abyssus',[DRN([.25,.2505],.08),B('brown',80,.3,{lfo:[.03,.1]}),PI(.1,[300,600],3,.05,{drop:.8})]],
 ['the warning',[GL([5,6],[45,80],[.95],[2,4],.2,{w:'sawtooth',lp:600}),B('brown',160,.25,{lfo:[.09,.2]})]],
 ['rumble',[D([27.5,55],.16,{w:'sawtooth',lp:220,trem:[24,.9]}),DRN([.25,.375],.07,{lp:300})]],
 ['draconis',[DRN([.5,.75],.1,{w:'sawtooth',lp:900,vib:[5,2],trem:[.07,.3]}),DRN([.5],.04,{w:'triangle',lp:500,trem:[.05,.5]})]],
 ['ignis',[B('white',1100,.6,{ft:'bandpass',q:.6,sw:[.2,700],lfo:[.3,.12]}),BU(4,[1200,3500],[.01,.05],.4,{q:3}),GL([4,4],[60,110],[1.5],[1.5,3],.4,{w:'sawtooth',lp:500})]]]},
{id:'freeze',n:'Temple',col:'#2c46c8',line:'Ice, snow and the stillness under them.',sig:[0,1,6],snd:[
 ["ice cracks",[{"k":"v1","layers":[{"k":"burst","rate":0.5,"f":[1200,5000],"q":8,"d":[0.02,0.12],"g":0.4},{"k":"chirp","rate":0.25,"f":[1800,4200],"n":[2,5],"d":0.03,"sw":[0.6,0.9],"w":"square","g":0.12},{"k":"bed","n":"brown","f":180,"g":0.15}]}]],
 ["snow hush",[{"k":"v1","layers":[{"k":"bed","n":"white","ft":"bandpass","f":5200,"q":0.3,"g":0.05,"lfo":[0.05,0.02]},{"k":"bed","n":"pink","f":700,"g":0.1,"lfo":[0.03,0.05]}]}]],
 ["frozen lake",[{"k":"v1","layers":[{"k":"glide","rate":0.18,"f":[90,240],"sw":[0.4,0.8],"d":[0.6,1.6],"g":0.3},{"k":"ping","rate":0.4,"f":[700,1800],"d":0.9,"g":0.09,"drop":0.5},{"k":"bed","n":"brown","f":120,"g":0.2}]}]],
 ["blizzard",[{"k":"v1","layers":[{"k":"bed","n":"white","ft":"bandpass","f":900,"q":0.9,"g":0.22,"sw":[0.13,600],"lfo":[0.09,0.12]},{"k":"bed","n":"pink","ft":"highpass","f":3500,"g":0.05,"lfo":[0.21,0.03]},{"k":"glide","rate":0.4,"f":[400,900],"sw":[0.7,1.5],"d":[1.5,3.5],"fm":2,"w":"sawtooth","g":0.06}]}]],
 ["icicles",[{"k":"v1","layers":[{"k":"ping","rate":1.4,"scale":[4,8],"d":1.6,"g":0.06,"h":3.98},{"k":"ping","rate":0.5,"f":[3500,7000],"d":0.5,"g":0.04,"drop":0.9}]}]],
 ["glacier",[{"k":"v1","layers":[{"k":"drone","rel":[0.25,0.2512],"g":0.07,"am":[0.04,0.4]},{"k":"glide","rate":0.08,"f":[50,110],"sw":[0.6,0.9],"d":[3,6],"g":0.25},{"k":"bed","n":"brown","f":90,"g":0.3,"lfo":[0.02,0.15]}]}]],
 ["aurora",[{"k":"v1","layers":[{"k":"pad","deg":[0,4,7],"oct":2,"g":0.018,"cut":2400,"drift":20},{"k":"shimmer","rate":0.7,"oct":[8,16],"d":[3,6],"g":0.018},{"k":"orbit","src":"air","f":5200,"rate":0.05,"rad":1.3,"g":0.05}]}]],
 ["diamond dust",[{"k":"v1","layers":[{"k":"shimmer","rate":2.2,"oct":[16,32],"d":[1,2],"g":0.012},{"k":"glassh","rate":0.3,"g":0.04}]}]],
 ["frost choir",[{"k":"v1","layers":[{"k":"choir","deg":[0,3,5],"oct":2,"fm":[400,1700,2600],"g":0.07},{"k":"bed","n":"white","ft":"highpass","f":6000,"g":0.012}]}]],
 ["ice chimes",[{"k":"v1","layers":[{"k":"ping","rate":0.9,"scale":[4,8],"d":3,"g":0.07,"h":2.76,"w":"triangle"},{"k":"bed","n":"pink","ft":"bandpass","f":1800,"q":0.6,"g":0.05,"sw":[0.08,700]}]}]],
 ["deep freeze",[{"k":"v1","layers":[{"k":"pad","deg":[0,4],"oct":0.25,"g":0.05,"cut":380,"drift":34,"am":0.5},{"k":"drone","rel":[0.125],"g":0.08},{"k":"beat","bpm":40,"f":46,"g":0.3,"pat":[0]}]}]],
 ["stillness",[{"k":"v1","layers":[{"k":"bed","n":"pink","f":400,"g":0.05},{"k":"ping","rate":0.08,"scale":[2,4],"d":14,"g":0.1,"h":2},{"k":"drone","rel":[1,1.002],"ff":2000,"g":0.012}]}]]]},
{id:'magic',n:'Black Magic',col:'#1c1820',line:'Dread, sulphur and the voice that answers back.',sig:[0,1,2],snd:[
 ["invocation",[{"k":"v1","layers":[{"k":"choir","deg":[0,1,4],"oct":0.5,"fm":[300,580,900],"g":0.05},{"k":"drone","rel":[0.25,0.2506],"w":"sawtooth","ff":220,"g":0.04,"am":[0.05,0.3]},{"k":"whisper","rate":0.08,"g":0.035},{"k":"burst","rate":2.2,"f":[700,1700],"q":1.2,"d":[0.004,0.02],"a":0.004,"g":0.1}]}]],
 ["the pact",[{"k":"v1","layers":[{"k":"drone","rel":[0.5,0.70710678],"w":"sawtooth","ff":460,"g":0.032,"vib":[0.11,5]},{"k":"bed","n":"brown","f":90,"g":0.13,"lfo":[0.04,0.06]},{"k":"burst","rate":2.2,"f":[700,1700],"q":1.2,"d":[0.004,0.02],"a":0.004,"g":0.1},{"k":"burst","rate":0.12,"f":[1100,2200],"q":0.6,"d":[0.18,0.38],"a":0.04,"n":"pink","g":0.07}]}]],
 ["goetia",[{"k":"v1","layers":[{"k":"whisper","rate":0.18,"g":0.06},{"k":"drone","rel":[0.25],"w":"sawtooth","ff":160,"g":0.045,"am":[0.03,0.3]},{"k":"shepard","g":0.03,"rate":0.009,"dir":-1},{"k":"ping","rate":0.35,"f":[420,820],"d":0.6,"g":0.05,"drop":0.62}]}]],
 ["malediction",[{"k":"v1","layers":[{"k":"pad","deg":[0,1,6],"oct":0.5,"g":0.034,"cut":500,"drift":40},{"k":"thump","rate":0.3,"f":33,"d":2.5,"g":0.16},{"k":"bed","n":"pink","ft":"bandpass","f":380,"q":1.4,"g":0.05,"lfo":[0.05,0.04],"sw":[0.035,220]},{"k":"thump","rate":0.45,"f":72,"d":0.28,"g":0.06}]}]],
 ["nigredo",[{"k":"v1","layers":[{"k":"bed","n":"brown","f":70,"g":0.15,"lfo":[0.025,0.07]},{"k":"drone","rel":[0.125,0.1875],"w":"triangle","ff":200,"g":0.05,"am":[0.02,0.25]},{"k":"burst","rate":2.2,"f":[700,1700],"q":1.2,"d":[0.004,0.02],"a":0.004,"g":0.1},{"k":"bed","n":"brown","f":48,"g":0.08,"lfo":[0.02,0.06]}]}]],
 ["left hand path",[{"k":"v1","layers":[{"k":"shepard","g":0.04,"rate":0.015,"dir":-1},{"k":"drone","rel":[1,1.0666666666666667],"w":"sine","ff":900,"g":0.02,"am":[0.045,0.45]},{"k":"thump","rate":0.45,"f":72,"d":0.28,"g":0.06},{"k":"ping","rate":0.35,"f":[420,820],"d":0.6,"g":0.05,"drop":0.62}]}]],
 ["familiar",[{"k":"v1","layers":[{"k":"orbit","src":"tone","deg":1,"oct":0.5,"rate":0.06,"rad":1.6,"g":0.03},{"k":"whisper","rate":0.12,"g":0.05},{"k":"bed","n":"brown","f":110,"g":0.07},{"k":"burst","rate":0.4,"f":[600,1400],"q":0.7,"d":[0.12,0.3],"a":0.05,"n":"pink","g":0.05}]}]],
 ["grimoire",[{"k":"v1","layers":[{"k":"pad","deg":[0,2,6],"oct":0.25,"g":0.04,"cut":400,"drift":35},{"k":"bed","n":"pink","ft":"bandpass","f":300,"q":2,"g":0.06,"sw":[0.02,160]},{"k":"burst","rate":0.12,"f":[1100,2200],"q":0.6,"d":[0.18,0.38],"a":0.04,"n":"pink","g":0.07},{"k":"burst","rate":2.2,"f":[700,1700],"q":1.2,"d":[0.004,0.02],"a":0.004,"g":0.1}]}]],
 ["necromancy",[{"k":"v1","layers":[{"k":"choir","deg":[0,6],"oct":0.5,"fm":[250,500,800],"g":0.05},{"k":"glide","rate":0.14,"f":[60,90],"sw":[1.3,1.6],"d":[4,7],"g":0.05,"w":"triangle"},{"k":"bed","n":"brown","f":48,"g":0.08,"lfo":[0.02,0.06]},{"k":"ping","rate":0.35,"f":[420,820],"d":0.6,"g":0.05,"drop":0.62}]}]],
 ["blood oath",[{"k":"v1","layers":[{"k":"thump","rate":0.5,"f":40,"d":1.8,"g":0.15},{"k":"drone","rel":[0.5,0.5333333333333333],"w":"sawtooth","ff":300,"g":0.035,"am":[0.07,0.3]},{"k":"ping","rate":0.35,"f":[420,820],"d":0.6,"g":0.05,"drop":0.62}]}]],
 ["black sigil",[{"k":"v1","layers":[{"k":"drone","rel":[1,1.41421356,2],"w":"sine","ff":700,"g":0.02,"am":[0.03,0.5]},{"k":"bed","n":"brown","f":110,"g":0.1,"lfo":[0.05,0.05]},{"k":"bed","n":"pink","ft":"bandpass","f":380,"q":1.4,"g":0.05,"lfo":[0.05,0.04],"sw":[0.035,220]}]}]],
 ["evocation",[{"k":"v1","layers":[{"k":"glide","rate":0.15,"f":[40,55],"sw":[1.5,2],"d":[5,8],"g":0.06,"w":"triangle"},{"k":"choir","deg":[0,1],"oct":0.25,"fm":[260,520,780],"g":0.05},{"k":"drone","rel":[0.25,0.35355339],"w":"sawtooth","ff":200,"g":0.03},{"k":"bed","n":"pink","ft":"bandpass","f":380,"q":1.4,"g":0.05,"lfo":[0.05,0.04],"sw":[0.035,220]},{"k":"whisper","rate":0.08,"g":0.035}]}]]]},
{id:'wyrm',n:'Wyrm',col:'#7f9a3c',line:'Scale, soil and the long thing moving through the dark below.',sig:[0,1,7],snd:[
 ["slither",[{"k":"v1","layers":[{"k":"bed","n":"pink","ft":"bandpass","f":1300,"q":0.8,"g":0.05,"sw":[0.07,600],"lfo":[0.13,0.04]},{"k":"bed","n":"brown","f":200,"g":0.18,"lfo":[0.06,0.1]}]}]],
 ["undulate",[{"k":"v1","layers":[{"k":"drone","rel":[0.25,0.375],"w":"triangle","ff":320,"g":0.06,"am":[0.09,0.5]},{"k":"bed","n":"brown","f":120,"g":0.2,"lfo":[0.09,0.15]}]}]],
 ["mud",[{"k":"v1","layers":[{"k":"bed","n":"brown","f":160,"g":0.3,"lfo":[0.05,0.12]},{"k":"ping","rate":0.35,"f":[80,150],"d":0.3,"g":0.12,"drop":0.6}]}]],
 ["burrow",[{"k":"v1","layers":[{"k":"bed","n":"brown","f":90,"g":0.35,"lfo":[0.04,0.15]},{"k":"burst","n":"brown","rate":0.8,"f":[250,600],"q":1,"d":[0.1,0.25],"g":0.06}]}]],
 ["hiss",[{"k":"v1","layers":[{"k":"bed","n":"pink","ft":"bandpass","f":2200,"q":0.6,"g":0.04,"lfo":[0.07,0.035],"sw":[0.05,500]},{"k":"bed","n":"brown","f":140,"g":0.12}]}]],
 ["coil",[{"k":"v1","layers":[{"k":"orbit","src":"air","f":900,"rate":0.05,"rad":1.3,"g":0.05},{"k":"orbit","src":"air","f":1500,"rate":-0.035,"rad":1.6,"g":0.03},{"k":"drone","rel":[0.125],"w":"triangle","ff":200,"g":0.05}]}]],
 ["wyrm song",[{"k":"v1","layers":[{"k":"glide","rate":0.1,"f":[50,80],"sw":[0.7,1.4],"d":[4,7],"w":"sawtooth","fm":2,"g":0.2},{"k":"bed","n":"brown","f":150,"g":0.2,"lfo":[0.07,0.12]}]}]],
 ["deep earth",[{"k":"v1","layers":[{"k":"drone","rel":[0.125,0.1875],"w":"triangle","ff":220,"g":0.07,"am":[0.05,0.4]},{"k":"bed","n":"brown","f":80,"g":0.3,"lfo":[0.03,0.1]}]}]],
 ["shed skin",[{"k":"v1","layers":[{"k":"whisper","rate":0.18,"g":0.06},{"k":"bed","n":"pink","ft":"bandpass","f":800,"q":0.6,"g":0.06,"lfo":[0.11,0.05]}]}]],
 ["worm cast",[{"k":"v1","layers":[{"k":"ping","rate":0.45,"f":[110,220],"d":0.5,"g":0.1,"drop":0.7,"w":"triangle"},{"k":"bed","n":"brown","f":260,"g":0.12,"lfo":[0.08,0.08]}]}]],
 ["under river",[{"k":"v1","layers":[{"k":"bed","n":"brown","f":320,"g":0.25,"lfo":[0.06,0.15]},{"k":"bed","n":"pink","ft":"bandpass","f":600,"q":1.2,"g":0.07,"sw":[0.05,250],"lfo":[0.09,0.05]}]}]],
 ["ouroboros",[{"k":"v1","layers":[{"k":"shepard","g":0.05,"rate":0.02,"dir":-1},{"k":"pad","deg":[0,2,4],"oct":0.5,"g":0.03,"cut":500,"drift":30}]}]]]},
{id:'sand',n:'Sand',col:'#e2b46e',line:'Wind, grains and the deep drum of the desert.',sig:[0,1,2],snd:[
 ["Spice Melange",[{"k":"v1","layers":[{"k":"drone","rel":[1,1.5],"w":"triangle","ff":1200,"g":0.03,"am":[0.07,0.35]},{"k":"shimmer","rate":0.6,"oct":[4,8],"d":[2,4],"g":0.015},{"k":"bed","n":"pink","ft":"bandpass","f":650,"q":0.6,"g":0.07,"lfo":[0.05,0.05]}]}]],
 ["Sandworm",[{"k":"v1","layers":[{"k":"glide","rate":0.06,"f":[28,45],"sw":[0.5,0.7],"d":[6,10],"g":0.32},{"k":"bed","n":"brown","f":120,"g":0.25,"lfo":[0.04,0.15]}]}]],
 ["Mirage",[{"k":"v1","layers":[{"k":"pad","deg":[0,2,4],"oct":1,"g":0.035,"cut":1400,"drift":20},{"k":"ping","rate":0.15,"scale":[2,4],"d":9,"g":0.07,"h":2,"w":"triangle"}]}]],
 ["Hollow Rock",[{"k":"v1","layers":[{"k":"bed","n":"brown","f":200,"g":0.2,"lfo":[0.06,0.1]},{"k":"ping","rate":0.3,"f":[500,1100],"d":0.8,"g":0.06,"drop":0.7},{"k":"drone","rel":[0.5,0.502],"ff":400,"g":0.05}]}]],
 ["Sand Drum",[{"k":"v1","layers":[{"k":"beat","bpm":52,"f":46,"g":0.38,"pat":[0,0.62]},{"k":"bed","n":"brown","f":90,"g":0.15}]}]],
 ["Singing Dunes",[{"k":"v1","layers":[{"k":"choir","deg":[0,4],"oct":0.5,"fm":[500,900,2400],"g":0.09},{"k":"whisper","rate":0.15,"g":0.06}]}]],
 ["Buried Voices",[{"k":"v1","layers":[{"k":"shepard","g":0.04,"rate":0.02,"dir":-1},{"k":"choir","deg":[0,2,4],"oct":1,"fm":[400,1100,2600],"g":0.05}]}]],
 ["Oasis",[{"k":"v1","layers":[{"k":"ping","rate":0.5,"f":[700,1600],"d":1.2,"g":0.06,"drop":0.5},{"k":"drone","rel":[2,3.01],"ff":1800,"g":0.012,"am":[0.1,0.5]},{"k":"bed","n":"pink","ft":"bandpass","f":900,"q":0.5,"g":0.05,"lfo":[0.07,0.04]}]}]],
 ["Priestess",[{"k":"v1","layers":[{"k":"choir","deg":[0,3,5],"oct":2,"fm":[350,1700,2700],"g":0.06},{"k":"ping","rate":0.08,"scale":[1,2],"d":12,"g":0.09,"h":2.4}]}]],
 ["Flow",[{"k":"v1","layers":[{"k":"bed","n":"pink","ft":"bandpass","f":450,"q":0.5,"g":0.2,"sw":[0.05,300],"lfo":[0.06,0.1]},{"k":"bed","n":"brown","f":250,"g":0.2,"lfo":[0.03,0.12]},{"k":"orbit","src":"air","f":1200,"rate":0.05,"rad":1.4,"g":0.05}]}]],
 ["Desert Glass",[{"k":"v1","layers":[{"k":"ping","rate":0.2,"f":[400,900],"d":6,"g":0.07,"h":2.76,"w":"triangle"},{"k":"drone","rel":[0.25],"ff":300,"g":0.05,"am":[0.05,0.3]}]}]],
 ["Sandstorm",[{"k":"v1","layers":[{"k":"bed","n":"pink","ft":"bandpass","f":700,"q":0.4,"g":0.18,"sw":[0.12,500],"lfo":[0.11,0.12]},{"k":"glide","rate":0.1,"f":[60,120],"sw":[0.6,0.8],"d":[3,5],"g":0.2},{"k":"orbit","src":"air","f":1600,"rate":-0.12,"rad":1.2,"g":0.06}]}]],
 ["Hourglass",[{"k":"v1","layers":[{"k":"hourglass","g":0.5,"n":3,"den":40,"oct":2,"every":9}]}]]]}
];
/* real recordings on the pads where synthesis sounds least real; the synth version is the fallback */
const REAL={'e:animal:0':['purr',1],'e:animal:3':['wolf',0],'e:breath:1':['breath',1],'e:wet:1':['rain',1],'e:heat:1':['fire',1],'e:celestial:0':['choir',1]};
const RLV={'e:animal:0':.49,'e:animal:3':.23,'e:breath:1':4,'e:celestial:0':1.4,'e:heat:1':.7,'e:wet:1':3};
const SB={};
function loadS(ctx,name){return SB[name]||(SB[name]=audioFetch('audio/'+name+'.mp3').then(r=>{if(!r.ok)throw new Error('missing');return r.arrayBuffer()}).then(b=>new Promise((ok,no)=>ctx.decodeAudioData(b,ok,no))))}
G.sample=(name,loop,fallback)=>(ctx,out,L)=>{let dead=false;L.src.push({stop(){dead=true}});
  loadS(ctx,name).then(buf=>{if(dead)return;const play=t=>{const s=ctx.createBufferSource();s.buffer=buf;s.connect(out);s.start(t||0);L.src.push(s)};
    /* a looped recording plays as overlapping copies with equal-power crossfades, so there is never a seam or a cut */
    const xf=Math.min(3,buf.duration*.22),per=buf.duration-xf,cin=new Float32Array(48),cout=new Float32Array(48);
    for(let i=0;i<48;i++){cin[i]=Math.sin(Math.PI/2*i/47);cout[i]=Math.cos(Math.PI/2*i/47)}
    const voice=(t,first)=>{const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=buf;if(first)g.gain.value=1;else{g.gain.value=0;g.gain.setValueCurveAtTime(cin,t,xf)}
      g.gain.setValueCurveAtTime(cout,t+per,xf);s.connect(g).connect(out);s.start(t);s.stop(t+buf.duration+.05);L.src.push(s)};
    if(loop){let next=ctx.currentTime+.02;voice(next,1);L.every(250,t=>{while(next+per<t+1.5){next+=per;voice(next)}})}else{let next=0;L.every(500,t=>{if(t<next)return;next=t+buf.duration+5+Math.random()*9;play(t)})}})
  .catch(()=>{delete SB[name];if(!dead)fallback(ctx,out,L)})};
/* loudness trims per environment sound, filled in from measurement */
/* darker names for a few stone sounds (2026-11-28); sounds are keyed by id, so only the shown name changes */
{const SNDREN={"e:lust:8":"black sands of time","e:lust:4":"obsidian","e:dream:6":"the firmament","e:celestial:6":"cold light","e:dream:7": "the threshold", "e:dream:8": "empty nursery", "e:dream:10": "white sleep", "e:nature:7": "the hive", "e:nature:10": "drumming wood", "e:nature:4": "marsh chorus", "e:breath:9": "drowse", "e:breath:14": "inner hum", "e:magnetism:15": "static", "e:wet:9": "rising air", "e:celestial:2": "the lyre", "e:celestial:8": "loft organ", "e:celestial:11": "matins", "e:celestial:15": "rapture", "e:animal:0": "deep purr"};for(const id in SNDREN){const [,st,i]=id.split(':'),e=ENVS.find(x=>x.id===st);if(e&&e.snd[+i])e.snd[+i][0]=SNDREN[id]}}
const ELV={"e:blood:1":1.6,
 "e:blood:5":0.69,
 "e:blood:6":1.67,
 "e:blood:8":1.6,
 "e:blood:9":1.9,
 "e:blood:11":1.72,
 "e:blood:13":2.5,
 "e:blood:14":2.5,
 "e:blood:15":1.41,
 "e:breath:1":1.6,
 "e:breath:2":1.6,
 "e:breath:6":1.22,
 "e:breath:7":2.2,
 "e:breath:8":1.28,
 "e:breath:10":1.6,
 "e:breath:11":1.6,
 "e:breath:12":2.5,
 "e:breath:14":1.28,
 "e:breath:15":1.2,
 "e:magnetism:0":1.15,
 "e:magnetism:1":0.65,
 "e:magnetism:2":0.65,
 "e:magnetism:4":0.23,
 "e:magnetism:5":0.5,
 "e:magnetism:6":0.31,
 "e:magnetism:8":0.76,
 "e:magnetism:9":0.6,
 "e:magnetism:10":1.34,
 "e:magnetism:11":1.49,
 "e:magnetism:13":0.58,
 "e:magnetism:14":1.04,
 "e:magnetism:15":0.6,
 "e:heat:1":2.5,
 "e:heat:2":1.72,
 "e:heat:4":1.04,
 "e:heat:6":1.45,
 "e:heat:8":1.62,
 "e:heat:9":2.12,
 "e:heat:10":2.29,
 "e:heat:11":1.2,
 "e:heat:12":2.5,
 "e:heat:13":0.95,
 "e:heat:14":0.7,
 "e:heat:15":0.54,
 "e:wet:0":0.77,
 "e:wet:1":2.5,
 "e:wet:2":1.53,
 "e:wet:3":0.92,
 "e:wet:5":1.45,
 "e:wet:7":1.96,
 "e:wet:8":1.96,
 "e:wet:11":1.6,
 "e:wet:12":1.22,
 "e:wet:14":2.5,
 "e:wet:15":1.31,
 "e:universe:0":0.75,
 "e:universe:1":0.77,
 "e:universe:2":2.5,
 "e:universe:3":2.5,
 "e:universe:4":1.1,
 "e:universe:5":0.58,
 "e:universe:6":0.56,
 "e:universe:7":0.4,
 "e:universe:10":1.62,
 "e:universe:12":1.72,
 "e:universe:13":0.65,
 "e:universe:14":0.4,
 "e:universe:15":0.45,
 "e:lust:0":0.4,
 "e:lust:2":1.6,
 "e:lust:8":1.22,
 "e:lust:10":0.4,
 "e:lust:11":0.4,
 "e:lust:12":2.5,
 "e:lust:13":1.49,
 "e:lust:14":0.74,
 "e:animal:0":0.52,
 "e:animal:1":0.4,
 "e:animal:2":0.45,
 "e:animal:9":2.39,
 "e:animal:11":1.6,
 "e:animal:12":1.6,
 "e:animal:14":2.2,
 "e:animal:15":2.5,
 "e:celestial:0":2.5,
 "e:celestial:1":0.7,
 "e:celestial:4":1.6,
 "e:celestial:5":2.5,
 "e:celestial:7":1.0,
 "e:celestial:8":1.38,
 "e:celestial:9":0.86,
 "e:celestial:10":0.25,
 "e:celestial:11":0.72,
 "e:celestial:12":0.4,
 "e:celestial:13":0.4,
 "e:celestial:14":2.5,
 "e:celestial:15":0.85,
 "e:celestial:16":0.22,
 "e:underworld:14":0.4,
 "e:freeze:0":1.08,
 "e:freeze:1":1.8,
 "e:freeze:3":1.51,
 "e:freeze:6":0.82,
 "e:freeze:8":1.8,
 "e:freeze:12":1.8,
 "e:freeze:14":1.6,
 "e:freeze:15":1.04};
/* the drones added 2026-11-28, measured alone: near 0.06 RMS, the sub drones (under 60 Hz) near 0.08, the high canopy lower */Object.assign(ELV,{"e:wet:16": 0.23, "e:wet:17": 0.362, "e:wet:18": 0.362, "e:wet:19": 0.206, "e:breath:16": 0.339, "e:breath:17": 0.942, "e:breath:18": 0.561, "e:heat:16": 0.595, "e:heat:17": 1.018, "e:heat:18": 1.041, "e:blood:16": 0.844, "e:blood:17": 0.794, "e:blood:18": 0.425, "e:animal:16": 0.533, "e:animal:17": 0.311, "e:animal:18": 0.376, "e:nature:12": 0.288, "e:nature:13": 0.839, "e:nature:14": 0.543});
/* Dream, Nature, Breath, Animal attraction and the new Wyrm measured on 2026-11-27 after their rework, one sound at a time, near 0.055,
   the brightest held lower (0.035 above 10% of energy over 3.5 kHz, 0.02 above 20%) and every peak under 0.35 */
Object.assign(ELV,{"e:dream:0":0.8,"e:dream:1":2.63,"e:dream:2":1.39,"e:dream:3":6,"e:dream:4":0.75,"e:dream:5":4.44,"e:dream:6":1.33,"e:dream:7":3.69,"e:dream:8":4.04,"e:dream:9":0.68,"e:dream:10":2.51,"e:dream:11":2.13,"e:nature:0":1.98,"e:nature:1":6,"e:nature:2":6,"e:nature:3":5.88,"e:nature:4":1.59,"e:nature:5":1.23,"e:nature:6":2.94,"e:nature:7":2.52,"e:nature:8":6,"e:nature:9":1.06,"e:nature:10":6,"e:nature:11":0.49,"e:breath:0":1.83,"e:breath:2":1.81,"e:breath:3":1.15,"e:breath:4":1.67,"e:breath:5":2.32,"e:breath:6":1.91,"e:breath:7":4.61,"e:breath:8":1.55,"e:breath:9":1.43,"e:breath:10":2.03,"e:breath:11":2.14,"e:breath:12":1.76,"e:breath:13":5.15,"e:breath:14":0.35,"e:breath:15":1.12,"e:animal:1":0.19,"e:animal:2":0.67,"e:animal:4":0.34,"e:animal:5":1.8,"e:animal:6":0.73,"e:animal:7":0.74,"e:animal:8":1.13,"e:animal:9":1.45,"e:animal:10":2.52,"e:animal:11":1.47,"e:animal:12":0.28,"e:animal:13":1.22,"e:animal:14":0.4,"e:animal:15":4.38,"e:wyrm:0":1.03,"e:wyrm:1":0.46,"e:wyrm:2":0.68,"e:wyrm:3":0.68,"e:wyrm:4":2.4,"e:wyrm:5":1.08,"e:wyrm:6":0.94,"e:wyrm:7":0.36,"e:wyrm:8":6,"e:wyrm:9":1.55,"e:wyrm:10":0.69,"e:wyrm:11":1.41});
/* each stone's whole set brought to the same loudness to the ear (2026-11-27): its opening sounds measured as integrated
   LUFS at the output, then every pad of the stone scaled toward -18.5 LUFS (where Dragon already sat), at most 6 dB either
   way, so switching stones no longer jumps from roaring to faint */
const STONETRIM={"dream":1.365,"nature":1.799,"breath":1.38,"wet":1.679,"lust":1.496,"animal":1.718,"magic":1.758,"wyrm":1.995};/* weight back: no stone is turned down any more; the heavy ones keep their full size, the quiet ones are still lifted */
/* Ascension's realms were levelled for Black Dragon 01's engine; measured here one at a time, each set near 0.04 */
Object.assign(ELV,{"e:lust:0": 6, "e:lust:1": 1.26, "e:lust:2": 1.79, "e:lust:3": 1.84, "e:lust:4": 1.72, "e:lust:5": 6, "e:lust:6": 6, "e:lust:7": 1.5, "e:lust:8": 1.83, "e:lust:9": 1.25, "e:lust:10": 6, "e:lust:11": 6, "e:freeze:0": 2.88, "e:freeze:1": 2.07, "e:freeze:2": 2.55, "e:freeze:3": 2.92, "e:freeze:4": 4.0, "e:freeze:5": 0.85, "e:freeze:6": 6, "e:freeze:7": 5.48, "e:freeze:8": 0.46, "e:freeze:9": 3.74, "e:freeze:10": 0.85, "e:freeze:11": 4.76, "e:magic:0": 1.325, "e:magic:1": 1.682, "e:magic:2": 1.571, "e:magic:3": 1.599, "e:magic:4": 0.942, "e:magic:5": 1.467, "e:magic:6": 4.701, "e:magic:7": 2.91, "e:magic:8": 1.724, "e:magic:9": 1.432, "e:magic:10": 1.228, "e:magic:11": 1.735, "e:sand:0": 1.61, "e:sand:1": 1.57, "e:sand:2": 3.81, "e:sand:3": 1.05, "e:sand:4": 1.54, "e:sand:5": 2.19, "e:sand:6": 1.75, "e:sand:7": 2.76, "e:sand:8": 1.49, "e:sand:9": 1.55, "e:sand:10": 1.27, "e:sand:11": 3.01});
/* one plain line for every stone sound, shown in the codex and when a pad is pressed */
const SINFO={"e:dream:0":"A slow pad with sparkles up high and a low pulse under it. Easy to sink into.",
 "e:dream:1":"Two choirs circling your head in opposite directions, over a warm pad.",
 "e:dream:2":"A tone that keeps climbing and never arrives. It pulls you up.",
 "e:dream:3":"Single notes on glass rims, with a little air on top.",
 "e:dream:4":"Singing bowls struck far apart, over a drone with a very slow beat in it.",
 "e:dream:5":"Soft rain, a few music-box notes and a pad underneath.",
 "e:dream:6":"Tiny lights of sound all around you and a breath of air passing, over a low rumble.",
 "e:dream:7":"Whispers at the edge of hearing and a few stray notes. The moment just before sleep.",
 "e:dream:8":"A music box playing its own slow tune over a warm hum.",
 "e:dream:9":"A deep, milky wash with long slow calls sliding through it.",
 "e:dream:10":"A soft white pad with a little air moving around you, made for sleep.",
 "e:dream:11":"A low, wide pad and quiet pink noise. Made for falling asleep.",
 "e:nature:0":"Rain coming down through trees, with drops landing close.",
 "e:nature:1":"Birds calling back and forth in the morning.",
 "e:nature:2":"A small stream running over stones.",
 "e:nature:3":"Crickets in the grass at night.",
 "e:nature:4":"Frogs croaking in the dark.",
 "e:nature:5":"Wind moving through leaves.",
 "e:nature:6":"Heavy rain with thunder rolling far off.",
 "e:nature:7":"A swarm of bees humming close by.",
 "e:nature:8":"Crickets and the low call of an owl now and then.",
 "e:nature:9":"A waterfall, full and steady.",
 "e:nature:10":"A woodpecker knocking somewhere in the trees.",
 "e:nature:11":"The low hum of the ground, felt more than heard.",
 "e:blood:0":"A heart at rest, slow and even.",
 "e:blood:1":"A heart beating a little faster.",
 "e:blood:2":"A heart racing.",
 "e:blood:3":"Two hearts beating at different speeds, drifting in and out of step.",
 "e:blood:4":"The thump of blood you hear in your ears when it's quiet.",
 "e:blood:5":"A low hum with a slow wobble, like blood moving in the veins.",
 "e:blood:6":"Blood rushing, swelling with each pulse.",
 "e:blood:7":"Low metal struck and left to ring.",
 "e:blood:8":"Thick drops falling one at a time.",
 "e:blood:9":"Muffled heartbeat and the whoosh of blood, the way it sounds before birth.",
 "e:blood:10":"A slow, heavy war drum.",
 "e:blood:11":"A dark chord that swells and fades slowly.",
 "e:blood:12":"A tone sliding slowly up and down.",
 "e:blood:13":"Slow swells of deep sound, like a tide coming in.",
 "e:blood:14":"A thin high ring, a slow heart and soft noise. The feeling before you pass out.",
 "e:blood:15":"One slow drum hit, a low bell and a rumble underneath.",
 "e:breath:0":"Six slow breaths a minute, in and out, all the way through.",
 "e:breath:1":"A real person breathing slowly.",
 "e:breath:2":"Short, quick breaths.",
 "e:breath:3":"Breathing right up against your left ear.",
 "e:breath:4":"Breathing right up against your right ear.",
 "e:breath:5":"A long sigh out.",
 "e:breath:6":"Wind that rises and falls like a breath.",
 "e:breath:7":"The whole room breathing slowly around you.",
 "e:breath:8":"Air blown across a flute, two soft notes.",
 "e:breath:9":"A slow yawn.",
 "e:breath:10":"Big slow breaths like waves on a beach.",
 "e:breath:11":"Fast, hot breaths, like blowing on a fire.",
 "e:breath:12":"A choir breathing out the sound of a vowel.",
 "e:breath:13":"Small mouth sounds and clicks, close in.",
 "e:breath:14":"A low hum with the lips closed.",
 "e:breath:15":"One long last breath out, and quiet.",
 "e:magnetism:0":"The hum of mains power at 60 Hz, the way wiring sounds in the Americas.",
 "e:magnetism:1":"The hum of mains power at 50 Hz, the way wiring sounds in Europe and most of the world.",
 "e:magnetism:2":"A tesla coil buzzing and crackling.",
 "e:magnetism:3":"A dynamo spinning up and winding down.",
 "e:magnetism:4":"A soft pulse at 7.83 Hz, the first Schumann resonance of the Earth.",
 "e:magnetism:5":"The faint ticking of a compass needle settling.",
 "e:magnetism:6":"Two low tones close together, slowly beating. A lodestone's pull.",
 "e:magnetism:7":"Iron filings hissing as they jump into line.",
 "e:magnetism:8":"A pulsing coil over a low hum.",
 "e:magnetism:9":"The knocking and buzzing of a scanner.",
 "e:magnetism:10":"High tones gliding over a fine hiss, like the northern lights.",
 "e:magnetism:11":"A solenoid clicking over mains hum.",
 "e:magnetism:12":"The swoop and thunk of an old screen being degaussed.",
 "e:magnetism:13":"Four tones beating slowly against each other. The shape of a field.",
 "e:magnetism:14":"Two tones that drift around each other and never settle.",
 "e:magnetism:15":"Little snaps of static.",
 "e:heat:0":"A candle flame flickering, with the odd small crackle.",
 "e:heat:1":"A real campfire burning.",
 "e:heat:2":"A fire in the grate, low and settled.",
 "e:heat:3":"A big bonfire roaring and popping.",
 "e:heat:4":"A wildfire, loud and spreading.",
 "e:heat:5":"Embers ticking as they cool.",
 "e:heat:6":"Slow lava with deep bubbles rising and bursting.",
 "e:heat:7":"Steam hissing out.",
 "e:heat:8":"A geyser building up and letting go.",
 "e:heat:9":"Hot wind blowing across sand.",
 "e:heat:10":"Shimmering air over a hot road, with a slow beat underneath.",
 "e:heat:11":"Water at a rolling boil.",
 "e:heat:12":"A sauna: hiss of steam off the stones and a low warmth.",
 "e:heat:13":"The deep drone of a kiln at full heat.",
 "e:heat:14":"A drone on the tone of the Sun, with bright air above it.",
 "e:heat:15":"A sharp, uneasy chord and a fast heart. Burning up.",
 "e:wet:0":"Light drizzle.",
 "e:wet:1":"Real rain falling.",
 "e:wet:2":"A downpour, heavy and close.",
 "e:wet:3":"Rain tapping on a window.",
 "e:wet:4":"Waves booming inside a sea cave.",
 "e:wet:5":"Water dripping into a stone cistern, with an echo.",
 "e:wet:6":"Small waves lapping at the edge of a lake.",
 "e:wet:7":"Surf rolling in and pulling back.",
 "e:wet:8":"The muffled sound of being underwater.",
 "e:wet:9":"Bubbles rising.",
 "e:wet:10":"One slow drip at a time.",
 "e:wet:11":"Water moving in a bath.",
 "e:wet:12":"A hot shower running, steamy and close.",
 "e:wet:13":"Wet slippery sounds.",
 "e:wet:14":"A swamp at night, with bubbling mud and croaking.",
 "e:wet:15":"Slow, thick bubbles in something dark and oily.",
 "e:universe:0":"A deep, empty drone. The dark between stars.",
 "e:universe:1":"The steady ticking of a pulsar.",
 "e:universe:2":"Radio noise sweeping up and down, like a signal from a far galaxy.",
 "e:universe:3":"The rush of the solar wind.",
 "e:universe:4":"The tone of the Earth's day, doubled up until it can be heard.",
 "e:universe:5":"Ice sparkling around a deep tone tuned to Saturn.",
 "e:universe:6":"A huge low drone that pulls everything down.",
 "e:universe:7":"The faint hiss left over from the beginning of the universe.",
 "e:universe:8":"A satellite pinging as it passes overhead.",
 "e:universe:9":"A comet streaking past, high and bright.",
 "e:universe:10":"A soft cloud of tones slowly swirling.",
 "e:universe:11":"A slow rising tone and sparks. A star being born.",
 "e:universe:12":"Something circling you slowly.",
 "e:universe:13":"A very low tone that slides and swells. A ripple in space.",
 "e:universe:14":"Six planetary tones played together. The music of the spheres.",
 "e:universe:15":"The lowest note on a piano and a faint far-off hiss. Nothing else.",
 "e:lust:0":"Soft breathing and whispers close to the skin.",
 "e:lust:1":"A slow heartbeat, close.",
 "e:lust:2":"Soft sighs.",
 "e:lust:3":"A deep, velvety choir.",
 "e:lust:4":"A dark, low drone with a voice in it.",
 "e:lust:5":"Soft kisses and whispers.",
 "e:lust:6":"Air moving lightly around you, like fingertips.",
 "e:lust:7":"A slow, tempting tune over a low drone.",
 "e:lust:8":"A tone that keeps rising and never arrives, like sand that never runs out.",
 "e:lust:9":"A slow, heavy rhythm with a deep growl moving through it.",
 "e:lust:10":"A bright, full chord, sparkling, with a quickened heart.",
 "e:lust:11":"A soft warm pad after it's all over.",
 "e:celestial:0":"A real choir singing.",
 "e:celestial:1":"A high choir, light and clear.",
 "e:celestial:2":"A lyre played slowly.",
 "e:celestial:3":"Crystal bowls left to ring.",
 "e:celestial:4":"High glass bells.",
 "e:celestial:5":"A soft tone rising as the sky gets light.",
 "e:celestial:6":"Small points of light sound, appearing and fading.",
 "e:celestial:7":"The air inside a big cathedral.",
 "e:celestial:8":"A pipe organ holding a chord.",
 "e:celestial:9":"A tone at 963 Hz with its octave below.",
 "e:celestial:10":"The root, its octaves and fifths, slowly shimmering.",
 "e:celestial:16":"Soft chords that swell and fade, with breaths of air drifting across. Like passing cloud.",
 "e:celestial:11":"Birds starting up at first light.",
 "e:celestial:12":"A tone that climbs for ever.",
 "e:celestial:13":"Bells ringing far away.",
 "e:celestial:14":"High overtones floating softly.",
 "e:celestial:15":"A rising chord with a tone above it that climbs for ever.",
 "e:animal:0":"A real cat purring, slow and deep.",
 "e:animal:1":"A big cat purring low, with heavy breath.",
 "e:animal:2":"A low growl.",
 "e:animal:3":"A real wolf howling.",
 "e:animal:4":"A pack of wolves calling to each other.",
 "e:animal:5":"Big wings beating slowly as something passes.",
 "e:animal:6":"A calm heartbeat, close.",
 "e:animal:7":"A stag calling across a valley.",
 "e:animal:8":"Hooves far off, coming closer and going away.",
 "e:animal:9":"A long, low call looking for a mate.",
 "e:animal:10":"Something moving through the grass.",
 "e:animal:11":"Two birds calling back and forth.",
 "e:animal:12":"A whale singing.",
 "e:animal:13":"A serpent's slow breath over the ground.",
 "e:animal:14":"A warm, low drone with a slow pulse. Body heat and scent.",
 "e:animal:15":"Footsteps in the dark, careful and slow.",
 "e:underworld:14":"A tone that falls for ever.",
 "e:dragon:0":"Ascension's Float chords playing themselves, drifting from one to the next.",
 "e:dragon:1":"Ascension's Choir chords, a slow sung progression.",
 "e:dragon:2":"Ascension's Rise chords, climbing step by step.",
 "e:dragon:3":"Ascension's Deep chords, low and dark.",
 "e:dragon:4":"The dragon breathing, slow and huge.",
 "e:dragon:5":"Water dripping in the dragon's cave.",
 "e:dragon:6":"A massive slow heartbeat.",
 "e:dragon:7":"Wind rushing past at night, high up.",
 "e:dragon:8":"Huge wings beating.",
 "e:dragon:9":"Gold glinting in the dark over a drone on the tone of the Sun.",
 "e:dragon:10":"Fire dying down to embers.",
 "e:dragon:11":"A cavern so deep you can't hear the bottom.",
 "e:dragon:12":"A dragon growling low.",
 "e:dragon:13":"A dragon purring.",
 "e:dragon:14":"A deep dragon song.",
 "e:dragon:15":"Fire breathed out.",
 "e:freeze:0":"Ice splitting and settling in the cold.",
 "e:freeze:1":"Snow falling, everything hushed.",
 "e:freeze:2":"A frozen lake moaning and pinging as the ice moves.",
 "e:freeze:3":"Wind and snow driving hard.",
 "e:freeze:4":"Icicles dripping and ringing.",
 "e:freeze:5":"A glacier, slow and huge.",
 "e:freeze:6":"The northern lights, soft and shimmering.",
 "e:freeze:7":"Tiny ice crystals sparkling in the air.",
 "e:freeze:8":"A cold, airy choir.",
 "e:freeze:9":"Ice chimes in the wind.",
 "e:freeze:10":"Deep cold, with a slow pulse.",
 "e:freeze:11":"Nothing moving. Almost silent.",
 "e:magic:0":"A choir on a cluster a semitone apart, over a beating sub drone.",
 "e:magic:1":"The devil's interval, a tritone, held over deep brown noise.",
 "e:magic:2":"Whispers in the dark, a sub drone and a tone sinking forever.",
 "e:magic:3":"A pad on a semitone and a tritone, with a slow pulse at 33 Hz.",
 "e:magic:4":"The blackening: deep earth noise over a sub fifth near 17 and 25 Hz.",
 "e:magic:5":"A tone falling forever while two others grind a semitone apart.",
 "e:magic:6":"Something circling you on a semitone, whispering.",
 "e:magic:7":"A low pad on a tritone, with a narrow hiss moving through it.",
 "e:magic:8":"A choir on a tritone, with a deep tone slowly rising under it.",
 "e:magic:9":"A slow heavy pulse at 40 Hz over two tones a semitone apart.",
 "e:magic:10":"Three tones on the tritone and the octave, over dark noise.",
 "e:magic:11":"A deep tone rising out of the floor, a low choir grinding a semitone apart.",
 "e:wyrm:0":"Something long sliding over the ground.",
 "e:wyrm:1":"A slow wave of sound rolling up and down.",
 "e:wyrm:2":"Thick mud with bubbles coming up.",
 "e:wyrm:3":"Something digging through the earth.",
 "e:wyrm:4":"A soft hiss rising and falling.",
 "e:wyrm:5":"Something coiling around you.",
 "e:wyrm:6":"A deep, slow call sliding up and down.",
 "e:wyrm:7":"The ground itself, low and heavy.",
 "e:wyrm:8":"Dry whispers and rustling. A skin being shed.",
 "e:wyrm:9":"Soft knocks in the soil.",
 "e:wyrm:10":"A river running under the ground.",
 "e:wyrm:11":"The snake that eats its own tail. A tone sinking for ever.",
 "e:sand:0":"A warm, golden drone with sparkles in it.",
 "e:sand:1":"Something enormous moving under the sand.",
 "e:sand:2":"A soft pad with a few slow notes, shimmering like heat.",
 "e:sand:3":"A cave hideout in the rock, with water dripping.",
 "e:sand:4":"A steady thump calling something up from below.",
 "e:sand:5":"A choir and a whisper, like dunes that sing.",
 "e:sand:6":"Voices from the past rising up.",
 "e:sand:7":"Water dripping in the desert, ringing.",
 "e:sand:8":"A priestess singing.",
 "e:sand:9":"Open desert, wind moving all around.",
 "e:sand:10":"A glassy ring over a low tone.",
 "e:sand:11":"A big storm wind turning slowly.",
 "e:sand:12":"Sand pouring through an hourglass, every grain in tune."};
/* the drones added 2026-11-28 (more synth, less air) */Object.assign(SINFO,{"e:wet:16": "A low warm drone that swells slowly, like the tide.", "e:wet:17": "Dark water far down. A heavy hum.", "e:wet:18": "A soft chord heard from under the surface.", "e:wet:19": "The lowest hum, from the bottom of the sea.", "e:breath:16": "The om tone, 136.1 Hz, with its octave below, swelling six times a minute.", "e:breath:17": "A low hum of voices rising and falling with the breath.", "e:breath:18": "A warm open chord that fills and empties like lungs.", "e:heat:16": "A deep molten drone, slow and heavy.", "e:heat:17": "A warm glowing drone, like coals that won't go out.", "e:heat:18": "The low roar of a forge, held on one chord.", "e:blood:16": "A dark minor chord, low and slow.", "e:blood:17": "A low drone that throbs at the pace of a resting heart.", "e:blood:18": "A very low hum, deep in the body.", "e:animal:16": "A low rumbling drone, warm, like being in the den.", "e:animal:17": "A warm open fifth that swells slowly.", "e:animal:18": "A soft dark chord, for night.", "e:nature:12": "A low warm drone, like the forest floor.", "e:nature:13": "A reedy drone on a root and its fifth.", "e:nature:14": "A high soft chord spread wide, like light through leaves."});
/* sounds taken off a stone. Its slot stays so the
   other sounds keep their ids (levels, trims, presets and saved boards use them); a gone id is never made, drawn, started or listed. */
const GONE=new Set(['e:lust:3']);
ENVS.forEach(e=>e.snd.forEach(([n,specs],i)=>{const id=`e:${e.id}:${i}`;if(GONE.has(id))return;const syn=(ctx,out,L)=>{specs.forEach(s=>prim(ctx,out,L,structuredClone(s)));if(L.fol)L.upd=()=>L.fol.forEach(([o,v,rg])=>o.frequency.setTargetAtTime(hReg(rg)*v,ctx.currentTime,.6))},rl=REAL[id],
  b={id,n,cat:e.n.toLowerCase()+' stone',tag:rl?RC:'',verb:rl?0:1,env:e.id,lvl:rl?(RLV[id]||1):(ELV[id]||1),
  info:SINFO[id]||'',
  gen:rl?G.sample(rl[0],rl[1],syn):syn};BANK.push(b);BK[id]=b}));
/* the Confusion induction's falling tone, kept by its old id after the Avernus stone was taken out; not listed */
{const id='e:underworld:14',syn=(ctx,out,L)=>prim(ctx,out,L,{k:'shep',dir:-1,g:.5}),b={id,n:'descent',cat:'kept for rites',tag:'',verb:1,lvl:ELV[id]||1,info:'',gen:syn};BANK.push(b);BK[id]=b}

/* ---------- a wider frequency library ---------- */
const addB=b=>{BANK.push(b);BK[b.id]=b};
[[.5,'delta'],[1,'delta'],[2,'delta'],[3,'delta'],[4,'theta'],[5,'theta'],[6,'theta'],[7,'theta'],[8,'alpha'],[10,'alpha'],[12,'alpha'],[14,'beta'],[18,'beta'],[20,'beta'],[30,'gamma'],[40,'gamma']]
  .forEach(([hz,band])=>addB({id:'bw'+hz,n:`${hz} Hz pulse`,cat:'brainwave pulses',tag:ST,lvl:.6,gen:G.pulse(hz<8?120:200,hz),info:`A tone switched on and off ${hz} times a second, in the ${band} band. A second pulse layered under the main beat.`}));
[[14.3,2],[20.8,3],[27.3,4],[33.8,5]].forEach(([hz,k])=>addB({id:'sr'+k,n:`Schumann ${hz}`,cat:'brainwave pulses',lvl:.6,gen:G.pulse(150,hz),info:`${hz} Hz, the ${['','','second','third','fourth','fifth'][k]} resonance of the space between ground and sky, as a pulse. The physics is measured.`}));
[['Uranus',207.36],['Neptune',211.44],['Pluto',140.25],['Platonic year',172.06],['Moon, sidereal',227.43],['Moon, culmination',187.61]]
  .forEach(([nm,hz])=>addB({id:'p'+nm.replace(/[ ,]/g,''),n:nm+' '+hz,cat:'planetary tones',bus:'tone',hz,gen:G.tone(hz),lvl:.4,info:`${nm}, ${hz} Hz. An orbital period doubled octave by octave until it can be heard (Cousto, 1978). The arithmetic is exact.`}));
[['A',292],['B',584],['C',1168],['D',2336],['E',4672],['F',73],['G',146]].forEach(([l,hz])=>addB({id:'ng'+l,n:`Nogier ${l} ${hz}`,cat:'bodywork tones',bus:'tone',hz,gen:G.tone(hz),lvl:hz>2000?.12:.35,
  info:`${hz} Hz, frequency ${l} of the set Paul Nogier used in ear acupuncture from the 1950s.`}));
[32,64,128].forEach(hz=>addB({id:'ot'+hz,n:`Otto ${hz}`,cat:'bodywork tones',bus:'tone',hz,gen:G.tone(hz),lvl:.6,info:`${hz} Hz, one of the weighted tuning forks bodyworkers press to bone and muscle. Felt as vibration more than heard.`}));

[['minor second 15:16',16/15],['major second 8:9',9/8],['minor third 5:6',6/5],['major third 4:5',5/4],['minor sixth 5:8',8/5],['major sixth 3:5',5/3],['harmonic seventh 4:7',7/4],['minor seventh 5:9',9/5],['major seventh 8:15',15/8],['octave 1:2',2]]
  .forEach(([nm,r],i)=>addB({id:'iv'+i,n:nm,cat:'pure intervals',tag:ME,verb:1,lvl:.6,gen:G.chord([1,r]),info:`Two tones in the exact ratio ${nm.split(' ').pop()}, built on the carrier. Whole-number ratios are what the ear hears as pure.`}));
[['suspended 6:8:9',[1,4/3,1.5]],['diminished',[1,1.2,1.44]],['augmented',[1,1.25,1.5625]],['major seventh chord',[1,1.25,1.5,1.875]],['minor seventh chord',[1,1.2,1.5,1.8]],['ninth chord 4:5:6:7:9',[1,1.25,1.5,1.75,2.25]],
  ['Pythagorean triad 64:81:96',[1,81/64,1.5]],['undertones 1 to 6',[1,1/2,1/3,1/4,1/5,1/6].map(x=>x*4)],['fifths stacked',[1,1.5,2.25,3.375]],['fourths stacked',[1,4/3,16/9,64/27]]]
  .forEach(([nm,rs],i)=>addB({id:'ch'+i,n:nm,cat:'chords',tag:ME,verb:1,lvl:.6,gen:G.chord(rs),info:`${nm[0].toUpperCase()+nm.slice(1)}, in exact ratios built on the carrier.`}));
const NBI=['Brown noise with everything above 60 Hz cut away. Felt more than heard.','Pink noise through a band around 180 Hz. A low, warm roar.','Pink noise through a band around 1,000 Hz, the middle of the voice range.','White noise through a band around 4,000 Hz. A hiss like steam.','White noise with everything below 9,000 Hz cut away. Just the air.'];
[['sub rumble',['lowpass',60],'brown',2],['low band',['bandpass',180,.7],'pink',1.6],['mid band',['bandpass',1000,.7],'pink',1.6],['high band',['bandpass',4000,.7],'white',1.2],['air band',['highpass',9000],'white',1]]
  .forEach(([nm,f,n,lvl],i)=>addB({id:'nb'+i,n:nm,cat:'coloured noise',tag:'',lvl,gen:G.noise(n,f),info:NBI[i]}));

/* ---------- presets for the stones ---------- */
[['Blood','blood','dread','infernal brass'],['Breath','breath','stillness','flute'],['Magnetism','magnetism','gateway','fm glass'],['Heat','heat','journey','oud'],['Wet','wet','stillness','harp'],
 ['Universe','universe','hypnagogia','glass pad'],['Obsession','lust','desire','cello'],['Raw','animal','journey','didgeridoo'],['Celestial','celestial','solfeggio','boy choir'],['Temple','freeze','abyss','crystal bowl'],['Dream','dream','hypnagogia','glass pad'],['Nature','nature','earth','flute'],['Wyrm','wyrm','earth','didgeridoo']]
 .forEach(([n,id,st,vo])=>{const e=ENVS.find(x=>x.id===id);PRESETS.push([n+' · light','stones',st,vo,Object.fromEntries(e.sig.map(i=>[`e:${id}:${i}`,.5])),id]);
   PRESETS.push([n+' · deep','stones',st,vo,Object.fromEntries([...e.sig,(e.sig[0]+3)%e.snd.length,(e.sig[1]+5)%e.snd.length].map(i=>[`e:${id}:${i}`,.45])),id])});
PCATS.unshift('stones');PRESETS.sort((a,b)=>PCATS.indexOf(a[1])-PCATS.indexOf(b[1]));

/* ---------- readout line ---------- */
function say(msg){const el=$('#lcd');if(!el)return;el.textContent=msg;el.classList.remove('flash');void el.offsetWidth;el.classList.add('flash')}

/* ---------- environments and pads ---------- */
let ENV=null;
const envPads=id=>Object.keys(S.layers).filter(k=>k.startsWith('e:'+id+':'));
function paintPads(){
  $$('.stone').forEach(b=>{b.classList.toggle('on',b.dataset.id===ENV);b.classList.toggle('lit',envPads(b.dataset.id).length>0)});
  $$('.pad').forEach(b=>{const v=S.layers[b.dataset.id];b.classList.toggle('on',v!=null);b.style.setProperty('--lv',v==null?0:v)});
}
function buildPads(){
  const e=ENVS.find(x=>x.id===ENV),el=$('#pads');
  if(!e){el.innerHTML='<h3 class="cymH">Cymatics</h3><p class="vh cymH">Sand that gathers into the figure of the tone you hear, a ring of the spectrum, and the scribble the two ears draw, set inside the Monad. Press a stone below for its sounds.</p><button class="pill cymGo">open the cymatics</button>';return}
  el.innerHTML=`<h3>${e.n}</h3><p class="vh">${e.line} Press a pad to add it. Hold shift and scroll on a pad to set its level.</p><div class="padg">`+e.snd.map(([n],i)=>GONE.has(`e:${e.id}:${i}`)?'':`<button class="pad${REAL[`e:${e.id}:${i}`]?' rec':''}" data-id="e:${e.id}:${i}"><span>${n}</span></button>`).join('')+'</div>';
}
function setEnv(id,start){
  const e=ENVS.find(x=>x.id===id),prev=ENV;
  if(prev&&prev!==id)envPads(prev).forEach(k=>setLayer(k,null));
  if(!e||(prev===id&&start!==false)){if(prev)envPads(prev).forEach(k=>setLayer(k,null));ENV=null;S.env='';window.ENVCOL=null;document.documentElement.style.removeProperty('--env');buildPads();paintPads();say('stone put down');return}
  ENV=id;S.env=id;window.ENVCOL=e.col;document.documentElement.style.setProperty('--env',e.col);buildPads();
  if(start!==false&&!envPads(id).length)e.sig.forEach(i=>setLayer(`e:${id}:${i}`,.5));
  paintPads();say(`${e.n.toLowerCase()} · ${e.line.toLowerCase()}`);
}
$('#stones').innerHTML=ENVS.map(e=>`<button class="stone" data-id="${e.id}" style="--c:${e.col}"><i></i><span>${e.n}</span></button>`).join('');
$('#stones').onclick=e=>{const b=e.target.closest('.stone');if(b)setEnv(b.dataset.id)};
$('#pads').addEventListener('click',e=>{const b=e.target.closest('.pad');if(b){const id=b.dataset.id;setLayer(id,id in S.layers?null:.5)}});
$('#pads').addEventListener('wheel',e=>{const b=e.target.closest('.pad');if(!b||!(e.shiftKey||e.altKey))return;e.preventDefault();const id=b.dataset.id,v=clamp((S.layers[id]==null?.3:S.layers[id])+(e.deltaY<0?.06:-.06),.05,1);setLayer(id,v)},{passive:false});

/* ---------- make every control answer back ---------- */
{const f0=setVoice;setVoice=i=>{f0(i);say('keys · '+(typeof vDisp==='function'?vDisp(VOICES[S.voice]):VOICES[S.voice]))};
 const f1=setLayer;setLayer=(id,v)=>{if(GONE.has(id)){if(S.layers[id]!==undefined)delete S.layers[id];return}f1(id,v);if(BK[id])say(v==null?BK[id].n+' · off':`${BK[id].n} · ${Math.round(v*100)}`)};
 const f2=paintBank;paintBank=()=>{f2();paintPads()};
 const f3=setState;setState=(i,k)=>{f3(i,k);const s=STATES[S.state];say(`${s.name.toLowerCase()} · ${s.beat} hz · ${s.sub}`)};
 const f4=applyPreset;applyPreset=i=>{const p=PRESETS[i];if(p[5])setEnv(p[5],false);else if(ENV)setEnv(null);f4(i);paintPads();say('preset · '+p[0].toLowerCase())};
 const f5=silence;silence=on=>{f5(on);say(silenced?'paused. press again, or the space bar, to carry on':'sound on')};
 const f6=setFilm;setFilm=i=>{f6(i);say(`loading visualizer ${film+1} of ${FILMS.length}`)};
 {const v=$('#veil');v.addEventListener('playing',()=>{if(A.ctx)say(`visualizer ${film+1} of ${FILMS.length}`)});v.addEventListener('error',()=>{if(v.getAttribute('src')&&A.ctx)say(`visualizer ${film+1} did not load. press the button again`)})}
 const f7=setKamea;setKamea=i=>{f7(i);const [nm,n]=KAMEA[MON.i];$('#monP').textContent=nm.toLowerCase();$('#monN').textContent=n*(n*n+1)/2;
   say(`monad · ${nm.toLowerCase()} · ${n} by ${n} · every line adds to ${n*(n*n+1)/2}`);
   if(A.ctx&&!silenced)MON.sq[0].slice(0,5).forEach((v,j)=>{const d=Math.round((v-1)/(n*n-1)*14);setTimeout(()=>{noteOn('C'+j,d,.6);setTimeout(()=>noteOff('C'+j,d),500)},j*90)})}}
$('#bTide').addEventListener('click',()=>{say(S.tide?'tide on · a swell that builds and breaks, starting now':'tide off');if(S.tide&&A.ctx)tide()});
$('#bPossess').addEventListener('click',()=>say(possess?'possess on · a soundscape grows by itself. touch a key to move it':'possess off'));
$('#bDescent').addEventListener('click',()=>say(desc?'descent · fifteen minutes down to the bottom':'descent stopped'));
$('#bBreath').addEventListener('click',()=>say(S.breath?'breath on · follow the ring. six a minute':'breath off'));
$('#knobs').addEventListener('pointermove',e=>{if(!e.buttons)return;const k=e.target.closest('.knob');if(k){const e2=KN.find(([key])=>knobEls[key]===k);if(e2)say(`${e2[1]} · ${Math.round(S[e2[0]]*100)}`)}});/* by the dial itself: dials added in front shift the order */
$('#modes').addEventListener('click',()=>say('beat · '+S.mode));

/* ---------- the big Monad button ---------- */
(function(){const b=$('#monad');let timer=null,down=0;
  b.addEventListener('pointerdown',e=>{b.setPointerCapture(e.pointerId);down=performance.now();b.classList.add('down');timer=setTimeout(()=>{if(!A.ctx)return;monadStart();say('monad · tracing the square. let go to stop')},260)});
  const up=()=>{if(!down)return;clearTimeout(timer);b.classList.remove('down');if(MON.held)monadStop();else if(performance.now()-down<260)setKamea(MON.i+1);down=0};
  b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up)})();

/* ---------- boot ---------- */
{const order=[];BANK.forEach(b=>{if(!order.includes(b.cat))order.push(b.cat)});BANK.sort((a,b)=>order.indexOf(a.cat)-order.indexOf(b.cat))}
bankBoot();buildPads();paintPads();
(function chips(){const el=$('#bank'),row=document.createElement('div');row.className='chips';[...el.querySelectorAll('h4')].forEach(h=>{const c=document.createElement('button');c.className='chip';c.textContent=h.textContent;c.onclick=()=>h.scrollIntoView({block:'start',behavior:'smooth'});row.appendChild(c)});
  el.querySelector('.q').after(row)})();

/* ---------- sounding now: everything making sound, each with an off switch ---------- */
/* every entry: [name, turn it off, [read its level 0..1, set its level]] */
const sLv=k=>[()=>S[k],v=>{S[k]=v;applyAll();if(typeof paintKnobs==='function')paintKnobs()}];
const wLv=k=>[()=>window[k]==null?.5:window[k],v=>{window[k]=v;applyAll()}];
function liveList(){
  const s=STATES[S.state],L=[];
  if(S.tone>.01)L.push(['beat tone, '+S.beat+' hz',()=>{S.tone=0},sLv('tone')]);
  if(S.tone>.01&&s.drum)L.push([window.DRUMLV===0?'drum (resting)':'drum',()=>{window.DRUMLV=0},wLv('DRUMLV')]);
  if(S.body>.01)L.push(['body chord',()=>{S.body=0},sLv('body')]);
  if(S.breath&&S.body>.01)L.push(['breath',()=>$('#bBreath').click(),wLv('BRLV')]);
  if(S.air>.01)L.push(['air',()=>{S.air=0},sLv('air')]);
  if(S.close>.01)L.push(['close whisper',()=>{S.close=0},sLv('close')]);
  if(S.tide)L.push(['tide',()=>$('#bTide').click(),wLv('TIDELV')]);
  if(possess)L.push(['possess',()=>$('#bPossess').click(),window.POSSESS&&POSSESS.setLevel?[()=>POSSESS.level,v=>POSSESS.setLevel(v)]:null]);
  Object.keys(S.layers).forEach(id=>BK[id]&&L.push([BK[id].n,()=>setLayer(id,null),[()=>S.layers[id]||0,v=>{if(!(id in S.layers))return;S.layers[id]=v;if(act[id]&&A.ctx)act[id].g.gain.setTargetAtTime(v*lyrLvl(id),A.ctx.currentTime,.05);if(typeof paintBank==='function')paintBank()}]]));
  return L}
let liveKey='';
/* each chip: press the name for its level, × to turn it off */
function paintLive(){const L=liveList(),key=L.map(x=>x[0]+(x[1]?'':'-')).join('|')+silenced;if(key===liveKey){lvPopSync(L);return}liveKey=key;const el=$('#live');
  el.innerHTML='<b>'+(silenced?'silenced':'sounding now')+'</b>'+(L.length?'':'<span style="opacity:.6">nothing but the keys</span>');
  L.forEach(([n,off,lv])=>{const c=document.createElement('span');c.className='lv';
    const nb=document.createElement('button');nb.className='lvN';nb.textContent=n;nb.title=lv?'Set the level of '+n:n;nb.onclick=e=>{e.stopPropagation();lvPopOpen(n,nb)};c.appendChild(nb);
    if(off){const x=document.createElement('button');x.className='lvX';x.textContent='×';x.title='Turn off '+n;x.setAttribute('aria-label','Turn off '+n);x.onclick=e=>{e.stopPropagation();off();paintKnobs();applyAll();say(n+' · off');lvPopClose();liveKey='';paintLive()};c.appendChild(x)}
    el.appendChild(c)});lvPopSync(L)}
/* the level window: one at a time, beside the chip that opened it */
let lvPop=null,lvName=null;
function lvPopClose(){if(lvPop)lvPop.hidden=true;lvName=null}
function lvPopOpen(n,anchor){const E=liveList().find(x=>x[0]===n);if(!E)return;
  if(!lvPop){lvPop=document.createElement('div');lvPop.id='lvPop';lvPop.hidden=true;lvPop.setAttribute('role','dialog');document.body.appendChild(lvPop);
    lvPop.addEventListener('click',e=>e.stopPropagation());
    lvPop.addEventListener('input',e=>{const E2=liveList().find(x=>x[0]===lvName);if(E2&&E2[2]){E2[2][1](+e.target.value);lvPop.querySelector('.lvV').textContent=Math.round(+e.target.value*200)}});
    lvPop.addEventListener('click',e=>{if(e.target.classList.contains('lvOff')){const E2=liveList().find(x=>x[0]===lvName);if(E2&&E2[1]){E2[1]();paintKnobs();applyAll();say(lvName+' · off')}lvPopClose();liveKey='';paintLive()}});
    document.addEventListener('click',e=>{if(lvPop&&!lvPop.hidden&&!e.target.closest('#lvPop,#live'))lvPopClose()});
    document.addEventListener('keydown',e=>{if(e.key==='Escape')lvPopClose()})}
  if(lvName===n&&!lvPop.hidden){lvPopClose();return}
  lvName=n;const v=E[2]?E[2][0]():null;
  lvPop.innerHTML=`<b>${n}</b>`+(E[2]?`<label><input type="range" min="0" max="1" step=".01" value="${v}" aria-label="${n} level"><span class="lvV">${Math.round(v*200)}</span></label>`:'<p>on or off only</p>')+(E[1]?'<button class="lvOff">off</button>':'');
  lvPop.hidden=false;const r=anchor.getBoundingClientRect(),w=lvPop.offsetWidth,h=lvPop.offsetHeight;
  lvPop.style.left=Math.max(8,Math.min(innerWidth-w-8,r.left+r.width/2-w/2))+'px';lvPop.style.top=(r.top-h-8>8?r.top-h-8:r.bottom+8)+'px'}
function lvPopSync(L){if(!lvPop||lvPop.hidden||!lvName)return;const E=L.find(x=>x[0]===lvName);if(!E){lvPopClose();return}const i=lvPop.querySelector('input');if(i&&E[2]&&document.activeElement!==i){const v=E[2][0]();i.value=v;lvPop.querySelector('.lvV').textContent=Math.round(v*200)}}
{const st=document.createElement('style');st.textContent=`
  #live .lv{display:inline-flex;align-items:stretch;padding:0;overflow:hidden}
  #live .lv .lvN,#live .lv .lvX{all:unset;cursor:pointer;padding:3px 8px;font:inherit;color:inherit}
  #live .lv .lvX{padding:3px 8px 3px 4px;opacity:.65}#live .lv .lvX:hover{opacity:1}
  #lvPop{position:fixed;z-index:70;min-width:200px;padding:10px 12px;border-radius:12px;background:rgba(14,8,14,.96);border:1px solid rgba(242,69,92,.45);box-shadow:0 10px 34px rgba(0,0,0,.6);color:#efe7da;font:13px var(--body)}
  #lvPop[hidden]{display:none}
  #lvPop b{display:block;margin-bottom:6px;font:600 16px "Grenze Gotisch",serif}
  #lvPop label{display:grid;grid-template-columns:1fr 34px;gap:8px;align-items:center}#lvPop input{width:100%}
  #lvPop .lvV{font:11px Michroma,sans-serif;text-align:right;opacity:.8}
  #lvPop p{margin:0;opacity:.7}
  #lvPop .lvOff{margin-top:8px;width:100%;padding:5px;border-radius:8px;border:1px solid rgba(255,255,255,.18);background:rgba(255,255,255,.05);color:inherit;font:12px var(--body);cursor:pointer}
  @media (max-width:1000px){#lvPop input{min-height:28px}}`;document.head.appendChild(st)}
EVERY('sounding now · paintLive',400,paintLive);paintLive();
$$('.ktabs .pill').forEach(b=>b.onclick=()=>{$('#knobs').dataset.b=b.dataset.b;$$('.ktabs .pill').forEach(x=>x.classList.toggle('on',x===b));say(b.textContent)});

/* ---------- phone tabs and close buttons on the menus ---------- */
$('.hud').dataset.tab='play';
/* the phone has no play tab: play is home, reached by tapping the bare picture, the tab you are on,
   or a menu's empty space. goTab sets the section; dice and rituals are actions that leave the section as it is. */
window.goTab=t=>{$('.hud').dataset.tab=t;$$('#tabs button').forEach(x=>x.classList.toggle('on',!!t&&x.dataset.t===t));DR.forEach(d=>$('#'+d).hidden=true);$('.hud').scrollTop=0};
$('#tabs').onclick=ev=>{const b=ev.target.closest('button');if(!b)return;if(b.dataset.a==='dice'){$('#bDice').click();b.classList.add('on');setTimeout(()=>b.classList.remove('on'),260);return}
  if(b.dataset.a==='rituals'){ev.stopPropagation();$('#bgRituals').click();return}goTab(b.dataset.t)};
DR.forEach(d=>{const b=document.createElement('button');b.className='pill dclose';b.textContent='close';b.onclick=()=>{$('#'+d).hidden=true};$('#'+d).prepend(b)});
/* phones (the tab bar shows): a tap on the empty part of a menu closes it; a tap on bare picture outside a section's panel goes back to play */
document.addEventListener('click',ev=>{const tb=$('#tabs');if(!tb||getComputedStyle(tb).display==='none')return;const t=ev.target;
  if(t.classList&&t.classList.contains('drawer')&&DR.includes(t.id)){t.hidden=true;return}
  const h=$('.hud');if(t===h&&h.dataset.tab!=='play')goTab('play')});

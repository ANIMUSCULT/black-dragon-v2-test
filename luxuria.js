/* Black Dragon II: Luxuria's breath and tide. Loaded last; shares the globals of the other scripts.

   SPIRITUS  one breath clock for the whole board, and a breath that is really drawn in and let go.
             The ring on the dial, the swell of the body chord and the breath sound all follow the same clock.
             Six breaths a minute by default, four to seven by the slider.
   AESTUS    a tide of heat: three waves, each longer and higher than the last. Every wave builds slowly from the dark,
             holds on a chord that leans and will not settle, breaks once (a low tone and a high one arriving together),
             then lets go into slow breath. Level, brightness, harmony, breath and pulse all move together.

   Both live on the Luxuria stone, are off until pressed, and show in "sounding now".
   Nothing here goes near the tone channel, and nothing here changes Umbra or the parts Umbra is built from. */
{
const IN=.40,TURN=.02,EX=.50;                     /* shares of one breath: in, the turn, out; the rest is stillness */
const curve=f=>{const a=new Float32Array(48);for(let i=0;i<48;i++)a[i]=f(i/47);return a};
const hump=(rise,tail)=>curve(x=>x<rise?.5-.5*Math.cos(Math.PI*x/rise):tail+(1-tail)*(.5+.5*Math.cos(Math.PI*(x-rise)/(1-rise))));
const C_IN=hump(.62,.22),C_EX=hump(.24,0),C_UP=curve(x=>-Math.cos(Math.PI*x)),C_DN=curve(x=>Math.cos(Math.PI*x));
const smooth=(x,a,b)=>{const k=clamp((x-a)/(b-a),0,1);return k*k*(3-2*k)};

/* ---------- the breath clock ---------- */
const BC={P0:10,P:10,cyc:[],subs:new Set(),iv:null,raf:0,body:null,bodyG:null,
  on(){return !!this.iv},
  shape(ph){return ph<IN?.5-.5*Math.cos(Math.PI*ph/IN):ph<IN+TURN?1:ph<IN+TURN+EX?.5+.5*Math.cos(Math.PI*(ph-IN-TURN)/EX):0},
  now(){const t=A.ctx.currentTime;for(let i=this.cyc.length-1;i>=0;i--){const c=this.cyc[i];if(t>=c.t0)return this.shape(Math.min(1,(t-c.t0)/c.P))}return 0},
  tick(){const ctx=A.ctx,t=ctx.currentTime;let c=this.cyc[this.cyc.length-1];
    if(c&&c.t0+c.P<t-1)c=null;                    /* the tab slept: start again from now */
    while(!c||c.t0+c.P<t+.7){c={t0:c?c.t0+c.P:t+.12,P:this.P};this.cyc.push(c);this.sched(c);this.subs.forEach(f=>f(c.t0,c.P))}
    while(this.cyc.length>4)this.cyc.shift()},
  /* the body chord swells with the breath, in place of its own free-running swell */
  sched(c){const o=this.body.offset;try{o.setValueCurveAtTime(C_UP,c.t0,IN*c.P);o.setValueCurveAtTime(C_DN,c.t0+(IN+TURN)*c.P,EX*c.P)}catch(_){}},
  start(){if(this.iv||!A.ctx)return;const ctx=A.ctx;
    if(!this.body){this.body=ctx.createConstantSource();this.body.offset.value=-1;this.bodyG=gn(ctx,0);this.body.connect(this.bodyG).connect(A.body.gain);this.body.start()}
    this.cyc=[];this.tick();this.iv=setInterval(()=>{if(A.ctx.state==='running')this.tick()},100);
    /* the ring on the dial reads its phase from breathT0, so the clock keeps that in step with the true breath */
    const loop=()=>{if(!this.iv)return;if(S.breath)A.breathT0=A.ctx.currentTime-Math.acos(1-2*this.now())/(2*Math.PI)*10;this.raf=requestAnimationFrame(loop)};loop();applyAll()},
  stop(){if(!this.iv)return;clearInterval(this.iv);this.iv=null;cancelAnimationFrame(this.raf);const t=A.ctx.currentTime,o=this.body.offset;
    holdP(o,t);o.setTargetAtTime(-1,t,.4);this.cyc=[];applyAll()},
  join(f){this.subs.add(f);this.start()},
  leave(f){this.subs.delete(f);if(!this.subs.size)this.stop()}};
{const a0=applyAll;applyAll=function(){a0.apply(this,arguments);if(!A.ctx||!BC.bodyG)return;const run=BC.on();
   if(run)at(A.brG.gain,0,.4);at(BC.bodyG.gain,run&&S.breath?S.body*.28:0,.4)}}

/* ---------- Spiritus: the breath itself ---------- */
const SPIRITUS={id:'spiritus',n:'spiritus',cat:'luxuria stone',tag:ST,verb:1,env:'lust',lvl:1,
  info:'Spiritus. One breath, drawn in and let go, at the pace of the ring. In through a narrowing throat, out lower and longer, then stillness. Six a minute.',
  gen:(ctx,out,L)=>{
    const sI=loopN(ctx,NB.pink),sE=loopN(ctx,NB.pink),sC=loopN(ctx,NB.brown);L.src.push(sI,sE,sC);
    const fI=bq(ctx,'bandpass',500,1.5),gI=gn(ctx,0),pI=ctx.createStereoPanner();pI.pan.value=-.14;
    const fE=bq(ctx,'bandpass',1100,.85),lE=bq(ctx,'lowpass',1500,.6),gE=gn(ctx,0),pE=ctx.createStereoPanner();pE.pan.value=.14;
    const lC=bq(ctx,'lowpass',230,.6),gC=gn(ctx,0);
    sI.connect(fI).connect(bq(ctx,'lowpass',2100,.6)).connect(gI).connect(pI).connect(out);
    sE.connect(fE).connect(lE).connect(gE).connect(pE).connect(out);
    sC.connect(lC).connect(gC).connect(out);                                  /* the chest: a low warmth under the out-breath */
    const one=(t0,P)=>{const tin=IN*P,tex=EX*P,t1=t0+(IN+TURN)*P;try{
      fI.frequency.setValueAtTime(500,t0);fI.frequency.exponentialRampToValueAtTime(1450,t0+tin);
      gI.gain.setValueCurveAtTime(C_IN.map(v=>v*.5),t0,tin);
      fE.frequency.setValueAtTime(1100,t1);fE.frequency.exponentialRampToValueAtTime(400,t1+tex);
      gE.gain.setValueCurveAtTime(C_EX.map(v=>v*.82),t1,tex);
      gC.gain.setValueCurveAtTime(C_EX.map(v=>v*.5),t1,tex)}catch(_){}};
    BC.join(one);const stop=L.stop;L.stop=function(){BC.leave(one);stop.call(this)}}};
BANK.push(SPIRITUS);BK.spiritus=SPIRITUS;

/* ---------- Aestus: build, hold, break, release ---------- */
const AE={run:null,len:6};
const WAVES=[[.20,.62,.16],[.26,.80,.28],[.34,1,0]],SETTLE=.08;     /* share of the whole, height, the floor it falls back to */
/* where the tide stands at k (0 to 1 through the whole): intensity, the phase by name, and how far through the wave's release */
const tideAt=k=>{if(k<SETTLE)return{I:0,ph:'settling',w:-1,rel:0};let a=SETTLE,floor=0;
  for(let w=0;w<WAVES.length;w++){const [len,h,fl]=WAVES[w],x=(k-a)/len;
    if(x<1){if(x<.66)return{I:floor+(h-floor)*Math.pow(x/.66,1.7),ph:'rising',w,rel:0};
      if(x<.80)return{I:h,ph:'held',w,rel:0};
      const r=(x-.80)/.20;return{I:fl+(h-fl)*(.5+.5*Math.cos(Math.PI*Math.max(0,(r-.25)/.75))),ph:'released',w,rel:r,peak:true}}
    a+=len;floor=fl}
  return{I:0,ph:'afterglow',w:9,rel:1}};
const aeRoot=()=>{let r=S.fc;while(r<80)r*=2;while(r>160)r/=2;return r};
function aeStart(){
  if(!A.ctx||AE.run)return;const ctx=A.ctx,t=ctx.currentTime,r=aeRoot(),R={t0:t,T:AE.len*60,src:[],w:-1,ph:'',beat0:S.beat,lock:S.beat>=.85&&S.beat<=1.45,P0:BC.P0,next:0,tick:null};
  const out=gn(ctx,0),sh=bq(ctx,'highshelf',4200,.7);sh.gain.value=-5;out.connect(sh);sh.connect(A.bankBus);sh.connect(A.bankVerb);R.out=out;R.sh=sh;
  const lp=bq(ctx,'lowpass',320,.6),pad=gn(ctx,.25);lp.connect(pad).connect(out);R.lp=lp;R.pad=pad;
  /* the chord: root and fifth, a fourth that leans over the third, then a seventh and a ninth that arrive as the heat rises */
  const voice=(ratio,type,lvl,gate)=>{const g=gn(ctx,gate?0:lvl),os=[];(MOBILE?[0]:[-1,1]).forEach(sg=>{const o=ctx.createOscillator(),p=ctx.createStereoPanner();o.type=type;o.frequency.value=r*ratio;o.detune.value=sg*5;p.pan.value=sg*.55;
      o.connect(p).connect(g);o.start();os.push(o);R.src.push(o)});g.connect(lp);return{g,os,ratio,lvl}};
  R.v=[voice(1,'triangle',.5),voice(1.5,'triangle',.3),voice(8/3,'sawtooth',.13),voice(32/9,'triangle',.12,1),voice(4.5,'sine',.09,1)];R.sus=R.v[2];
  /* the break: a low tone under everything and a high breathy one over it, arriving together */
  const sub=ctx.createOscillator(),subG=gn(ctx,0);sub.frequency.value=r/2;sub.connect(subG).connect(out);sub.start();R.src.push(sub);R.sub=sub;R.subG=subG;
  const hi=ctx.createOscillator(),hi2=ctx.createOscillator(),hiG=gn(ctx,0),hn=loopN(ctx,NB.pink),hf=bq(ctx,'bandpass',r*6,5),hnG=gn(ctx,.5),vib=ctx.createOscillator(),vg=gn(ctx,0);
  hi.frequency.value=r*6;hi2.frequency.value=r*3;vib.frequency.value=4.7;vib.connect(vg);vg.connect(hi.frequency);const h2g=gn(ctx,.5);
  hi.connect(hiG);hi2.connect(h2g).connect(hiG);hn.connect(hf).connect(hnG).connect(hiG);hiG.connect(bq(ctx,'lowpass',2300,.6)).connect(out);
  [hi,hi2,vib].forEach(o=>{o.start();R.src.push(o)});R.src.push(hn);R.hi=hi;R.hi2=hi2;R.hf=hf;R.hiG=hiG;R.vg=vg;
  /* the pulse: soft low swells with no edge, 66 a minute at rest, toward 103.7 (the tempo of the Venus tone) at the top */
  const pg=gn(ctx,0);pg.connect(out);R.pg=pg;
  const beatOne=(tb,per,f)=>{const o=ctx.createOscillator(),o2=ctx.createOscillator(),g=gn(ctx,0),g2=gn(ctx,.22),d=Math.min(.62,per*.8);o.frequency.value=f;o2.frequency.value=f*2;
    g.gain.setValueAtTime(0,tb);g.gain.setValueCurveAtTime(PULSE,tb,d);o.connect(g);o2.connect(g2).connect(g);g.connect(pg);o.start(tb);o2.start(tb);o.stop(tb+d+.05);o2.stop(tb+d+.05)};
  R.tempo=66;R.next=t+.3;
  R.tick=setInterval(()=>{if(ctx.state!=='running')return;const now=ctx.currentTime,k=(now-R.t0)/R.T;if(k>=1){aeStop(true);return}
    const s=tideAt(k),I=s.I,root=aeRoot(),fadeIn=Math.min(1,(now-R.t0)/8),tail=k>.94?(1-k)/.06:1;
    at(out.gain,AE_LVL*fadeIn*tail,.5);
    at(lp.frequency,320*Math.pow(2,2.7*I),.6);at(pad.gain,.25*Math.pow(10,6*I/20),.6);        /* opens from the dark, and rises six decibels */
    at(R.v[3].g.gain,R.v[3].lvl*smooth(I,.3,.56),.8);at(R.v[4].g.gain,R.v[4].lvl*smooth(I,.56,.86),.8);
    R.v.forEach(v=>{if(v!==R.sus)v.os.forEach(o=>at(o.frequency,root*v.ratio,.6))});at(sub.frequency,root/2,.6);at(R.hi.frequency,root*6,.6);at(R.hi2.frequency,root*3,.6);at(R.hf.frequency,root*6,.6);
    /* the lean: the fourth hangs over the third all through the rise and the hold, steps down as the wave breaks, then drifts back up */
    const lean=s.peak&&s.rel<.6?5/2:8/3;R.sus.os.forEach(o=>at(o.frequency,root*lean,s.peak&&s.rel<.6?.5:1.6));
    const br=s.peak?Math.sin(Math.PI*Math.min(1,s.rel*1.15)):0;at(subG.gain,.42*br,1.1);at(hiG.gain,.085*br,1.3);at(vg.gain,root*6*.004*br,2);
    /* breath quickens a little on the way up and slows as it lets go */
    BC.P=R.P0*(s.ph==='released'||s.ph==='afterglow'?1+.2*Math.sin(Math.PI*Math.min(1,s.rel)):1-.15*I);
    /* pulse */
    R.tempo=(R.lock?R.beat0*60:66)*(1+.571*I);at(pg.gain,.34*smooth(I,.06,.5)*(s.ph==='afterglow'?0:1),.8);
    if(R.lock){const b=+(R.tempo/60).toFixed(2);if(Math.abs(b-S.beat)>=.01){S.beat=b;paintDial();applyBeat()}}
    const per=60/R.tempo;if(R.next<now)R.next=now+.05;while(R.next<now+.25){beatOne(R.next,per,root);R.next+=per}
    if(s.ph!==R.ph||s.w!==R.w){if(s.ph==='released'){pluck=1.6;say('aestus · the wave breaks')}else if(s.ph!==R.ph)say('aestus · '+s.ph);R.ph=s.ph;R.w=s.w}
    aePaint()},100);
  AE.run=R;BC.join(R.hold=()=>{});if(!('spiritus' in S.layers)){setLayer('spiritus',.5);R.gaveBreath=true}
  if(!S.breath){S.breath=true;R.gaveRing=true;$('#bBreath').classList.add('on');applyAll()}
  aePaint();say('aestus · settling. '+AE.len+' minutes, three waves')}
const AE_LVL=.36;   /* measured: the whole tide at its height sits near the level of a few held keys, under the compressor's threshold */
const PULSE=curve(x=>Math.pow(Math.sin(Math.PI*x),1.6));
function aeStop(done){
  const R=AE.run;if(!R)return;AE.run=null;clearInterval(R.tick);const ctx=A.ctx,t=ctx.currentTime;holdP(R.out.gain,t);R.out.gain.setTargetAtTime(0,t,done?.3:.8);
  setTimeout(()=>{R.src.forEach(o=>{try{o.stop()}catch(_){}});try{R.out.disconnect();R.sh.disconnect()}catch(_){}},done?1600:4200);
  BC.P=BC.P0;BC.leave(R.hold);if(R.lock&&Math.abs(S.beat-R.beat0)>=.01){S.beat=R.beat0;paintDial();applyBeat()}
  if(R.gaveRing&&S.breath){S.breath=false;$('#bBreath').classList.remove('on');applyAll()}
  aePaint();say(done?'aestus · spent. the breath stays':'aestus · released')}

/* ---------- the two controls on the Luxuria stone ---------- */
const st=document.createElement('style');st.textContent=`
  .lxRow+.padg{height:auto!important}
  .lxRow{display:grid;grid-template-columns:1fr 1fr;gap:6px;margin:0 0 8px}
  .lxBtn{display:block;width:100%;padding:6px 8px 5px;border-radius:10px;border:1px solid rgba(255,90,140,.4);cursor:pointer;position:relative;overflow:hidden;text-align:center;
    font-family:var(--serif,serif);font-size:17px;line-height:1.05;letter-spacing:.06em;color:#ffe3ea;text-shadow:0 0 12px rgba(255,60,120,.7);
    background:radial-gradient(120% 170% at 50% 125%,rgba(255,45,115,.42),rgba(90,10,50,.5) 48%,rgba(10,5,12,.9) 82%);
    box-shadow:inset 0 1px 0 rgba(255,255,255,.14),inset 0 -8px 20px rgba(0,0,0,.55)}
  .lxBtn small{display:block;font-family:inherit;font-size:10px;letter-spacing:.08em;opacity:.72;margin-top:3px;font-family:"Texturina",Georgia,serif;text-shadow:none}
  .lxBtn small b{font:inherit;font-family:var(--tech,serif)}
  .lxBtn.on{border-color:#ff7fa6;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),0 0 26px rgba(255,45,115,.5)}
  .lxBtn::before{content:"";position:absolute;inset:-45%;background:radial-gradient(closest-side,rgba(255,90,140,.4),transparent 70%);opacity:0;transform:scale(var(--br,.6));pointer-events:none}
  .lxBtn.on::before{opacity:.75}
  .lxSet{grid-column:1/-1;display:flex;gap:10px;align-items:center;font:10px "Texturina",Georgia,serif;color:#d8c9cf;letter-spacing:.04em}
  .lxSet label{display:flex;gap:6px;align-items:center;flex:1;min-width:0}.lxSet input[type=range]{flex:1;min-width:40px;accent-color:#ff2d73;height:22px}
  .lxSet b{font-family:var(--tech,serif);font-weight:400;min-width:1.6em;text-align:right}
  .lxSet .lxLen{display:flex;gap:3px}.lxSet .lxLen button{font:10px var(--tech,serif);padding:4px 7px;border-radius:6px;border:1px solid rgba(255,255,255,.18);background:rgba(0,0,0,.35);color:#d8c9cf;cursor:pointer;min-height:24px}
  .lxSet .lxLen button.on{border-color:#ff7fa6;color:#fff;background:rgba(255,45,115,.28)}
  /* on a short desktop window the stone panel is only a few rows tall: let the right column scroll so the pads stay in reach under the two buttons */
  @media (min-width:1001px) and (pointer:fine){#shellR:has(.lxRow){overflow-y:auto;overflow-x:hidden;scrollbar-width:thin;scrollbar-color:rgba(255,255,255,.25) transparent}#shellR:has(.lxRow)>#proof{flex:none}#shellR:has(.lxRow)>#pads{flex:none;overflow:visible!important}}
  @media (max-width:1000px),(pointer:coarse){.lxBtn{padding:12px 8px}.lxSet{flex-wrap:wrap}.lxSet .lxLen button{min-height:36px;padding:6px 12px}.lxSet input[type=range]{height:34px}}`;
document.head.appendChild(st);
const spOn=()=>'spiritus' in S.layers,bpm=()=>Math.round(600/BC.P0)/10;
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
function aePaint(){const a=$('#bAestus'),s=$('#bSpiritus');if(!a||!s)return;const R=AE.run;
  s.classList.toggle('on',spOn());a.classList.toggle('on',!!R);
  a.querySelector('small').innerHTML=R?`${R.ph||'settling'} · <b>${mmss(Math.max(0,R.T-(A.ctx.currentTime-R.t0)))}</b>`:'the tide of heat';
  s.querySelector('small').innerHTML=spOn()?`<b>${(60/BC.P).toFixed(1)}</b> breaths a minute`:'one true breath'}
/* the two buttons glow with the breath */
setInterval(()=>{if(!A.ctx||!BC.on())return;const v=BC.now();document.querySelectorAll('.lxBtn.on').forEach(b=>b.style.setProperty('--br',.6+v*.55));if(!AE.run)aePaint()},120);
{const b0=buildPads;buildPads=()=>{b0();if(ENV!=='lust')return;const row=document.createElement('div');row.className='lxRow';
   row.innerHTML=`<button class="lxBtn" id="bSpiritus" title="Spiritus: one breath, drawn in and let go, that the whole board follows. Press again to stop it.">Spiritus<small></small></button>
    <button class="lxBtn" id="bAestus" title="Aestus: three waves that build, hold, break and let go. Press again to release it.">Aestus<small></small></button>
    <div class="lxSet"><label title="Breaths a minute">breath <input type="range" id="lxRate" min="4" max="7" step=".5" value="${bpm()}" aria-label="Breaths a minute"><b id="lxRateN">${bpm()}</b></label>
     <span class="lxLen" title="How long the tide runs, in minutes">${[3,6,12].map(m=>`<button data-m="${m}" class="${m===AE.len?'on':''}">${m}</button>`).join('')}</span></div>`;
   $('#pads h3').after(row);
   row.querySelector('#bSpiritus').onclick=()=>{if(!A.ctx)return say('enter first, then breathe');setLayer('spiritus',spOn()?null:.5);if(spOn())say('spiritus · in, and out. '+bpm()+' a minute');aePaint()};
   row.querySelector('#bAestus').onclick=()=>{if(!A.ctx)return say('enter first, then call the tide');AE.run?aeStop():aeStart()};
   row.querySelector('#lxRate').oninput=e=>{BC.P0=60/+e.target.value;if(AE.run)AE.run.P0=BC.P0;else BC.P=BC.P0;row.querySelector('#lxRateN').textContent=+e.target.value;say('breath · '+(+e.target.value)+' a minute');aePaint()};
   row.querySelector('.lxLen').onclick=e=>{const b=e.target.closest('button');if(!b)return;AE.len=+b.dataset.m;row.querySelectorAll('.lxLen button').forEach(x=>x.classList.toggle('on',x===b));
     say(AE.run?'aestus · the next tide will run '+AE.len+' minutes':'aestus · '+AE.len+' minutes')};
   aePaint()};
 const p0=paintPads;paintPads=()=>{p0();aePaint()};
 /* leaving the Luxuria stone lets both go, as the stone's own pads are let go */
 const s0=setEnv;setEnv=(id,start)=>{s0(id,start);if(ENV!=='lust'){if(AE.run)aeStop();if(spOn())setLayer('spiritus',null)}};
 const l0=liveList;liveList=function(){const L=l0();if(AE.run)L.push(['aestus',()=>aeStop()]);return L};
 const r0=resetAll;resetAll=function(){if(AE.run)aeStop();BC.P0=BC.P=10;return r0.apply(this,arguments)};
 buildPads();paintPads()}
window.__lux={BC,AE,tideAt,aeStart,aeStop};
}

/* ================= FORNAX AT THE DOOR =================
   Just after you enter, the card holds all of Fornax: write what you want and its seal draws itself live on the chosen
   planet's magic square (repeated letters struck out, the rest folded onto the square, as in the forge drawer). Seven
   planets as glowing glass spheres with their old glyphs; forge is a fire bowl, sound it a glass orb, charge it a ball
   of light that swells and carries you into the synth. 'take me to the synth' puts it away. Not on shared links. */
{const EX=['see clearly','prosper','sleep deep','be unseen','return to me','open the way'];
  const PL=[['Saturn','♄','#5d5a7a','#1c1a2c'],['Jupiter','♃','#4f7fd6','#132447'],['Mars','♂','#e0452e','#3d0d08'],['Sun','☉','#ffcf5a','#5a3600'],['Venus','♀','#5fd1a0','#0b3a2a'],['Mercury','☿','#d8dde6','#3a3f4a'],['Moon','☽','#e9e6ff','#2a2a44']];
  /* each planet is a gem like the song's: a film still behind glass, tinted in the planet's colour */
  const PIM=['film-23-shadow-king-waits','film-26-underwater-gothic-cemetery','gate-04-red-sky','film-08-liminal','film-31-behind-glowing-plants','film-37-women-braces-long','film-41-slow-dreamy-mist'];
  const seal=txt=>{const all=String(txt).toUpperCase().normalize('NFD').replace(/[^A-Z]/g,'');if(!all)return null;const L=[];for(const ch of all)if(!L.includes(ch))L.push(ch);
    const [,n]=KAMEA[MON.i],max=n*n;const nums=L.map(c=>{let v=c.charCodeAt(0)-64;while(v>max)v=dsum(v);return v});
    return {n,pts:nums.map(v=>{const [r,c]=MON.path[v-1];return [((c+.5)/n-.5)*160,((r+.5)/n-.5)*160]})}};
  const card=document.createElement('div');card.id='fxCard';card.hidden=true;card.setAttribute('role','dialog');card.setAttribute('aria-label','Fornax, the furnace of seals');
  card.innerHTML=`<div class="fxIn">
    <svg class="fxSeal" viewBox="-100 -100 200 200" aria-hidden="true"><g class="fxGrid"></g><polyline class="fxLine" points=""/><circle class="fxStart" r="6"/><line class="fxEnd" x1="0" y1="0" x2="0" y2="0"/></svg>
    <h3>Fornax</h3><p class="fxSub">the furnace of seals</p>
    <p class="fxTxt">Write what you want. Choose a planet. Forge the seal, sound it, then charge it.</p>
    <input id="fxIn" type="text" maxlength="80" placeholder="write your intention" aria-label="Your intention" autocomplete="off">
    <div class="fxPl" role="group" aria-label="Planet">${PL.map(([nm,g,c,d],i)=>`<button class="fxP" data-i="${i}" style="--pc:${c};--pd:${d};--pim:url('media/jewel/${PIM[i]}.jpg')" title="${nm}, ${KAMEA[i][1]} by ${KAMEA[i][1]}" aria-label="${nm}"><i>${g}︎</i><span>${nm.toLowerCase()}</span></button>`).join('')}</div>
    <div class="fxAct">
      <button class="fxA fxFire" aria-label="Forge the seal"><b class="fl f1"></b><b class="fl f2"></b><b class="fl f3"></b><b class="em"></b><span>forge</span></button>
      <button class="fxA fxOrb" aria-label="Sound the seal" disabled><b class="orb"></b><span>sound it</span></button>
      <button class="fxA fxLight" aria-label="Charge the seal" disabled><b class="lt"></b><span>charge it</span></button>
    </div>
    <p class="fxRead" aria-live="polite"></p>
    <div class="fxGo"><button class="pill fxSkip" data-m="instrument" title="The keyboard, the dials, the Monad, every sound and setting">take me to the instrument</button><button class="pill fxSkip" data-m="vigil" title="Set it and let it play: a state, a stone, a groove, the light, a timer">take me to the vigil</button></div></div>`;
  document.body.appendChild(card);
  const $c=q=>card.querySelector(q),line=$c('.fxLine'),dot=$c('.fxStart'),bar=$c('.fxEnd'),grid=$c('.fxGrid'),inp=$c('#fxIn'),rd=$c('.fxRead'),orbB=$c('.fxOrb'),ltB=$c('.fxLight'),fireB=$c('.fxFire');
  const paintGrid=()=>{const [,n]=KAMEA[MON.i],s=160/n;let h='';for(let i=0;i<=n;i++){const p=-80+i*s;h+=`<line x1="${p}" y1="-80" x2="${p}" y2="80"/><line x1="-80" y1="${p}" x2="80" y2="${p}"/>`}grid.innerHTML=h;
    card.querySelectorAll('.fxP').forEach((b,i)=>b.classList.toggle('on',i===MON.i));card.style.setProperty('--pc',PL[MON.i][2])};
  let exI=0,exT=null,forged=null;
  const draw=(txt,animate)=>{const S2=seal(txt);if(!S2){line.setAttribute('points','');dot.style.opacity=0;bar.style.opacity=0;return}const P=S2.pts;
    line.setAttribute('points',P.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' '));dot.setAttribute('cx',P[0][0]);dot.setAttribute('cy',P[0][1]);dot.style.opacity=1;
    const a=P[P.length-1],b=P.length>1?P[P.length-2]:[a[0]-1,a[1]],dx=a[0]-b[0],dy=a[1]-b[1],l=Math.hypot(dx,dy)||1,nx=-dy/l*9,ny=dx/l*9;
    bar.setAttribute('x1',a[0]+nx);bar.setAttribute('y1',a[1]+ny);bar.setAttribute('x2',a[0]-nx);bar.setAttribute('y2',a[1]-ny);bar.style.opacity=P.length>1?1:0;
    const len=line.getTotalLength?line.getTotalLength():400;line.style.transition='none';line.style.strokeDasharray=len;line.style.strokeDashoffset=animate?len:0;
    if(animate){void line.getBoundingClientRect();line.style.transition='stroke-dashoffset 2.6s ease-in-out';line.style.strokeDashoffset=0}};
  const unforge=()=>{forged=null;orbB.disabled=ltB.disabled=true;rd.innerHTML='';card.classList.remove('forged')};
  const cycle=()=>{clearTimeout(exT);if(card.hidden||inp.value.trim())return;draw(EX[exI++%EX.length],true);exT=setTimeout(cycle,4200)};
  inp.addEventListener('input',()=>{unforge();if(inp.value.trim()){clearTimeout(exT);draw(inp.value,false)}else cycle()});
  card.querySelector('.fxPl').addEventListener('click',e=>{const b=e.target.closest('.fxP');if(!b)return;e.stopPropagation();setKamea(+b.dataset.i);paintGrid();unforge();
    if(inp.value.trim())draw(inp.value,true);else cycle();say(PL[MON.i][0].toLowerCase()+' · a square of '+KAMEA[MON.i][1]+' by '+KAMEA[MON.i][1])});
  const doForge=()=>{const t=inp.value.trim();if(!t){inp.focus();say('write an intention first, in letters');return}
    const fi=$('#fIn');if(!fi)return;fi.value=t;forge();if(!FORGED)return;forged=FORGED;draw(t,true);
    card.classList.remove('flare');void card.offsetWidth;card.classList.add('flare','forged');orbB.disabled=ltB.disabled=false;
    rd.innerHTML=`<b>${FORGED.letters.join(' ')}</b><br>${FORGED.nums.join(' · ')} → ${FORGED.hz.toFixed(2)} Hz`};
  fireB.onclick=e=>{e.stopPropagation();doForge()};
  orbB.onclick=e=>{e.stopPropagation();if(!forged)return;forgeSound();orbB.classList.add('ring');setTimeout(()=>orbB.classList.remove('ring'),forged.nums.length*420+1600)};
  const close=()=>{card.hidden=true;card.classList.remove('charging','gone');clearTimeout(exT)};
  ltB.onclick=e=>{e.stopPropagation();if(!forged||card.classList.contains('charging'))return;card.classList.add('charging');revStart();
    setTimeout(()=>card.classList.add('gone'),5200);setTimeout(()=>{close();say('the seal is charged · the synth is yours')},7000);setTimeout(revStop,9500)};
  /* two doors out of the furnace: the full instrument or the vigil; the last one chosen is lit */
  card.querySelectorAll('.fxSkip').forEach(b=>b.onclick=e=>{e.stopPropagation();close();const v=b.dataset.m==='vigil';if(window.VIGIL)VIGIL.set(v);else say('the synth is yours')});
  card.addEventListener('click',e=>{if(e.target===card&&!card.classList.contains('charging'))close()});
  card.addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Enter'&&e.target===inp)doForge();else if(e.key==='Escape')close()});
  card.addEventListener('keyup',e=>e.stopPropagation());
  const show=()=>{if(location.hash.startsWith('#b=')||TEST==='nocard')return;card.querySelectorAll('.fxSkip').forEach(b=>b.classList.toggle('on',(b.dataset.m==='vigil')===!!(window.VIGIL&&VIGIL.on)));paintGrid();inp.value='';unforge();card.hidden=false;exI=Math.random()*EX.length|0;cycle();if(!MOBILE)setTimeout(()=>{try{inp.focus({preventScroll:true})}catch(_){}},400)};
  const w=setInterval(()=>{if(!A.ctx||A.ctx.state!=='running')return;clearInterval(w);setTimeout(show,1400)},300);
  window.FORNAXCARD={show,close};
  const css=document.createElement('style');css.textContent=`
  #fxCard{position:fixed;inset:0;z-index:55;display:grid;place-items:center;background:radial-gradient(closest-side,rgba(10,4,12,.6),rgba(4,2,8,.3));animation:fxFade .6s ease}
  #fxCard[hidden]{display:none}
  #fxCard .fxIn{position:relative;width:min(460px,94vw);max-height:94vh;overflow:auto;box-sizing:border-box;text-align:center;padding:18px 20px 18px;border-radius:16px;background:rgba(12,7,16,.9);backdrop-filter:blur(10px) saturate(1.2);-webkit-backdrop-filter:blur(10px) saturate(1.2);
    border:1px solid color-mix(in srgb,var(--pc,#f2455c) 50%,transparent);box-shadow:0 18px 60px rgba(0,0,0,.7),0 0 40px color-mix(in srgb,var(--pc,#f2455c) 22%,transparent),inset 0 1px 0 rgba(255,255,255,.12);color:#efe7da;transition:border-color .6s,box-shadow .6s}
  #fxCard .fxSeal{width:140px;height:140px;display:block;margin:0 auto 4px;filter:drop-shadow(0 0 10px color-mix(in srgb,var(--pc,#f2455c) 75%,transparent));transition:filter .6s}
  #fxCard .fxGrid line{stroke:rgba(255,255,255,.14);stroke-width:1}
  #fxCard .fxLine{fill:none;stroke:#ffd9b0;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}
  #fxCard .fxStart{fill:none;stroke:#ffd9b0;stroke-width:3;transition:opacity .3s}#fxCard .fxEnd{stroke:#ffd9b0;stroke-width:3;stroke-linecap:round;transition:opacity .3s}
  #fxCard.forged .fxLine,#fxCard.forged .fxStart,#fxCard.forged .fxEnd{stroke:#fff3d6}
  #fxCard h3{margin:0;font:32px/1 "Grenze Gotisch",serif;color:#fff;letter-spacing:.02em}
  #fxCard .fxSub{margin:2px 0 8px;font:italic 13px var(--body);opacity:.75}
  #fxCard .fxTxt{margin:0 0 12px;font:14px/1.45 var(--body)}
  #fxCard input{width:100%;box-sizing:border-box;padding:10px 14px;border-radius:10px;border:1px solid rgba(255,255,255,.22);background:rgba(0,0,0,.45);color:#fff;font:15px var(--body);text-align:center;outline:none}
  #fxCard input:focus{border-color:color-mix(in srgb,var(--pc,#f2455c) 80%,#fff)}
  /* the seven planets: glass spheres lit in their own colour, the old glyph engraved on each */
  #fxCard .fxPl{display:flex;justify-content:center;gap:6px;margin:12px 0 4px;flex-wrap:wrap}
  #fxCard .fxP{all:unset;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px;width:52px}
  #fxCard .fxP i{display:grid;place-items:center;width:38px;height:38px;border-radius:50%;font:normal 19px/1 "Segoe UI Symbol","Apple Symbols","Noto Sans Symbols",serif;color:rgba(255,255,255,.92);
    background:radial-gradient(circle at 34% 30%,rgba(255,255,255,.75),var(--pc) 22%,var(--pd) 72%,#000 100%);box-shadow:inset -4px -6px 10px rgba(0,0,0,.55),inset 2px 3px 6px rgba(255,255,255,.18),0 0 0 1px rgba(255,255,255,.12);
    text-shadow:0 1px 2px rgba(0,0,0,.8);transition:transform .25s,box-shadow .25s}
  #fxCard .fxP span{font:10.5px var(--body);opacity:.7;letter-spacing:.04em}
  #fxCard .fxP:hover i{transform:scale(1.08)}
  #fxCard .fxP.on i{transform:scale(1.12);box-shadow:inset -4px -6px 10px rgba(0,0,0,.5),inset 2px 3px 6px rgba(255,255,255,.22),0 0 0 1px rgba(255,255,255,.5),0 0 18px var(--pc)}
  #fxCard .fxP.on span{opacity:1;color:#fff}
  /* the planets as gems (2026-12-13): a dark window, the film still tinted in the planet's colour, a pale rim, an outer ring and a glint;
     the chosen one glows and its picture turns slowly (transform only, so phones stay smooth) */
  #fxCard .fxP i{position:relative;isolation:isolate;overflow:hidden;width:42px;height:42px;background:#040205;
    box-shadow:0 0 0 2px rgba(0,0,0,.65),0 0 0 3.5px color-mix(in srgb,var(--pc) 55%,rgba(255,236,214,.25)),0 0 12px color-mix(in srgb,var(--pc) 35%,transparent)}
  #fxCard .fxP i::before{content:"";position:absolute;inset:-25%;z-index:-2;border-radius:50%;
    background:radial-gradient(circle at 40% 36%,color-mix(in srgb,var(--pc) 70%,transparent),color-mix(in srgb,var(--pc) 45%,transparent) 40%,color-mix(in srgb,var(--pd) 80%,transparent) 75%),var(--pim) center/cover;opacity:.92}
  #fxCard .fxP i::after{content:"";position:absolute;inset:0;z-index:-1;border-radius:50%;box-sizing:border-box;border:1.5px solid rgba(255,248,238,.5);
    background:radial-gradient(circle at 32% 30%,rgba(255,255,255,.9) 0 5%,transparent 7%),radial-gradient(circle,transparent 58%,rgba(4,2,5,.7) 100%)}
  #fxCard .fxP.on i{box-shadow:0 0 0 2px rgba(0,0,0,.6),0 0 0 3.5px color-mix(in srgb,var(--pc) 85%,#fff),0 0 22px var(--pc)}
  #fxCard .fxP.on i::before{opacity:1;animation:fxGem 24s linear infinite}
  #fxCard .fxP.on i::after{border-color:rgba(255,248,238,.9)}
  @keyframes fxGem{to{transform:rotate(360deg)}}
  /* the three acts: a fire bowl, a glass orb, a ball of light */
  #fxCard .fxAct{display:flex;justify-content:center;gap:22px;margin:14px 0 6px}
  #fxCard .fxA{all:unset;cursor:pointer;position:relative;width:72px;height:92px;display:flex;flex-direction:column;align-items:center;justify-content:flex-end}
  #fxCard .fxA span{font:12px var(--body);letter-spacing:.08em;margin-top:6px}
  #fxCard .fxA:disabled{cursor:default;opacity:.35}
  #fxCard .fxA:focus-visible{outline:1px solid rgba(255,255,255,.5);outline-offset:3px;border-radius:12px}
  #fxCard .fxFire{justify-content:flex-end}
  #fxCard .fxFire::before{content:"";position:absolute;bottom:22px;left:50%;width:58px;height:16px;transform:translateX(-50%);border-radius:0 0 30px 30px/0 0 16px 16px;background:linear-gradient(180deg,#3a2a24,#120a08);box-shadow:inset 0 2px 0 rgba(255,180,120,.35),0 0 18px rgba(255,90,20,.35)}
  #fxCard .fl{position:absolute;bottom:34px;left:50%;border-radius:50% 50% 45% 45%/60% 60% 40% 40%;filter:blur(2px);mix-blend-mode:screen;transform-origin:50% 100%}
  #fxCard .f1{width:34px;height:50px;margin-left:-17px;background:radial-gradient(ellipse at 50% 85%,#fff6c8,#ffb43a 30%,#ff5a14 58%,rgba(160,20,0,0) 75%);animation:fxFl1 .9s ease-in-out infinite alternate}
  #fxCard .f2{width:24px;height:38px;margin-left:-20px;background:radial-gradient(ellipse at 50% 85%,#ffe08a,#ff7a1a 45%,rgba(160,20,0,0) 75%);animation:fxFl2 .7s ease-in-out infinite alternate}
  #fxCard .f3{width:22px;height:34px;margin-left:-2px;background:radial-gradient(ellipse at 50% 85%,#ffe08a,#ff6a14 45%,rgba(160,20,0,0) 75%);animation:fxFl3 .8s ease-in-out infinite alternate}
  #fxCard .em{position:absolute;bottom:60px;left:50%;width:3px;height:3px;border-radius:50%;background:#ffb060;box-shadow:8px 6px 0 -1px #ff8a3a,-9px 12px 0 -1px #ffc070,4px 18px 0 0 #ff7a2a;animation:fxEm 1.6s linear infinite}
  #fxCard .fxFire:hover .f1{animation-duration:.5s}
  #fxCard.flare .fxFire .fl{animation:fxFlare 1.1s ease-out}
  #fxCard .orb{width:52px;height:52px;margin-bottom:0;border-radius:50%;background:radial-gradient(circle at 33% 28%,rgba(255,255,255,.9),rgba(255,255,255,.15) 18%,color-mix(in srgb,var(--pc,#8a6cff) 55%,#120a1a) 55%,#05030a 100%);
    box-shadow:inset -6px -8px 14px rgba(0,0,0,.6),inset 3px 4px 10px rgba(255,255,255,.2),0 0 14px color-mix(in srgb,var(--pc,#8a6cff) 45%,transparent);transition:box-shadow .4s,transform .4s}
  #fxCard .fxOrb:not(:disabled):hover .orb{transform:scale(1.06)}
  #fxCard .fxOrb.ring .orb{animation:fxPulse .42s ease-in-out infinite alternate}
  #fxCard .lt{width:46px;height:46px;margin-bottom:3px;border-radius:50%;background:radial-gradient(circle,#ffffff 0,#fff6dc 22%,rgba(255,230,170,.75) 42%,rgba(255,210,140,.18) 66%,rgba(255,200,120,0) 72%);
    box-shadow:0 0 22px rgba(255,236,190,.65),0 0 46px rgba(255,214,150,.35);animation:fxBreath 3.2s ease-in-out infinite}
  #fxCard .fxLight:disabled .lt{animation:none;box-shadow:0 0 10px rgba(255,236,190,.3)}
  #fxCard.charging .lt{animation:fxCharge 5.4s ease-in forwards}
  #fxCard.charging .fxSeal{filter:drop-shadow(0 0 22px #fff6dc) brightness(1.6)}
  #fxCard.gone{animation:fxGone 1.8s ease forwards}
  #fxCard .fxRead{min-height:18px;margin:4px 0 10px;font:12.5px/1.4 var(--body);opacity:.85}
  #fxCard .fxRead b{font-weight:600;letter-spacing:.08em}
  #fxCard .fxGo{display:grid;grid-template-columns:1fr 1fr;gap:8px}
  #fxCard .fxSkip{width:100%;min-height:40px;font-size:12px}
  @keyframes fxFade{from{opacity:0}to{opacity:1}}
  @keyframes fxFl1{0%{transform:scale(1,1) skewX(-3deg)}50%{transform:scale(.92,1.12) skewX(4deg)}100%{transform:scale(1.04,.94) skewX(-2deg)}}
  @keyframes fxFl2{0%{transform:scale(1,1) rotate(-8deg)}100%{transform:scale(.85,1.18) rotate(-2deg)}}
  @keyframes fxFl3{0%{transform:scale(1,1) rotate(7deg)}100%{transform:scale(.9,1.14) rotate(2deg)}}
  @keyframes fxEm{0%{transform:translate(-50%,0);opacity:0}15%{opacity:1}100%{transform:translate(-50%,-34px);opacity:0}}
  @keyframes fxFlare{0%{transform:scale(1)}30%{transform:scale(1.7,2.1);filter:blur(1px) brightness(1.6)}100%{transform:scale(1)}}
  @keyframes fxPulse{from{box-shadow:inset -6px -8px 14px rgba(0,0,0,.6),0 0 10px color-mix(in srgb,var(--pc,#8a6cff) 40%,transparent)}to{box-shadow:inset -6px -8px 14px rgba(0,0,0,.4),0 0 30px color-mix(in srgb,var(--pc,#8a6cff) 90%,#fff);transform:scale(1.07)}}
  @keyframes fxBreath{0%,100%{transform:scale(.94);opacity:.85}50%{transform:scale(1.04);opacity:1}}
  @keyframes fxCharge{0%{transform:scale(1)}70%{transform:scale(2.2);box-shadow:0 0 60px #fff6dc,0 0 120px rgba(255,220,160,.8)}100%{transform:scale(3.2);box-shadow:0 0 120px #fff,0 0 240px rgba(255,230,180,.9)}}
  @keyframes fxGone{0%{opacity:1;filter:brightness(1)}40%{filter:brightness(2.2)}100%{opacity:0;filter:brightness(3)}}
  @media (max-width:560px){#fxCard .fxSeal{width:104px;height:104px}#fxCard h3{font-size:28px}#fxCard .fxTxt{font-size:13px;margin-bottom:10px}#fxCard .fxPl{gap:3px;flex-wrap:nowrap}#fxCard .fxP{width:40px}#fxCard .fxP i{width:32px;height:32px;font-size:16px}#fxCard .fxP span{font-size:10px;letter-spacing:0}
    #fxCard .fxAct{gap:14px}#fxCard .fxSkip{min-height:46px}}`;
  document.head.appendChild(css)}

/* ================= A SECOND PRESS PUTS IT AWAY =================
   Every menu button already closes its menu on a second press; on phones the tabs at the bottom did not. Pressing the
   tab you are already on (states, stones, mix, more) now takes you back to play. Dice and rituals are actions; play is home (there is no play tab now). */
{const tabs=document.getElementById('tabs'),hud=document.getElementById('hud');
  if(tabs&&hud)tabs.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;const name=(b.dataset.tab||b.textContent).trim();
    if(name==='play'||name==='dice'||hud.dataset.tab!==name)return;e.preventDefault();e.stopImmediatePropagation();
    if(window.goTab)goTab('play')},true)}

/* ================= EASIER TO READ (2026-11-29) =================
   Small text (under 13 px) sat at .1 to .3 em of letter spacing, which makes it harder to read and wider than it needs to
   be; it now sits at .07 em (the dial column and the keys bar keep their own, so nothing on screen shifts). Text meant to be read is never dimmer than 80 % (the Proof labels and units, the strip's
   names, 'sounding now', the letters on the keys, the small labels on the instrument page). Decorative marks stay dim. */
{const css=document.createElement('style');css.textContent=`
  .pill:not(.knobwrap .pill):not(#keysBar .pill),.tag,.dclose,.vb,#lcd,.read dt,#volBox span,#live>b,#monad span,.mrow span,.chip,#fxCard .fxA span{letter-spacing:.07em!important}
  #monad i{letter-spacing:.16em!important}
  .read dt,.read span,#pstrip i,#live>b,.key kbd,#vox h5 em,.orow .lab,#monad i,.pnX{opacity:.82!important}`;
  document.head.appendChild(css)}


/* ================= THE FURNACE ON PHONES =================
   On the iPhone the Fornax card made the sound crackle, then the whole app stutter. Three causes, fixed for phones only:
   its text box was 15 px, so Safari zoomed the page when it was tapped (a resize that rebuilds the visualizer, and the
   page stayed zoomed); a frosted blur behind the card re-blurred the moving picture every frame; and the flames and glows
   animated blur, blending and shadows, which repaint every frame. Safari on the iPhone draws and plays sound through the
   same process, so a heavy picture starves the sound. The flames, pulse and charge keep their motion, done with transform
   and opacity, which the phone moves without repainting. Every text box is 16 px on phones, so Safari never zooms. */
{const css=document.createElement('style');css.textContent=`@media (max-width:1000px),(pointer:coarse){
  input,textarea,select{font-size:16px!important}
  #fxCard .fxIn{backdrop-filter:none!important;-webkit-backdrop-filter:none!important;background:rgba(12,7,16,.96)}
  #fxCard .fl{filter:none;mix-blend-mode:normal;opacity:.92;will-change:transform}
  #fxCard .fxSeal,#fxCard.charging .fxSeal{filter:none}
  #fxCard.flare .fxFire .fl{animation:fxFlareM 1.1s ease-out}
  #fxCard .fxOrb.ring .orb{animation:fxPulseM .42s ease-in-out infinite alternate}
  #fxCard .lt{will-change:transform,opacity}
  #fxCard.charging .lt{box-shadow:0 0 40px #fff6dc,0 0 80px rgba(255,220,160,.8);animation:fxChargeM 5.4s ease-in forwards}
  #fxCard.gone{animation:fxGoneM 1.8s ease forwards}
  @keyframes fxFlareM{0%{transform:scale(1)}30%{transform:scale(1.7,2.1)}100%{transform:scale(1)}}
  @keyframes fxPulseM{from{transform:scale(1)}to{transform:scale(1.07)}}
  @keyframes fxChargeM{0%{transform:scale(1)}70%{transform:scale(2.2)}100%{transform:scale(3.2)}}
  @keyframes fxGoneM{to{opacity:0}}}`;document.head.appendChild(css)}

/* ================= MIDI =================
   Everything Black Dragon 01 did with MIDI, and more. Notes with velocity, the sustain pedal, pitch bend (two semitones,
   on every engine: V2's own voices bend their oscillators, the two Ascension engines take a glide), the mod wheel swirls
   the picture, all notes off, program change picks a stone. Keys land on the scale (each key snaps to the nearest note
   of the tuning, as in 01) or play chromatic, twelve notes from the root; middle C is the root at the keys' own octave.
   Nine dials answer the usual CC numbers without setup, and learn ties any dial or slider on screen to any knob on a
   controller (kept in this browser). It connects from its own panel, or by itself where the browser already allowed
   MIDI, so nobody is asked on entry. Note ids are 'm'+note, so the chords and the key hooks treat them as keys. */
(()=>{const ok=!!navigator.requestMIDIAccess;
  const load=()=>{try{return JSON.parse(localStorage.getItem('bd2-midi'))||{}}catch(_){return {}}};
  const P=Object.assign({mode:'scale',map:{}},load()),save=()=>{try{localStorage.setItem('bd2-midi',JSON.stringify({mode:P.mode,map:P.map}))}catch(_){}};
  const DEF={7:'vol',74:'tone',71:'warp',73:'att',72:'rel',91:'space',93:'echo',76:'vision',77:'speed'};
  const NN=['C','C♯','D','E♭','E','F','F♯','G','A♭','A','B♭','B'],nm=n=>NN[n%12]+(Math.floor(n/12)-1);
  let acc=null,ins=[],sus=false,bend=1,learn=false,target=null,raf=0;const down=new Set(),hold=new Set(),deg={},pend={};
  /* notes */
  const base=()=>{let b=S.fc*2;while(b<150)b*=2;while(b>330)b/=2;return b};
  const nearDeg=hz=>{let best=0,bd=9;for(let d=-28;d<=42;d++){const x=Math.abs(Math.log2(degFreq(d)/hz));if(x<bd-1e-9){bd=x;best=d}}return best};
  const off=id=>{if(deg[id]==null)return;noteOff(id,deg[id]);delete deg[id];delete KEYHZ[id]};
  const on=(n,v)=>{const id='m'+n;off(id);hold.delete(id);const hz=base()*Math.pow(2,(n-60)/12),d=nearDeg(hz);deg[id]=d;
    KEYHZ[id]=P.mode==='chromatic'?hz:degFreq(d);noteOn(id,d,.3+.7*v/127);down.add(id);if(bend!==1)bendAll()};
  const up=n=>{const id='m'+n;down.delete(id);if(sus)hold.add(id);else off(id)};
  const pedal=v=>{sus=v;if(!v){hold.forEach(id=>{if(!down.has(id))off(id)});hold.clear()}};
  const panic=()=>{Object.keys(deg).forEach(off);down.clear();hold.clear();sus=false};
  const bendAll=()=>{if(!A.ctx)return;const t=A.ctx.currentTime,c=1200*Math.log2(bend),V=VOX[S.voice]||{},oc=Math.pow(2,V.oct||0);
    Object.keys(deg).forEach(id=>[id,id+'~0',id+'~1',id+'~2',id+'~3',id+'~4'].forEach(nid=>{
      const h=held[nid];if(h&&h.os)h.os.forEach(o=>{if(!o.detune||(o.frequency&&o.frequency.value<20))return;if(o._d0==null)o._d0=o.detune.value;o.detune.setTargetAtTime(o._d0+c,t,.012)});
      const hz=KEYHZ[nid];if(hz){const f=hz*oc*bend;if(A.asc)A.asc.port.postMessage({t:'glide',id:'k'+nid,f});if(window.ASCVN)ASCVN.port.postMessage({t:'glide',id:nid,f})}}))};
  /* knobs: a learned knob wins, then the usual numbers; values land every 16 ms (a timer, so it still works with the window in the background) */
  const kLab=k=>{const e=knobEls[k];return e?e.textContent.trim():k};
  const lab=c=>P.map[c]?P.map[c].lab:DEF[c]?kLab(DEF[c]):'';
  const find=d=>d.t==='kn'?knobEls[d.k]:document.querySelector(d.sel);
  const apply=(d,v)=>{const el=find(d);if(!el)return;if(el._set){el._set(v);return}
    if(el.matches('input[type=range]')){const lo=el.min===''?0:+el.min,hi=el.max===''?100:+el.max,st=+el.step||0;let x=lo+(hi-lo)*v;if(st>0)x=lo+Math.round((x-lo)/st)*st;
      el.value=x;el.dispatchEvent(new Event('input',{bubbles:true}));el.dispatchEvent(new Event('change',{bubbles:true}))}};
  const flush=()=>{raf=0;for(const c in pend){const [d,v]=pend[c];delete pend[c];apply(d,v)}};
  const descOf=el=>{const kn=Object.keys(knobEls).find(k=>knobEls[k]===el);if(kn)return {t:'kn',k:kn,lab:kLab(kn)};
    const sp=el.querySelector&&el.querySelector('span'),lb=el.getAttribute('aria-label')||(sp?sp.textContent.trim():'')||'slider';let sel;
    if(el.id)sel='#'+CSS.escape(el.id);
    else{const a=['data-id','data-k','data-c','aria-label'].find(x=>el.hasAttribute(x)),anc=el.parentElement&&el.parentElement.closest('[id]');if(!a||!anc)return null;
      sel='#'+CSS.escape(anc.id)+' '+(el.classList.contains('knob')?'.knob':'input[type=range]')+'['+a+'="'+CSS.escape(el.getAttribute(a))+'"]'}
    return document.querySelector(sel)===el?{t:'sel',sel,lab:lb}:null};
  const bind=c=>{const d=descOf(target);target.classList.remove('mlT');target=null;
    if(!d){say('that one can’t be learned');return}
    Object.keys(P.map).forEach(k=>{const m=P.map[k];if(m.t===d.t&&m.k===d.k&&m.sel===d.sel)delete P.map[k]});P.map[c]=d;save();
    say('MIDI · knob '+c+' → '+d.lab);bar.querySelector('span').textContent='Done. Touch another, or press done.';paint()};
  const cc=(c,v)=>{if(learn&&target)bind(c);const d=P.map[c]||(DEF[c]&&{t:'kn',k:DEF[c]});if(!d)return false;pend[c]=[d,v/127];if(!raf)raf=setTimeout(flush,16);return true};
  /* the wire */
  const msg=e=>{const m=e.data;if(!m||!m.length||m[0]>=0xF0)return;const c=m[0]&0xF0,a=m[1],b=m[2];
    if(c===0x90&&b>0){if(!A.ctx){now('enter first, then play');return}on(a,b);now('note '+nm(a)+' · '+b);return}
    if(c===0x80||c===0x90){up(a);return}
    if(c===0xB0){if(a===64){pedal(b>=64);now('sustain '+(b>=64?'down':'up'))}else if(a===120||a===123)panic();
      else if(a===1&&!P.map[1]&&!(learn&&target)){window.REVV=b/127;now('mod wheel · '+b)}
      else{const hit=cc(a,b);now('knob '+a+' · '+b+(hit?' → '+lab(a):''))}return}
    if(c===0xE0){bend=Math.pow(2,((((b<<7)|a)-8192)/8192)*2/12);bendAll();return}
    if(c===0xC0){const all=[...document.querySelectorAll('#stones .stone')],s=all[a%all.length];if(s&&A.ctx&&s.dataset.id!==S.env)s.click();now('program '+(a+1)+(s?' → '+s.textContent.trim():''))}};
  const hook=()=>{ins=[...acc.inputs.values()];ins.forEach(i=>i.onmidimessage=msg);paint()};
  const connect=quiet=>acc?Promise.resolve(hook()):navigator.requestMIDIAccess({sysex:false}).then(x=>{acc=x;acc.onstatechange=hook;hook();
    if(!quiet)say(ins.length?'MIDI · '+ins.map(i=>i.name||'input').join(', '):'MIDI on · plug in a keyboard')}).catch(()=>{if(!quiet)say('the browser blocked MIDI');paint()});
  window.MIDI={msg,panic,get mode(){return P.mode}};
  if(!ok)return;
  /* the panel */
  const b=document.createElement('button');b.className='pill';b.id='bMidi';b.textContent='midi';b.title='Play from a MIDI keyboard; its knobs move the dials';document.body.appendChild(b);
  const dr=document.createElement('div');dr.className='jelly drawer';dr.id='midiDr';dr.hidden=true;
  dr.innerHTML=`<button class="pill dclose">close</button><h3>MIDI</h3><p class="vh">Plug in a keyboard or controller and play. Its knobs move the dials.</p>
    <div class="mdRow"><b class="mdDev"></b><button class="vb mdGo">connect</button></div>
    <h4>Keys</h4><div class="vg"><button class="vb" data-m="scale">scale</button><button class="vb" data-m="chromatic">chromatic</button></div><p class="vh mdMh"></p>
    <h4>Knobs</h4><p class="vh">Ready without setup: sustain pedal, pitch bend, and the mod wheel swirls the picture. CC 7 volume, 74 tone, 91 space, 93 echo, 73 attack, 72 release, 71 warp, 76 effect, 77 speed. Program change picks a stone.</p>
    <div class="vg"><button class="vb mdLearn">learn</button><button class="vb mdClear">forget learned</button></div><ul class="mdMap"></ul><p class="mdNow"></p>`;
  document.body.appendChild(dr);DR.push('midiDr');dr.querySelector('.dclose').onclick=()=>{dr.hidden=true};
  const bar=document.createElement('div');bar.id='mlBar';bar.hidden=true;bar.innerHTML='<span></span><button class="pill">done</button>';document.body.appendChild(bar);
  const now=t=>{const p=dr.querySelector('.mdNow');if(p)p.textContent=t};
  const paint=()=>{const dev=dr.querySelector('.mdDev');dev.textContent=!acc?'not connected':ins.length?ins.map(i=>i.name||'input').join(', '):'no device found · plug one in';
    dr.querySelector('.mdGo').hidden=!!acc;b.classList.toggle('on',!!(acc&&ins.length));
    dr.querySelectorAll('[data-m]').forEach(x=>x.classList.toggle('on',x.dataset.m===P.mode));
    dr.querySelector('.mdMh').textContent=P.mode==='scale'?'Every key lands on a note of the tuning, so nothing is wrong.':'Twelve notes from the root, like a piano.';
    const L=dr.querySelector('.mdLearn');L.textContent=learn?'done':'learn';L.classList.toggle('on',learn);
    const ks=Object.keys(P.map);dr.querySelector('.mdClear').hidden=!ks.length;
    dr.querySelector('.mdMap').innerHTML=ks.map(k=>`<li><span>knob ${+k} → ${String(P.map[k].lab).replace(/[<>&"]/g,'')}</span><button class="vb" data-x="${+k}" aria-label="forget knob ${+k}">×</button></li>`).join('')};
  const setLearn=v=>{learn=v;document.body.classList.toggle('mLearn',v);bar.hidden=!v;bar.querySelector('span').textContent='MIDI learn: touch a dial or slider, then turn a knob.';
    if(!v&&target){target.classList.remove('mlT');target=null}if(v&&!acc)connect();paint()};
  b.onclick=e=>{e.stopPropagation();openDr('midiDr');if(!acc)connect();paint()};
  dr.querySelector('.mdGo').onclick=()=>connect();
  dr.querySelectorAll('[data-m]').forEach(x=>x.onclick=()=>{P.mode=x.dataset.m;save();panic();paint();say('MIDI · '+(P.mode==='scale'?'keys land on the scale':'chromatic'))});
  dr.querySelector('.mdLearn').onclick=e=>{e.stopPropagation();setLearn(!learn)};
  dr.querySelector('.mdClear').onclick=()=>{P.map={};save();paint();say('MIDI · learned knobs forgotten')};
  dr.querySelector('.mdMap').onclick=e=>{const x=e.target.closest('[data-x]');if(x){delete P.map[x.dataset.x];save();paint()}};
  bar.querySelector('button').onclick=e=>{e.stopPropagation();setLearn(false)};
  document.addEventListener('pointerdown',e=>{if(!learn)return;const el=e.target.closest&&e.target.closest('.knob,input[type=range]');if(!el)return;
    if(target)target.classList.remove('mlT');target=el;el.classList.add('mlT');const d=descOf(el);
    bar.querySelector('span').textContent=d?'Now turn a knob for '+d.lab+'.':'That one can’t be learned. Pick another.'},true);
  addEventListener('keydown',e=>{if(e.key==='Escape'&&learn)setLearn(false)});
  ['#bBlank','#bReset'].forEach(s=>{const x=$(s);if(x)x.addEventListener('click',panic)});/* silence and reset let go of held notes; pause keeps them */
  if(navigator.permissions&&navigator.permissions.query)navigator.permissions.query({name:'midi'}).then(r=>{if(r.state==='granted')connect(true)}).catch(()=>{});
  paint();
  const css=document.createElement('style');css.textContent=`
  #midiDr{width:min(460px,94vw)}
  #midiDr .mdRow{display:flex;align-items:center;justify-content:space-between;gap:10px;margin:10px 0 2px}
  #midiDr .mdDev{font:600 13px/1.3 var(--body);letter-spacing:.04em}
  #midiDr .mdMap{list-style:none;margin:10px 0 0;padding:0;display:grid;gap:5px}
  #midiDr .mdMap li{display:flex;align-items:center;justify-content:space-between;gap:8px;font:13px/1.3 var(--body)}
  #midiDr .mdMap .vb{padding:4px 10px;min-height:0}
  #midiDr .mdNow{margin:12px 0 0;min-height:1.3em;font:12px/1.3 var(--body);letter-spacing:.07em;opacity:.82;text-align:center}
  body.mLearn .knob,body.mLearn input[type=range]{outline:1px dashed color-mix(in srgb,var(--env,#f2455c) 75%,transparent);outline-offset:3px}
  body.mLearn .mlT{outline:2px solid var(--env,#f2455c);outline-offset:3px}
  #mlBar{position:fixed;top:70px;left:50%;transform:translateX(-50%);z-index:70;display:flex;align-items:center;gap:12px;max-width:92vw;padding:8px 10px 8px 16px;border-radius:10px;
    background:rgba(12,8,16,.95);border:1px solid color-mix(in srgb,var(--env,#f2455c) 60%,transparent);font:13px/1.3 var(--body);color:#efe7da}
  #mlBar[hidden]{display:none}`;
  document.head.appendChild(css)})();

/* ================= POSSESS, THE SOUNDSCAPE =================
   Possess no longer plays the keys. It grows its own soundscape on one Ascension engine (pads, choir, bass, its reverb and
   octave shimmer, its Monad drones), steered by a slow arc of about five minutes that starts again, never the same:
   deep (a low beating drone and an open fifth), then it opens (more notes, the filter opens, the room widens, the drones
   rise), grows beautiful (a choir enters, the wavetable leans toward vowels), then swells and oscillates (the filter and
   the level move in slow waves) while soft glass sparkles fall into the reverb, then settles and begins again.
   Breathy resonant swells pass now and then. Chords move a note or two at a time, from the keys' own scale and carrier.
   Touch a key and the next chord moves to it. Rituals that hush the board hush Possess too. Possess itself hushes the board while it
   plays (stone, chosen sounds, Dream spell, groove, loop, body chord, tide) and gives it back when it stops.
   Sparkles: sine with a quiet octave, a 35-70 ms rise (no strike), lowpassed, mostly reverb. */
{const P={on:false},ss=x=>x<=0?0:x>=1?1:x*x*(3-2*x),rnd=(a,b)=>a+Math.random()*(b-a),CY=MOBILE?270:300,
  TRIM={eng:.5,tk:3,br:8};/* set by measurement */
  const scN=()=>{const f0=degFreq(0);for(let k=1;k<13;k++)if(degFreq(k)/f0>1.999)return k;return 7};
  const fifth=n=>{const f0=degFreq(0);let b=1,e=9;for(let k=1;k<n;k++){const d=Math.abs(degFreq(k)/f0-1.5);if(d<e){e=d;b=k}}return b};
  const send=m=>{if(P.eng)try{P.eng.port.postMessage(m)}catch(_){}};
  const arc=u=>.15+.85*(u<.62?ss(u/.62):1-ss((u-.62)/.38));          /* how open: .15 deep ... 1 at the height */
  const wav=u=>u>.45&&u<.95?Math.sin(Math.PI*(u-.45)/.5):0;            /* how strongly it swells and oscillates */
  /* one voice slot: changing its note fades the old one out (6.5 s) while the new one rises (3.6 s) */
  const slot=(k,f,v,p)=>{const o=P.sl[k];if(o&&o.f&&Math.abs(o.f/f-1)<.001&&o.p===p)return;if(o)send({t:'off',id:o.id});
    const id='s'+k+'_'+(P.n++);P.sl[k]={id,f,p};send({t:'on',id,f,v,p})};
  const free=k=>{const o=P.sl[k];if(o){send({t:'off',id:o.id});delete P.sl[k]}};
  const chord=(t,o,first)=>{const n=scN(),fi=fifth(n),r=P.r,F=d=>degFreq(d)*.5;
    /* the bass and a slow beating twin a few cents above it */
    slot('b0',F(r),.4,'bass');slot('b1',F(r)*1.0042,.28,'bass');
    const vo=[r+fi,r+n,r+n+2,r+n+fi,r+n+1],k=Math.min(MOBILE?3:5,2+Math.round(o*3.2));
    vo.forEach((d,i)=>{if(i<k)setTimeout(()=>{if(P.on&&!P.hushed)slot('p'+i,F(d),.72-i*.06,'pad')},first?i*900:rnd(0,3200));else free('p'+i)});
    /* the choir comes in when it has grown beautiful */
    const ch=o>.62?(MOBILE?1:2):0;[r+2*n,r+2*n+2].forEach((d,i)=>{if(i<ch)setTimeout(()=>{if(P.on&&!P.hushed)slot('c'+i,F(d),.42-i*.08,'choir')},rnd(1500,5000));else free('c'+i)});
    send({t:'set',k:'root',v:F(r)})};
  const nextRoot=n=>{const fi=fifth(n),c=[0,0,fi,fi,2,fi-1,n-1,n-2,1].filter(d=>d>=0&&d<n&&d!==P.r);return c[Math.random()*c.length|0]};
  /* glass sparkles: soft, high, mostly heard in the reverb */
  const spark=(t,f,g)=>{const c=A.ctx;while(f>2400)f/=2;const lp=bq(c,'lowpass',3000,.4),e=c.createGain(),pn=c.createStereoPanner(),att=rnd(.035,.07),dur=rnd(2.6,5.2);
    pn.pan.value=rnd(-.85,.85);e.gain.setValueAtTime(0,t);e.gain.linearRampToValueAtTime(g,t+att);e.gain.setTargetAtTime(0,t+att,dur/5);
    [[1,1],[1.0036,.55],[2,.1]].forEach(([m,a])=>{const os=c.createOscillator(),og=gn(c,a);os.frequency.value=f*m;os.connect(og).connect(lp);os.start(t);os.stop(t+att+dur+.1)});
    lp.connect(e).connect(pn);pn.connect(P.tkD);pn.connect(P.tkW)};
  /* a breathy resonant swell, tuned to the chord */
  const breath=(t,o)=>{const c=A.ctx,d=rnd(10,18),lo=degFreq(P.r),src=loopN(c,NB.pink),f=bq(c,'bandpass',lo,3.2),g=c.createGain(),pn=c.createStereoPanner(),s=Math.random()<.5?-1:1;
    f.frequency.setValueAtTime(lo,t);f.frequency.exponentialRampToValueAtTime(lo*rnd(2.6,3.8),t+d*.55);f.frequency.exponentialRampToValueAtTime(lo*1.1,t+d);
    const cv=new Float32Array(64),g0=.11*TRIM.br*(.6+.4*o);for(let i=0;i<64;i++){const x=i/63;cv[i]=g0*Math.pow(Math.sin(Math.PI*x),2)}g.gain.value=0;g.gain.setValueCurveAtTime(cv,t,d);
    pn.pan.setValueAtTime(-.7*s,t);pn.pan.linearRampToValueAtTime(.7*s,t+d);src.connect(f).connect(g).connect(pn).connect(P.out);src.stop(t+d+.1)};
  const tick=()=>{if(!P.on||!A.ctx||A.ctx.state!=='running'||!P.eng)return;const t=A.ctx.currentTime;
    /* Possess plays alone: it holds the board's hush while it plays; a ritual that starts on top still quiets it */
    if(window.HUSH&&!RUN){if(!HUSH.on)HUSH.take({by:'possess'});P.took=true}
    if(window.HUSH&&HUSH.on&&(!P.took||RUN)){if(!P.hushed){P.hushed=true;P.out.gain.setTargetAtTime(0,t,.7);setTimeout(()=>{if(P.hushed){send({t:'allOff'});P.sl={}}},3000)}return}
    if(P.hushed){P.hushed=false;P.out.gain.setTargetAtTime(1,t,1.2);P.next=0}
    const el=t-P.t0,u=(el%CY)/CY,o=arc(u),w=wav(u),cyc=Math.floor(el/CY);
    if(cyc!==P.cyc){P.cyc=cyc;P.r=nextRoot(scN());P.next=0}
    /* the slow motion: filter, shimmer, room, drones, width, all following the arc; in the swell, slow waves on top */
    const osc=Math.sin(el*2*Math.PI/11)*.6+Math.sin(el*2*Math.PI/17.3)*.4;
    send({t:'setMany',v:{bloom:Math.min(.8,.12+.52*o+.2*w*osc),shimmer:.25+.42*o,space:.8+.17*o,shape:.15+1.25*o,rev:Math.min(.36,.07+.24*o+.06*w*Math.sin(el*2*Math.PI/23)),
      width:1+.45*o,echo:.13+.14*o,drive:.12,bpm:48}});
    P.sw.gain.setTargetAtTime((.68+.32*o)*(1+.2*w*Math.sin(el*2*Math.PI/13)),t,.6);
    /* chords: every 16 to 30 seconds, or soon after a key is touched */
    if(P.steer!=null){const n=scN(),d=((P.steer%n)+n)%n;P.steer=null;if(d!==P.r){P.r=d;P.next=Math.min(P.next,t+1.2)}}
    if(t>=P.next){if(P.next>0&&!P.moved)P.r=nextRoot(scN());P.moved=false;chord(t,o,P.first);P.first=false;P.next=t+rnd(16,30)}
    /* sparkles once it has opened, thickest in the swell; now and then a short rising run */
    if(o>.42&&t>=P.nTk){const n=scN(),fi=fifth(n),tones=[0,2,fi,n,n+2].map(d=>P.r+d),run=Math.random()<.3,m=run?3:1,b=tones[Math.random()*tones.length|0];
      for(let j=0;j<m;j++)spark(t+.05+j*rnd(.17,.26),degFreq(b+j*(run?1:0))*4,.022*TRIM.tk*(.7+.3*o));P.nTk=t+rnd(2,4.5)/(.35+o*.65+w*.6)}
    if(o>.25&&t>=P.nBr){breath(t+.05,o);P.nBr=t+rnd(18,40)}};
  /* its own level, for the one mixer (2026-12-12): .5 is as made */
  P.level=.5;P.setLevel=v=>{P.level=v;if(P.lv&&A.ctx)P.lv.gain.setTargetAtTime(2*v,A.ctx.currentTime,.1)};
  const build=()=>{const c=A.ctx;P.lv=gn(c,2*P.level);P.lv.connect(A.master);P.out=gn(c,0);P.out.connect(P.lv);P.sw=gn(c,.73);P.sw.connect(P.out);P.eg=gn(c,TRIM.eng);P.eg.connect(P.sw);
    /* the sparkles' dry part, their room, and a dark ping-pong echo that feeds the room */
    P.tkD=gn(c,.32);P.tkD.connect(P.out);P.tkW=gn(c,1);
    const dl=c.createDelay(2),fb=gn(c,.36),dlp=bq(c,'lowpass',2200,.5),dg=gn(c,.4);dl.delayTime.value=.94;P.tkW.connect(dl);dl.connect(dlp).connect(fb).connect(dl);dlp.connect(dg).connect(P.out);
    if(A.verb){P.tkW.connect(A.verb);dg.connect(A.verb)}P.nodes=[P.lv,P.out,P.sw,P.eg,P.tkD,P.tkW,dl,fb,dlp,dg]};
  const start=()=>{if(!A.ctx){say('press anywhere first, then possess');return false}
    /* the body chord and the tide drone too: they rest while Possess plays (the beat tone stays, it is the state); a groove or loop stops and returns after */
    P.took=false;if(window.HUSH&&!RUN&&(!HUSH.on||HUSH.by==='music')){HUSH.take({by:'possess',bed:true});P.took=true}
    Object.assign(P,{on:true,hushed:false,sl:{},n:0,r:0,first:true,moved:false,steer:null,next:0,nTk:0,nBr:A.ctx.currentTime+rnd(25,45),t0:A.ctx.currentTime,cyc:0});
    build();const mine=P.out;P.out.gain.setTargetAtTime(1,A.ctx.currentTime,1.4);
    ASC.make({space:.82,echo:.13,shimmer:.25,bloom:.12,shape:.15,drive:.12,bpm:48,width:1,root:degFreq(0)*.5,carrier:S.fc}).then(nd=>{
      if(!P.on||P.out!==mine){nd.port.postMessage({t:'end'});return}P.eng=nd;nd.connect(P.eg);tick()})
      .catch(()=>{say('this device cannot run the Ascension engine');stop()});
    P.iv=setInterval(tick,250);return true};
  const stop=()=>{if(!P.on)return;P.on=false;clearInterval(P.iv);if(P.took){P.took=false;if(window.HUSH&&HUSH.on&&!RUN&&HUSH.by!=='umbra')HUSH.give()}const eng=P.eng,nodes=P.nodes||[],out=P.out;P.eng=null;
    if(eng)try{eng.port.postMessage({t:'allOff'})}catch(_){}
    if(out&&A.ctx)out.gain.setTargetAtTime(0,A.ctx.currentTime,1.6);
    setTimeout(()=>{if(eng)try{eng.port.postMessage({t:'end'});eng.disconnect()}catch(_){}nodes.forEach(x=>{try{x.disconnect()}catch(_){}})},9000)};
  possessStep=function(){};
  $('#bPossess').onclick=()=>{if(possess){possess=null;stop()}else if(start())possess=P;$('#bPossess').classList.toggle('on',!!possess)};
  /* a touched key steers the next chord */
  {const on0=noteOn;noteOn=function(id,i){const r=on0.apply(this,arguments);if(P.on&&typeof i==='number'){P.steer=i;P.moved=true}return r}}
  window.POSSESS=P}

/* ================= DIALS LET GO =================
   A dial stopped dragging only on its own pointerup; when that was missed (released off the dial, a window switch) it kept following
   the mouse. Now any mouse move with the button up, or a lost capture, ends the drag before the dial's own handler sees it, and a
   dial gives up focus when the mouse lets go, so the musical keys and the arrows never land on it by surprise. */
{const dl=e=>e.target&&e.target.closest&&e.target.closest('.knob,#dial');
  const end=(k,id)=>{try{k.dispatchEvent(new PointerEvent('pointerup',{pointerId:id}))}catch(_){}};
  document.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType!=='mouse')return;const k=dl(e);if(k)end(k,e.pointerId)},true);
  document.addEventListener('lostpointercapture',e=>{const k=dl(e);if(k)end(k,e.pointerId)},true);
  document.addEventListener('pointerup',e=>{if(!e.isTrusted||e.pointerType!=='mouse')return;const k=dl(e);if(k&&k.blur)setTimeout(()=>k.blur(),0)},true)}

/* ================= THE DECK FITS THE WINDOW =================
   The bottom row (dials, Monad, keys, stone sounds) needs about 1430 px; on a narrower window the keys and the stone panel ran
   off the right edge. Now the whole row scales down evenly until it fits, so nothing moves or changes shape. Desktop only. */
{const d=document.querySelector('.deck');
  const fit=()=>{if(!d)return;if(MOBILE||innerWidth<=1000||document.body.classList.contains('vigil')){if(d.style.zoom)d.style.zoom='';return}
    d.style.zoom='';/* measured on the panels only: the jaw ornament is meant to run wider than the row */
    const r=d.getBoundingClientRect();let right=r.left;for(const c of d.children){if(!c.offsetParent||c.id==='jawp'||c.classList.contains('sr-only'))continue;right=Math.max(right,c.getBoundingClientRect().right)}
    if(right>r.right+1)d.style.zoom=((r.right-r.left)/(right-r.left)*.998).toFixed(4)};
  let q=0;const soon=()=>{cancelAnimationFrame(q);q=requestAnimationFrame(fit)};
  addEventListener('resize',soon);[300,1500,4000].forEach(ms=>setTimeout(fit,ms));
  const sv=setVoice;setVoice=function(){const r=sv.apply(this,arguments);soon();return r};
  const se=setEnv;setEnv=function(){const r=se.apply(this,arguments);soon();return r};
  window.DECKFIT=fit}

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
  setInterval(paintPr,500);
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
  setInterval(paintMx,800);
  /* the pills in the top row: the way between the two, and the next visualizer (its own button sits with the hidden dials) */
  const sw=document.createElement('button');sw.className='pill';sw.id='bMode';
  const vz=document.createElement('button');vz.className='pill';vz.id='bVgFilm';vz.textContent='visualizer';vz.title='Next visualizer';vz.onclick=e=>{e.stopPropagation();const f=document.getElementById('bFilm');if(f)f.click()};
  const place=()=>{const acts=document.querySelector('#row2 .acts')||document.getElementById('row2');if(!acts)return false;const hide=document.getElementById('bHide');acts.insertBefore(vz,hide||null);acts.insertBefore(sw,hide||null);return true};
  if(!place()){const w=setInterval(()=>{if(place())clearInterval(w)},300)}
  const paintSw=()=>{sw.textContent=on?'instrument':'vigil';sw.title=on?'Go to the full instrument: the keyboard, the dials, every setting':'Go to the vigil: set it and let it play'};
  sw.onclick=e=>{e.stopPropagation();set(!on)};
  /* fading after 29 seconds untouched; a touch while faded only wakes the panels */
  let idleT=null,swallow=false;const IDLE=29000;
  const busy=()=>!!document.querySelector('.drawer:not([hidden]),#fxCard:not([hidden]),#dream:not([hidden])');
  const arm=()=>{clearTimeout(idleT);if(on)idleT=setTimeout(()=>{if(on&&!busy())B.classList.add('vgIdle');else arm()},IDLE)};
  const wake=()=>{if(B.classList.contains('vgIdle'))B.classList.remove('vgIdle');arm()};
  ['pointermove','keydown','wheel'].forEach(t=>addEventListener(t,wake,{passive:true,capture:true}));
  addEventListener('pointerdown',e=>{if(B.classList.contains('vgIdle')&&e.pointerType!=='mouse')swallow=true;wake()},true);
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
    'Vibro, 40 Hz':'film-13-slowmoving-art-piece','Teeth':'film-35-static-horror-clouds','Pineal':'film-19-macro-fisheye-lens','Headache':'gate-07-green-veil',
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
      lv.style.setProperty('--v',MIX.keys);setInterval(()=>{if(y0==null)lv.style.setProperty('--v',MIX.keys)},700);
      /* the dials go back among the sound dials, before root: keys level, attack, release */
      {const kn=$i('knobs');if(kn&&knobEls.car&&knobEls.car.parentNode===kn){kn.insertBefore(lv,knobEls.car);kn.insertBefore(knobEls.att,knobEls.car);kn.insertBefore(knobEls.rel,knobEls.car)}else c.append(lv,knobEls.att,knobEls.rel)}
      const oc=document.createElement('span');oc.className='kcOct';oc.innerHTML='<span class="kcL">octave</span><button class="pill" aria-label="Octave down">−</button><b></b><button class="pill" aria-label="Octave up">+</button>';
      const op=()=>{oc.querySelector('b').textContent=(kOct>0?'+':'')+kOct};op();setInterval(op,500);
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
  setInterval(try1,1000);try1()}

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
  addEventListener('resize',()=>setTimeout(go,0));setInterval(go,500);setTimeout(go,700);document.addEventListener('click',()=>setTimeout(go,60),true)}

/* ================= THE STONES AS GEMS =================
   'they don't need to be as long... little gems, each with a light pulsating inside; when you click one it pops up and makes
   the sound that spreads you out into the synth.' Each stone is now a cut gem in its own colour with a slow light breathing in
   its heart (each at its own pace), set beside its name with no panel behind it. Pressing one makes the gem jump, throws a ring
   of its light outward, and plays 'the bloom': a soft chord on the board's carrier (root, fifth, octave, twelfth) that swells
   for about a second and drifts apart from the middle to both sides, under a low-passed breath, then fades in about three
   seconds into the stone's own sound. Only on a press, never by itself. Phones keep their tiles; the gem and the bloom are the
   same there (opacity and transform only). */
{const css=document.createElement('style');css.textContent=`
  .stone i{position:relative;width:20px!important;height:20px!important;border-radius:50%;opacity:1!important;flex:none;
    background:radial-gradient(circle at 33% 27%,rgba(255,255,255,.95) 0 5%,rgba(255,255,255,.35) 12%,transparent 26%),
      conic-gradient(from 25deg,color-mix(in srgb,var(--c) 45%,#000),var(--c),color-mix(in srgb,var(--c) 55%,#fff),color-mix(in srgb,var(--c) 70%,#000),var(--c),color-mix(in srgb,var(--c) 35%,#000),color-mix(in srgb,var(--c) 75%,#fff),color-mix(in srgb,var(--c) 45%,#000))!important;
    box-shadow:0 0 0 1px rgba(0,0,0,.9),0 0 0 2px rgba(200,190,175,.28),inset 0 -3px 4px rgba(0,0,0,.55),0 2px 4px rgba(0,0,0,.7)!important;filter:saturate(.8) brightness(.8)}
  .stone i::after{content:"";position:absolute;inset:16%;border-radius:50%;pointer-events:none;
    background:radial-gradient(circle,#fff 0,color-mix(in srgb,var(--c) 60%,#fff) 30%,color-mix(in srgb,var(--c) 40%,transparent) 55%,transparent 72%);
    opacity:.15;transform:scale(.7);animation:gemBreath var(--gd,5.5s) ease-in-out var(--gdl,0s) infinite}
  @keyframes gemBreath{0%,100%{opacity:.12;transform:scale(.62)}50%{opacity:.8;transform:scale(1.04)}}
  .stone i::before{content:"";position:absolute;inset:-1px;border-radius:50%;border:2px solid var(--c);opacity:0;pointer-events:none}
  .stone.pop i{animation:gemPop .62s cubic-bezier(.3,1.6,.5,1)!important}
  .stone.pop i::before{animation:gemRing 1.1s ease-out}
  @keyframes gemPop{0%{transform:scale(1)}35%{transform:scale(1.5) translateY(-3px)}70%{transform:scale(.94)}100%{transform:scale(1)}}
  @keyframes gemRing{0%{opacity:.95;transform:scale(1)}100%{opacity:0;transform:scale(3.4)}}
  .stone.on i,.stone.lit i{filter:saturate(1.25) brightness(calc(1.05 + var(--lv,0) * 1.4))!important}
  .stone.on i::after{animation-duration:2.8s}
  .stone:hover i{filter:saturate(1.1) brightness(1.05)}
  @media (min-width:1001px){
    #stones{display:flex!important;flex-wrap:wrap;justify-content:center;align-content:center;gap:4px 6px!important}
    .stone{width:auto!important;flex:none;height:28px!important;padding:0 12px 0 5px!important;gap:8px!important;border-radius:15px!important;overflow:visible!important;
      background:transparent!important;border:1px solid transparent!important;box-shadow:none!important;font-size:11px!important;letter-spacing:.05em!important;color:rgba(245,238,230,.92)}
    .stone::before,.stone::after{display:none!important}
    .stone span{overflow:visible!important}
    .stone:hover{background:rgba(255,255,255,.05)!important;border-color:rgba(255,255,255,.08)!important;filter:none!important}
    .stone.on{background:radial-gradient(120% 140% at 12% 50%,color-mix(in srgb,var(--c) 26%,transparent),transparent 70%)!important;border-color:color-mix(in srgb,var(--c) 35%,transparent)!important;color:#fff;box-shadow:none!important}
    .stone:active{transform:none!important}
  }`;document.head.appendChild(css);
  const pace=()=>document.querySelectorAll('#stones .stone').forEach((s,i)=>{if(s.dataset.gem)return;s.dataset.gem=1;
    s.style.setProperty('--gd',(4.2+((i*37)%29)/10).toFixed(2)+'s');s.style.setProperty('--gdl',(-((i*53)%61)/10).toFixed(2)+'s')});
  pace();setInterval(pace,2000);
  let noise=null;
  const bloom=()=>{if(!A||!A.ctx||A.ctx.state!=='running'||!A.master)return;const c=A.ctx,t=c.currentTime;
    let r=+S.fc||136;while(r>220)r/=2;while(r<90)r*=2;
    const out=c.createGain();out.gain.value=window.BLOOMLV==null?1:window.BLOOMLV;out.connect(A.master);if(A.verb){const v=c.createGain();v.gain.value=.55;out.connect(v);v.connect(A.verb)}
    const lp=c.createBiquadFilter();lp.type='lowpass';lp.Q.value=.5;lp.frequency.setValueAtTime(420,t);lp.frequency.exponentialRampToValueAtTime(2100,t+1.1);lp.frequency.exponentialRampToValueAtTime(700,t+3.2);lp.connect(out);
    const parts=[[1,.5,0,'sine'],[1.5,.32,.55,'triangle'],[2,.3,-.6,'sine'],[3,.13,.85,'sine'],[4,.06,-.85,'sine']];
    parts.forEach(([m,a,pan,w],k)=>{const o=c.createOscillator();o.type=w;o.frequency.value=r*m;o.detune.setValueAtTime(-8,t);o.detune.linearRampToValueAtTime(3,t+2.5);
      const g=c.createGain(),p=c.createStereoPanner();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a*.05,t+.35+k*.06);g.gain.setTargetAtTime(0,t+1.1,.75);
      p.pan.setValueAtTime(0,t);p.pan.linearRampToValueAtTime(pan,t+1.8);o.connect(g);g.connect(p);p.connect(lp);o.start(t);o.stop(t+4.6)});
    if(!noise){const n=c.sampleRate*2,b=c.createBuffer(2,n,c.sampleRate);for(let ch=0;ch<2;ch++){const d=b.getChannelData(ch);let y=0;for(let i=0;i<n;i++){y=.97*y+.03*(Math.random()*2-1);d[i]=y*3}}noise=b}
    const ns=c.createBufferSource();ns.buffer=noise;const bp=c.createBiquadFilter();bp.type='bandpass';bp.frequency.setValueAtTime(500,t);bp.frequency.exponentialRampToValueAtTime(1500,t+1.2);bp.Q.value=.7;
    const ng=c.createGain();ng.gain.setValueAtTime(0,t);ng.gain.linearRampToValueAtTime(.018,t+.5);ng.gain.setTargetAtTime(0,t+.9,.6);ns.connect(bp);bp.connect(ng);ng.connect(lp);ns.start(t);ns.stop(t+4)};
  window.BLOOM=bloom;
  document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('#stones .stone');if(!s)return;
    s.classList.remove('pop');void s.offsetWidth;s.classList.add('pop');setTimeout(()=>s.classList.remove('pop'),1150);
    if(!s.classList.contains('on'))setTimeout(()=>{if(s.classList.contains('on'))bloom()},30)},true)}

/* ================= THE PROOF'S WAVE TAKES THE STONE'S COLOUR =================
   The liquid wave and spectrum in the Proof (table.js, #spec) drifted through the whole rainbow; now their hue sits on the
   chosen stone's colour, swaying a little either side. With no stone chosen they keep the rainbow. */
{let key='',hue=null;window.STONEHUE=()=>{const s=document.querySelector('#stones .stone.on');if(!s)return null;const c=s.style.getPropertyValue('--c').trim();
  if(c!==key){key=c;const m=/^#?([0-9a-f]{6})$/i.exec(c);if(!m){hue=null;return null}const n=parseInt(m[1],16),r=(n>>16&255)/255,g=(n>>8&255)/255,b=(n&255)/255,mx=Math.max(r,g,b),mn=Math.min(r,g,b),d=mx-mn;
    let h=0;if(d){h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360}hue=h}return hue}}


/* ================= THE STONE JEWEL =================
   Made after HEY GOD's sun in The Pearl: round glass cut into glittering cells, a faceted triangle inside, the stone's film in
   a round window. On computers it takes the place of the stone row and the stone sounds panel: it sits under the Proof, and
   pressing it pops, throws sparks and opens the stones page (all 18 stones as small jewels, the chosen stone large, its sounds
   with a level each, the stone level, its groove, Umbra on Universe). It moves with the real sound (a reader on A.master):
   cells glitter on peaks, the light follows the level, it sleeps in silence. Every sound that is on lights its own cells.
   Choosing a stone turns it like a coin. Eight stones have their own cut. Phones and Vigil keep the stone row as it was.
   The page chooses a stone by pressing the real .stone, so STONESET, the stone film, realm keys and the bloom all still run. */
{if(!MOBILE){
  const $i=id=>document.getElementById(id),body=document.body;
  const desk=()=>matchMedia('(min-width:1001px)').matches&&!body.classList.contains('vigil');
  const ENVC={};const JCOL=id=>{if(!id)return'#c8c8d6';if(ENVC[id])return ENVC[id];const e=(typeof ENVS!=='undefined')&&ENVS.find(x=>x.id===id);return ENVC[id]=e?e.col:'#c8c8d6'};
  const JNAME=id=>{const b=document.querySelector(`#stones .stone[data-id="${id}"] span`);return b?b.textContent:id};
  const css=document.createElement('style');css.textContent=`
  body.jwOn #stones{display:none!important}
  #jwBox{display:none}
  body.jwOn #jwBox{display:flex;flex-direction:column;align-items:center;grid-column:3;grid-row:3/5;align-self:end;position:relative;z-index:3;margin-bottom:18px;pointer-events:none}
  #jwBox canvas{width:var(--jw,250px);height:var(--jw,250px);margin:calc(var(--jw,250px)*-.16) 0 calc(var(--jw,250px)*-.17);pointer-events:none}
  /* only the jewel itself takes a press: its glow overlaps the Proof's buttons (the cymatics button opened the stones page) */
  #jwHit{position:absolute;left:50%;top:calc(var(--jw,250px)*.5 - var(--jw,250px)*.16);width:calc(var(--jw,250px)*.64);height:calc(var(--jw,250px)*.64);transform:translate(-50%,-50%);border-radius:50%;cursor:pointer;pointer-events:auto}
  #jwBox h3{font-family:'Grenze Gotisch',serif;font-weight:600;font-size:24px;margin:0;color:var(--jc,#eee);text-shadow:0 1px 8px rgba(0,0,0,.8);pointer-events:auto;cursor:pointer}
  #jwBox p{margin:0;font-size:11px;opacity:.6;text-shadow:0 1px 4px #000}
  #jwPage{position:fixed;inset:44px 64px 40px;z-index:80;border-radius:22px;background:linear-gradient(180deg,rgba(18,12,20,.93),rgba(8,6,10,.96));
    box-shadow:inset 0 0 0 1px rgba(255,255,255,.1),0 30px 80px rgba(0,0,0,.6);display:none;grid-template-rows:auto auto minmax(0,1fr);padding:16px 26px 20px;gap:8px}
  #jwPage.on{display:grid}
  #jwPage header{display:flex;align-items:center;gap:14px}
  #jwPage h2{font-family:'Grenze Gotisch',serif;font-weight:600;font-size:34px;margin:0}
  #jwPage header span{opacity:.55;font-size:13px}
  #jwX{margin-left:auto;width:38px;height:38px;border-radius:50%;border:0;background:rgba(255,255,255,.08);color:#f2ece4;font-size:20px;cursor:pointer}
  #jwGems{width:100%;height:214px;cursor:pointer}
  #jwDet{display:grid;grid-template-columns:260px minmax(0,1fr);gap:24px;min-height:0}
  #jwSide{display:flex;flex-direction:column;align-items:center;gap:8px}
  #jwBig{width:230px;height:230px}
  #jwSide h3{font-family:'Grenze Gotisch',serif;font-weight:600;font-size:30px;margin:-8px 0 0;color:var(--jc,#eee)}
  #jwSide .jwRow{display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:10px;width:100%;font-size:13px}
  #jwSide .jwRow output{font-family:Michroma,sans-serif;font-size:11px;opacity:.7;min-width:28px;text-align:right}
  #jwPage input[type=range]{accent-color:var(--jc,#ccc)}
  #jwPads{min-height:0;overflow:auto;padding-right:6px}
  #jwPads>#pads{display:block!important;position:static!important;height:auto!important;max-height:none!important;margin:0!important;padding:0!important;background:none!important;border:0!important;box-shadow:none!important;overflow:visible!important;width:auto!important;grid-column:auto!important;grid-row:auto!important}
  #jwPads>#pads>h3,#jwPads>#pads>p.vh{display:none!important}
  #jwPads>#pads .rlmG{display:none!important}
  #jwPads>#pads .padg{display:grid!important;grid-template-columns:repeat(3,150px minmax(60px,1fr))!important;grid-auto-rows:auto!important;gap:8px 12px!important;height:auto!important;align-items:center}
  #jwPads>#pads .pad{height:30px!important;min-height:0!important;font-size:13px!important;text-align:left;padding:0 12px!important;border-radius:999px!important;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
  #jwPads>#pads .pad.on{background:linear-gradient(180deg,color-mix(in srgb,var(--jc) 70%,#fff 10%),color-mix(in srgb,var(--jc) 45%,#000))!important;color:#fff!important;box-shadow:inset 0 0 0 1px rgba(255,255,255,.3),0 0 12px color-mix(in srgb,var(--jc) 60%,transparent)!important}
  #jwPads .jwLv{width:100%;opacity:.3}#jwPads .jwLv.on{opacity:1}
  #jwPads>#pads>button:not(.pad):not(.rlmG){width:100%!important;margin:0 0 10px!important;height:auto!important;padding:8px!important;font-family:'Grenze Gotisch',serif!important;font-size:22px!important;letter-spacing:.04em}
  `;document.head.appendChild(css);

  /* ---------- the drawing (the same code as the mockup) ---------- */
  const hex=h=>{h=(h||'#c8c8d6').trim();if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]};
  const mix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k));
  const rgba=(c,a)=>`rgba(${c[0]},${c[1]},${c[2]},${Math.max(0,a).toFixed(3)})`;
  const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  const hash=(a,b)=>{const s=Math.sin(a*127.1+b*311.7)*43758.5453;return s-Math.floor(s)};
  function pal(id){let c=hex(JCOL(id));const L=(c[0]*.3+c[1]*.59+c[2]*.11)/255;const lightSrc=L<.2?[176,150,214]:c;
    return{c:L<.2?[70,52,96]:c,hi:mix(lightSrc,[255,255,255],.55),lit:mix(lightSrc,[255,255,255],.18),glass:mix(c,[0,0,0],.8),glass2:mix(c,[0,0,0],.66),facet:mix(lightSrc,[255,255,255],.2),
      m1:mix(lightSrc,[255,255,255],.78),m2:mix(lightSrc,[255,255,255],.15),m3:mix(c,[0,0,0],.62),m4:mix(lightSrc,[255,255,255],.5)}}
  function star(g,x,y,s,rot,a,c){if(a<=.01)return;g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha=Math.min(1,a);g.fillStyle=c;g.beginPath();
  for(let k=0;k<8;k++){const r=k%2?s*.16:s,an=k/8*6.283;k?g.lineTo(Math.cos(an)*r,Math.sin(an)*r):g.moveTo(r,0)}g.closePath();g.fill();g.restore()}



/* Raw's colours: red-leaning magenta and baby blue, with an iridescent run through violet, aqua and pink between them.
   RAWIRI(t) gives the colour at t round the cycle (any real number). */
window.RAWPAL=[[227,36,122],[176,84,226],[143,211,244],[128,228,222],[255,128,186]];
window.RAWIRI=t=>{const P=window.RAWPAL,n=P.length,u=((t%1)+1)%1*n,i=Math.floor(u),f=u-i,a=P[i],b=P[(i+1)%n],e=f*f*(3-2*f);return[0,1,2].map(k=>Math.round(a[k]+(b[k]-a[k])*e))};
/* Temple's colours: an eclipse. Dark red, deep violet, deep blue, an oil-slick blue and black, run round like oil on black glass.
   TEMPLEIRI(t) gives the colour at t round the cycle. */
window.TEMPLEPAL=[[150,14,30],[84,18,96],[34,48,186],[26,96,176],[10,10,24]];
window.TEMPLEIRI=t=>{const P=window.TEMPLEPAL,n=P.length,u=((t%1)+1)%1*n,i=Math.floor(u),f=u-i,a=P[i],b=P[(i+1)%n],e=f*f*(3-2*f);return[0,1,2].map(k=>Math.round(a[k]+(b[k]-a[k])*e))};
/* the same jewel in any colour, for gems that are not stones (the Fornax planets) */
window.JEWELDRAW=(g,cx,cy,R,col,src,T,o)=>{ENVC['~'+col]=col;return jewel(g,cx,cy,R,'~'+col,src,T,o)};
/* the jewel: HEY GOD's sun, in the stone's colour, each stone with its own cut */
function jewel(g,cx,cy,R,id,src,T,o={}){
  const P=pal(id),lvl=o.lvl??.5,kick=o.kick||0,sleep=lvl<.04,ck=o.clk??T,pop=o.pop||0,cells=o.cells||1,ph=o.ph||0;
  const br=sleep?.1+.06*Math.sin(T*.8+ph):clamp(.22+lvl*.6*(.75+.25*Math.sin(T*1.6+ph))+kick*.45,0,1.3);
  const cut=id;R*=1+pop*.12;
  g.save();
  if(o.sx!=null){g.translate(cx,0);g.scale(Math.max(.03,Math.abs(o.sx)),1);g.translate(-cx,0)}
  g.globalCompositeOperation='lighter';{const q=g.createRadialGradient(cx,cy,R*.8,cx,cy,R*(1.3+br*.45+pop*.4));q.addColorStop(0,rgba(P.c,.12+br*.42+pop*.3));q.addColorStop(1,rgba(P.c,0));g.fillStyle=q;g.beginPath();g.arc(cx,cy,R*1.9,0,6.283);g.fill()}
  g.globalCompositeOperation='source-over';
  g.save();g.beginPath();g.arc(cx,cy,R,0,6.283);g.clip();
  /* Dragon's face in the dial is black glass you can see through */
  const blk=cut==='dragon'&&!!o.ring;
  if(blk)g.clearRect(cx-R,cy-R,R*2,R*2);/* inside the face only (the clip): the glow painted under it would tint it */
  g.fillStyle=blk?'rgba(4,2,6,.62)':'#07040a';g.fillRect(cx-R,cy-R,R*2,R*2);
  const ready=src&&(src.readyState>=2||(src.complete&&src.naturalWidth));
  if(blk){const s=g.createRadialGradient(cx-R*.25,cy-R*.3,R*.05,cx,cy,R);s.addColorStop(0,'rgba(255,255,255,.06)');s.addColorStop(.6,'rgba(0,0,0,.18)');s.addColorStop(1,rgba(P.m3,.55));g.fillStyle=s;g.fillRect(cx-R,cy-R,R*2,R*2)}
  else{
  if(ready&&cut!=='universe'){g.globalAlpha=.42;const w=src.videoWidth||src.naturalWidth||1,h=src.videoHeight||src.naturalHeight||1,s=Math.min(w,h);try{g.drawImage(src,(w-s)/2,(h-s)/2,s,s,cx-R,cy-R,R*2,R*2)}catch(e){}g.globalAlpha=1}
  {const s=g.createRadialGradient(cx-R*.25,cy-R*.3,R*.05,cx,cy,R);const k=cut==='universe'?.35:1;s.addColorStop(0,rgba(P.hi,.34*k));s.addColorStop(.5,rgba(P.c,.28*k));s.addColorStop(.85,rgba(P.c,.4*k));s.addColorStop(1,rgba(P.m3,.75));g.fillStyle=s;g.fillRect(cx-R,cy-R,R*2,R*2)}}
  /* Temple: the face is an eclipse. The film darkened; a black disc with an oil-slick sheen turning on it, a corona of deep blue and
     dark red streamers that turn slowly and leap with the sound, a thin red rim of the hidden sun on its lower edge */
  if(cut==='freeze'&&!blk){g.fillStyle='rgba(2,3,12,.55)';g.fillRect(cx-R,cy-R,R*2,R*2);const er=R*.4,tq=T*.05;
    {const q=g.createRadialGradient(cx,cy,er*.9,cx,cy,R*.98);q.addColorStop(0,`rgba(170,190,255,${(.55+kick*.3).toFixed(3)})`);q.addColorStop(.12,'rgba(60,84,220,.42)');q.addColorStop(.45,'rgba(120,16,40,.26)');q.addColorStop(1,'rgba(10,6,20,0)');g.fillStyle=q;g.beginPath();g.arc(cx,cy,R,0,6.283);g.fill()}
    for(let k=0;k<22;k++){const an=k/22*6.283+tq+Math.sin(T*.3+k*1.3)*.05,len=er*(1.35+.35*Math.sin(T*(.5+k*.05)+k*2.3)+.6*kick+.25*hash(k,3)),wd=.05+.03*hash(k,7),c=TEMPLEIRI(k/22+T*.02);
      const q=g.createLinearGradient(cx+Math.cos(an)*er,cy+Math.sin(an)*er,cx+Math.cos(an)*len,cy+Math.sin(an)*len);q.addColorStop(0,`rgba(${c.map(v=>Math.round(v+(255-v)*.35)).join(',')},.6)`);q.addColorStop(1,`rgba(${c.join(',')},0)`);g.fillStyle=q;
      g.beginPath();g.moveTo(cx+Math.cos(an-wd)*er,cy+Math.sin(an-wd)*er);g.lineTo(cx+Math.cos(an)*len,cy+Math.sin(an)*len);g.lineTo(cx+Math.cos(an+wd)*er,cy+Math.sin(an+wd)*er);g.closePath();g.fill()}
    g.fillStyle='rgb(3,4,9)';g.beginPath();g.arc(cx,cy,er,0,6.283);g.fill();
    if(g.createConicGradient){const q=g.createConicGradient(tq*3,cx,cy);for(let k=0;k<=10;k++){const c=TEMPLEIRI(k/10*2);q.addColorStop(k/10,`rgba(${c.join(',')},.22)`)}g.save();g.beginPath();g.arc(cx,cy,er,0,6.283);g.clip();g.fillStyle=q;g.fillRect(cx-er,cy-er,er*2,er*2);
      const d=g.createRadialGradient(cx,cy,0,cx,cy,er);d.addColorStop(0,'rgba(2,2,6,.9)');d.addColorStop(.7,'rgba(2,2,6,.5)');d.addColorStop(1,'rgba(2,2,6,0)');g.fillStyle=d;g.fillRect(cx-er,cy-er,er*2,er*2);g.restore()}
    g.lineWidth=Math.max(1,R*.014);g.strokeStyle=`rgba(200,24,44,${(.75+kick*.25).toFixed(3)})`;g.beginPath();g.arc(cx,cy,er*1.01,.1,1.5);g.stroke();
    g.lineWidth=Math.max(.6,R*.007);g.strokeStyle='rgba(150,170,255,.55)';g.beginPath();g.arc(cx,cy,er*1.02,1.6,6.35);g.stroke()}
  /* Raw: the face is leaded glass panels in baby blue that glitter, a slow band of light crossing them */
  if(cut==='animal'&&!blk){g.fillStyle='rgba(4,6,22,.7)';g.fillRect(cx-R,cy-R,R*2,R*2);
    if(ready){g.globalAlpha=.75;const w=src.videoWidth||src.naturalWidth||1,h=src.videoHeight||src.naturalHeight||1,s=Math.min(w,h);try{g.drawImage(src,(w-s)/2,(h-s)/2,s,s,cx-R,cy-R,R*2,R*2)}catch(e){}g.globalAlpha=1}
    const s=R*.21,h=s*.866,rows=Math.ceil(R*2/h)+1,tw=ck*1.2,band=((T*.11)%1)*2.6-1.3;g.lineWidth=Math.max(.6,R*.008);
    for(let ry=0;ry<rows;ry++){const y1=cy-R+ry*h,y2=y1+h,fy=(y1+y2)/2,km=Math.ceil(R/(s*.5))+1;
      for(let k=-km;k<=km;k++){const x=cx+k*s*.5,upT=((k+ry)&1)===0,rn=hash(k+40,ry+17),cxp=x,cyp=fy+(upT?h*.17:-h*.17);
        if(Math.hypot(cxp-cx,cyp-cy)>R*1.02)continue;
        g.beginPath();if(upT){g.moveTo(x,y1);g.lineTo(x+s*.5,y2);g.lineTo(x-s*.5,y2)}else{g.moveTo(x-s*.5,y1);g.lineTo(x+s*.5,y1);g.lineTo(x,y2)}g.closePath();
        const base=rn<.45?[30,62,204]:rn<.75?[18,40,160]:rn<.9?[46,92,232]:[64,52,190];
        const q=g.createLinearGradient(x-s*.5,y1,x+s*.5,y2);q.addColorStop(0,rgba(base.map(v=>Math.min(255,v+50)),.74));q.addColorStop(.5,rgba(base,.68));q.addColorStop(1,rgba(base.map(v=>v*.7|0),.74));g.fillStyle=q;g.fill();
        const lit=Math.sin(k*9.17+ry*31.7+Math.floor(tw+rn*8)*2.9)>(.7-kick*.12-lvl*.06),bd=Math.max(0,1-Math.abs((cxp-cx)/R*.7+(cyp-cy)/R*.7-band)/.22);
        if(lit||bd>.02){g.globalCompositeOperation='lighter';g.fillStyle=`rgba(110,150,255,${Math.min(.75,(lit?.45+br*.3:0)+bd*.4).toFixed(3)})`;g.fill();g.globalCompositeOperation='source-over'}
        if(lit&&!sleep){g.globalCompositeOperation='lighter';g.fillStyle=`rgba(236,248,255,${(.5+.4*br).toFixed(3)})`;g.beginPath();g.arc(cxp,cyp,R*.012,0,6.283);g.fill();g.globalCompositeOperation='source-over'}
        g.strokeStyle='rgba(4,8,30,.75)';g.beginPath();if(upT){g.moveTo(x,y1);g.lineTo(x+s*.5,y2);g.lineTo(x-s*.5,y2)}else{g.moveTo(x-s*.5,y1);g.lineTo(x+s*.5,y1);g.lineTo(x,y2)}g.closePath();g.stroke()}}
    const v=g.createRadialGradient(cx,cy,R*.6,cx,cy,R);v.addColorStop(0,'rgba(0,0,0,0)');v.addColorStop(1,'rgba(4,20,70,.3)');g.fillStyle=v;g.fillRect(cx-R,cy-R,R*2,R*2)}
  /* lights: every sound that is on keeps its own cluster of cells lit, as bright as its level */
  const L=(o.lights||[]).map(({i,a})=>{const an=hash(i,7)*6.283,d=o.ring?R*(o.ring[0]+(o.ring[1]-o.ring[0])*hash(i,3)):R*(.5+.4*hash(i,3));return{x:Math.cos(an)*d,y:Math.sin(an)*d,a}});
  /* the glass cells; with o.ring [inner,outer] (in R) they leave the face and sit on a ring round it */
  const cellsF=(rIn,rOut)=>{const hx=R*.085*cells,tw=ck*1.3,sw=ck*.55*(cut==='gold'?1.6:1),n=Math.ceil(rOut/(R*.085*cells))+1,gw=cut==='gold'?.62:.86;g.lineWidth=Math.max(.5,R*.007);
    const hb=(()=>{const p=(T*1)%1;return p<.5?p/.5:2})(),hbR=hb*R*1.1;
    for(let ry=-n;ry<=n;ry++)for(let rx=-n;rx<=n;rx++){let fx=(rx+(ry&1)*.5)*hx*1.74,fy=ry*hx*1.5;
      if(cut==='wet'){fx+=Math.sin(fy/R*9+ck*2)*hx*.12;fy+=Math.cos(fx/R*9+ck*1.7)*hx*.12}
      const fd=Math.hypot(fx,fy);if(fd>rOut||fd<rIn)continue;
      let lit=Math.sin(rx*12.9898+ry*78.233+Math.floor(tw+((rx*7+ry*13)&7)/8)*3.7)>(.86-kick*.13-lvl*.03);
      let col=P.c,amp=1;
      if(cut==='heat'){const f=hash(rx+Math.floor(ck*5+hash(rx,ry)*9),ry);lit=f>.83-kick*.1;const r=hash(rx,ry);col=r<.4?[255,70,24]:r<.8?[255,150,40]:[255,226,130];amp=.6+.4*f}
      if(cut==='wet'){const w=.5+.5*Math.sin(fd/R*14-ck*3);lit=lit||w>.94;amp=.5+.5*w}
      if(cut==='nature'){lit=Math.sin(fx/R*5+ck*.7)*Math.sin(fy/R*4-ck*.5)>.62-kick*.1||lit&&hash(rx,ry)<.3}
      if(cut==='freeze'){col=TEMPLEIRI(Math.atan2(fy,fx)/6.283+fd/R*.35+ck*.04);amp=Math.max(amp,.75)}
      if(cut==='animal'){col=RAWIRI(Math.atan2(fy,fx)/6.283+fd/R*.35+ck*.04)}
      if(cut==='blood'&&hb<1){const d=Math.abs(fd-hbR);if(d<hx*1.4){lit=true;amp=1-d/(hx*1.4)}}
      const gl=Math.max(0,Math.cos(Math.atan2(fy,fx)-sw)-gw)/(1-gw)*(fd/R),gl2=Math.max(0,1-Math.abs(fx*.7+fy*.7-(((ck*.13)%1.6)-.8)*R*1.5)/(R*.13))*.5;
      let la=0;for(const l of L){const d=Math.hypot(fx-l.x,fy-l.y);if(d<hx*2.2)la=Math.max(la,(1-d/(hx*2.2))*(.35+.65*l.a))}
      if(sleep){lit=lit&&hash(rx,ry)<.25;amp*=.4}
      if(cut==='universe'){
        /* soft points of the stone's own blue, no twinkling stars */
        if(lit||la>.05){g.fillStyle=rgba(P.c,Math.min(.8,(lit?.45*amp:0)+la*.7));g.beginPath();g.arc(cx+fx,cy+fy,hx*(.28+.18*Math.max(amp*(lit?1:0),la)),0,6.283);g.fill()}
        if(gl>.05){g.fillStyle=rgba(P.hi,gl*.2);g.beginPath();g.arc(cx+fx,cy+fy,hx*.5,0,6.283);g.fill()}
        continue}
      g.beginPath();for(let k=0;k<6;k++){const a=k/6*6.283+.5236,px=cx+fx+Math.cos(a)*hx,py=cy+fy+Math.sin(a)*hx;k?g.lineTo(px,py):g.moveTo(px,py)}g.closePath();
      if(la>.03){g.fillStyle=rgba(P.c,Math.min(.9,la*(.8+kick*.3)));g.fill();g.globalCompositeOperation='lighter';g.fillStyle=rgba(P.c,la*.22+kick*la*.18);g.fill();g.globalCompositeOperation='source-over'}
      if(lit||gl>.02||gl2>.03){g.fillStyle=rgba(col,Math.min(.92,((lit?.8:0)+gl*.6+gl2*.6)*amp));g.fill();g.globalCompositeOperation='lighter';g.fillStyle=rgba(P.c,Math.min(.45,((lit?.06+br*.18+pop*.22:0)+gl*.18+gl2*.18)*amp));g.fill();g.globalCompositeOperation='source-over'}/* the glitter stays in the stone's colour: no white flash */
      g.strokeStyle=rgba(P.m3,.4);g.stroke();
      g.strokeStyle='rgba(255,255,255,.22)';g.beginPath();g.moveTo(cx+fx+Math.cos(3.665)*hx,cy+fy+Math.sin(3.665)*hx);g.lineTo(cx+fx+Math.cos(4.712)*hx,cy+fy+Math.sin(4.712)*hx);g.lineTo(cx+fx+Math.cos(5.76)*hx,cy+fy+Math.sin(5.76)*hx);g.stroke()}};
  if(!o.ring)cellsF(0,R*1.04);
  /* frost creeping in from the rim (kept for a cold stone; Temple has its eclipse) */
  if(cut==='frost'){g.strokeStyle=`rgba(236,248,255,${.42+kick*.2})`;g.lineWidth=Math.max(.6,R*.006);
    for(let b=0;b<7;b++){let a=hash(b,11)*6.283,x=Math.cos(a)*R,y=Math.sin(a)*R,dir=a+Math.PI,len=R*.16;g.beginPath();g.moveTo(cx+x,cy+y);
      for(let s=0;s<5;s++){dir+=(hash(b,s)-.5)*.9;const nx=x+Math.cos(dir)*len,ny=y+Math.sin(dir)*len;g.lineTo(cx+nx,cy+ny);
        const sd=dir+(hash(s,b)<.5?.8:-.8);g.moveTo(cx+nx,cy+ny);g.lineTo(cx+nx+Math.cos(sd)*len*.5,cy+ny+Math.sin(sd)*len*.5);g.moveTo(cx+nx,cy+ny);x=nx;y=ny;len*=.82}g.stroke()}}
  /* the triangle: point down, sides drawn in like blades, the top dipped like a brow */
  const RX=R*.8,up=R*.46,A=[cx-RX,cy-up],B=[cx+RX,cy-up],D=[cx,cy+R*.88],CT=[cx,cy-up+R*.04],CR=[cx+R*.38,cy+R*.19],CL=[cx-R*.38,cy+R*.19];
  const lid=()=>{g.beginPath();g.moveTo(A[0],A[1]);g.quadraticCurveTo(CT[0],CT[1],B[0],B[1]);g.quadraticCurveTo(CR[0],CR[1],D[0],D[1]);g.quadraticCurveTo(CL[0],CL[1],A[0],A[1]);g.closePath()};
  const ir=R*.34,ix=cx,iy=cy-R*.04;
  lid();g.save();g.clip();
  {const q=g.createLinearGradient(0,cy-up,0,D[1]);q.addColorStop(0,rgba(P.glass2,1));q.addColorStop(.5,rgba(P.glass,1));q.addColorStop(1,rgba(P.glass2,1));g.fillStyle=q;g.fillRect(cx-RX,cy-R*1.3,RX*2,R*2.8)}
  /* its band of light runs down once every four beats */
  {const s=R*.118*cells,h=s*.866,yT=cy-up,H=D[1]-yT,rows=Math.ceil(H/h),tw=ck*1.1,band=yT+((o.band??((T/3.3)%1))*1.5-.25)*H,bw=R*.2*(sleep?.5:1);g.lineWidth=Math.max(.5,R*.005);
    for(let ry=0;ry<rows;ry++){const y1=yT+ry*h,y2=y1+h,fy=(y1+y2)/2,km=Math.ceil((RX*Math.max(0,1-(ry+.5)*h/H)+s)/(s*.5)),gl=Math.max(0,1-Math.abs(fy-band)/bw)*(sleep?.3:1);
      for(let k=-km;k<=km;k++){const x=cx+k*s*.5,upT=((k+ry)&1)===0,rn=hash(k,ry),far=clamp((Math.hypot(x-ix,fy-iy)-ir)/(R*.5),0,1),lit=!sleep&&Math.sin(k*9.17+ry*31.7+Math.floor(tw+rn*8)*2.9)>.78-kick*.1;
        g.beginPath();if(upT){g.moveTo(x,y1);g.lineTo(x+s*.5,y2);g.lineTo(x-s*.5,y2)}else{g.moveTo(x-s*.5,y1);g.lineTo(x+s*.5,y1);g.lineTo(x,y2)}g.closePath();
        g.fillStyle=rgba(upT?P.facet:P.c,(.1+rn*.25)*(.3+.7*far)+(upT?.05:0));g.fill();
        if(lit||gl>.03){g.globalCompositeOperation='lighter';g.fillStyle=rgba(P.hi,Math.min(.8,((lit?.55+br*.2:0)+gl*(upT?.6:.32))*(.4+.6*far)));g.fill();g.globalCompositeOperation='source-over'}
        g.strokeStyle='rgba(0,0,0,.5)';g.stroke()}}}
  /* Black Magic: a sigil burned faintly into the triangle */
  if(cut==='magic'){g.save();g.globalCompositeOperation='lighter';g.strokeStyle=`rgba(200,160,255,${.32+br*.22+kick*.25})`;g.lineWidth=Math.max(.7,R*.008);
    const sr=ir*1.42;g.beginPath();g.arc(ix,iy,sr,0,6.283);g.stroke();g.beginPath();for(let k=0;k<=7;k++){const a=-1.5708+k*3/7*6.283;k?g.lineTo(ix+Math.cos(a)*sr,iy+Math.sin(a)*sr):g.moveTo(ix+Math.cos(a)*sr,iy+Math.sin(a)*sr)}g.stroke();
    for(let k=0;k<7;k++){const a=-1.5708+k/7*6.283;g.beginPath();g.arc(ix+Math.cos(a)*sr,iy+Math.sin(a)*sr,R*.018,0,6.283);g.stroke()}g.restore()}
  /* the brow's shade falls on the triangle, not on the window, so the window is as bright as the Monad's and the gem's */
  {const q=g.createLinearGradient(0,cy-up,0,cy-R*.1);q.addColorStop(0,'rgba(0,0,0,.4)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(cx-RX,cy-R*1.3,RX*2,R*1.5)}
  /* the window: the stone's film, swaying */
  g.save();g.beginPath();g.arc(ix,iy,ir,0,6.283);g.clip();g.fillStyle='#040205';g.fillRect(ix-ir,iy-ir,ir*2,ir*2);
  if(ready){const w=src.videoWidth||src.naturalWidth||1,h=src.videoHeight||src.naturalHeight||1,s=Math.min(w,h),z=ir*2.25*(1+kick*.05+pop*.15);g.save();g.translate(ix,iy);g.rotate(Math.sin(T*.17)*.22);g.globalAlpha=sleep?.55:1;try{g.drawImage(src,(w-s)/2,(h-s)/2,s,s,-z/2,-z/2,z,z)}catch(e){}g.restore()}
  {const q=g.createRadialGradient(ix,iy,ir*.5,ix,iy,ir);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.8,rgba(P.m3,.4));q.addColorStop(1,'rgba(4,2,5,.95)');g.fillStyle=q;g.fillRect(ix-ir,iy-ir,ir*2,ir*2)}
  g.restore();
  g.strokeStyle=`rgba(255,248,238,${.55+br*.35})`;g.lineWidth=Math.max(1,ir*.025);g.shadowColor=rgba(P.hi,.9);g.shadowBlur=ir*(.08+br*.15);g.beginPath();g.arc(ix,iy,ir,0,6.283);g.stroke();g.shadowBlur=0;
  g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.arc(ix-ir*.4,iy-ir*.35,ir*.055,0,6.283);g.fill();
  g.restore();
  /* its frame: metal in the stone's colour */
  lid();g.lineJoin='miter';g.strokeStyle='#0c0608';g.lineWidth=R*.062;g.stroke();
  {const fr=g.createLinearGradient(cx-RX,cy-up,cx+RX*.4,D[1]);fr.addColorStop(0,rgba(P.m1,1));fr.addColorStop(.3,rgba(P.m2,1));fr.addColorStop(.62,rgba(P.m3,1));fr.addColorStop(1,rgba(P.m4,1));g.strokeStyle=fr;g.lineWidth=R*.036;g.stroke()}
  g.strokeStyle='rgba(255,240,226,.6)';g.lineWidth=Math.max(.7,R*.006);g.stroke();
  g.restore();
  g.strokeStyle='rgba(255,248,238,.85)';g.lineWidth=Math.max(1,R*.012);g.beginPath();g.arc(cx,cy,R,0,6.283);g.stroke();
  g.globalCompositeOperation='lighter';g.strokeStyle=rgba(P.c,.2+br*.45+pop*.3);g.lineWidth=R*.02;g.stroke();
  if(o.ring){g.save();g.globalCompositeOperation='source-over';g.beginPath();g.arc(cx,cy,R*o.ring[1],0,6.283);g.arc(cx,cy,R*o.ring[0],0,6.283,true);g.clip();cellsF(R*o.ring[0]-R*.1,R*o.ring[1]+R*.1);g.restore()}
  /* glitter stars that come and go on its face, more of them on the beat */
  /* none on the stone in the dial */
  /* no white sparkle flares on any circle, the stones page included */
  if(false)for(let j=0;j<9;j++){const a=j*2.4+Math.floor(T*.5+j*.37)*1.7,d=R*(.2+.7*((j*37%10)/10)),tw=Math.pow(Math.abs(Math.sin(T*(1.3+j*.4)+j*2.1)),10)*(.6+kick*.6);star(g,cx+Math.cos(a)*d,cy+Math.sin(a)*d,R*(.06+.12*tw),T*.3+j,tw,'#fff')}
  g.restore();
}

function burst(g,cx,cy,R,id){const P=pal(id),sp=g._sp||(g._sp=[]);for(let i=0;i<46;i++){const a=Math.random()*6.283,v=R*(1.2+Math.random()*2.6);sp.push({x:cx,y:cy,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,l:.6+Math.random()*.9,s:R*(.03+Math.random()*.07),c:Math.random()<.5?'#fff':rgba(P.hi,1)})}sp.push({ring:1,x:cx,y:cy,t:0,l:.9,R,c:rgba(P.c,1)})}
function drawSparks(g,dt){const sp=g._sp;if(!sp)return;for(let i=sp.length-1;i>=0;i--){const s=sp[i];s.t+=dt;const f=1-s.t/s.l;if(f<=0){sp.splice(i,1);continue}
  if(s.ring){g.save();g.globalCompositeOperation='lighter';g.strokeStyle=s.c;g.globalAlpha=f*.8;g.lineWidth=s.R*.03*f+1;g.beginPath();g.arc(s.x,s.y,s.R*(1+(1-f)*1.1),0,6.283);g.stroke();g.restore();continue}
  /* the flying star sparks are gone; the soft ring wave stays */
  sp.splice(i,1)}}



  /* ---------- the real sound: level and peaks from A.master ---------- */
  let an=null,buf=null,eF=0,eS=0,lvl=0,kick=0;
  const hear=dt=>{if(!A.ctx||A.ctx.state!=='running'){lvl=Math.max(0,lvl-dt);kick=0;return}
    if(!an){try{an=A.ctx.createAnalyser();an.fftSize=1024;buf=new Float32Array(1024);A.master.connect(an)}catch(e){an=null;return}}
    an.getFloatTimeDomainData(buf);let s=0;for(let i=0;i<buf.length;i+=2)s+=buf[i]*buf[i];const r=Math.sqrt(s/(buf.length/2));
    eF+=(r-eF)*Math.min(1,dt*18);eS+=(r-eS)*Math.min(1,dt*1.5);lvl=clamp(eS/.09,0,1);kick=r<.004?0:clamp((eF-eS*1.12)/(eS+.01)*2.2,0,1)};
  let clk=0;

  /* ---------- the pieces on the page ---------- */
  const box=document.createElement('div');box.id='jwBox';box.innerHTML='<canvas id="jwC"></canvas><i id="jwHit"></i><h3 id="jwName"></h3><p>press to open the stones</p>';
  const page=document.createElement('div');page.id='jwPage';page.innerHTML=`<header><h2>Stones</h2><span>Each stone sets your environment. Explore your realm.</span><button id="jwX" title="close">×</button></header>
    <canvas id="jwGems"></canvas><div id="jwDet"><div id="jwSide"><canvas id="jwBig"></canvas><h3 id="jwSName"></h3>
    <div class="jwRow"><label>stones</label><input id="jwStLv" type="range" min="0" max="1" step=".01"><output></output></div><div id="jwGroove"></div></div><div id="jwPads"></div></div>`;
  document.body.appendChild(page);
  const place=()=>{const hud=(window.JWHOME&&JWHOME())||document.querySelector('.hud');if(hud&&box.parentNode!==hud)hud.appendChild(box)};
  const jc=box.querySelector('canvas'),jg=jc.getContext('2d'),bc=$i('jwBig'),bg=bc.getContext('2d'),gc=$i('jwGems'),gg=gc.getContext('2d');jg._n='h';bg._n='b';
  const veil=$i('veil'),hv=document.createElement('video');hv.muted=true;hv.loop=true;hv.playsInline=true;
  const stills={},still=id=>{if(!id||!window.STONEFILM||!STONEFILM[id])return null;if(!stills[id]){const im=new Image();im.src='media/jewel/'+STONEFILM[id]+'.jpg';stills[id]=im}return stills[id]};
  const ids=()=>[...document.querySelectorAll('#stones .stone')].map(b=>b.dataset.id);
  const cur=()=>typeof ENV==='string'?ENV:null;
  const lightsOf=id=>id?Object.keys(S.layers).filter(k=>k.startsWith('e:'+id+':')).map(k=>({i:+k.split(':')[2],a:S.layers[k]})):[];
  const springPop=(t0,T)=>{const t=T-t0;return t<0||t>1.2?0:Math.sin(Math.min(1,t/.12)*1.5708)*Math.exp(-t*4.5)*Math.cos(t*14)};
  let popH=-9,popG={},open=false,flip=null,last=null,hover=null,gemPos=[];
  /* the film in the window: the one on screen, or the stone's still while it loads */
  const srcFor=id=>veil&&veil.readyState>=2&&!veil.paused?veil:still(id);
  function drawJ(g,cx,cy,R,T,o){let id=cur(),src=srcFor(id),sx=null;
    if(flip){const t=(T-flip.t0)/.8;if(t>=1)flip=null;else{sx=Math.cos(t*Math.PI);if(t<.5){id=flip.from;src=still(flip.from)}else if(!flip.mid[g._n]){flip.mid[g._n]=1;burst(g,cx,cy,R,id)}}}
    jewel(g,cx,cy,R,id,src,T,Object.assign({lvl,kick,clk,lights:lightsOf(id),sx,band:(T/3.3)%1},o))}
  const paintName=()=>{const id=cur(),n=id?JNAME(id):'Stones';box.querySelector('h3').textContent=n;$i('jwSName').textContent=n;const c=pal(id).c;const h='#'+c.map(v=>v.toString(16).padStart(2,'0')).join('');box.style.setProperty('--jc',h);page.style.setProperty('--jc',h)};
  /* the size fits the room between the Proof and the keys */
  const fit=()=>{const pr=$i('proof'),dk=document.querySelector('.deck');if(!pr||!dk||!pr.offsetParent)return;const tx=box.offsetHeight-box.querySelector('canvas').offsetHeight*.67,room=dk.getBoundingClientRect().top-pr.getBoundingClientRect().bottom-26-tx;
    const w=window.JWFIT&&JWFIT()||clamp(Math.round(room/.67),120,270);box.style.setProperty('--jw',w+'px');const d=Math.min(2,devicePixelRatio||1);if(jc.width!==Math.round(w*d)){jc.width=jc.height=Math.round(w*d)}};
  const sizePage=()=>{const d=Math.min(2,devicePixelRatio||1);const r=gc.getBoundingClientRect();gc.width=r.width*d;gc.height=r.height*d;bc.width=bc.height=230*d};
  /* every sound gets a level slider beside it */
  const deco=()=>{const p=$i('pads');if(!p||p.parentNode!==$i('jwPads'))return;p.querySelectorAll('.pad').forEach(b=>{let s=b.nextElementSibling;if(!s||!s.classList.contains('jwLv')){s=document.createElement('input');s.type='range';s.min=0;s.max=1;s.step=.01;s.className='jwLv';s.dataset.id=b.dataset.id;b.after(s)}
      const v=S.layers[b.dataset.id];s.classList.toggle('on',v!=null);if(document.activeElement!==s)s.value=v==null?.5:v});
    const gr=p.querySelector('.rlmG'),gh=$i('jwGroove');if(gr&&gh){let c=gh.firstChild;if(!c){c=document.createElement('button');c.className='pill';gh.appendChild(c);/* press whatever groove button the panel has now: the panel rebuilds it when the stone changes, and the old one, out of the page, played the wrong groove */c.onclick=()=>{const g=$i('pads')&&$i('pads').querySelector('.rlmG');if(g)g.click()}}c.textContent=gr.textContent;c.className=gr.className.replace('rlmG','')+' pill';c.style.display=getComputedStyle(gr).display==='none'&&!gr.textContent?'none':''}
    else if(gh)gh.innerHTML='';
    const sl=$i('jwStLv');if(document.activeElement!==sl){sl.value=MIX.world;sl.nextElementSibling.value=Math.round(MIX.world*100)}};
  $i('jwPads').addEventListener('input',e=>{const s=e.target.closest('.jwLv');if(!s)return;setLayer(s.dataset.id,+s.value);if(typeof paintPads==='function')paintPads()});
  $i('jwStLv').oninput=e=>{MIX.world=+e.target.value;applyMix();e.target.nextElementSibling.value=Math.round(MIX.world*100);const m=document.querySelector('#mixer input[data-k=world]');if(m)m.value=MIX.world};
  const openPage=()=>{open=true;page.classList.add('on');sizePage();deco()},closePage=()=>{open=false;page.classList.remove('on');hover=null;hv.pause()};
  box.querySelector('#jwHit').onclick=box.querySelector('h3').onclick=()=>{popH=performance.now()/1000;const r=parseFloat(getComputedStyle(box).getPropertyValue('--jw'))||250;burst(jg,r/2,r/2,r*.31,cur());setTimeout(openPage,480)};
  $i('jwX').onclick=closePage;addEventListener('keydown',e=>{if(e.key==='Escape'&&open)closePage()});
  page.addEventListener('pointerdown',e=>e.stopPropagation());
  document.addEventListener('pointerdown',e=>{if(open&&!page.contains(e.target)&&!box.contains(e.target))closePage()});
  const gemAt=e=>{const r=gc.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;return gemPos.find(p=>Math.hypot(x-p.x,y-p.y)<p.r*1.25)};
  gc.onclick=e=>{const p=gemAt(e);if(!p)return;popG[p.id]=performance.now()/1000;if(p.id!==cur()){const b=document.querySelector(`#stones .stone[data-id="${p.id}"]`);if(b)b.click()}};
  /* the small jewels play their own film while the mouse rests on them */
  gc.onmousemove=e=>{const p=gemAt(e),id=p&&p.id!==cur()?p.id:null;if(id!==hover){hover=id;if(id&&STONEFILM[id]){hv.src='media/'+STONEFILM[id]+'.mp4';hv.play().catch(()=>{})}else hv.pause()}};
  gc.onmouseleave=()=>{hover=null;hv.pause()};
  addEventListener('resize',()=>{if(open)sizePage()});
  window.JEWEL={on:()=>body.classList.contains('jwOn'),open:openPage,close:closePage};
  let tPrev=performance.now()/1000;
  const loop=()=>{requestAnimationFrame(loop);const T=performance.now()/1000,dt=Math.min(.05,T-tPrev);tPrev=T;
    const want=desk();if(want!==body.classList.contains('jwOn')){body.classList.toggle('jwOn',want);if(!want)closePage();if(window.DECKFIT)DECKFIT()}
    if(!document.hidden)hear(dt);window.HEAR={lvl,kick};
    if(!want||document.hidden)return;place();
    const id=cur();if(id!==last){if(last&&id)flip={from:last,t0:T,mid:{}};last=id;paintName()}
    clk+=dt*(.35+lvl*1.1);
    if(!open){fit();const w=jc.width/(Math.min(2,devicePixelRatio||1)),d=jc.width/w;jg.setTransform(d,0,0,d,0,0);jg.clearRect(0,0,w,w);drawJ(jg,w/2,w/2,w*.31,T,{pop:springPop(popH,T),ring:window.JWRING&&JWRING()});drawSparks(jg,dt);return}
    deco();
    {const d=bc.width/230;bg.setTransform(d,0,0,d,0,0);bg.clearRect(0,0,230,230);drawJ(bg,115,115,80,T,{pop:springPop(popG[id]||-9,T)});drawSparks(bg,dt)}
    const dd=Math.min(2,devicePixelRatio||1),W=gc.width/dd,H=gc.height/dd;gg.setTransform(dd,0,0,dd,0,0);gg.clearRect(0,0,W,H);const all=ids(),per=Math.ceil(all.length/2),step=W/per,r=Math.min(step*.28,H*.15,32);gemPos=[];
    gg.font='12px Texturina, serif';gg.textAlign='center';
    all.forEach((s,i)=>{const x=step*(i%per+.5),y=H*(i<per?.21:.69),sel=s===id,hov=s===hover;gemPos.push({id:s,x,y,r});
      const src=sel?srcFor(s):(hov&&hv.readyState>=2?hv:still(s));
      jewel(gg,x,y,r*(sel?1.18:hov?1.1:1),s,src,T,{small:true,cells:1.9,ph:i*.7,pop:springPop(popG[s]||-9,T),lvl:sel?lvl:hov?.7:.3,kick:sel?kick:0,clk:T*(hov?1.2:.6)+i,lights:sel?lightsOf(s):[],band:(T/3.3+i*.13)%1});
      gg.fillStyle=sel?'#fff':hov?'rgba(255,255,255,.95)':'rgba(242,236,228,.75)';gg.fillText(JNAME(s),x,y+r*1.3+12)})};
  setTimeout(()=>{paintName();loop()},600);
}}


/* ================= THE SAND IN GLASS =================
   The sand plate itself is untouched (table.js, the WebGL grains and their fifteen visions). Around it and over it, on a
   canvas of its own laid on the plate: a ring of glass cells in the stone's colour that glitter with the sound, as on the
   stone jewel; a faint point-down triangle of light inscribed in the plate that brightens on peaks; sparkles that catch on the
   grains wherever the sand is gathered thickest (read from the plate a few times a second); a soft halo that breathes with the
   level; a burst of motes on a strong peak. Computers only (phones keep their light drawing). Level and peaks come from the
   jewel's reader on A.master (window.HEAR). */
{if(!MOBILE){
  const cv=document.createElement('canvas');cv.id='cymGlass';cv.style.cssText='pointer-events:none;z-index:4;border-radius:50%';const g=cv.getContext('2d');
  const smp=document.createElement('canvas');smp.width=smp.height=40;const sg=smp.getContext('2d',{willReadFrequently:true});
  const hex=h=>{h=(h||'#e8c27a').trim();if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]};
  const mix=(a,b,k)=>a.map((v,i)=>Math.round(v+(b[i]-v)*k)),rgba=(c,a)=>`rgba(${c[0]},${c[1]},${c[2]},${Math.max(0,Math.min(1,a)).toFixed(3)})`;
  const star=(x,y,s,rot,a,c)=>{if(a<=.01)return;g.save();g.translate(x,y);g.rotate(rot);g.globalAlpha=Math.min(1,a);g.fillStyle=c;g.beginPath();for(let k=0;k<8;k++){const r=k%2?s*.16:s,an=k/8*6.283;k?g.lineTo(Math.cos(an)*r,Math.sin(an)*r):g.moveTo(r,0)}g.closePath();g.fill();g.restore()};
  const glint=[],motes=[];let bright=[],fr=0,lastK=0,tP=performance.now()/1000;
  const desk=()=>matchMedia('(min-width:1001px)').matches;
  const seat=c=>{const pos=getComputedStyle(c).position,M=.22;if(cv.parentNode!==c.parentNode||cv.previousSibling!==c)c.after(cv);
    let L,T,W,H;if(pos==='fixed'){const r=c.getBoundingClientRect();L=r.left;T=r.top;W=r.width;H=r.height;cv.style.position='fixed'}else{L=c.offsetLeft;T=c.offsetTop;W=c.offsetWidth;H=c.offsetHeight;cv.style.position='absolute'}
    const m=W*M;cv.style.left=(L-m)+'px';cv.style.top=(T-m)+'px';cv.style.width=(W+m*2)+'px';cv.style.height=(H+m*2)+'px';cv.style.borderRadius='0';
    const d=Math.min(2,devicePixelRatio||1),px=Math.round((W+m*2)*d);if(cv.width!==px){cv.width=cv.height=px}return{S:W+m*2,R:W/2,d}};
  const loop=()=>{requestAnimationFrame(loop);const T=performance.now()/1000,dt=Math.min(.05,T-tP);tP=T;
    const c=document.getElementById('cym'),on=document.body.classList.contains('cymIn')&&desk()&&c&&!c.hidden&&c.offsetWidth>20;
    if(!on||document.hidden){if(cv.parentNode&&!on){cv.remove();glint.length=0;motes.length=0}return}
    const {S,R,d}=seat(c),cx=S/2,cy=S/2,H=window.HEAR||{lvl:.3,kick:0},lv=H.lvl,kk=H.kick,sleep=lv<.03;
    const col=hex(window.ENVCOL||'#e8c27a'),hi=mix(col,[255,255,255],.55),lit=mix(col,[255,255,255],.2),dk=mix(col,[0,0,0],.6);
    g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,S,S);
    /* the halo breathes with the level */
    g.globalCompositeOperation='lighter';{const br=sleep?.08:.12+lv*.35+kk*.3,q=g.createRadialGradient(cx,cy,R*.95,cx,cy,R*1.42);q.addColorStop(0,rgba(col,br));q.addColorStop(1,rgba(col,0));g.fillStyle=q;g.beginPath();g.arc(cx,cy,R*1.45,0,6.283);g.fill()}
    /* a ring of glass cells round the plate, glittering like the stone jewel */
    {const hx=R*.055,r0=R*1.0,r1=R*1.2,tw=T*1.3,sw=T*.5;g.lineWidth=Math.max(.5,R*.006);const n=Math.ceil(r1/(hx*1.5))+1;
      for(let ry=-n;ry<=n;ry++)for(let rx=-n;rx<=n;rx++){const fx=(rx+(ry&1)*.5)*hx*1.74,fy=ry*hx*1.5,fd=Math.hypot(fx,fy);if(fd<r0+hx*.4||fd>r1)continue;
        const edge=Math.min(1,(r1-fd)/(hx*1.6)),litC=!sleep&&Math.sin(rx*12.9898+ry*78.233+Math.floor(tw+((rx*7+ry*13)&7)/8)*3.7)>.8-kk*.14,gl=Math.max(0,Math.cos(Math.atan2(fy,fx)-sw)-.84)/.16;
        g.beginPath();for(let k=0;k<6;k++){const a=k/6*6.283+.5236,px=cx+fx+Math.cos(a)*hx,py=cy+fy+Math.sin(a)*hx;k?g.lineTo(px,py):g.moveTo(px,py)}g.closePath();
        g.globalCompositeOperation='source-over';g.fillStyle=rgba(dk,.32*edge);g.fill();
        if(litC||gl>.03){g.globalCompositeOperation='lighter';g.fillStyle=rgba(lit,((litC?.7:0)+gl*.55)*edge);g.fill();g.fillStyle=rgba([255,250,236],((litC?.12+kk*.35:0)+gl*.25)*edge);g.fill()}
        g.globalCompositeOperation='source-over';g.strokeStyle=rgba(hi,.22*edge);g.stroke()}}
    g.globalCompositeOperation='source-over';g.strokeStyle='rgba(255,248,238,.7)';g.lineWidth=Math.max(1,R*.012);g.beginPath();g.arc(cx,cy,R*1.0,0,6.283);g.stroke();
    g.globalCompositeOperation='lighter';g.strokeStyle=rgba(col,.3+lv*.3+kk*.3);g.lineWidth=R*.018;g.stroke();
    /* a faint triangle of light, point down, inscribed in the plate; it brightens on peaks */
    {const a0=-Math.PI/2+Math.PI,pts=[0,1,2].map(k=>[cx+Math.cos(a0+k*2.094)*R*.97,cy+Math.sin(a0+k*2.094)*R*.97]);g.beginPath();g.moveTo(...pts[0]);g.lineTo(...pts[1]);g.lineTo(...pts[2]);g.closePath();
      g.strokeStyle=rgba(hi,(sleep?.05:.09+lv*.08)+kk*.35);g.lineWidth=Math.max(.7,R*.008);g.shadowColor=rgba(hi,.9);g.shadowBlur=R*.04*(1+kk*2);g.stroke();g.shadowBlur=0;
      /* no white stars on its corners */}
    /* sparkles catch on the grains where the sand lies thickest */
    if(++fr%5===0){try{sg.clearRect(0,0,40,40);sg.drawImage(c,0,0,40,40);const px=sg.getImageData(0,0,40,40).data;bright=[];
      for(let i=0;i<1600;i++){const l=px[i*4]*.3+px[i*4+1]*.59+px[i*4+2]*.11;if(px[i*4+3]>60&&l>150)bright.push(i)}}catch(e){bright=[]}}
    if(false&&bright.length&&!sleep){const want=Math.min(70,6+bright.length*.05+kk*25);const spawn=Math.min(6,Math.ceil((want-glint.length)*dt*6));
      for(let k=0;k<spawn;k++){const i=bright[Math.floor(Math.random()*bright.length)],x=(i%40+Math.random())/40,y=(Math.floor(i/40)+Math.random())/40;
        glint.push({x:cx-R+x*R*2,y:cy-R+y*R*2,t:0,l:.35+Math.random()*.6,s:R*(.03+Math.random()*.05),r:Math.random()*3,c:Math.random()<.6?'#fff':rgba(hi,1)})}}
    for(let i=glint.length-1;i>=0;i--){const o=glint[i];o.t+=dt;const f=o.t/o.l;if(f>=1){glint.splice(i,1);continue}/* sparkles off */}
    /* a strong peak throws a ring of motes out from the plate */
    if(false&&kk>.55&&T-lastK>.35){lastK=T;for(let k=0;k<22;k++){const a=Math.random()*6.283,v=R*(.5+Math.random()*1.1);motes.push({x:cx+Math.cos(a)*R*.9,y:cy+Math.sin(a)*R*.9,vx:Math.cos(a)*v,vy:Math.sin(a)*v,t:0,l:.5+Math.random()*.6,s:R*(.02+Math.random()*.035)})}}
    for(let i=motes.length-1;i>=0;i--){const o=motes[i];o.t+=dt;const f=1-o.t/o.l;if(f<=0){motes.splice(i,1);continue}o.x+=o.vx*dt;o.y+=o.vy*dt;o.vx*=.95;o.vy*=.95;star(o.x,o.y,o.s*(.5+f),o.t*3,f,Math.random()<.5?'#fff':rgba(hi,1))}
    g.globalCompositeOperation='source-over'};
  setTimeout(loop,800);
}}

/* ================= GLITTER IN THE KEYS =================
   Computers only. A canvas laid over the keys (a sibling of #keys, so the keys' own children and their order stay untouched)
   draws a little glitter inside each key: flecks that drift and twinkle faintly at rest; when a key sounds its glitter stirs
   up, swirls and brightens, then settles again. The flecks take the stone's colour, mixed toward white. Sand's keys hold sand instead. */
{if(!MOBILE){
  const cv=document.createElement('canvas');cv.id='keyGlit';cv.style.cssText='position:absolute;pointer-events:none;z-index:3';const g=cv.getContext('2d');
  const hex=h=>{h=(h||'#e8c27a').trim();if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]};
  const P=[],stir=[],was=[];const FL=26;
  /* Breath's keys hold mist, not glitter: a low haze lies in each key; a press fills it with fog that rolls up and churns while
     held; let go, a wind blows it out sideways in thinning wisps */
  const FOG=[],fogSp=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const x=c.getContext('2d'),q=x.createRadialGradient(32,32,0,32,32,32);
    q.addColorStop(0,'rgba(226,234,248,.95)');q.addColorStop(.4,'rgba(214,224,242,.5)');q.addColorStop(1,'rgba(200,212,236,0)');x.fillStyle=q;x.fillRect(0,0,64,64);return c})();
  const puff=(y,up)=>({x:Math.random(),y,r:.32+Math.random()*.3,vx:(Math.random()-.5)*.06,vy:up?-(.25+Math.random()*.35):-(Math.random()*.02),t:0,life:up?2.5+Math.random()*2:4+Math.random()*3,blow:0,ph:Math.random()*6.283});
  /* Sand's keys hold sand: grains lying in a low drift on the key's floor, each with its own resting place */
  const PSN=[];
  /* a bolt: a jagged line from the top of the key down to the floor (or a short far one), with a few forks */
  const LTN=[],bolt=(big,far)=>{const p=[];let x=.2+Math.random()*.6,y=far?.04+Math.random()*.2:0;const end=far?y+.25+Math.random()*.25:.97,n=far?6:12+Math.floor(Math.random()*5);p.push([x,y]);
    for(let k=1;k<=n;k++){y+=(end-(far?p[0][1]:0))/n;x=Math.max(.08,Math.min(.92,x+(Math.random()-.5)*(far?.18:.32)));p.push([x,y])}
    const br=[];for(let k=0;k<(far?0:1+Math.floor(Math.random()*(big?3:2)));k++){const j=2+Math.floor(Math.random()*(p.length-4));let [bx,by]=p[j];const d=Math.random()<.5?-1:1,b=[[bx,by]];
      for(let m=0;m<3+Math.floor(Math.random()*3);m++){bx=Math.max(.05,Math.min(.95,bx+d*(.05+Math.random()*.12)));by+=.05+Math.random()*.07;b.push([bx,by])}br.push(b)}
    return {p,br,t:0,life:far?.22:big?.42:.3,a:far?.45:1,s:Math.random()*9,c:Math.random(),far:!!far}};
  const SNOW=[],snf=init=>({x:.05+Math.random()*.9,y:init?Math.random()*.85:-.02-Math.random()*.1,vx:0,vy:.06+Math.random()*.05,z:Math.random(),r:1+Math.random()*1.6,k:Math.random()<.35,rot:Math.random()*6.283,spin:(Math.random()-.5)*1.6,tw:1.5+Math.random()*3,ph:Math.random()*6.283});
  const SAND=[],SCOL=['226,190,130','204,160,100','242,214,162','176,130,80','214,176,112'];
  const sgr=()=>{const x=.06+Math.random()*.88;return {x,rx:x,y:.955,vx:0,vy:0,h:.02+Math.random()*.05,c:Math.floor(Math.random()*5),s:1.1+Math.random()*.9}};
  /* a flake rests on the floor of its key; it has a facet tone, a size, a spin */
  const mk=()=>({x:Math.random(),y:.86+Math.random()*.12,vx:0,vy:0,rot:Math.random()*6.283,sp:0,s:1.6+Math.random()*1.8,t:Math.random()<.5,ph:Math.random()*6.283});
  let tP=performance.now()/1000;
  const loop=()=>{requestAnimationFrame(loop);const T=performance.now()/1000,dt=Math.min(.05,T-tP);tP=T;
    const ks=document.getElementById('keys'),wide=matchMedia('(min-width:1001px)').matches;
    if(!ks||!wide||document.hidden||!ks.offsetWidth||document.body.classList.contains('vigil')){if(cv.parentNode&&(!ks||!ks.offsetWidth||!wide))cv.remove();return}
    if(cv.parentNode!==ks.parentNode||cv.previousSibling!==ks)ks.after(cv);
    const op=ks.offsetParent;if(op&&getComputedStyle(op).position==='static')op.style.position='relative';
    const W=ks.offsetWidth,H=ks.offsetHeight,d=Math.min(2,devicePixelRatio||1);cv.style.left=ks.offsetLeft+'px';cv.style.top=ks.offsetTop+'px';cv.style.width=W+'px';cv.style.height=H+'px';
    if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}
    g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,W,H);
    const c=hex(window.ENVCOL||'#e8c27a'),hi=c.map(v=>Math.round(v+(255-v)*.6)),keys=[...ks.querySelectorAll('.key')];
    g.globalCompositeOperation='lighter';const evil=typeof ENV!=='undefined'&&ENV==='magic',raw=typeof ENV!=='undefined'&&ENV==='animal';
    keys.forEach((k,i)=>{if(!P[i])P[i]=Array.from({length:FL},mk);const on=k.classList.contains('on');if(on&&!was[i])stir[i]=1;was[i]=on;
      /* a press throws the flakes up through the liquid; holding keeps a gentle upwelling */
      if(on&&stir[i]===1){for(const f of P[i]){f.vy=-(.7+Math.random()*1.1)*(1.1-f.y*.2);f.vx=(Math.random()-.5)*.7;f.sp=(Math.random()-.5)*14}stir[i]=.5}
      if(!on)stir[i]=0;const st=on?.25:0;
      const x0=k.offsetLeft-ks.offsetLeft+3,y0=k.offsetTop-ks.offsetTop+3,kw=k.offsetWidth-6,kh=k.offsetHeight-6;if(kw<4||kh<4)return;
      g.save();g.beginPath();g.rect(x0,y0,kw,kh);g.clip();
      if(typeof ENV!=='undefined'&&ENV==='freeze'){const Lq=LTN[i]||(LTN[i]={b:[],nx:T+1+Math.random()*5,gl:0,on:false,fx:.5,fy:.3});
        /* Temple's keys hold a storm: a dark key that now and then flickers with far-off lightning; a press strikes a bolt from top to
           floor that branches and flickers, and while held it strikes again and again, lighting the key in deep blue and dark red */
        if(on&&!Lq.on){Lq.b.push(bolt(true));Lq.gl=1;Lq.nx=T+.12+Math.random()*.3}
        if(on&&T>Lq.nx){Lq.b.push(bolt(Math.random()<.6));Lq.gl=Math.max(Lq.gl,.75);Lq.nx=T+.15+Math.random()*.45}
        if(!on&&T>Lq.nx){Lq.b.push(bolt(false,true));Lq.gl=Math.max(Lq.gl,.22);Lq.nx=T+2.5+Math.random()*6}
        Lq.on=on;Lq.gl*=Math.exp(-dt*(on?4:6));
        g.globalCompositeOperation='source-over';
        {const q=g.createLinearGradient(0,y0,0,y0+kh);q.addColorStop(0,'rgba(8,10,34,.55)');q.addColorStop(1,'rgba(30,6,16,.5)');g.fillStyle=q;g.fillRect(x0,y0,kw,kh)}
        g.globalCompositeOperation='lighter';
        const last=Lq.b[Lq.b.length-1];if(last){Lq.fx=last.p[0][0];Lq.fy=.25}
        if(Lq.gl>.01){const q=g.createRadialGradient(x0+kw*Lq.fx,y0+kh*.3,0,x0+kw*Lq.fx,y0+kh*.45,kh*.8);q.addColorStop(0,`rgba(60,80,230,${(.45*Lq.gl).toFixed(3)})`);q.addColorStop(.5,`rgba(120,12,40,${(.28*Lq.gl).toFixed(3)})`);q.addColorStop(1,'rgba(20,4,20,0)');g.fillStyle=q;g.fillRect(x0,y0,kw,kh)}
        for(let k=Lq.b.length-1;k>=0;k--){const B=Lq.b[k];B.t+=dt;if(B.t>B.life){Lq.b.splice(k,1);continue}
          const u=B.t/B.life,fl=(Math.sin(B.t*70+B.s)>-.2?1:.25)*(1-u*u)*B.a,c=TEMPLEIRI(B.c+T*.05);
          const path=pts=>{g.beginPath();pts.forEach(([x,y],j)=>j?g.lineTo(x0+x*kw,y0+y*kh):g.moveTo(x0+x*kw,y0+y*kh))};
          g.lineJoin='round';g.lineCap='round';
          for(const [pts,wd] of [[B.p,1],...B.br.map(b=>[b,.55])]){
            path(pts);g.strokeStyle=`rgba(${c.join(',')},${(.5*fl).toFixed(3)})`;g.lineWidth=5*wd;g.stroke();
            g.strokeStyle=`rgba(${c.map(v=>Math.round(v+(255-v)*.35)).join(',')},${(.7*fl).toFixed(3)})`;g.lineWidth=2.2*wd;g.stroke();
            g.globalCompositeOperation='source-over';g.strokeStyle=`rgba(196,204,255,${(.9*fl).toFixed(3)})`;g.lineWidth=.9*wd;g.stroke();g.globalCompositeOperation='lighter'}
          /* where it lands it flares dark red on the floor */
          if(!B.far){const [lx,ly]=B.p[B.p.length-1],q=g.createRadialGradient(x0+lx*kw,y0+ly*kh,0,x0+lx*kw,y0+ly*kh,kw*.45);q.addColorStop(0,`rgba(200,20,44,${(.5*fl).toFixed(3)})`);q.addColorStop(1,'rgba(120,10,30,0)');g.fillStyle=q;g.fillRect(x0,y0,kw,kh)}}
        if(Lq.b.length>8)Lq.b.splice(0,Lq.b.length-8);
        g.restore();return}
      if(typeof ENV!=='undefined'&&ENV==='snow'){const SW=SNOW[i]||(SNOW[i]={f:Array.from({length:70},()=>snf(true)),d:new Float32Array(16).fill(.05),on:false,sw:0,wd:(Math.random()-.5)});
        /* snow (kept for a cold stone): flakes drift down and settle into a drift on the key's floor, glinting as they turn; a press
           throws the drift up into a swirling flurry that keeps spinning while held; let go, the snow falls and the drift builds again */
        if(on&&!SW.on){SW.sw=1;SW.wd=(Math.random()-.5)*2;for(const q of SW.f){q.vy=-(.35+Math.random()*.9);q.vx=(Math.random()-.5)*.9}for(let k=0;k<16;k++)SW.d[k]*=.45}
        SW.on=on;SW.sw=on?Math.min(1,SW.sw+dt):SW.sw*Math.exp(-dt*1.6);const NB=16;
        g.globalCompositeOperation='source-over';
        /* cold light in the key, brighter while it sounds */
        {const q=g.createLinearGradient(0,y0,0,y0+kh);q.addColorStop(0,`rgba(150,200,240,${(.05+.1*SW.sw).toFixed(3)})`);q.addColorStop(1,`rgba(190,226,255,${(.1+.12*SW.sw).toFixed(3)})`);g.fillStyle=q;g.fillRect(x0,y0,kw,kh)}
        /* frost on the walls */
        {const q=g.createLinearGradient(x0,0,x0+kw*.18,0);q.addColorStop(0,'rgba(220,238,255,.22)');q.addColorStop(1,'rgba(220,238,255,0)');g.fillStyle=q;g.fillRect(x0,y0,kw*.18,kh);
         const r=g.createLinearGradient(x0+kw,0,x0+kw*.82,0);r.addColorStop(0,'rgba(220,238,255,.22)');r.addColorStop(1,'rgba(220,238,255,0)');g.fillStyle=r;g.fillRect(x0+kw*.82,y0,kw*.18,kh)}
        const dH=x=>{const u=Math.max(0,Math.min(NB-1.001,x*(NB-1))),k=Math.floor(u),t=u-k;return SW.d[k]*(1-t)+SW.d[k+1]*t};
        for(const q of SW.f){
          if(SW.sw>.05){const cx=.5,cy=.55,dx=q.x-cx,dy=(q.y-cy)*kh/kw,rr=Math.hypot(dx,dy)+.05,sp=SW.sw*(on?1.6:.8);q.vx+=(-dy/rr*sp+SW.wd*.15*SW.sw)*dt*2.2;q.vy+=(dx/rr*sp*kw/kh)*dt*2.2-(on?.25:0)*dt}
          q.vy+=(.09+q.z*.06-q.vy)*dt*(SW.sw>.05?.7:1.4);q.vx+=(Math.sin(T*.7+q.ph)*.05-q.vx)*dt*.9;
          q.x+=q.vx*dt;q.y+=q.vy*dt;q.rot+=q.spin*dt*(1+SW.sw*3);
          if(q.x<.03){q.x=.03;q.vx=Math.abs(q.vx)*.5}if(q.x>.97){q.x=.97;q.vx=-Math.abs(q.vx)*.5}if(q.y<.02){q.y=.02;q.vy=Math.abs(q.vy)*.4}
          const fl=1-dH(q.x)-.012;if(q.y>=fl&&q.vy>=0){const k=Math.round(q.x*(NB-1));SW.d[k]=Math.min(.24,SW.d[k]+.0035*q.r);Object.assign(q,snf(false))}}
        /* the drift slowly evens and sinks a little, so it never fills the key */
        for(let k=0;k<NB;k++){const l=SW.d[Math.max(0,k-1)],r=SW.d[Math.min(NB-1,k+1)];SW.d[k]+=((l+r)/2-SW.d[k])*dt*.6;SW.d[k]=Math.max(.035,SW.d[k]-dt*.004)}
        /* the drift */
        g.beginPath();g.moveTo(x0,y0+kh);for(let x=0;x<=kw;x+=2)g.lineTo(x0+x,y0+kh*(1-dH(x/kw)));g.lineTo(x0+kw,y0+kh);g.closePath();
        {const yt=y0+kh*(1-.24),q=g.createLinearGradient(0,yt,0,y0+kh);q.addColorStop(0,'rgba(236,246,255,.92)');q.addColorStop(.5,'rgba(206,228,250,.88)');q.addColorStop(1,'rgba(150,190,230,.85)');g.fillStyle=q}g.fill();
        g.beginPath();for(let x=0;x<=kw;x+=2){const y=y0+kh*(1-dH(x/kw));x?g.lineTo(x0+x,y):g.moveTo(x0+x,y)}g.strokeStyle='rgba(170,210,245,.55)';g.lineWidth=1;g.stroke();
        /* glints on the drift's crust */
        for(let k=0;k<9;k++){const u=((k*.618+i*.37)%1)*.9+.05,tw=Math.sin(T*(2.1+k*.37)+k*1.7+i);if(tw<.55)continue;const gx=x0+u*kw,gy=y0+kh*(1-dH(u))+1.5+(k%3);const a=(tw-.55)/.45*(.7+.3*SW.sw),z=1.1+a*1.6;
          g.fillStyle=`rgba(196,232,255,${a.toFixed(3)})`;g.beginPath();g.moveTo(gx,gy-z);g.lineTo(gx+z*.45,gy);g.lineTo(gx,gy+z);g.lineTo(gx-z*.45,gy);g.closePath();g.fill()}
        /* the flakes: soft dots near and far, and turning six-armed crystals that glint */
        for(const q of SW.f){const px=x0+q.x*kw,py=y0+q.y*kh,tw=Math.sin(T*q.tw+q.ph),gl=tw>.8?(tw-.8)/.2:0,a=(.42+.38*q.z)*(1+.3*SW.sw);
          if(q.k){const R=q.r*1.25;g.save();g.translate(px,py);g.rotate(q.rot);g.strokeStyle=`rgba(${gl?'214,238,255':'226,240,255'},${Math.min(.95,a+gl*.4).toFixed(3)})`;g.lineWidth=.7;g.beginPath();
            for(let m=0;m<6;m++){const an=m*Math.PI/3,cx=Math.cos(an),sy=Math.sin(an);g.moveTo(0,0);g.lineTo(cx*R,sy*R);const bx=cx*R*.55,by=sy*R*.55,b1=an+.7,b2=an-.7;g.moveTo(bx,by);g.lineTo(bx+Math.cos(b1)*R*.32,by+Math.sin(b1)*R*.32);g.moveTo(bx,by);g.lineTo(bx+Math.cos(b2)*R*.32,by+Math.sin(b2)*R*.32)}g.stroke();g.restore()}
          else{g.fillStyle=`rgba(232,244,255,${Math.min(.9,a).toFixed(3)})`;g.beginPath();g.arc(px,py,q.r*(.5+.25*q.z),0,6.283);g.fill()}
          if(gl>0){const z=1.2+gl*2.2;g.fillStyle=`rgba(190,228,255,${(gl*.85).toFixed(3)})`;g.beginPath();g.moveTo(px,py-z);g.lineTo(px+z*.35,py);g.lineTo(px,py+z);g.lineTo(px-z*.35,py);g.closePath();g.fill();g.beginPath();g.moveTo(px-z*.8,py);g.lineTo(px,py+z*.22);g.lineTo(px+z*.8,py);g.lineTo(px,py-z*.22);g.closePath();g.fill()}}
        g.globalCompositeOperation='lighter';g.restore();return}
      if(typeof ENV!=='undefined'&&ENV==='celestial'){const Q=PSN[i]||(PSN[i]={L:.07,v:0,hi:.07,sl:0,ph:Math.random()*6.283,b:[],dr:[],film:0,on:false});
        /* Celestial's keys hold poison: a thick purple liquid lies low in each key; a press makes it surge up and fill the key, sloshing
           heavily, slow bubbles climbing through it; let go, it drains down slowly and leaves a film on the walls that runs in drips */
        if(on&&!Q.on){Q.v+=1.6;Q.sl=1}if(!on&&Q.on){Q.film=1;Q.dr=[];for(let k=0;k<2+Math.floor(Math.random()*3);k++)Q.dr.push({x:.12+Math.random()*.76,y:1-Q.L,len:0,sp:.05+Math.random()*.06})}Q.on=on;
        const tg=on?.86:.07,K=on?20:2.6,C=on?6.5:4.2;Q.v+=((tg-Q.L)*K-Q.v*C)*dt;Q.L=Math.max(.03,Math.min(.97,Q.L+Q.v*dt));Q.hi=Math.max(Q.L,on?Q.L:Q.hi-dt*.05);
        Q.sl*=Math.exp(-dt*1.4);Q.ph+=dt*(1.1+Q.sl*3);Q.film*=Math.exp(-dt*.35);
        const ys=y0+kh*(1-Q.L),sY=x=>{const u=x/kw;return ys+Math.sin(u*3.1+Q.ph)*(1.6+4.2*Q.sl)+Math.sin(u*6.3-Q.ph*.7)*(.9+1.6*Q.sl)-Math.pow(Math.max(0,Math.sin(u*Math.PI*2+Q.ph*.4)),3)*1.8-(Math.max(0,1-u*7)+Math.max(0,1-(1-u)*7))*4};
        g.globalCompositeOperation='source-over';
        /* the film left on the walls above it, and its drips */
        if(Q.film>.02&&Q.hi>Q.L+.02){const yt=y0+kh*(1-Q.hi),q=g.createLinearGradient(0,yt,0,ys);q.addColorStop(0,`rgba(150,50,210,${(.32*Q.film).toFixed(3)})`);q.addColorStop(1,`rgba(110,30,170,${(.12*Q.film).toFixed(3)})`);g.fillStyle=q;
          g.fillRect(x0,yt,kw*.09,ys-yt);g.fillRect(x0+kw*.91,yt,kw*.09,ys-yt);g.fillStyle=`rgba(130,40,190,${(.14*Q.film).toFixed(3)})`;g.fillRect(x0,yt,kw,Math.min(3,ys-yt))}
        for(const d of Q.dr){d.y+=d.sp*dt;d.len=Math.min(.12,d.len+dt*.05);const dx=x0+d.x*kw,dyB=y0+kh*d.y,top2=dyB-kh*d.len;if(dyB>=ys-1)continue;const a=Math.min(.9,.4+Q.film);
          const q=g.createLinearGradient(0,top2,0,dyB);q.addColorStop(0,'rgba(120,30,180,0)');q.addColorStop(1,`rgba(160,60,225,${a.toFixed(3)})`);g.fillStyle=q;g.fillRect(dx-.9,top2,1.8,dyB-top2);
          g.fillStyle=`rgba(170,70,235,${a.toFixed(3)})`;g.beginPath();g.ellipse(dx,dyB,1.7,2.2,0,0,6.283);g.fill();g.fillStyle=`rgba(230,190,255,${(.5*a).toFixed(3)})`;g.beginPath();g.arc(dx-.5,dyB-.6,.55,0,6.283);g.fill()}
        /* the liquid */
        g.beginPath();g.moveTo(x0,y0+kh);for(let x=0;x<=kw;x+=2)g.lineTo(x0+x,sY(x));g.lineTo(x0+kw,sY(kw));g.lineTo(x0+kw,y0+kh);g.closePath();
        {const q=g.createLinearGradient(0,ys-4,0,y0+kh);q.addColorStop(0,'rgba(186,82,248,.92)');q.addColorStop(.18,'rgba(124,30,196,.95)');q.addColorStop(.6,'rgba(70,10,120,.97)');q.addColorStop(1,'rgba(28,2,48,.98)');g.fillStyle=q}g.fill();
        g.save();g.clip();
        /* light deep inside it, a gloss down one side, slow bubbles */
        g.globalCompositeOperation='lighter';
        {const q=g.createRadialGradient(x0+kw*.5,y0+kh*.92,0,x0+kw*.5,y0+kh*.92,kw*.9);q.addColorStop(0,`rgba(150,50,255,${(.2+.25*(on?1:0)).toFixed(3)})`);q.addColorStop(1,'rgba(150,50,255,0)');g.fillStyle=q;g.fillRect(x0,y0,kw,kh)}
        {const q=g.createLinearGradient(x0+kw*.1,0,x0+kw*.32,0);q.addColorStop(0,'rgba(240,200,255,0)');q.addColorStop(.5,'rgba(240,200,255,.14)');q.addColorStop(1,'rgba(240,200,255,0)');g.fillStyle=q;g.fillRect(x0,ys,kw,y0+kh-ys)}
        /* slow dark marbling turning inside it */
        g.globalCompositeOperation='source-over';
        for(let m=0;m<3;m++){const yy=ys+(y0+kh-ys)*(.25+m*.25);g.beginPath();for(let x=0;x<=kw;x+=2){const y=yy+Math.sin(x/kw*5+T*(.35+m*.12)+m*2+Q.ph*.3)*(3+m)+Math.sin(x/kw*11-T*.5+m)*1.2;x?g.lineTo(x0+x,y):g.moveTo(x0+x,y)}
          g.strokeStyle=m%2?'rgba(210,120,255,.16)':'rgba(20,0,36,.32)';g.lineWidth=2.4+m;g.stroke()}
        g.globalCompositeOperation='lighter';
        if(Q.L>.12&&Math.random()<dt*(on?5:.6))Q.b.push({x:.15+Math.random()*.7,y:.98,r:.8+Math.random()*1.8,ph:Math.random()*6.283});
        for(let k=Q.b.length-1;k>=0;k--){const u=Q.b[k];u.y-=dt*(.05+u.r*.025);const bx=x0+kw*u.x+Math.sin(T*1.6+u.ph)*1.2,by=y0+kh*u.y;if(by<sY(bx-x0)+u.r){Q.b.splice(k,1);continue}
          g.strokeStyle='rgba(220,160,255,.38)';g.lineWidth=.6;g.beginPath();g.arc(bx,by,u.r,0,6.283);g.stroke();g.fillStyle='rgba(235,200,255,.35)';g.beginPath();g.arc(bx-u.r*.35,by-u.r*.35,u.r*.3,0,6.283);g.fill()}
        if(Q.b.length>24)Q.b.splice(0,Q.b.length-24);
        g.restore();g.globalCompositeOperation='source-over';
        /* the surface: a bright skin with the meniscus climbing the walls */
        g.beginPath();for(let x=0;x<=kw;x+=2){const y=sY(x);x?g.lineTo(x0+x,y):g.moveTo(x0+x,y)}g.strokeStyle='rgba(120,30,180,.9)';g.lineWidth=3;g.stroke();g.strokeStyle='rgba(226,168,255,.85)';g.lineWidth=1.1;g.stroke();
        g.beginPath();for(let x=0;x<=kw;x+=2){const y=sY(x)+2.2;x?g.lineTo(x0+x,y):g.moveTo(x0+x,y)}g.strokeStyle='rgba(200,120,255,.25)';g.lineWidth=1.4;g.stroke();
        g.globalCompositeOperation='lighter';g.restore();return}
      if(typeof ENV!=='undefined'&&ENV==='sand'){const SN=SAND[i]||(SAND[i]={g:Array.from({length:70},()=>sgr()),on:false,m:2+(i%4)});
        /* a press sets the key ringing: the sand leaps, then hops and walks to the still lines of the key (as on a plate), heaping
           there while it is held; let go, the heaps hold and slowly slump flat again */
        if(on&&!SN.on)for(const q of SN.g){q.vy=-(.5+Math.random()*.9);q.vx=(Math.random()-.5)*.5}
        SN.on=on;const m=SN.m;g.globalCompositeOperation='source-over';
        /* grains heap: the floor under a grain rises with how many grains lie near it */
        const NB=28,bins=new Float32Array(NB);for(const q of SN.g){const bi=Math.max(0,Math.min(NB-1,Math.floor(q.x*NB)));bins[bi]+=1;if(bi>0)bins[bi-1]+=.5;if(bi<NB-1)bins[bi+1]+=.5}
        for(const q of SN.g){const bi=Math.max(0,Math.min(NB-1,Math.floor(q.x*NB))),fl=.962-Math.min(.3,bins[bi]*.0085*q.h*20);
          if(on&&q.y>=fl-.002&&Math.random()<dt*(3+5*Math.random())){q.vy=-(.15+Math.random()*.45);const nd=(Math.round(q.x*m-.5)+.5)/m+(Math.random()-.5)*.09;q.vx=(nd-q.x)*(1.5+Math.random()*2)+(Math.random()-.5)*.12}
          if(!on&&q.y>=fl-.002){q.x+=(q.rx-q.x)*Math.min(1,dt*.18)}
          if(q.y<fl-.002||q.vy<0){q.vy+=3.2*dt;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=Math.exp(-dt*1.5);if(q.y>=fl){q.y=fl;q.vy=0;q.vx=0}}else q.y+=(fl-q.y)*Math.min(1,dt*5);
          if(q.x<.05){q.x=.05;q.vx=Math.abs(q.vx)*.3}if(q.x>.95){q.x=.95;q.vx=-Math.abs(q.vx)*.3}
          const air=q.y<fl-.01,col=SCOL[q.c];g.fillStyle=`rgba(${col},${(air?.9:.75).toFixed(2)})`;const S=q.s;g.fillRect(x0+q.x*kw-S/2,y0+q.y*kh-S/2,S,S)}
        g.globalCompositeOperation='lighter';g.restore();return}
      if(typeof ENV!=='undefined'&&ENV==='breath'){const F=FOG[i]||(FOG[i]={p:[],on:false});
        if(on&&!F.on)for(let k=0;k<9;k++)F.p.push(puff(.85+Math.random()*.15,true));
        if(!on&&F.on){const gust=.9+Math.random()*.6;for(const q of F.p){q.blow=gust*(.7+Math.random()*.6);q.vx+=q.blow*.8;q.vy-=.1+Math.random()*.15;q.life=Math.min(q.life,q.t+1.1+Math.random()*.6)}}F.on=on;
        if(on&&Math.random()<dt*7)F.p.push(puff(.8+Math.random()*.2,true));
        if(!on&&F.p.filter(q=>!q.blow).length<3&&Math.random()<dt*1.2)F.p.push(puff(.78+Math.random()*.2,false));
        g.globalCompositeOperation='source-over';
        for(let j=F.p.length-1;j>=0;j--){const q=F.p[j];q.t+=dt;
          if(q.blow){q.vx+=q.blow*dt*2.6;q.vy*=Math.exp(-dt*2);q.r+=dt*.12}else{q.vy+=(on?-.02:.01)*dt;q.vy*=Math.exp(-dt*.9);q.vx=q.vx*Math.exp(-dt*.6)+Math.sin(T*.8+q.ph)*.05*dt;q.r+=dt*.05}
          q.x+=q.vx*dt;q.y+=q.vy*dt;if(q.y<.12){q.y=.12;q.vy=Math.abs(q.vy)*.2}
          if(q.t>q.life||q.x>1.6){F.p.splice(j,1);continue}
          const f=q.t/q.life,a=Math.min(1,q.t*3)*(1-f)*(q.blow?.16:on?.2:.09),rr=q.r*kw,px=x0+q.x*kw,py=y0+q.y*kh,st2=1+Math.min(.8,Math.abs(q.vx)*.35);
          g.save();g.globalAlpha=a;g.translate(px,py);g.scale(st2,1/Math.sqrt(st2));g.drawImage(fogSp,-rr,-rr,rr*2,rr*2);g.restore();
          if(q.blow&&a>.04&&q.ph<2.1){g.globalAlpha=a*1.4;g.strokeStyle='rgba(232,240,252,1)';g.lineWidth=.5;g.beginPath();g.moveTo(px-rr*st2*.9,py+Math.sin(q.ph)*rr*.3);g.quadraticCurveTo(px,py-rr*.2,px+rr*st2*.6,py+Math.cos(q.ph)*rr*.25);g.stroke()}}
        if(F.p.length>40)F.p.splice(0,F.p.length-40);g.globalAlpha=1;g.globalCompositeOperation='lighter';g.restore();return}
      for(const f of P[i]){/* thick liquid: strong drag, slow sinking, the spin dies away; on the floor they lie still */
        const rest=f.y>=.86&&Math.abs(f.vy)<.02&&Math.abs(f.vx)<.02&&!st;
        if(!rest){f.vy+=(.16-st*.3)*dt;const dr=Math.exp(-dt*2.6);f.vx*=dr;f.vy*=dr;f.sp*=Math.exp(-dt*1.4);f.x+=f.vx*dt;f.y+=f.vy*dt;f.rot+=f.sp*dt;
          if(f.x<.04){f.x=.04;f.vx=Math.abs(f.vx)*.3}if(f.x>.96){f.x=.96;f.vx=-Math.abs(f.vx)*.3}if(f.y<.04){f.y=.04;f.vy=Math.abs(f.vy)*.3}
          if(f.y>f.ph/6.283*.12+.86){f.y=f.ph/6.283*.12+.86;f.vy=0;f.vx*=.3;f.sp=0}}
        /* it shines like the stone's facets, but softer: a face catches the light as it turns */
        const face=Math.abs(Math.cos(f.rot*1.3+f.ph)),moving=Math.min(1,Math.hypot(f.vx,f.vy)*3+Math.abs(f.sp)*.05),flash=Math.pow(face,10)*moving;
        const a=rest?.07+.05*face:.1+.14*face+flash*.4,px=x0+f.x*kw,py=y0+f.y*kh,S=f.s;
        /* Black Magic's keys: long sharp slivers in
           blood red, cold blue and black; the black ones are drawn dark over the key, and nothing flashes white */
        if(evil){if(f.m==null)f.m=Math.random();const k=f.m<.36?0:f.m<.68?1:2,col=k===0?[176,8,22]:k===1?[28,64,214]:null;
          g.save();g.translate(px,py);g.rotate(f.rot);g.beginPath();g.moveTo(0,-S*1.15);g.lineTo(S*.32,S*.55);g.lineTo(-S*.22,S*.3);g.closePath();
          if(!col){g.globalCompositeOperation='source-over';g.fillStyle=`rgba(3,1,5,${Math.min(.92,.45+a*2.4).toFixed(3)})`;g.fill();g.globalCompositeOperation='lighter'}
          else{g.fillStyle=`rgba(${col.join(',')},${Math.min(.9,a*2.6+.12).toFixed(3)})`;g.fill();if(flash>.15){g.fillStyle=`rgba(${col.map(v=>Math.min(255,v+60)).join(',')},${Math.min(.5,flash*.5).toFixed(3)})`;g.fill()}}
          g.restore();continue}
        g.save();g.translate(px,py);g.rotate(f.rot);g.beginPath();g.moveTo(0,-S*.6);g.lineTo(S*.55,S*.35);g.lineTo(-S*.55,S*.35);g.closePath();
        {const rc=raw?RAWIRI((f.m==null?(f.m=Math.random()):f.m)+T*.04):null,cc=raw?(f.t?rc.map(v=>Math.round(v+(255-v)*.45)):rc):(f.t?hi:c);g.fillStyle=`rgba(${cc.join(',')},${Math.min(.75,a).toFixed(3)})`}g.fill();
        if(flash>.15){g.fillStyle=`rgba(255,250,240,${Math.min(.6,flash*.55).toFixed(3)})`;g.fill()}
        g.restore()}
      g.restore()});
    g.globalCompositeOperation='source-over'};
  setTimeout(loop,900);
}}

/* ================= THE BOARD TAKES THE STONE'S COLOUR =================
   When a stone is chosen, the accent that was always red follows its colour: lit buttons, the lit state, the keys bar and the
   pills' glow (--amber, --ruby, --gold, --b and a theme set --th, --thL, --thD, --thInk), and the oil-slick film on the Monad
   turns in the stone's own family of hues instead of the full rainbow. A near-black stone (Black Magic) uses violet; a pale
   stone gets dark text on its lit buttons. With no stone the old red comes back. Plain CSS colours: nothing animated. */
{const R=document.documentElement,css=document.createElement('style');css.textContent=`
  body.thOn .pill.on,body.thOn .vb.on,body.thOn .seg button.on{background:linear-gradient(180deg,var(--thL),var(--thD))!important;color:var(--thInk)!important;text-shadow:none!important;
    box-shadow:inset 0 1px 0 rgba(255,255,255,.5),0 3px 0 color-mix(in srgb,var(--th) 35%,#000),0 0 20px color-mix(in srgb,var(--th) 45%,transparent)!important}
  body.thOn .st.on{background:radial-gradient(70% 110% at 50% 50%,color-mix(in srgb,var(--th) 75%,transparent),color-mix(in srgb,var(--th) 20%,transparent) 78%),linear-gradient(180deg,rgba(255,255,255,.35),rgba(255,255,255,.05))!important;background-size:260% 260%,100% 100%!important}
  body.thOn .monSwirl{background:conic-gradient(from var(--mr,0deg) at 46% 44%,var(--m1),var(--m2),var(--m3),var(--m4),var(--m5),var(--m1)),conic-gradient(from calc(var(--mr,0deg) * -1.7) at 58% 62%,var(--m3),var(--m5),var(--m2),var(--m4),var(--m3))!important;background-blend-mode:screen!important}
  `;document.head.appendChild(css);
  const hex=h=>{h=(h||'').trim();if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]};
  const hsl=([r,g,b])=>{r/=255;g/=255;b/=255;const mx=Math.max(r,g,b),mn=Math.min(r,g,b),l=(mx+mn)/2,d=mx-mn;let h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));h=mx===r?((g-b)/d)%6:mx===g?(b-r)/d+2:(r-g)/d+4;h*=60;if(h<0)h+=360}return[h,s*100,l*100]};
  const VARS=['--th','--thL','--thD','--thInk','--amber','--ruby','--gold','--b','--m1','--m2','--m3','--m4','--m5'];
  let key='';
  const paint=()=>{const c=window.ENVCOL||'';if(c===key)return;key=c;
    if(!c){VARS.forEach(v=>R.style.removeProperty(v));document.body.classList.remove('thOn');return}
    let rgb=hex(c);let [h,s,l]=hsl(rgb);if(l<18){h=268;s=42;l=56}/* near-black: violet */
    const L=Math.max(38,Math.min(72,l)),S=Math.max(35,Math.min(92,s)),th=`hsl(${h} ${S}% ${L}%)`;
    const set={'--th':th,'--thL':`hsl(${h} ${S}% ${Math.min(86,L+16)}%)`,'--thD':`hsl(${h} ${Math.min(95,S+5)}% ${Math.max(18,L-24)}%)`,'--thInk':L>66?'#1a1018':'#fff8f4',
      '--amber':th,'--ruby':`hsl(${h} ${S}% ${Math.max(30,L-10)}%)`,'--gold':th,'--b':th};
    [[-34,0],[-14,8],[0,14],[16,4],[36,-4]].forEach(([dh,dl],i)=>set['--m'+(i+1)]=`hsl(${(h+dh+360)%360} ${Math.min(100,S+10)}% ${Math.max(30,Math.min(78,L+dl))}%)`);
    if(typeof ENV!=='undefined'&&ENV==='freeze'){Object.assign(set,{'--th':'hsl(228 70% 50%)','--thL':'hsl(352 76% 48%)','--thD':'hsl(234 70% 12%)','--ruby':'hsl(352 80% 32%)','--amber':'hsl(228 70% 50%)','--gold':'hsl(228 70% 50%)','--b':'hsl(228 70% 50%)','--thInk':'#f4f2ff'});
      ['hsl(352 80% 36%)','hsl(288 62% 28%)','hsl(228 76% 46%)','hsl(206 72% 38%)','hsl(240 50% 9%)'].forEach((v,i)=>set['--m'+(i+1)]=v)}
    if(typeof ENV!=='undefined'&&ENV==='animal'){Object.assign(set,{'--thL':'hsl(199 80% 76%)','--thD':'hsl(338 82% 30%)','--ruby':'hsl(336 78% 42%)'});
      ['hsl(332 82% 58%)','hsl(278 70% 66%)','hsl(199 80% 76%)','hsl(174 62% 70%)','hsl(330 100% 74%)'].forEach((v,i)=>set['--m'+(i+1)]=v)}
    for(const k in set)R.style.setProperty(k,set[k]);document.body.classList.add('thOn')};
  setInterval(paint,300);setTimeout(paint,800)}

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
  const SONGFOR={dragon:'heygod',magic:'mirror',universe:'heymoon',blood:'bloodmoon',heat:'bleed',wyrm:'wiggle',magnetism:'doom',sand:'breathe',breath:'dust',wet:'godown',nature:'legend',lust:'obsession',dream:'heysnake',animal:'wolves',celestial:'poisonrain',underworld:'heygod',gold:'heygod',freeze:'omg'};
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
  const forStone=id=>{if(!A.ctx||A.ctx.state!=='running')return;const mine=SONGFOR[id];
    if(mine){if(SG.on&&CUR===mine)return;if(SG.on){swap(mine);say('the song · '+NAME)}else play(0,mine);return}
    /* a stone with no song plays its groove: the song stops, the groove takes its place */
    const R=((window.REALMS&&REALMS.data)||{})[id]||(window.STONEGR||{})[id];
    if(R&&R.groove&&window.GROOVE){if(GROOVE.G.cur&&GROOVE.G.cur[0]===R.groove)return;if(SG.on)stop();setTimeout(()=>{try{GROOVE.play(R.groove);say('the groove · '+(R.gn||R.groove))}catch(_){}},SG.on?0:50);return}
    if(SG.on)try{liveList().forEach(e=>{if(e[1]&&!/^keys|^song/.test(e[0]))try{e[1]()}catch(_){}})}catch(_){}};
  /* the song or groove changes only once a stone has stayed chosen for a moment, so stepping quickly through the stones does not
     start loading and fading a song for every stone passed */
  {const st=document.getElementById('stones');let tm=0;if(st)st.addEventListener('click',e=>{const b=e.target.closest('.stone');if(!b)return;const id=b.dataset.id;clearTimeout(tm);tm=setTimeout(()=>{if(ENV===id)forStone(id)},550)})}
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
  watch();setInterval(()=>{paintMix();document.querySelectorAll('#pads .rlmG').forEach(fixBtn)},700);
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
  setInterval(place,600);setTimeout(()=>{place();loop()},1200)}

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
  setInterval(tick,250);setTimeout(tick,1300);addEventListener('resize',tick)}}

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
  body.twinOn #core>.songGem::after{content:'';display:none}
  body.twinOn #core>#monad>span,body.twinOn #core>#monad>b,body.twinOn #core>#monad>i{opacity:0!important}
  .twCap{display:none}
  body.twinOn .twCap{display:block;position:absolute;transform:translateX(-50%);top:calc(var(--dy,50%) + var(--dw,340px)*.36 + var(--tw,135px)/2 + 9px);z-index:5;pointer-events:none;white-space:nowrap;text-align:center;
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
    r.querySelectorAll('circle.gem').forEach(c=>c.remove());[[100,11.5],[188.5,100],[100,188.5],[11.5,100]].forEach(([x,y])=>{const c=document.createElementNS('http://www.w3.org/2000/svg','circle');c.setAttribute('class','gem');c.setAttribute('cx',x);c.setAttribute('cy',y);c.setAttribute('r','2.6');r.appendChild(c)});return r};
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
  setInterval(tick,300);setTimeout(tick,1300);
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
  setInterval(tick,250);setTimeout(tick,1300)}}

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
  setInterval(()=>{const core=$i('core');if(core&&b.parentNode!==core)core.appendChild(b);const r=wire();if(r&&!r._set){r._set=1;apply()}},400);
  window.SONGAB={get mode(){return mode},set:m=>{mode=m;paint();apply()},R:()=>R}}}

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
  setInterval(wire,500);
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
    setInterval(()=>{dials.forEach(d=>d._paint());const s=nd.querySelector('span');if(s&&s.textContent!==MODES[CHORDS.mode])s.textContent=MODES[CHORDS.mode]},500)};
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
   - the films are half-size copies (media/phone/, 640 wide; setFilm in index.html); the stone glow loop is off and the Proof's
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
  const off=()=>{if(window.POSSESS&&POSSESS.on){const b=document.getElementById('bPossess');if(b)b.click()}};setTimeout(off,1500);setInterval(off,4000)}}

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

/* ================= THE UNIVERSE ZIPPER =================
   Computers, on the Universe stone only. A port of THE PEARL's HEY GOD zipper (src/levels/04-hey-god/draw.js, eclZip and eclZipPull): a little
   solar system in a dark window. The pull is a silver moon with one sleepy eye; seven planets sleep in a row on the line, and each one the pull passes
   wakes and orbits it. Opened past half, the moon turns into a small gold sun with the triangle eye and the orbits wind into a galaxy, the planets
   becoming eyeballs drawn down its arms into the sun; zipped right shut, the sun goes black with two blue eyes. The planets swell with seven bands of
   what you hear. The real slider stays on top, invisible, so it works as before. No tooth clicks (nothing sharp). */
{if(!MOBILE){
  const cv=document.createElement('canvas');cv.id='uniZip';cv.setAttribute('aria-hidden','true');const z=cv.getContext('2d');
  const css=document.createElement('style');css.textContent='@media (min-width:1001px){body.uniZip #volBox{position:relative}body.uniZip #vol{width:216px!important;height:34px!important;opacity:0!important;position:relative;z-index:2;cursor:ew-resize}'+
    '#uniZip{position:absolute;pointer-events:none;z-index:1;display:none}body.uniZip #uniZip{display:block}}';document.head.appendChild(css);
  const clamp=(v,a,b)=>v<a?a:v>b?b:v,rand=(a,b)=>a+Math.random()*(b-a),RM=matchMedia('(prefers-reduced-motion: reduce)');
  const ECLR=[['#ffd2c4','#d0121f','#33030b'],['#fffaf0','#d8c6ae','#4f403c'],['#fff0b8','#e0aa3e','#4e2c06'],['#c4f1f0','#1c7f8e','#051f27'],['#f3c1e6','#7a2a66','#1c061e'],['#e6eef2','#8097a4','#18232a'],['#ffb08a','#b0421c','#1d0502']]
    .map(c=>c.map(h=>[parseInt(h.slice(1,3),16),parseInt(h.slice(3,5),16),parseInt(h.slice(5,7),16)]));
  const E={},Z={x:null,N:22},P={kick:0,b:[0,0,0,0,0,0,0]},eye={lx:0,ly:0};let an=null,fq=null;
  /* what you hear, in seven bands (one per planet) and a kick from the lows */
  const listen=()=>{if(!an&&typeof A!=='undefined'&&A.out&&A.ctx){an=A.ctx.createAnalyser();an.fftSize=1024;an.smoothingTimeConstant=.6;A.out.connect(an);fq=new Uint8Array(an.frequencyBinCount)}
    if(!an)return;an.getByteFrequencyData(fq);const bin=A.ctx.sampleRate/an.fftSize,band=(lo,hi)=>{let s=0,n=0;for(let i=Math.max(1,Math.floor(lo/bin));i<=Math.min(fq.length-1,Math.ceil(hi/bin));i++){s+=fq[i];n++}return n?s/n/255:0};
    const E7=[[40,90],[90,180],[180,360],[360,700],[700,1400],[1400,2800],[2800,6000]];E7.forEach((b,j)=>{const v=band(b[0],b[1]),x=Math.max(0,(v-.25)*2.2);P.b[j]+=(x-P.b[j])*.35});
    const k=Math.max(0,(band(40,140)-.35)*3);P.kick=Math.max(k,P.kick*.88)};
  function pull(s,o){const pr=8.5,tt=performance.now()/1000,sh=.5+.5*Math.sin(tt*2.6),fl=o.flare||0,bk=(o.black||0)*s;let q;
    if(s<.995){z.shadowColor=`rgba(226,234,255,${.85*(1-s)})`;z.shadowBlur=6+sh*5;
      q=z.createRadialGradient(-pr*.32,-pr*.36,pr*.06,0,0,pr);q.addColorStop(0,'#ffffff');q.addColorStop(.5,'#f2f1f6');q.addColorStop(.85,'#cdd0dd');q.addColorStop(1,'#8f95ab');z.fillStyle=q;z.beginPath();z.arc(0,0,pr,0,6.283);z.fill();z.shadowBlur=0;
      z.save();z.clip();for(const [a,b,d] of [[.32,.3,.24],[-.3,.44,.18],[.5,-.22,.15],[-.5,-.05,.12]]){q=z.createRadialGradient(a*pr,b*pr,0,a*pr,b*pr,d*pr);q.addColorStop(0,'rgba(110,116,142,.38)');q.addColorStop(.75,'rgba(110,116,142,.18)');q.addColorStop(1,'rgba(255,255,255,0)');z.fillStyle=q;z.beginPath();z.arc(a*pr,b*pr,d*pr,0,6.283);z.fill()}z.restore();
      z.strokeStyle='rgba(255,255,255,.9)';z.lineWidth=1;z.beginPath();z.arc(0,0,pr,0,6.283);z.stroke();
      {const ph=(tt*.11+.35)%1,op=ph<.14?Math.sin(ph/.14*3.1416):0,ew=pr*.6,eh=pr*.66*op;z.lineCap='round';
        if(op>.05){z.save();z.beginPath();z.moveTo(-ew,0);z.quadraticCurveTo(0,-eh,ew,0);z.quadraticCurveTo(0,eh,-ew,0);z.closePath();z.fillStyle='#07090e';z.fill();z.clip();
          const gx=Math.sin(tt*1.7)*pr*.16;z.fillStyle='#2f9aa0';z.beginPath();z.arc(gx,0,pr*.3,0,6.283);z.fill();z.fillStyle='#000';z.beginPath();z.ellipse(gx,0,pr*.07,pr*.26,0,0,6.283);z.fill();z.restore()}
        z.strokeStyle='rgba(52,56,84,.85)';z.lineWidth=.9;z.beginPath();z.moveTo(-ew,0);z.quadraticCurveTo(0,eh+pr*.2*(1-op),ew,0);z.stroke();if(op>.05){z.beginPath();z.moveTo(-ew,0);z.quadraticCurveTo(0,-eh,ew,0);z.stroke()}}}
    if(s>.005){const sr=pr*.94;z.globalAlpha=s*(1-bk*.55);
      z.strokeStyle=bk>.5?'rgba(255,246,236,.9)':'rgba(255,226,160,.9)';z.lineWidth=1;z.lineCap='round';z.beginPath();for(let i=0;i<12;i++){const a=i/12*6.283+tt*.25,L=sr*(i%2?1.32:1.56)*(.94+sh*.06)*(1+fl*.3);z.moveTo(Math.cos(a)*sr*1.1,Math.sin(a)*sr*1.1);z.lineTo(Math.cos(a)*L,Math.sin(a)*L)}z.stroke();
      z.globalAlpha=s;z.shadowColor='rgba(244,184,72,.9)';z.shadowBlur=(6+sh*6+fl*8)*(1-bk);
      q=z.createRadialGradient(-sr*.3,-sr*.34,sr*.06,0,0,sr);q.addColorStop(0,'#fffdf0');q.addColorStop(.42,'#ffe8aa');q.addColorStop(.8,'#e8aa3e');q.addColorStop(1,'#b0481a');z.fillStyle=q;z.beginPath();z.arc(0,0,sr,0,6.283);z.fill();z.shadowBlur=0;
      z.strokeStyle='rgba(255,246,236,.9)';z.lineWidth=.9;z.stroke();
      if(bk<.98){const A0=[-sr*.68,-sr*.42],B0=[sr*.68,-sr*.42],D0=[0,sr*.74],ix=clamp(eye.lx,-1,1)*sr*.13,iy=-sr*.1+clamp(eye.ly,-1,1)*sr*.08;z.globalAlpha=s*(1-bk);
        z.beginPath();z.moveTo(A0[0],A0[1]);z.quadraticCurveTo(0,A0[1]+sr*.07,B0[0],B0[1]);z.quadraticCurveTo(sr*.27,sr*.13,D0[0],D0[1]);z.quadraticCurveTo(-sr*.27,sr*.13,A0[0],A0[1]);z.closePath();
        q=z.createLinearGradient(0,A0[1],0,D0[1]);q.addColorStop(0,'#14606c');q.addColorStop(1,'#051820');z.fillStyle=q;z.fill();z.strokeStyle='#d98850';z.lineWidth=.9;z.lineJoin='round';z.stroke();
        z.fillStyle='#06141a';z.beginPath();z.arc(ix,iy,sr*.25,0,6.283);z.fill();z.strokeStyle='rgba(255,246,236,.9)';z.lineWidth=.6;z.stroke();
        z.fillStyle='#e0aa3e';z.beginPath();z.ellipse(ix,iy,sr*(.06+P.kick*.05+fl*.07),sr*.2,0,0,6.283);z.fill();z.fillStyle='#000';z.beginPath();z.ellipse(ix,iy,sr*(.035+P.kick*.04+fl*.06),sr*.17,0,0,6.283);z.fill()}
      if(bk>.01){z.globalAlpha=bk;z.fillStyle='#030103';z.beginPath();z.arc(0,0,sr,0,6.283);z.fill();z.strokeStyle='rgba(255,246,236,.95)';z.lineWidth=.9;z.stroke();
        z.shadowColor='rgba(90,170,255,1)';z.shadowBlur=5;z.fillStyle=`rgba(150,205,255,${(.75+.25*Math.sin(tt*7)).toFixed(2)})`;for(const sx of [-1,1]){z.beginPath();z.ellipse(sx*sr*.34,-sr*.06,sr*.17,sr*.07,sx*.25,0,6.283);z.fill()}z.shadowBlur=0}
      z.globalAlpha=1}
    const ha=(1-s*.8)*(1-bk);z.globalAlpha=ha;z.save();z.translate(-pr*.34,-pr*.4);z.rotate(-.6);z.fillStyle='rgba(255,255,255,.95)';z.beginPath();z.ellipse(0,0,pr*.3,pr*.15,0,0,6.283);z.fill();z.restore();z.globalAlpha=1}
  function draw(w,cy,pad,dt,vol){
    const tt=performance.now()/1000,x0=pad,x1=w-pad,px=clamp(Z.x,x0,x1),NP=7,slow=(RM.matches?.3:1)*.5/* half speed */,want=clamp((vol-.5)/.35,0,1),shut=vol<.02?1:0;
    E.zs=E.zs==null?want:E.zs+(want-E.zs)*Math.min(1,dt*1.4);const s=E.zs,sm=s*s*(3-2*s);
    E.zq=(E.zq||0)+(shut-(E.zq||0))*Math.min(1,dt*3);E.zf=(E.zf||0)*Math.pow(.03,dt);
    E.za=((E.za||0)+dt*slow*(1.1+P.kick*1.2))%6283.2;const za=E.za,K=3.3,Amax=Math.max(px-x0,1),pmax=Math.max(2,x1+3-px),va=sm*clamp((Amax-6)/24,0,1);
    const geo=(aph,phi)=>{const peri=Math.min(clamp(aph*.22,1,11),pmax),Aa=(aph+peri)/2,b=clamp(1.5+aph*.14,1.5,13),ex=px-(aph-peri)/2;return [ex+Aa*Math.cos(phi),cy+b*Math.sin(phi),Aa,b,ex]};
    const cap=()=>{z.beginPath();z.roundRect(2,cy-17,w-4,34,17)};
    z.save();cap();{const bg=z.createLinearGradient(0,cy-17,0,cy+17);bg.addColorStop(0,'rgba(12,9,24,.92)');bg.addColorStop(.5,'rgba(4,3,10,.94)');bg.addColorStop(1,'rgba(18,11,6,.92)');z.fillStyle=bg}z.fill();z.clip();
    z.lineCap='round';z.lineWidth=1;for(let i=0;i<26;i++){const h1=Math.sin(i*127.1)*43758.5453,h2=Math.sin(i*311.7)*43758.5453,tw=.25+.75*Math.abs(Math.sin(tt*.5*(.6+(i%5)*.3)+i)),sx=2+(h1-Math.floor(h1))*(w-4),sy=cy-15+(h2-Math.floor(h2))*30,c=`rgba(255,244,220,${(.5*tw).toFixed(2)})`;
      if(va>.05&&sx<px+12){const dx=sx-px,dy=(sy-cy)*4,dl=Math.hypot(dx,dy)||1,L=(2+5*va)*clamp(40/dl,.4,1.6);z.strokeStyle=c;z.beginPath();z.moveTo(sx,sy);z.lineTo(sx+dy/dl*L,sy-dx/dl*L*.3);z.stroke()}else{z.fillStyle=c;z.fillRect(sx,sy,1,1)}}
    z.strokeStyle='rgba(206,154,58,.5)';z.lineWidth=1;z.beginPath();z.moveTo(Math.min(x1+4,px+8),cy);z.lineTo(x1+4,cy);z.stroke();
    {const step=(x1-x0)/Z.N;for(let i=0;i<=Z.N;i++){const x=x0+i*step;if(x<=px+7)continue;z.fillStyle=i%2?'#a2742a':'#ecc468';z.beginPath();z.arc(x,cy,1.1,0,6.283);z.fill()}}
    if(va>.01){const q=z.createRadialGradient(px,cy,0,px,cy,30);q.addColorStop(0,`rgba(244,184,72,${((.2+P.kick*.22+E.zf*.3)*va).toFixed(3)})`);q.addColorStop(1,'rgba(244,184,72,0)');z.fillStyle=q;z.fillRect(px-30,cy-17,60,34);
      const C=['244,196,104','120,222,214','226,120,60','242,228,211','255,240,214','190,90,150'];
      for(let m=0;m<6;m++)for(let band=0;band<3;band++){z.beginPath();for(let q2=band*12;q2<=band*12+12;q2++){const rho=1-q2/36*.96,o=geo(Math.max(2,rho*Amax),za+m*1.0472+K*Math.log(rho));q2===band*12?z.moveTo(o[0],o[1]):z.lineTo(o[0],o[1])}
        z.strokeStyle=`rgba(${C[m]},${((m%2?.5:.95)*[.34,.62,1][band]*va).toFixed(3)})`;z.lineWidth=(m%2?.7:1.2)*[.8,1.1,1.5][band];z.stroke()}}
    const PR=[2.2,1.7,2.8,2,2.5,1.7,2.1],front=[],zr=(E.zr||(E.zr=[])),sp=(E.zp||(E.zp=[]));
    const body=(x,y,r,ci,a,e)=>{if(a<.02||r<.3)return;const [L,B,D]=ECLR[ci];
      if(e<.98){const q=z.createRadialGradient(x-r*.35,y-r*.4,r*.1,x,y,r);z.globalAlpha=a*(1-e);q.addColorStop(0,`rgb(${L})`);q.addColorStop(.55,`rgb(${B})`);q.addColorStop(1,`rgb(${D})`);z.fillStyle=q;z.beginPath();z.arc(x,y,r,0,6.283);z.fill();
        if(ci===2){z.strokeStyle='rgba(242,228,211,.85)';z.lineWidth=.7;z.beginPath();z.ellipse(x,y,r*1.9,r*.5,-.35,0,6.283);z.stroke()}}
      if(e>.02){const R=r*1.3,dx=px-x,dy=cy-y,dl=Math.hypot(dx,dy)||1,ox=dx/dl*R*.3,oy=dy/dl*R*.3,q=z.createRadialGradient(x-R*.3,y-R*.35,R*.1,x,y,R);z.globalAlpha=a*e;q.addColorStop(0,'#ffffff');q.addColorStop(.7,'#e6ded2');q.addColorStop(1,'#8a7466');z.fillStyle=q;z.beginPath();z.arc(x,y,R,0,6.283);z.fill();
        z.fillStyle=`rgb(${B})`;z.beginPath();z.arc(x+ox,y+oy,R*.58,0,6.283);z.fill();z.fillStyle='#000';z.beginPath();z.arc(x+ox*1.25,y+oy*1.25,R*.28,0,6.283);z.fill()}
      z.globalAlpha=1};
    for(let j=0;j<NP;j++){const X=x0+(j+.4)/NP*(x1-x0),aph=px-X,k=clamp((aph-12)/9,0,1),pk=P.b[j],ci=(j+2)%7,r=PR[j]*(1+Math.min(1,pk)*.5);
      if(k<=0){body(X,cy,r,ci,.7,0);zr[j]=null;continue}
      const o=geo(aph,j*2.4+tt*slow*2.2/Math.sqrt(.6+aph/14));
      if(sm<.99){z.strokeStyle=`rgba(214,170,84,${(.42*k*(1-sm)).toFixed(3)})`;z.lineWidth=.7;z.beginPath();z.ellipse(o[4],cy,o[2],o[3],0,0,6.283);z.stroke()}
      const rho=1-((tt*slow*.11+j/NP)%1),arm=za+(j%3)*2.0944,v=geo(Math.max(2,rho*Amax),arm+K*Math.log(Math.max(.04,rho))),fv=clamp(rho/.15,0,1)*clamp((1-rho)/.08,0,1);
      if(sm>.6&&k>.5&&zr[j]!=null&&rho>zr[j]+.5){E.zf=1;const B=ECLR[ci][1];for(let n=RM.matches?2:6;n--;){const a=Math.random()*6.283,v2=rand(22,70);sp.push({x:px,y:cy,vx:Math.cos(a)*v2,vy:Math.sin(a)*v2,t:0,life:rand(.45,1),c:n%2?B:[255,236,190]})}if(sp.length>40)sp.splice(0,sp.length-40)}zr[j]=rho;
      const ax=o[0]+(v[0]-o[0])*sm,ay=o[1]+(v[1]-o[1])*sm,x=X+(ax-X)*k,y=cy+(ay-cy)*k,a=(1+(fv-1)*sm)*(.6+.4*k),rr=r*(1+(.5+.5*rho-1)*sm);
      if(sm>.05){const t2=geo(Math.max(2,Math.min(1,rho+.08)*Amax),arm+K*Math.log(Math.min(1,rho+.08)));z.strokeStyle=`rgba(${ECLR[ci][1]},${(.6*sm*fv*k).toFixed(3)})`;z.lineWidth=Math.max(.6,rr*.8);z.beginPath();z.moveTo(x,y);z.lineTo(x+(t2[0]-v[0])*k,y+(t2[1]-v[1])*k);z.stroke()}
      if(y>cy)front.push([x,y,rr,ci,a,sm]);else body(x,y,rr,ci,a,sm)}
    z.restore();cap();z.strokeStyle='rgba(176,126,42,.85)';z.lineWidth=1;z.stroke();
    z.save();z.translate(Z.x,cy);pull(s,{flare:E.zf,black:E.zq});z.restore();
    for(const f of front)body(f[0],f[1],f[2],f[3],f[4],f[5]);
    /* the sparks a swallowed planet spits stay inside the window here */
    z.save();cap();z.clip();z.globalCompositeOperation='lighter';for(let i=sp.length-1;i>=0;i--){const q=sp[i];q.t+=dt;if(q.t>=q.life){sp.splice(i,1);continue}q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=1-dt*1.8;q.vy*=1-dt*1.8;const a=1-q.t/q.life;z.fillStyle=`rgba(${q.c},${(a*a).toFixed(3)})`;z.beginPath();z.arc(q.x,q.y,.6+a*1.1,0,6.283);z.fill()}z.restore()}
  /* BLACK MAGIC'S ZIPPER:
     an altar in the dark: six black candles of different heights in a bed of violet flowers. Each candle the pull passes lights with a
     purple flame that sways and leaps with its own band of the sound, throwing violet light on the dark; the flowers round it open as it
     lights and close as it dies. Loud, the flames throw up violet sparks. Zipped shut the candles go out one after another, each with a
     curl of violet smoke. The pull is an obsidian orb with a violet triangle. */
  const CN={L:[0,0,0,0,0,0],smoke:[],sp:[],H:[13,8,15.5,9.5,14,10.5],fl:null};
  function candles(w,cy,pad,dt,vol){
    const tt=performance.now()/1000,x0=pad,x1=w-pad,px=clamp(Z.x,x0,x1),base=cy+12.5,slow=RM.matches?.4:1;
    const cap=()=>{z.beginPath();z.roundRect(2,cy-17,w-4,34,17)};
    const CX=j=>x0+(j+.5)/6*(x1-x0);
    if(!CN.fl||CN.fw!==Math.round(w)){CN.fw=Math.round(w);CN.fl=[];
      for(let j=0;j<6;j++)for(let n=0;n<5;n++){const off=(n-2)*rand(3.4,4.4)+rand(-1,1);if(Math.abs(off)<2.6)continue;
        CN.fl.push({j,x:CX(j)+off,y:base-rand(.5,3.2),r:rand(2,3.1),rot:rand(0,1.2),ph:rand(0,6.28),hue:rand(0,1),o:0})}
      for(let k=0;k<7;k++){const x=x0+(x1-x0)*k/6;CN.fl.push({j:Math.max(0,Math.min(5,Math.round((x-x0)/(x1-x0)*6-.5))),x:x+rand(-1.5,1.5),y:base-rand(0,1.5),r:rand(1.8,2.5),rot:rand(0,1.2),ph:rand(0,6.28),hue:rand(0,1),o:0})}}
    z.save();cap();{const bg=z.createLinearGradient(0,cy-17,0,cy+17);bg.addColorStop(0,'rgba(5,2,9,.96)');bg.addColorStop(.65,'rgba(12,4,20,.96)');bg.addColorStop(1,'rgba(30,8,44,.96)');z.fillStyle=bg}z.fill();z.clip();
    const lit=CN.L.reduce((a,b)=>a+b,0)/6;
    /* the violet light the lit candles throw on the dark */
    for(let j=0;j<6;j++){const X=CX(j),Lj=CN.L[j];if(Lj<.02)continue;const pk=P.b[j]||0,R=24+10*pk,g=z.createRadialGradient(X,base-CN.H[j]-5,0,X,base-CN.H[j]-5,R);
      g.addColorStop(0,`rgba(190,90,255,${((.26+.12*pk)*Lj).toFixed(3)})`);g.addColorStop(.5,`rgba(110,30,180,${(.1*Lj).toFixed(3)})`);g.addColorStop(1,'rgba(60,0,90,0)');z.fillStyle=g;z.fillRect(X-R,cy-17,R*2,34)}
    /* the altar edge */
    z.fillStyle=`rgba(${Math.round(60+90*lit)},${Math.round(20+30*lit)},${Math.round(90+110*lit)},.6)`;z.fillRect(2,base,w-4,.9);
    /* still zipped: dark violet beads on the line to the right of the pull */
    {const step=(x1-x0)/Z.N;for(let i=0;i<=Z.N;i++){const x=x0+i*step;if(x<=px+7)continue;z.fillStyle=i%2?'#2a0c3e':'#5a1c80';z.beginPath();z.arc(x,cy,1.05,0,6.283);z.fill()}}
    /* the candles */
    for(let j=0;j<6;j++){const X=CX(j),H=CN.H[j],top=base-H,want=(vol>.02&&px>X+5)?1:0,was=CN.L[j];
      CN.L[j]+=(want-was)*Math.min(1,dt*(want?3.5:7));const Lj=CN.L[j];
      if(was>.5&&Lj<=.5)for(let n=0;n<(RM.matches?3:10);n++)CN.smoke.push({x:X,y:top-1,vx:rand(-2,2),vy:rand(-8,-4),t:-n*.07,life:rand(1.6,2.8),ph:rand(0,6.28)});
      /* black wax with a violet sheen on the side toward the light, a lit rim and long drips */
      const wx=4.2,g=z.createLinearGradient(X-wx/2,0,X+wx/2,0);g.addColorStop(0,`rgb(${Math.round(50+60*Lj)},${Math.round(36+20*Lj)},${Math.round(64+80*Lj)})`);g.addColorStop(.32,'#16101c');g.addColorStop(1,'#040306');
      z.fillStyle=g;z.beginPath();z.roundRect(X-wx/2,top,wx,H,[1.5,1.5,0,0]);z.fill();
      z.strokeStyle=`rgba(${Math.round(120+110*Lj)},${Math.round(80+60*Lj)},${Math.round(150+100*Lj)},.75)`;z.lineWidth=.6;z.beginPath();z.moveTo(X-wx/2+.3,top+.4);z.lineTo(X+wx/2-.3,top+.4);z.stroke();
      z.fillStyle='#08060b';for(const [dx,dl] of [[.3,2.4+(j%3)],[-.25,1.4+(j%2)*2.2]]){z.beginPath();z.ellipse(X+wx*dx,top+dl*.5+.6,.6,dl*.55,0,0,6.283);z.fill()}
      /* the wick, and an ember for a moment after it goes out */
      z.strokeStyle='#100a12';z.lineWidth=.6;z.beginPath();z.moveTo(X,top);z.lineTo(X+.3,top-1.6);z.stroke();
      if(Lj<.5&&Lj>.02){z.fillStyle=`rgba(210,90,255,${(Lj*1.6).toFixed(3)})`;z.beginPath();z.arc(X+.3,top-1.6,.5,0,6.283);z.fill()}
      if(Lj>.05){/* the flame: a tall purple teardrop, deep violet at the edge, magenta and lilac inside, a pale lavender heart */
        const pk=P.b[j]||0,fl=.86+.14*Math.sin(tt*slow*11+j*2.1)+.07*Math.sin(tt*slow*23+j),fh=(6.6+pk*4.2)*fl*Lj,sw=Math.sin(tt*slow*2.3+j*1.3)*.9*Lj,fx=X+.3,fy=top-1.4;
        let q=z.createRadialGradient(fx,fy-fh*.45,0,fx,fy-fh*.45,fh*1.7);q.addColorStop(0,`rgba(200,110,255,${(.42*Lj).toFixed(3)})`);q.addColorStop(1,'rgba(120,20,200,0)');z.fillStyle=q;z.beginPath();z.arc(fx,fy-fh*.45,fh*1.7,0,6.283);z.fill();
        const tear=(sc)=>{const hw=1.65*sc*Lj,hh=fh*sc;z.beginPath();z.moveTo(fx+sw*sc,fy-hh);z.quadraticCurveTo(fx+hw*1.25,fy-hh*.35,fx+hw*.8,fy-hh*.05);z.quadraticCurveTo(fx,fy+hh*.12,fx-hw*.8,fy-hh*.05);z.quadraticCurveTo(fx-hw*1.25,fy-hh*.35,fx+sw*sc,fy-hh);z.closePath()};
        let fg=z.createLinearGradient(0,fy-fh,0,fy);fg.addColorStop(0,`rgba(90,20,170,${(.85*Lj).toFixed(3)})`);fg.addColorStop(.45,`rgba(190,60,240,${(.95*Lj).toFixed(3)})`);fg.addColorStop(1,`rgba(240,120,255,${Lj.toFixed(3)})`);z.fillStyle=fg;tear(1);z.fill();
        fg=z.createLinearGradient(0,fy-fh*.6,0,fy);fg.addColorStop(0,`rgba(220,170,255,${(.6*Lj).toFixed(3)})`);fg.addColorStop(1,`rgba(248,236,255,${(.92*Lj).toFixed(3)})`);z.fillStyle=fg;tear(.48);z.fill();
        z.fillStyle=`rgba(40,10,80,${(.6*Lj).toFixed(3)})`;z.beginPath();z.ellipse(fx,fy-.3,.75,.55,0,0,6.283);z.fill();
        /* loud: violet sparks thrown up from the flame */
        if(!document.hidden&&Math.random()<dt*(1+22*pk*pk)*Lj)CN.sp.push({x:fx+sw,y:fy-fh*.8,vx:rand(-4,4),vy:rand(-16,-8),t:0,life:rand(.5,1.1)})}}
    /* the flowers: violet blooms in the altar's bed; each opens with the candle it grows by, sways, and swells a little with the sound */
    for(const f of CN.fl){const Lj=CN.L[f.j];f.o+=((.15+.85*Lj)-f.o)*Math.min(1,dt*(Lj>f.o?1.8:1.2));const o=f.o,pk=P.b[f.j]||0,r=f.r*(.55+.45*o)*(1+.08*pk*o),sw=Math.sin(tt*slow*.9+f.ph)*.6;
      z.save();z.translate(f.x+sw*.4,f.y);
      z.strokeStyle='rgba(30,60,36,.9)';z.lineWidth=.5;z.beginPath();z.moveTo(0,base-f.y+.5);z.quadraticCurveTo(sw*.6,(base-f.y)*.4,0,0);z.stroke();
      z.fillStyle='rgba(26,54,32,.85)';z.beginPath();z.ellipse(-1.3,(base-f.y)*.6,1.4,.55,-.5,0,6.283);z.fill();
      z.rotate(f.rot+sw*.08);
      if(o<.3){const k=o/.3;z.fillStyle=`rgb(${Math.round(70+40*k)},${Math.round(20+16*k)},${Math.round(110+40*k)})`;z.beginPath();z.ellipse(0,-.4,r*.35,r*.6,0,0,6.283);z.fill()}
      else{const c1=f.hue<.5?[150,60,230]:[120,40,200],c2=f.hue<.5?[60,10,110]:[46,8,92],lit2=.6+.4*Lj;
        for(let p=0;p<5;p++){const a=p/5*6.283-1.571;z.save();z.rotate(a);const pg=z.createLinearGradient(0,0,0,-r);pg.addColorStop(0,`rgb(${c2.join(',')})`);
          pg.addColorStop(1,`rgb(${c1.map(v=>Math.round(v*lit2)).join(',')})`);z.fillStyle=pg;z.beginPath();z.moveTo(0,0);z.bezierCurveTo(r*.55,-r*.3,r*.48,-r*1.02,0,-r);
          z.bezierCurveTo(-r*.48,-r*1.02,-r*.55,-r*.3,0,0);z.fill();z.strokeStyle=`rgba(30,0,60,${(.5*o).toFixed(2)})`;z.lineWidth=.25;z.beginPath();z.moveTo(0,-r*.15);z.lineTo(0,-r*.75);z.stroke();z.restore()}
        z.fillStyle=`rgba(235,200,255,${(.75*o).toFixed(2)})`;z.beginPath();z.arc(0,0,r*.2,0,6.283);z.fill();z.fillStyle=`rgba(255,220,120,${(.5*o).toFixed(2)})`;z.beginPath();z.arc(0,0,r*.09,0,6.283);z.fill()}
      z.restore()}
    /* the sparks */
    z.globalCompositeOperation='lighter';
    for(let i=CN.sp.length-1;i>=0;i--){const m=CN.sp[i];m.t+=dt;if(m.t>m.life){CN.sp.splice(i,1);continue}m.x+=(m.vx+Math.sin(m.t*9)*2)*dt;m.y+=m.vy*dt;m.vy+=6*dt;const k=m.t/m.life;
      z.fillStyle=`rgba(${Math.round(220-60*k)},${Math.round(140-90*k)},255,${(.9*(1-k)).toFixed(3)})`;z.beginPath();z.arc(m.x,m.y,.55,0,6.283);z.fill()}
    z.globalCompositeOperation='source-over';if(CN.sp.length>90)CN.sp.splice(0,CN.sp.length-90);
    /* the smoke of a candle put out: a soft violet-grey curl that rises, widens and fades */
    for(let i=CN.smoke.length-1;i>=0;i--){const m=CN.smoke[i];m.t+=dt;if(m.t<0)continue;if(m.t>=m.life){CN.smoke.splice(i,1);continue}const k=m.t/m.life;m.x+=(m.vx+Math.sin(m.t*3+m.ph)*3)*dt;m.y+=m.vy*dt;
      z.fillStyle=`rgba(170,150,195,${(.55*(1-k)*Math.min(1,m.t*6)).toFixed(3)})`;z.beginPath();z.arc(m.x,m.y,.8+k*3.4,0,6.283);z.fill()}
    if(CN.smoke.length>80)CN.smoke.splice(0,CN.smoke.length-80);
    z.restore();cap();z.strokeStyle=`rgba(${Math.round(90+80*lit)},${Math.round(30+30*lit)},${Math.round(130+90*lit)},.85)`;z.lineWidth=1;z.stroke();
    /* the pull: an obsidian orb with a thin violet rim and a violet triangle, point down; it glows as the candles light */
    z.save();z.translate(Z.x,cy);const pr=8.5;z.shadowColor=`rgba(170,60,255,${(.4+.5*lit).toFixed(2)})`;z.shadowBlur=5+7*lit;
    let q=z.createRadialGradient(-pr*.32,-pr*.36,pr*.05,0,0,pr);q.addColorStop(0,'#3a3446');q.addColorStop(.5,'#0d0a12');q.addColorStop(1,'#000');z.fillStyle=q;z.beginPath();z.arc(0,0,pr,0,6.283);z.fill();z.shadowBlur=0;
    z.strokeStyle='rgba(150,60,220,.9)';z.lineWidth=.9;z.stroke();
    z.strokeStyle=`rgba(${Math.round(150+80*lit)},${Math.round(60+60*lit)},255,.95)`;z.lineWidth=.9;z.lineJoin='round';z.beginPath();z.moveTo(-pr*.55,-pr*.32);z.lineTo(pr*.55,-pr*.32);z.lineTo(0,pr*.6);z.closePath();z.stroke();
    z.fillStyle=`rgba(${Math.round(200+55*lit)},${Math.round(120+80*lit)},255,${(.5+.5*lit).toFixed(2)})`;z.beginPath();z.arc(0,-pr*.05,pr*.11,0,6.283);z.fill();
    z.save();z.translate(-pr*.36,-pr*.42);z.rotate(-.6);z.fillStyle='rgba(255,255,255,.35)';z.beginPath();z.ellipse(0,0,pr*.26,pr*.11,0,0,6.283);z.fill();z.restore();z.restore()}
  /* BLOOD'S ZIPPER:
     the pull is the moon, crossing a night sky full of twinkling stars. Turned up, it warms from silver to blood red, the sky and the stars near it
     redden, and it bleeds: drops swell on its lower edge, let go and run down, more of them the louder it is. Zipped shut it goes dark, eclipsed. */
  const BM={drops:[],red:0,dark:0};
  function bloodMoon(w,cy,pad,dt,vol){
    const tt=performance.now()/1000,x0=pad,x1=w-pad,px=clamp(Z.x,x0,x1),slow=RM.matches?.35:1;
    BM.red+=(clamp((vol-.3)/.55,0,1)-BM.red)*Math.min(1,dt*2);BM.dark+=((vol<.02?1:0)-BM.dark)*Math.min(1,dt*3);const R=BM.red,dk=BM.dark,pr=8.5;
    const cap=()=>{z.beginPath();z.roundRect(2,cy-17,w-4,34,17)};
    z.save();cap();{const bg=z.createLinearGradient(0,cy-17,0,cy+17);bg.addColorStop(0,`rgb(${Math.round(6+22*R)},${Math.round(8-2*R)},${Math.round(22-10*R)})`);bg.addColorStop(1,`rgb(${Math.round(2+30*R)},${Math.round(3)},${Math.round(10-4*R)})`);z.fillStyle=bg}z.fill();z.clip();
    /* the haze of the sky, and the moon's own light on it */
    {const g=z.createRadialGradient(px,cy,0,px,cy,46);g.addColorStop(0,`rgba(${Math.round(200+55*R)},${Math.round(210-170*R)},${Math.round(235-200*R)},${(.22*(1-dk)).toFixed(3)})`);g.addColorStop(1,'rgba(0,0,0,0)');z.fillStyle=g;z.fillRect(px-46,cy-17,92,34)}
    /* the stars: each twinkles on its own, slowly; near the moon they take its red */
    for(let i=0;i<46;i++){const h1=Math.sin(i*91.7)*43758.5453,h2=Math.sin(i*277.3)*43758.5453,h3=Math.sin(i*19.1)*43758.5453,sx=3+(h1-Math.floor(h1))*(w-6),sy=cy-15+(h2-Math.floor(h2))*30,big=(h3-Math.floor(h3))>.84;
      const tw=.2+.8*Math.pow(Math.abs(Math.sin(tt*slow*(.35+(i%7)*.12)+i*1.7)),2),near=Math.max(0,1-Math.abs(sx-px)/40)*R,a=tw*(big?.95:.6)*(1-dk*.5);
      z.fillStyle=`rgba(255,${Math.round(244-200*near)},${Math.round(232-200*near)},${a.toFixed(3)})`;
      if(big){z.fillRect(sx-.5,sy-.5,1.2,1.2);z.globalAlpha=a*.5;z.fillRect(sx-1.6,sy-.15,3.4,.4);z.fillRect(sx-.15,sy-1.6,.4,3.4);z.globalAlpha=1}else z.fillRect(sx,sy,.9,.9)}
    /* still zipped: a faint silver line ahead of the moon */
    z.strokeStyle='rgba(190,196,220,.22)';z.lineWidth=.6;z.beginPath();z.moveTo(Math.min(x1+4,px+pr+2),cy);z.lineTo(x1+4,cy);z.stroke();
    /* the blood: a bead swells on the moon's lower edge, lets go and runs down, thinning, and soaks away */
    if(R>.08&&dk<.5&&Math.random()<dt*(R*R*8)){const a=Math.PI*(.25+Math.random()*.5);BM.drops.push({x:px+Math.cos(a)*pr*.92,y0:cy+Math.sin(a)*pr*.92,y:cy+Math.sin(a)*pr*.92,dx:Math.cos(a)*pr*.92,vy:0,r:.3,Rm:rand(1.4,2.5),hang:rand(.3,.8),t:0,reach:rand(14,24)})}
    for(let i=BM.drops.length-1;i>=0;i--){const b=BM.drops[i];b.t+=dt;if(b.t<b.hang){b.r=Math.min(b.Rm,b.r+dt*b.Rm/b.hang);b.x=px+b.dx;b.y=b.y0+b.r*.5}else{b.vy=Math.min(40,b.vy+60*dt);b.y+=b.vy*dt}
      const f=clamp((b.y-b.y0)/b.reach,0,1);if(f>=1||b.t>6){BM.drops.splice(i,1);continue}const fa=(f<.5?1:1-(f-.5)/.5),rr=b.r*(1-.5*f),y1=Math.max(b.y0,b.y-b.reach*.6);
      if(b.y-y1>1){const g=z.createLinearGradient(0,y1,0,b.y);g.addColorStop(0,'rgba(120,0,8,0)');g.addColorStop(1,`rgba(170,6,18,${(.75*fa).toFixed(3)})`);z.strokeStyle=g;z.lineWidth=Math.max(.5,rr*.8);z.lineCap='round';z.beginPath();z.moveTo(b.x,y1);z.lineTo(b.x,b.y);z.stroke()}
      z.fillStyle=`rgba(${Math.round(150+40*fa)},6,18,${fa.toFixed(3)})`;z.beginPath();z.moveTo(b.x,b.y-rr*1.8);z.quadraticCurveTo(b.x+rr*1.1,b.y-rr*.3,b.x+rr,b.y);z.arc(b.x,b.y,rr,0,Math.PI);z.quadraticCurveTo(b.x-rr*1.1,b.y-rr*.3,b.x,b.y-rr*1.8);z.fill();
      z.fillStyle=`rgba(255,190,190,${(.5*fa).toFixed(3)})`;z.beginPath();z.arc(b.x-rr*.3,b.y-rr*.15,Math.max(.25,rr*.25),0,6.283);z.fill()}
    if(BM.drops.length>40)BM.drops.splice(0,BM.drops.length-40);
    z.restore();cap();z.strokeStyle=`rgba(${Math.round(120+80*R)},${Math.round(130-110*R)},${Math.round(160-130*R)},.75)`;z.lineWidth=1;z.stroke();
    /* the moon: silver turning to blood, with soft craters, a glow that reddens, and dark when shut */
    z.save();z.translate(Z.x,cy);const mix=(a,b)=>a.map((v,i)=>Math.round(v+(b[i]-v)*R));
    const c0=mix([255,255,255],[255,110,96]),c1=mix([238,238,244],[196,14,22]),c2=mix([196,200,214],[118,4,12]),c3=mix([134,140,160],[44,0,4]);
    z.shadowColor=`rgba(${mix([226,234,255],[230,20,30]).join(',')},${(.85*(1-dk)).toFixed(2)})`;z.shadowBlur=(7+5*R+Math.sin(tt*2.2)*2)*(1-dk);
    let q=z.createRadialGradient(-pr*.32,-pr*.36,pr*.06,0,0,pr);q.addColorStop(0,`rgb(${c0})`);q.addColorStop(.5,`rgb(${c1})`);q.addColorStop(.85,`rgb(${c2})`);q.addColorStop(1,`rgb(${c3})`);z.fillStyle=q;z.beginPath();z.arc(0,0,pr,0,6.283);z.fill();z.shadowBlur=0;
    z.save();z.clip();for(const [a,b,d] of [[.32,.3,.24],[-.3,.44,.18],[.5,-.22,.15],[-.5,-.05,.12],[.05,-.5,.1]]){q=z.createRadialGradient(a*pr,b*pr,0,a*pr,b*pr,d*pr);q.addColorStop(0,`rgba(${mix([110,116,142],[70,0,6]).join(',')},.42)`);q.addColorStop(1,'rgba(0,0,0,0)');z.fillStyle=q;z.beginPath();z.arc(a*pr,b*pr,d*pr,0,6.283);z.fill()}
      if(dk>.01){z.fillStyle=`rgba(4,3,8,${(.82*dk).toFixed(3)})`;z.beginPath();z.arc(-pr*.25*(1-dk),0,pr*1.02,0,6.283);z.fill()}z.restore();
    z.strokeStyle=`rgba(${mix([255,255,255],[255,120,110]).join(',')},${(.8*(1-dk*.6)).toFixed(2)})`;z.lineWidth=.9;z.beginPath();z.arc(0,0,pr,0,6.283);z.stroke();
    z.globalAlpha=1-dk*.8;z.save();z.translate(-pr*.34,-pr*.4);z.rotate(-.6);z.fillStyle='rgba(255,255,255,.8)';z.beginPath();z.ellipse(0,0,pr*.28,pr*.13,0,0,6.283);z.fill();z.restore();z.globalAlpha=1;
    z.restore()}
  /* LUXURIA'S ZIPPER:
     the track is skin by candlelight, warmer and flushed the louder it is; the pull is four lacquered nails on their fingertips. Where they pass
     they leave four scratches: pale first, then rising pink-red like a real mark, then fading back into the skin over about four seconds. */
  const NL={pts:[],dir:1,last:null,flush:0};
  function nails(w,cy,pad,dt,vol){
    const tt=performance.now()/1000,px=Z.x,LIFE=4.2,OY=[-7.6,-2.6,2.4,7.4],ST=[-1.6,1.4,2.2,-.8];
    NL.flush+=(vol-NL.flush)*Math.min(1,dt*1.5);const F=NL.flush;
    if(NL.last==null)NL.last=px;const mv=px-NL.last;if(Math.abs(mv)>.05)NL.dir+=((mv>0?1:-1)-NL.dir)*Math.min(1,dt*10);
    if(Math.abs(mv)>.35){const n=Math.ceil(Math.abs(mv)/1.5);for(let i=1;i<=n;i++)NL.pts.push({x:NL.last+mv*i/n,t:tt,p:Math.min(1,Math.abs(mv)/3)})}NL.last=px;
    while(NL.pts.length&&tt-NL.pts[0].t>LIFE)NL.pts.shift();if(NL.pts.length>900)NL.pts.splice(0,NL.pts.length-900);
    const cap=()=>{z.beginPath();z.roundRect(2,cy-17,w-4,34,17)};
    z.save();cap();
    {const g=z.createLinearGradient(0,cy-17,0,cy+17),m=(a,b)=>Math.round(a+(b-a)*F);
      g.addColorStop(0,`rgb(${m(150,176)},${m(98,84)},${m(88,80)})`);g.addColorStop(.45,`rgb(${m(128,156)},${m(80,64)},${m(72,62)})`);g.addColorStop(1,`rgb(${m(74,96)},${m(42,30)},${m(40,34)})`);z.fillStyle=g}z.fill();z.clip();
    /* candlelight on the skin: a soft sheen along the top that sways a little, and a blush that gathers round the hand when it is loud */
    {const sx=w*(.3+.15*Math.sin(tt*.35)),g=z.createRadialGradient(sx,cy-9,0,sx,cy-9,w*.55);g.addColorStop(0,'rgba(255,214,190,.16)');g.addColorStop(1,'rgba(255,214,190,0)');z.fillStyle=g;z.fillRect(0,cy-17,w,34)}
    {const g=z.createRadialGradient(px,cy,0,px,cy,40+30*F);g.addColorStop(0,`rgba(214,40,60,${(.08+.22*F).toFixed(3)})`);g.addColorStop(1,'rgba(214,40,60,0)');z.fillStyle=g;z.fillRect(0,cy-17,w,34)}
    /* the fine grain of skin */
    z.fillStyle='rgba(60,24,22,.12)';for(let i=0;i<120;i++){const h1=Math.sin(i*12.9898)*43758.5453,h2=Math.sin(i*78.233)*43758.5453;z.fillRect(3+(h1-Math.floor(h1))*(w-6),cy-16+(h2-Math.floor(h2))*32,.6,.6)}
    /* the scratches: drawn as runs of points of the same age, each nail its own slightly wandering line */
    z.lineCap='round';z.lineJoin='round';
    for(let j=0;j<4;j++){const P=NL.pts;let i=0;
      while(i<P.length-1){const a0=tt-P[i].t,f=a0<.3?a0/.3:1-(a0-.3)/(LIFE-.3);let k2=i+1;
        while(k2<P.length-1&&Math.abs(P[k2].t-P[i].t)<.12&&Math.abs(P[k2].x-P[k2-1].x)<4)k2++;
        const y=x=>cy+OY[j]+Math.sin(x*.07+j*1.9)*.9+Math.sin(x*.23+j)*.35;
        const path=()=>{z.beginPath();z.moveTo(P[i].x,y(P[i].x));for(let q=i+1;q<=k2;q++)z.lineTo(P[q].x,y(P[q].x))};
        const fr=Math.max(0,1-a0/.35),rise=clamp(a0/.6,0,1),ff=Math.max(0,f)*(.55+.45*P[i].p);
        if(ff>.01){path();z.strokeStyle=`rgba(232,96,104,${(.32*ff*rise).toFixed(3)})`;z.lineWidth=2.6;z.stroke();
          path();z.strokeStyle=`rgba(${Math.round(150+60*fr)},${Math.round(22+190*fr)},${Math.round(40+180*fr)},${(.75*ff).toFixed(3)})`;z.lineWidth=.75;z.stroke()}
        i=k2}}
    z.restore();cap();z.strokeStyle=`rgba(${Math.round(120+60*F)},${Math.round(52-20*F)},${Math.round(58-20*F)},.8)`;z.lineWidth=1;z.stroke();
    /* the hand: four fingertips, each with an almond nail in deep red lacquer and a wet highlight, pointing the way it moves */
    const dr=NL.dir>=0?1:-1;z.save();z.translate(px,0);z.scale(dr,1);
    for(let j=0;j<4;j++){const x=ST[j],y=cy+OY[j];
      z.save();z.translate(x,y);z.rotate(.08*(j-1.5));
      z.shadowColor='rgba(20,4,6,.55)';z.shadowBlur=3;z.shadowOffsetY=1;
      let g=z.createLinearGradient(0,-2.6,0,2.6);g.addColorStop(0,'#e3a58f');g.addColorStop(1,'#9c5e52');z.fillStyle=g;z.beginPath();z.ellipse(-4.2,0,5.2,2.55,0,0,6.283);z.fill();z.shadowBlur=0;z.shadowOffsetY=0;
      g=z.createLinearGradient(0,-2,0,2);g.addColorStop(0,'#c4142e');g.addColorStop(.5,'#7c0618');g.addColorStop(1,'#3a0009');z.fillStyle=g;
      z.beginPath();z.moveTo(-4.6,-1.9);z.quadraticCurveTo(1.2,-2.1,3.6,0);z.quadraticCurveTo(1.2,2.1,-4.6,1.9);z.quadraticCurveTo(-5.4,0,-4.6,-1.9);z.fill();
      z.strokeStyle='rgba(255,170,170,.35)';z.lineWidth=.35;z.stroke();
      z.fillStyle='rgba(255,236,236,.75)';z.beginPath();z.ellipse(-1.4,-.95,1.8,.38,-.12,0,6.283);z.fill();
      z.restore()}
    z.restore()}
  /* WYRM'S ZIPPER:
     a wyrm: a long limbless serpent-dragon swimming along the track in deep S-curves, its head at the pull. Jade scales with dark
     saddle bands, a gold-ridged belly, a row of bone-red spines down the back, a tail that thins to a needle point; a long wedge head
     with swept-back horns and a spiked crest, red eyes that glint. Past half way its jaw opens and it breathes fire ahead of it,
     harder the louder, pulsing with the low end. Shut, it sleeps: eyes closed, a thread of smoke from the nostril. */
  const DG={fire:[],open:0};
  function dragon(w,cy,pad,dt,vol){
    const tt=performance.now()/1000,slow=RM.matches?.3:1,hx=pad+2+(w*.6-pad-2)*vol,tail=Math.min(4,hx-96),L=Math.max(8,hx-8-tail),fire=clamp((vol-.5)/.4,0,1),sleep=vol<.02,low=P.b[0]||0;
    DG.open+=((fire>0?.22+.3*fire:0)-DG.open)*Math.min(1,dt*6);
    const cap=()=>{z.beginPath();z.roundRect(2,cy-17,w-4,34,17)};
    z.save();cap();{const g=z.createLinearGradient(0,cy-17,0,cy+17);g.addColorStop(0,'#0a1f1a');g.addColorStop(1,'#020806');z.fillStyle=g}z.fill();z.clip();
    /* faint mist drifting behind it */
    for(let i=0;i<5;i++){const cx=((i*53.7+tt*2.4*slow)%(w+40))-20,cyy=cy-8+(i%3)*8,g=z.createRadialGradient(cx,cyy,0,cx,cyy,14);g.addColorStop(0,'rgba(60,120,95,.10)');g.addColorStop(1,'rgba(60,120,95,0)');z.fillStyle=g;z.fillRect(cx-14,cyy-14,28,28)}
    /* the fire's light on the track ahead */
    if(fire>.01){const g=z.createRadialGradient(hx+20,cy,0,hx+20,cy,50+30*fire);g.addColorStop(0,`rgba(255,120,30,${(.28*fire).toFixed(3)})`);g.addColorStop(1,'rgba(255,60,0,0)');z.fillStyle=g;z.fillRect(0,cy-17,w,34)}
    /* the body: S-curves that travel from the head to the tail and still near the head; slender at the tail, full in the middle,
       narrowing at the neck */
    const hy=cy+1,head=hx-8,
      Y=x=>{const u=clamp((head-x)/30,0,1),fromT=clamp((x-tail)/12,0,1);return hy+(Math.sin(x*.085+tt*2*slow)*6.2+Math.sin(x*.031-tt*.7*slow)*1.6)*u*(.55+.45*fromT)},
      T=x=>{const f=clamp((x-tail)/L,0,1),neck=1-.28*clamp(1-(head-x)/14,0,1);return (.3+4.3*Math.pow(f,.55))*neck};
    const xs=[];for(let x=tail;x<=head+.5;x+=1)xs.push(x);
    const top=xs.map(x=>[x,Y(x)-T(x)]),bot=xs.map(x=>[x,Y(x)+T(x)]);
    /* a soft shadow on the track under it */
    z.fillStyle='rgba(0,0,0,.35)';z.beginPath();bot.forEach(([x,y],i)=>i?z.lineTo(x+.6,y+1.4):z.moveTo(x+.6,y+1.4));z.lineTo(head,hy+4);z.lineTo(tail,hy+1);z.fill();
    z.beginPath();top.forEach(([x,y],i)=>i?z.lineTo(x,y):z.moveTo(x,y));for(let i=bot.length-1;i>=0;i--)z.lineTo(bot[i][0],bot[i][1]);z.closePath();
    {const g=z.createLinearGradient(0,cy-10,0,cy+11);g.addColorStop(0,'#86e494');g.addColorStop(.42,'#22904a');g.addColorStop(1,'#062c16');z.fillStyle=g}z.fill();
    z.strokeStyle='rgba(3,20,10,.85)';z.lineWidth=.5;z.stroke();
    /* dark saddle bands over the back, like a serpent's markings */
    z.save();z.clip();for(let x=tail+8;x<head-2;x+=8.5){const y=Y(x),t=T(x);if(t<1.2)continue;const g=z.createLinearGradient(0,y-t,0,y+t*.4);g.addColorStop(0,'rgba(4,30,16,.75)');g.addColorStop(1,'rgba(4,30,16,0)');z.fillStyle=g;
      z.beginPath();z.ellipse(x,y-t*.35,Math.min(2.6,t*.7),t*.85,0,0,6.283);z.fill()}z.restore();
    /* scales: rows of small arcs, and a fine wet highlight along the back */
    for(let x=tail+3;x<head-2;x+=2.2){const y=Y(x),t=T(x);if(t<1.4)continue;for(const fy of [-.5,0,.45]){z.strokeStyle='rgba(4,36,18,.5)';z.lineWidth=.3;z.beginPath();z.arc(x+(fy===0?1.1:0),y+fy*t,Math.min(1.15,t*.28),0,Math.PI);z.stroke()}}
    z.beginPath();xs.forEach((x,i)=>{const y=Y(x)-T(x)*.62;i?z.lineTo(x,y):z.moveTo(x,y)});z.strokeStyle='rgba(210,255,215,.22)';z.lineWidth=.6;z.stroke();
    /* the gold belly, ridged */
    z.beginPath();xs.forEach((x,i)=>{const y=Y(x)+T(x)*.66;i?z.lineTo(x,y):z.moveTo(x,y)});z.strokeStyle='rgba(222,196,104,.9)';z.lineWidth=1.1;z.stroke();
    for(let x=tail+4;x<head-2;x+=1.6){const y=Y(x)+T(x)*.66,t=T(x);if(t<1)continue;z.strokeStyle='rgba(110,80,24,.6)';z.lineWidth=.3;z.beginPath();z.moveTo(x,y-.55);z.lineTo(x,y+.55);z.stroke()}
    /* spines down the back: sharp, bone-red, swaying a little, shorter toward the tail */
    for(let x=tail+6;x<head-3;x+=3.1){const y=Y(x)-T(x),f=clamp((x-tail)/L,0,1),h=.6+2.1*f+Math.sin(x*.5+tt*3*slow)*.25;if(h<.8)continue;
      const g=z.createLinearGradient(0,y-h,0,y);g.addColorStop(0,'#f0d8c0');g.addColorStop(.35,'#c0303a');g.addColorStop(1,'#5a0a12');z.fillStyle=g;
      z.beginPath();z.moveTo(x-1,y+.4);z.lineTo(x+.9,y-h);z.lineTo(x+1.5,y+.4);z.closePath();z.fill()}
    /* the tail runs out to a needle point, with a small bone barb */
    {const y=Y(tail);z.strokeStyle='#1f7a3e';z.lineWidth=.6;z.lineCap='round';z.beginPath();z.moveTo(tail+1,y);z.quadraticCurveTo(tail-2,y+Math.sin(tt*2.6*slow)*1.4,tail-4,y-.6+Math.sin(tt*2.6*slow+1)*1.6);z.stroke();
      z.fillStyle='#d9c3a8';z.beginPath();const bx=tail-4,by=y-.6+Math.sin(tt*2.6*slow+1)*1.6;z.moveTo(bx+1,by-.6);z.lineTo(bx-1.6,by);z.lineTo(bx+1,by+.6);z.fill()}
    /* the head: long and wedge shaped, horns swept back, a spiked crest behind the skull */
    z.save();z.translate(hx,hy);
    /* the neck joins the head */
    {const y0=Y(head)-hy,t0=T(head);z.fillStyle='#1f8a46';z.beginPath();z.moveTo(-8,y0-t0);z.quadraticCurveTo(-5,-4,-3,-3.6);z.lineTo(-3,1.8);z.quadraticCurveTo(-5,2.6,-8,y0+t0);z.fill()}
    /* crest: a fan of spikes behind the skull */
    for(let k=0;k<4;k++){const a=Math.sin(tt*2*slow+k*.9)*.35,bx=-4.5-k*1.4,by=-3.6+k*.25,h=3.6-k*.6;const g=z.createLinearGradient(bx,by,bx-2,by-h);g.addColorStop(0,'#7a0e18');g.addColorStop(1,'#e8c8b0');z.fillStyle=g;
      z.beginPath();z.moveTo(bx+1,by+.3);z.lineTo(bx-1.8+a,by-h);z.lineTo(bx-.8,by+.4);z.closePath();z.fill()}
    /* horns: two long gold horns sweeping back past the crest */
    z.strokeStyle='#e2be5c';z.lineCap='round';for(const [o,lw] of [[0,1],[1.4,.8]]){z.lineWidth=lw;z.beginPath();z.moveTo(-1.5+o,-4.2);z.quadraticCurveTo(-6+o,-7.6,-12+o,-7.4+o*.5);z.stroke()}
    /* lower jaw, opening with the fire */
    z.save();z.translate(-2,1);z.rotate(DG.open);
    if(DG.open>.03){z.fillStyle='#3a0508';z.beginPath();z.moveTo(0,-1);z.lineTo(13,-1.4);z.lineTo(13,0);z.lineTo(0,1);z.fill()}
    {const g=z.createLinearGradient(0,0,0,3.4);g.addColorStop(0,'#2a9a52');g.addColorStop(1,'#0a3a1c');z.fillStyle=g}z.beginPath();z.moveTo(-3,0);z.lineTo(13.4,0);z.quadraticCurveTo(11,2,4,2.6);z.quadraticCurveTo(-1,2.6,-3,1.4);z.fill();
    if(DG.open>.05){z.fillStyle='#f4efe0';for(let q=0;q<5;q++){z.beginPath();z.moveTo(2.6+q*2.1,0);z.lineTo(3.2+q*2.1,-1.1);z.lineTo(3.8+q*2.1,0);z.fill()}}
    z.restore();
    /* the skull and long snout, a brow ridge over the eye */
    {const g=z.createLinearGradient(0,-5.6,0,1.6);g.addColorStop(0,'#90e89a');g.addColorStop(.5,'#289e54');g.addColorStop(1,'#0c4020');z.fillStyle=g}
    z.beginPath();z.moveTo(-4,-3.8);z.quadraticCurveTo(1,-5.8,5,-4);z.quadraticCurveTo(10,-3.2,13.4,-1.4);z.quadraticCurveTo(14.4,-.4,13.8,.8);z.lineTo(-2,1.2);z.quadraticCurveTo(-4.6,1,-4.8,-1.2);z.closePath();z.fill();
    z.strokeStyle='rgba(4,30,14,.85)';z.lineWidth=.45;z.stroke();
    z.strokeStyle='rgba(6,40,20,.7)';z.lineWidth=.6;z.beginPath();z.moveTo(.6,-4.7);z.quadraticCurveTo(3,-5.4,5.4,-4.1);z.stroke();
    /* scales on the snout, the nostril */
    z.strokeStyle='rgba(6,44,22,.45)';z.lineWidth=.3;for(let q=0;q<4;q++){z.beginPath();z.arc(6+q*1.8,-2.6+q*.35,.7,0,Math.PI);z.stroke()}
    z.fillStyle='#061a0e';z.beginPath();z.ellipse(12.4,-1,.6,.3,-.2,0,6.283);z.fill();
    if(DG.open>.05){z.fillStyle='#f4efe0';for(let q=0;q<5;q++){z.beginPath();z.moveTo(2.6+q*2.1,1.1);z.lineTo(3.2+q*2.1,2.1);z.lineTo(3.8+q*2.1,1.1);z.fill()}}
    /* the eye: red, glowing, a slit pupil and a glint that twinkles; shut while it sleeps */
    if(sleep){z.strokeStyle='#0a2a14';z.lineWidth=.6;z.beginPath();z.arc(2.6,-3,1.2,.2,Math.PI-.2);z.stroke()}
    else{z.shadowColor='rgba(255,30,40,.9)';z.shadowBlur=4+3*fire;const g=z.createRadialGradient(2.8,-3.1,0,2.6,-3,1.5);g.addColorStop(0,'#ffd0c8');g.addColorStop(.35,'#ff1a2a');g.addColorStop(1,'#5a0008');z.fillStyle=g;z.beginPath();z.ellipse(2.6,-3,1.5,1,-.12,0,6.283);z.fill();z.shadowBlur=0;
      z.fillStyle='#160004';z.beginPath();z.ellipse(2.8,-3,.24,.85,0,0,6.283);z.fill();
      const tw=.45+.55*Math.pow(Math.abs(Math.sin(tt*2.6)),3),sr=1.3+1.6*tw;z.globalAlpha=tw;z.fillStyle='#ff8a96';z.beginPath();z.moveTo(3.5-sr,-3.6);z.lineTo(3.5,-3.85);z.lineTo(3.5+sr,-3.6);z.lineTo(3.5,-3.35);z.fill();
      z.beginPath();z.moveTo(3.5,-3.6-sr);z.lineTo(3.75,-3.6);z.lineTo(3.5,-3.6+sr);z.lineTo(3.25,-3.6);z.fill();z.globalAlpha=1}
    /* a forked tongue flicks out now and then while it is awake and not breathing fire */
    if(!sleep&&fire<.01){const ph=(tt*slow)%3.2;if(ph<.45){const e=Math.sin(ph/.45*Math.PI),tx=13.6+5*e;z.strokeStyle='#d0283a';z.lineWidth=.45;z.beginPath();z.moveTo(13.2,.6);z.lineTo(tx,.6);z.lineTo(tx+1.4*e,-.4);z.moveTo(tx,.6);z.lineTo(tx+1.4*e,1.6);z.stroke()}}
    /* asleep: a thread of smoke from the nostril */
    if(sleep){z.strokeStyle='rgba(160,170,165,.35)';z.lineWidth=.6;z.beginPath();for(let i=0;i<10;i++){const y=-2-i*1.3,x=12.4+Math.sin(i*.8-tt*2)*1.2*i*.3;i?z.lineTo(x,y):z.moveTo(x,y)}z.stroke()}
    z.restore();
    /* the fire: embers born at the mouth that rush ahead, swell, cool from white-gold through orange to red, and go to smoke */
    const mx=hx+13.5,my=hy+1+DG.open*3;
    if(fire>0&&!document.hidden){let n=dt*(70+160*fire)*(.7+.6*low);while(n>0){if(Math.random()<n)DG.fire.push({x:mx,y:my+rand(-.6,.6),vx:(45+95*fire)*rand(.75,1.2),vy:rand(-7,9)*(.6+fire),t:0,life:rand(.35,.6)+.35*fire});n-=1}}
    if(DG.fire.length>420)DG.fire.splice(0,DG.fire.length-420);
    z.globalCompositeOperation='lighter';
    for(let i=DG.fire.length-1;i>=0;i--){const e=DG.fire[i];e.t+=dt;if(e.t>e.life){DG.fire.splice(i,1);continue}e.x+=e.vx*dt;e.y+=e.vy*dt;e.vx*=1-dt*1.2;e.vy-=dt*6;
      const f=e.t/e.life,r=.8+f*5.5,c=f<.2?[255,240,170]:f<.5?[255,150,40]:f<.8?[230,60,20]:[120,30,20],a=(1-f)*(f<.1?f/.1:1)*.55;
      const g=z.createRadialGradient(e.x,e.y,0,e.x,e.y,r);g.addColorStop(0,`rgba(${c},${a.toFixed(3)})`);g.addColorStop(1,`rgba(${c},0)`);z.fillStyle=g;z.fillRect(e.x-r,e.y-r,r*2,r*2)}
    z.globalCompositeOperation='source-over';
    z.restore();cap();z.strokeStyle=fire>.01?`rgba(${Math.round(60+180*fire)},${Math.round(150-60*fire)},${Math.round(90-60*fire)},.8)`:'rgba(60,150,90,.7)';z.lineWidth=1;z.stroke()}

  /* CELESTIAL'S ZIPPER:
     a pink and violet sky full of stars over a neon grid running to the horizon, a striped sunset sun, pastel clouds drifting.
     The pull is a storm cloud: dragging it throws lightning down to the grid, the faster the more, and lights the clouds it passes.
     Louder, the grid runs faster and the sky glows hotter. */
  const CL={bolts:[],last:null,acc:0,lit:0,clouds:[0,1,2,3,4,5].map(i=>({x:i*34+rand(0,20),y:-10+(i%3)*2.4+rand(-1,1),s:rand(.7,1.1),v:rand(1.2,2.6),lit:0})),run:0};
  function vapor(w,cy,pad,dt,vol){
    const tt=performance.now()/1000,slow=RM.matches?.3:1,px=Z.x,hz=cy+4;if(CL.last==null)CL.last=px;const mv=px-CL.last;CL.last=px;
    const cap=()=>{z.beginPath();z.roundRect(2,cy-17,w-4,34,17)};
    z.save();cap();{const g=z.createLinearGradient(0,cy-17,0,hz);g.addColorStop(0,'#14042a');g.addColorStop(.55,'#4c0e5e');g.addColorStop(1,`rgb(255,${Math.round(96-30*vol)},${Math.round(178-20*vol)})`);z.fillStyle=g}z.fill();z.clip();
    /* the stars */
    for(let i=0;i<38;i++){const h1=Math.sin(i*91.7)*43758.5453,h2=Math.sin(i*27.1)*43758.5453,sx=3+(h1-Math.floor(h1))*(w-6),sy=cy-16+(h2-Math.floor(h2))*16;const tw=.25+.75*Math.pow(Math.abs(Math.sin(tt*slow*(.4+(i%5)*.15)+i)),2);
      z.fillStyle=`rgba(255,${i%3?210:240},${i%3?245:255},${(tw*.8).toFixed(3)})`;z.fillRect(sx,sy,.9,.9)}
    /* the sunset sun, striped, half under the horizon */
    {const sx=w*.74,sr=11+2*vol;z.save();z.beginPath();z.rect(sx-sr-1,hz-sr-1,sr*2+2,sr+1);z.clip();z.shadowColor='rgba(255,90,170,.8)';z.shadowBlur=6+6*vol;
      const g=z.createLinearGradient(0,hz-sr,0,hz);g.addColorStop(0,'#ffe27a');g.addColorStop(.6,'#ff7a9c');g.addColorStop(1,'#ff3fa8');z.fillStyle=g;z.beginPath();z.arc(sx,hz,sr,Math.PI,0);z.fill();z.shadowBlur=0;
      z.fillStyle='#5a1068';for(let k=0;k<4;k++){const y=hz-sr*.55+k*sr*.15,h=.5+k*.45;z.fillRect(sx-sr,y,sr*2,h)}z.restore()}
    /* the clouds drift; one the storm passes lights up pink */
    for(const c of CL.clouds){c.x+=c.v*dt*slow;if(c.x>w+16)c.x=-16;c.lit=Math.max(0,c.lit-dt*3);if(Math.abs(c.x-px)<12&&Math.abs(mv)>.3)c.lit=1;
      const cx=c.x,cyy=cy+c.y,s=c.s;z.fillStyle=`rgba(${Math.round(250)},${Math.round(176+60*c.lit)},${Math.round(230+25*c.lit)},${(.55+.35*c.lit).toFixed(3)})`;
      for(const [ox,oy,r] of [[-4,1,2.6],[-1,-.6,3.4],[3,0,3],[6,1,2.2],[1,1.6,3]]){z.beginPath();z.arc(cx+ox*s,cyy+oy*s,r*s,0,6.283);z.fill()}
      z.fillStyle=`rgba(120,40,150,${(.25-.15*c.lit).toFixed(3)})`;z.beginPath();z.ellipse(cx+1*s,cyy+2.6*s,7*s,1.2*s,0,0,6.283);z.fill()}
    /* the neon grid to the horizon, running toward you */
    {CL.run=(CL.run+dt*(.25+.9*vol)*slow)%1;const bot=cy+17,vx=w*.5;z.fillStyle='rgba(30,4,44,.92)';z.fillRect(0,hz,w,bot-hz);
      z.strokeStyle=`rgba(255,${Math.round(80+60*vol)},230,.85)`;z.lineWidth=.55;for(let i=0;i<7;i++){const f=(i+CL.run)/7,y=hz+(bot-hz)*f*f;z.globalAlpha=.25+.75*f;z.beginPath();z.moveTo(0,y);z.lineTo(w,y);z.stroke()}z.globalAlpha=1;
      z.strokeStyle='rgba(90,240,255,.6)';for(let i=-14;i<=14;i++){z.beginPath();z.moveTo(vx+i*4,hz);z.lineTo(vx+i*34,bot+4);z.stroke()}
      const g=z.createLinearGradient(0,hz-1.5,0,hz+1.5);g.addColorStop(0,'rgba(255,120,220,0)');g.addColorStop(.5,'rgba(255,170,240,.95)');g.addColorStop(1,'rgba(255,120,220,0)');z.fillStyle=g;z.fillRect(0,hz-1.5,w,3)}
    /* lightning: dragging builds charge; each spark is a jagged bolt from the storm to the grid, sometimes with a branch */
    CL.acc+=Math.abs(mv)*(RM.matches?.16:.32);while(CL.acc>1){CL.acc-=1;if(CL.bolts.length>8)break;const x0=px+rand(-5,5),y0=cy-5,x1=x0+rand(-14,14),y1=hz+rand(1,12);
      const pts=[[x0,y0]],n=7;for(let k=1;k<n;k++){const f=k/n;pts.push([x0+(x1-x0)*f+rand(-3,3),y0+(y1-y0)*f+rand(-.8,.8)])}pts.push([x1,y1]);
      const br=Math.random()<.5?(()=>{const k=2+Math.floor(Math.random()*3),[bx,by]=pts[k],e=[[bx,by]];for(let q=1;q<4;q++)e.push([bx+q*rand(1,3)*(Math.random()<.5?-1:1),by+q*2.2]);return e})():null;
      CL.bolts.push({pts,br,t:0,life:rand(.18,.32)});CL.lit=1}
    CL.acc=Math.min(CL.acc,3);CL.lit=Math.max(0,CL.lit-dt*4);
    if(CL.lit>.01){z.fillStyle=`rgba(255,170,240,${(.14*CL.lit).toFixed(3)})`;z.fillRect(0,cy-17,w,34)}
    z.globalCompositeOperation='lighter';z.lineJoin='round';z.lineCap='round';
    for(let i=CL.bolts.length-1;i>=0;i--){const b=CL.bolts[i];b.t+=dt;if(b.t>b.life){CL.bolts.splice(i,1);continue}const f=1-b.t/b.life,fl=f*(.7+.3*Math.random());
      for(const ln of [b.pts,b.br].filter(Boolean)){const path=()=>{z.beginPath();ln.forEach(([x,y],k)=>k?z.lineTo(x,y):z.moveTo(x,y))};
        path();z.strokeStyle=`rgba(255,90,220,${(.5*fl).toFixed(3)})`;z.lineWidth=2.6;z.stroke();path();z.strokeStyle=`rgba(120,230,255,${(.6*fl).toFixed(3)})`;z.lineWidth=1.1;z.stroke();
        path();z.strokeStyle=`rgba(250,240,255,${(.9*fl).toFixed(3)})`;z.lineWidth=.45;z.stroke()}}
    z.globalCompositeOperation='source-over';
    z.restore();cap();z.strokeStyle='rgba(255,120,220,.8)';z.lineWidth=1;z.stroke();
    /* the pull: a storm cloud, violet underneath, pink rimmed, glowing when it throws a bolt */
    z.save();z.translate(px,cy-5);z.shadowColor=`rgba(255,120,230,${(.5+.5*CL.lit).toFixed(2)})`;z.shadowBlur=5+8*CL.lit;
    {const g=z.createLinearGradient(0,-6,0,5);g.addColorStop(0,`rgb(${Math.round(230+25*CL.lit)},${Math.round(200+40*CL.lit)},255)`);g.addColorStop(1,'#6a3a96');z.fillStyle=g}
    for(const [ox,oy,r] of [[-5,1.5,3.4],[-1.5,-1.6,4.4],[3.4,-.4,3.8],[6.6,1.8,2.8],[.5,2.2,3.8]]){z.beginPath();z.arc(ox,oy,r,0,6.283);z.fill()}z.shadowBlur=0;
    z.fillStyle='rgba(60,20,90,.55)';z.beginPath();z.ellipse(.6,4.6,7.6,1.4,0,0,6.283);z.fill();z.restore()}
  /* DRAGON'S ZIPPER: he lies the whole length of the track, head at the loud end; the pull is
     the pearl he chases. Everything the pearl has passed is gold, glittering; the rest is black metal. His eyes are green and glow brighter when loud. */
  const GD={gl:[]};
  const GDPAL={black:{b:['#5a5a64','#1a1a20','#040405'],sc:'rgba(0,0,0,.65)',hi:'rgba(210,214,235,.22)',be:'#34343c',bt:'rgba(0,0,0,.5)',f0:'#4a4a54',f1:'#0c0c10',ho:'#8a8a96',wh:'rgba(150,150,165,.7)',ma:['rgba(40,40,48,.95)','rgba(70,70,80,.9)'],ck:'#6a6a76'},
    gold:{b:['#fff4b8','#dca838','#6e4c0c'],sc:'rgba(96,62,8,.6)',hi:'rgba(255,252,220,.55)',be:'#f8de88',bt:'rgba(140,96,20,.55)',f0:'#fff0a8',f1:'#b47c18',ho:'#fff2c0',wh:'rgba(255,232,150,.9)',ma:['rgba(214,150,40,.95)','rgba(255,214,110,.9)'],ck:'#fff0b0'}};
  function goldDragon(w,cy,pad,dt,vol){
    const tt=performance.now()/1000,slow=RM.matches?.3:1,px=Z.x,tail=5,hx=w-17,L=hx-6-tail,hy=cy+1.2;
    const Y=x=>{const u=clamp((hx-6-x)/22,0,1);return hy+Math.sin(x*.075-tt*1.2*slow)*4*u+Math.sin(x*.03-tt*.5*slow)*1.6*u},T=x=>1.1+4.6*Math.pow(clamp((x-tail)/L,0,1),.6);
    const cap=()=>{z.beginPath();z.roundRect(2,cy-17,w-4,34,17)};
    z.save();cap();{const g=z.createLinearGradient(0,cy-17,0,cy+17);g.addColorStop(0,'#141210');g.addColorStop(1,'#030303');z.fillStyle=g}z.fill();z.clip();
    /* the gold he has taken lights the dark behind him */
    {const g=z.createLinearGradient(0,0,px,0);g.addColorStop(0,'rgba(255,190,60,0)');g.addColorStop(1,`rgba(255,190,60,${(.1+.14*vol).toFixed(3)})`);z.fillStyle=g;z.fillRect(0,cy-17,px,34)}
    const xs=[];for(let x=tail;x<=hx-5;x+=1.2)xs.push(x);
    const body=c=>{
      z.beginPath();xs.forEach((x,i)=>i?z.lineTo(x,Y(x)-T(x)):z.moveTo(x,Y(x)-T(x)));for(let i=xs.length-1;i>=0;i--)z.lineTo(xs[i],Y(xs[i])+T(xs[i]));z.closePath();
      {const g=z.createLinearGradient(0,cy-8,0,cy+9);g.addColorStop(0,c.b[0]);g.addColorStop(.45,c.b[1]);g.addColorStop(1,c.b[2]);z.fillStyle=g}z.fill();z.strokeStyle='rgba(0,0,0,.7)';z.lineWidth=.45;z.stroke();
      for(let x=tail+4;x<hx-6;x+=2.3){const y=Y(x),t=T(x);if(t<1.6)continue;for(const fy of [-.45,.05]){z.strokeStyle=c.sc;z.lineWidth=.35;z.beginPath();z.arc(x+(fy?1.15:0),y+fy*t,Math.min(1.25,t*.32),0,Math.PI);z.stroke()}
        z.fillStyle=c.hi;z.fillRect(x,y-t*.72,.9,.35)}
      z.beginPath();xs.forEach((x,i)=>{const y=Y(x)+T(x)*.62;i?z.lineTo(x,y):z.moveTo(x,y)});z.strokeStyle=c.be;z.lineWidth=1.25;z.stroke();
      for(let x=tail+3;x<hx-6;x+=1.8){const y=Y(x)+T(x)*.62;z.strokeStyle=c.bt;z.lineWidth=.3;z.beginPath();z.moveTo(x,y-.6);z.lineTo(x,y+.6);z.stroke()}
      for(let x=tail+2;x<hx-8;x+=3.3){const y=Y(x)-T(x),h=1.1+1.5*clamp((x-tail)/L,0,1)+Math.sin(x*.4+tt*3*slow)*.35;const g=z.createLinearGradient(0,y-h,0,y);g.addColorStop(0,c.f0);g.addColorStop(1,c.f1);z.fillStyle=g;
        z.beginPath();z.moveTo(x,y+.3);z.quadraticCurveTo(x+.6,y-h,x+2.5,y-h*.9);z.lineTo(x+2.3,y+.3);z.fill()}
      {const y=Y(tail+1);z.fillStyle=c.ma[0];for(let k=0;k<3;k++){z.beginPath();z.moveTo(tail+2,y);z.quadraticCurveTo(tail-2,y-3+k*3+Math.sin(tt*3+k),tail-4.5,y-2+k*2.5);z.quadraticCurveTo(tail-1,y-1+k,tail+2,y);z.fill()}}
      for(const f of [.22,.5,.78]){const x=tail+L*f,y=Y(x),t=T(x),sw=Math.sin(tt*2.2*slow+f*9);z.strokeStyle=c.b[1];z.lineWidth=Math.max(.8,t*.45);z.lineCap='round';
        z.beginPath();z.moveTo(x,y+t*.6);z.quadraticCurveTo(x+2+sw,y+t+2,x+3+sw,y+t+3.4);z.stroke();z.strokeStyle=c.ho;z.lineWidth=.4;for(let q=-1;q<=1;q++){z.beginPath();z.moveTo(x+3+sw,y+t+3.4);z.lineTo(x+4.5+sw+q*.4,y+t+4.4+q*.9);z.stroke()}}
      /* the head */
      z.save();z.translate(hx,hy);
      for(let k=0;k<5;k++){const a=Math.sin(tt*2*slow+k)*1.3;z.strokeStyle=c.ma[k%2];z.lineWidth=1.1;z.beginPath();z.moveTo(-5,-3+k*1.3);z.quadraticCurveTo(-10,-5+k*1.6+a,-15,-4+k*2+a*1.4);z.stroke()}
      z.strokeStyle=c.ho;z.lineWidth=.9;for(const o of [0,1.6]){z.beginPath();z.moveTo(-3+o,-4.4);z.quadraticCurveTo(-7+o,-8.5,-11+o,-8+o*.6);z.stroke();z.beginPath();z.moveTo(-7+o,-7.2);z.lineTo(-7.6+o,-9.4);z.stroke()}
      {const g=z.createLinearGradient(0,0,0,4);g.addColorStop(0,c.b[1]);g.addColorStop(1,c.b[2]);z.fillStyle=g}z.beginPath();z.moveTo(-6,1);z.lineTo(11.5,1);z.quadraticCurveTo(10,3.4,4,3.8);z.quadraticCurveTo(-1,3.8,-6,2.4);z.fill();
      {const g=z.createLinearGradient(0,-6,0,2);g.addColorStop(0,c.b[0]);g.addColorStop(.5,c.b[1]);g.addColorStop(1,c.b[2]);z.fillStyle=g}
      z.beginPath();z.moveTo(-7,-3.6);z.quadraticCurveTo(-1,-6.4,4,-4.4);z.quadraticCurveTo(8,-4.2,10.2,-2.6);z.quadraticCurveTo(12.6,-2.4,12.4,-.4);z.lineTo(12,1);z.lineTo(-3,1);z.quadraticCurveTo(-7,1.6,-7.6,-.6);z.closePath();z.fill();
      z.strokeStyle='rgba(0,0,0,.75)';z.lineWidth=.45;z.stroke();
      z.fillStyle=c.ck;z.beginPath();z.arc(-1.5,-.2,1.6,0,6.283);z.fill();z.fillStyle='#000';z.beginPath();z.ellipse(10.6,-1.6,.6,.35,0,0,6.283);z.fill();
      for(const [sx,sy,ph] of [[11,-1.5,0],[10.5,.6,1.7]]){z.strokeStyle=c.wh;z.lineWidth=.45;z.beginPath();z.moveTo(sx,sy);for(let i=1;i<=9;i++)z.lineTo(sx+1.5-i*2.3,sy-.8+Math.sin(i*.55-tt*3*slow+ph)*1.6+i*(sy<0?-.3:.35));z.stroke()}
      z.restore()};
    body(GDPAL.black);
    z.save();z.beginPath();z.rect(0,cy-17,px,34);z.clip();body(GDPAL.gold);
    /* the glitter on the gold: small warm glints that come and go on his scales */
    if(Math.random()<dt*(20+40*vol)&&px>tail+4){const x=rand(tail+2,Math.min(px,hx+10)),y=x<hx-5?Y(x)+rand(-1,1)*T(x)*.8:hy+rand(-4,2);GD.gl.push({x,y,t:0,life:rand(.35,.8),r:rand(.9,1.8)})}
    for(let i=GD.gl.length-1;i>=0;i--){const q=GD.gl[i];q.t+=dt;if(q.t>q.life){GD.gl.splice(i,1);continue}if(q.x>px)continue;const f=Math.sin(Math.PI*q.t/q.life),r=q.r*(.5+.5*f);
      z.globalCompositeOperation='lighter';const g=z.createRadialGradient(q.x,q.y,0,q.x,q.y,r*1.6);g.addColorStop(0,`rgba(255,236,160,${(.85*f).toFixed(3)})`);g.addColorStop(1,'rgba(255,190,60,0)');z.fillStyle=g;z.fillRect(q.x-r*1.6,q.y-r*1.6,r*3.2,r*3.2);
      z.fillStyle=`rgba(255,226,140,${(.8*f).toFixed(3)})`;z.fillRect(q.x-r,q.y-.12,r*2,.24);z.fillRect(q.x-.12,q.y-r,.24,r*2);z.globalCompositeOperation='source-over'}
    if(GD.gl.length>60)GD.gl.splice(0,GD.gl.length-60);
    z.restore();
    /* his eyes: green, glowing brighter the louder */
    {const ex=hx+2.4,ey=hy-3.2;z.shadowColor='rgba(40,255,120,.9)';z.shadowBlur=3+5*vol;const g=z.createRadialGradient(ex+.2,ey-.1,0,ex,ey,1.5);g.addColorStop(0,'#d8ffe0');g.addColorStop(.35,'#22e070');g.addColorStop(1,'#04401c');
      z.fillStyle=g;z.beginPath();z.ellipse(ex,ey,1.55,1.05,-.15,0,6.283);z.fill();z.shadowBlur=0;z.fillStyle='#021408';z.beginPath();z.ellipse(ex+.2,ey,.28,.85,0,0,6.283);z.fill()}
    z.restore();cap();z.strokeStyle=`rgba(${Math.round(110+120*vol)},${Math.round(100+80*vol)},${Math.round(70-20*vol)},.8)`;z.lineWidth=1;z.stroke();
    /* the pearl he chases: the pull, on his body, with a soft gold halo */
    {const y=px<hx-5?Y(px):hy;z.save();z.translate(px,y);z.shadowColor='rgba(255,210,120,.85)';z.shadowBlur=6+4*vol;
      const g=z.createRadialGradient(-1.6,-1.8,.3,0,0,5);g.addColorStop(0,'#fffaf0');g.addColorStop(.55,'#efe4d4');g.addColorStop(.85,'#c8b49a');g.addColorStop(1,'#8a7458');z.fillStyle=g;z.beginPath();z.arc(0,0,5,0,6.283);z.fill();z.shadowBlur=0;
      const g2=z.createLinearGradient(-5,-5,5,5);g2.addColorStop(0,'rgba(255,190,220,.0)');g2.addColorStop(.5,'rgba(190,230,255,.28)');g2.addColorStop(1,'rgba(255,220,170,.0)');z.fillStyle=g2;z.beginPath();z.arc(0,0,5,0,6.283);z.fill();
      z.strokeStyle='rgba(230,180,70,.9)';z.lineWidth=.7;z.beginPath();z.arc(0,0,5,0,6.283);z.stroke();z.restore()}}
  /* NATURE'S ZIPPER:
     a thorned stem with ivy grows along the track up to the pull (ahead of it, only a dry bare stem). Roses along it bud, then open, more and
     fuller the louder; open roses let petals fall, drifting and turning, more the louder. The pull is a full rose. */
  const RS={pet:[]};
  function roses(w,cy,pad,dt,vol){
    const tt=performance.now()/1000,slow=RM.matches?.3:1,px=Z.x,sw=x=>Math.sin(tt*.9*slow+x*.05)*.5;
    const Y=x=>cy+.5+Math.sin(x*.085)*3.2+Math.sin(x*.031+1)*2+sw(x);
    const cap=()=>{z.beginPath();z.roundRect(2,cy-17,w-4,34,17)};
    z.save();cap();{const g=z.createLinearGradient(0,cy-17,0,cy+17);g.addColorStop(0,'#0c140c');g.addColorStop(1,'#030603');z.fillStyle=g}z.fill();z.clip();
    {const g=z.createRadialGradient(px,cy,0,px,cy,60);g.addColorStop(0,`rgba(170,20,40,${(.06+.14*vol).toFixed(3)})`);g.addColorStop(1,'rgba(170,20,40,0)');z.fillStyle=g;z.fillRect(0,cy-17,w,34)}
    const line=(x0,x1)=>{z.beginPath();for(let x=x0;x<=x1;x+=1.2){x===x0?z.moveTo(x,Y(x)):z.lineTo(x,Y(x))}};
    /* ahead of the pull: a dry bare stem */
    line(px,w-4);z.strokeStyle='rgba(90,70,50,.45)';z.lineWidth=.7;z.stroke();
    for(let x=Math.ceil(px/5)*5;x<w-6;x+=5){const y=Y(x),up=(x/5)%2?-1:1;z.fillStyle='rgba(90,70,50,.45)';z.beginPath();z.moveTo(x-.7,y);z.lineTo(x+.4,y+up*2);z.lineTo(x+.7,y);z.fill()}
    /* the living stem and its thorns */
    line(3,px);{const g=z.createLinearGradient(0,cy-6,0,cy+6);g.addColorStop(0,'#3e6a2a');g.addColorStop(1,'#1c3410');z.strokeStyle=g}z.lineWidth=1.5;z.lineCap='round';z.stroke();
    for(let x=5;x<px-2;x+=5){const y=Y(x),up=(x/5)%2?-1:1;z.fillStyle='#4a1c14';z.beginPath();z.moveTo(x-.9,y);z.lineTo(x+.6,y+up*2.6);z.lineTo(x+.9,y);z.fill()}
    /* a thin ivy tendril winding round it */
    z.beginPath();for(let x=3;x<=px;x+=1.2){const y=Y(x)+Math.sin(x*.32)*2.2;x===3?z.moveTo(x,y):z.lineTo(x,y)}z.strokeStyle='rgba(70,120,50,.7)';z.lineWidth=.5;z.stroke();
    /* ivy leaves: three-lobed, alternate sides, swaying */
    for(let x=7;x<px-3;x+=6.5){const k=Math.round(x/6.5),up=k%2?-1:1,y=Y(x)+Math.sin(x*.32)*2.2,a=up*(.9+Math.sin(tt*1.3*slow+k)*.15),s2=1.5+(k%3)*.3;
      z.save();z.translate(x,y);z.rotate(-a);const g=z.createLinearGradient(0,-s2*2,0,s2);g.addColorStop(0,'#5a9a3a');g.addColorStop(1,'#1f4a18');z.fillStyle=g;
      z.beginPath();z.moveTo(0,0);z.lineTo(0,-1);z.quadraticCurveTo(-s2*1.6,-s2*1.2,-s2*1.2,-s2*2);z.quadraticCurveTo(-s2*.5,-s2*1.8,0,-s2*3);z.quadraticCurveTo(s2*.5,-s2*1.8,s2*1.2,-s2*2);z.quadraticCurveTo(s2*1.6,-s2*1.2,0,-1);z.fill();
      z.strokeStyle='rgba(150,200,120,.35)';z.lineWidth=.25;z.beginPath();z.moveTo(0,-1);z.lineTo(0,-s2*2.6);z.stroke();z.restore()}
    /* the roses: budding, then opening, more and fuller the louder */
    const rose=(x,y,r,b)=>{if(b<.35){z.fillStyle='#2e5a20';z.beginPath();z.ellipse(x,y,r*.55,r*.8,0,0,6.283);z.fill();z.fillStyle='#9a0c22';z.beginPath();z.ellipse(x,y-r*.35,r*.38,r*.5,0,0,6.283);z.fill();return}
      for(let k=0;k<5;k++){const a=k*1.2566+.3,ox=Math.cos(a)*r*.55,oy=Math.sin(a)*r*.55;const g=z.createRadialGradient(x+ox,y+oy,0,x+ox,y+oy,r*.75);g.addColorStop(0,'#c8182e');g.addColorStop(1,'#5a0010');z.fillStyle=g;z.beginPath();z.arc(x+ox,y+oy,r*.62,0,6.283);z.fill()}
      const g=z.createRadialGradient(x-r*.15,y-r*.2,0,x,y,r*.6);g.addColorStop(0,'#ff4a5e');g.addColorStop(1,'#8a0418');z.fillStyle=g;z.beginPath();z.arc(x,y,r*.55,0,6.283);z.fill();
      z.strokeStyle='rgba(60,0,10,.7)';z.lineWidth=.35;z.beginPath();for(let q=0;q<14;q++){const a=q*.62,rr=r*.08+q*r*.032;q?z.lineTo(x+Math.cos(a)*rr,y+Math.sin(a)*rr):z.moveTo(x,y)}z.stroke()};
    const open=[];
    for(let i=0;i*13+12<px-6;i++){const x=12+i*13,y=Y(x)+((i%2)?-3.2:2.8),b=clamp((px-x)/22,0,1)*clamp(vol*1.7-(i%3)*.18,0,1);
      z.strokeStyle='#2e5a20';z.lineWidth=.5;z.beginPath();z.moveTo(x,Y(x));z.lineTo(x,y);z.stroke();rose(x,y,1.6+2.6*b,b);if(b>.5)open.push([x,y,b])}
    /* petals fall from the open roses, drifting and turning */
    if(open.length&&Math.random()<dt*vol*vol*(3+open.length*1.6)){const [x,y]=open[Math.floor(Math.random()*open.length)];RS.pet.push({x:x+rand(-1.5,1.5),y,vy:rand(4,7),ph:rand(0,6.28),rot:rand(0,6.28),vr:rand(-3,3),t:0})}
    for(let i=RS.pet.length-1;i>=0;i--){const q=RS.pet[i];q.t+=dt;q.y+=q.vy*dt*slow;q.x+=Math.sin(q.t*2.2+q.ph)*.25-dt*2;q.rot+=q.vr*dt;if(q.y>cy+19){RS.pet.splice(i,1);continue}
      const a=clamp((cy+17-q.y)/6,0,1)*Math.min(1,q.t*4);z.save();z.translate(q.x,q.y);z.rotate(q.rot);z.scale(1,.45+.55*Math.abs(Math.sin(q.t*3+q.ph)));
      z.fillStyle=`rgba(${Math.round(190+30*Math.sin(q.ph))},14,36,${a.toFixed(3)})`;z.beginPath();z.moveTo(0,-1.5);z.quadraticCurveTo(1.6,-.8,1,1);z.quadraticCurveTo(0,1.6,-1,1);z.quadraticCurveTo(-1.6,-.8,0,-1.5);z.fill();z.restore()}
    if(RS.pet.length>80)RS.pet.splice(0,RS.pet.length-80);
    z.restore();cap();z.strokeStyle=`rgba(${Math.round(80+90*vol)},${Math.round(110-70*vol)},${Math.round(60-20*vol)},.75)`;z.lineWidth=1;z.stroke();
    /* the pull: a full rose with two leaves */
    {const y=Y(px);z.save();for(const s3 of [-1,1]){z.fillStyle='#2f6a24';z.beginPath();z.ellipse(px+s3*4.4,y+2.4,3,1.3,s3*.5,0,6.283);z.fill()}
      z.shadowColor='rgba(220,20,50,.7)';z.shadowBlur=4+5*vol;rose(px,y,5.2,1);z.shadowBlur=0;z.restore()}}
  /* SAND'S ZIPPER, CYMATIC: a little row of brass plates with sand on them. Every plate the pull has passed is ringing: its sand
     has gathered on the plate's still lines (rings and spokes, more of them the further along, so the figures grow richer as it gets
     louder) and the grains shiver with the sound. Turn it down and the plates the pull leaves go quiet: their figures break and the
     sand falls to dust on the floor of the track, drifting a little; turn it up again and the dust leaps back into its figure.
     The pull is a small driver throwing out ripples. */
  const CY={pl:null,w:0};
  function sandCym(w,cy,pad,dt,vol){
    const tt=performance.now()/1000,slow=RM.matches?.3:1,px=Z.x,floor=cy+14.2,N=6,R=11.2;
    const cap=()=>{z.beginPath();z.roundRect(2,cy-17,w-4,34,17)};
    if(!CY.pl||CY.w!==Math.round(w)){CY.w=Math.round(w);const M=[[1,1],[2,1],[3,1],[4,2],[5,2],[6,2]];
      CY.pl=M.map(([m,n],k)=>{const xk=pad+16+(w-pad*2-32)*k/(N-1),G=[],rings=[];for(let j=1;j<=n;j++)rings.push(R*(j/(n+.55)));
        for(let i=0;i<150;i++){let hx,hy;const r0=Math.random();
          if(r0<.16){const a=Math.random()*6.283;hx=Math.cos(a)*R*.97;hy=Math.sin(a)*R*.97}
          else if(r0<.16+.5*(n/(n+m*.5))){const rr=rings[Math.floor(Math.random()*rings.length)],a=Math.random()*6.283;hx=Math.cos(a)*rr;hy=Math.sin(a)*rr}
          else{const a=Math.floor(Math.random()*m)*Math.PI/m+(Math.random()<.5?0:Math.PI),rr=Math.random()*R*.96;hx=Math.cos(a)*rr;hy=Math.sin(a)*rr}
          hx+=(Math.random()-.5)*.35;hy+=(Math.random()-.5)*.35;
          const dx=(Math.random()+Math.random()+Math.random()-1.5)*9,dh=Math.max(0,2.4*(1-Math.abs(dx)/14))*Math.random();
          G.push({hx,hy,dx,dy:-dh,x:xk+dx,y:floor-dh,vx:0,vy:0,c:Math.random(),s:.55+Math.random()*.5})}
        return {xk,m,n,on:0,G,ph:Math.random()*6.283}})}
    z.save();cap();{const g=z.createLinearGradient(0,cy-17,0,cy+17);g.addColorStop(0,'#1c140c');g.addColorStop(1,'#080503');z.fillStyle=g}z.fill();z.clip();
    /* warm light from the pull */
    {const g=z.createRadialGradient(px,cy,0,px,cy,46);g.addColorStop(0,`rgba(240,180,90,${(.1+.12*vol).toFixed(3)})`);g.addColorStop(1,'rgba(240,160,80,0)');z.fillStyle=g;z.fillRect(0,cy-17,w,34)}
    /* the floor of the track, where the dust lies */
    {const g=z.createLinearGradient(0,floor-2,0,cy+17);g.addColorStop(0,'rgba(120,84,44,0)');g.addColorStop(1,'rgba(120,84,44,.35)');z.fillStyle=g;z.fillRect(0,floor-2,w,cy+17-floor+2)}
    const band=k=>P.b[Math.min(6,k+1)]||0;
    CY.pl.forEach((p,k)=>{const want=px>p.xk-2?1:0;p.on+=(want-p.on)*Math.min(1,dt*(want?2.2:1.6));const on=p.on,b=band(k),rot=Math.sin(tt*.12*slow+p.ph)*.15;
      /* the plate: dark brass with a bright rim, lit when it rings */
      z.save();z.translate(p.xk,cy-1.5);
      {const g=z.createRadialGradient(-R*.35,-R*.4,0,0,0,R);g.addColorStop(0,`rgba(${Math.round(70+40*on)},${Math.round(52+28*on)},${Math.round(30+12*on)},.95)`);g.addColorStop(1,'rgba(26,18,10,.95)');z.fillStyle=g}
      z.beginPath();z.arc(0,0,R,0,6.283);z.fill();
      z.strokeStyle=`rgba(${Math.round(150+80*on)},${Math.round(110+60*on)},60,${(.5+.4*on).toFixed(3)})`;z.lineWidth=.7;z.stroke();
      if(on>.05){z.shadowColor='rgba(255,200,110,.8)';z.shadowBlur=3+5*on*(.5+b);z.strokeStyle=`rgba(255,214,140,${(.35*on).toFixed(3)})`;z.lineWidth=.4;z.beginPath();z.arc(0,0,R+.6,0,6.283);z.stroke();z.shadowBlur=0}
      z.fillStyle='rgba(20,12,6,.8)';z.beginPath();z.arc(0,0,.9,0,6.283);z.fill();
      z.restore();
      /* the sand */
      const cr=Math.cos(rot),sr=Math.sin(rot),jit=(.1+.8*b)*on;
      for(const q of p.G){let tx,ty,stiff;
        if(on>.5){tx=p.xk+q.hx*cr-q.hy*sr;ty=cy-1.5+q.hx*sr+q.hy*cr;stiff=26}
        else{tx=p.xk+q.dx+Math.sin(tt*.3*slow+q.c*9)*1.2*(1-on);ty=floor+q.dy;stiff=on>.15?7:3.2}
        if(on<=.5&&q.y<ty-1){q.vy+=60*dt;q.vx+=(tx-q.x)*2*dt}else{q.vx+=(tx-q.x)*stiff*dt;q.vy+=(ty-q.y)*stiff*dt}
        if(on>.5&&q.y>cy+6){q.vy-=(40+80*Math.random())*dt}
        const dr=Math.exp(-dt*(on>.5?7:4));q.vx*=dr;q.vy*=dr;q.x+=q.vx*dt*slow*3;q.y+=q.vy*dt*slow*3;if(q.y>floor+.6){q.y=floor+.6;q.vy=0}
        const jx=(Math.random()-.5)*jit,jy=(Math.random()-.5)*jit,lit=on*(.6+.4*b);
        z.fillStyle=`rgba(${Math.round(196+44*q.c+18*lit)},${Math.round(152+48*q.c+20*lit)},${Math.round(92+40*q.c)},${(.55+.35*q.s+.1*lit).toFixed(3)})`;
        z.fillRect(q.x+jx-q.s*.5,q.y+jy-q.s*.5,q.s,q.s)}});
    z.restore();cap();z.strokeStyle=`rgba(${Math.round(150+80*vol)},${Math.round(110+50*vol)},70,.8)`;z.lineWidth=1;z.stroke();
    /* the pull: a small driver, ripples running out from it */
    {const sy=cy-1.5;z.save();for(let i=0;i<3;i++){const f=((tt*(.6+.8*vol)*slow+i/3)%1),r=4.5+f*12;z.strokeStyle=`rgba(255,214,150,${(.35*(1-f)*(.3+.7*vol)).toFixed(3)})`;z.lineWidth=.6;z.beginPath();z.arc(px,sy,r,0,6.283);z.stroke()}
      z.shadowColor='rgba(255,190,100,.9)';z.shadowBlur=5+4*vol;const g=z.createRadialGradient(px-1.4,sy-1.4,0,px,sy,4.6);g.addColorStop(0,'#fff1d0');g.addColorStop(.45,'#d8a050');g.addColorStop(1,'#6a4018');
      z.fillStyle=g;z.beginPath();z.arc(px,sy,4.6,0,6.283);z.fill();z.shadowBlur=0;z.strokeStyle='rgba(60,34,10,.8)';z.lineWidth=.5;for(const r of [1.6,3])
      {z.beginPath();z.arc(px,sy,r,0,6.283);z.stroke()}z.restore()}}
  /* SAND'S ZIPPER: in the middle of the desert a soft pile of
     sand rises as the volume goes up, its sides sharpening until it stands as a pyramid; stone courses show near the top of the range and a gold
     capstone crowns it at full. Grains slide off its sides and blow away. The pull is the sun crossing the sky. */
  const SD={m:0,gr:[]};
  function sandPyr(w,cy,pad,dt,vol){
    const tt=performance.now()/1000,slow=RM.matches?.3:1,px=Z.x;SD.m+=(vol-SD.m)*Math.min(1,dt*3);const m=SD.m,cx=w*.5,base=cy+12,H=5+20*m,hw=34-5*m;
    const cap=()=>{z.beginPath();z.roundRect(2,cy-17,w-4,34,17)};
    z.save();cap();{const g=z.createLinearGradient(0,cy-17,0,base);g.addColorStop(0,'#1a1030');g.addColorStop(.6,'#6a3048');g.addColorStop(1,`rgb(${Math.round(210+30*vol)},${Math.round(120+30*vol)},${Math.round(70)})`);z.fillStyle=g}z.fill();z.clip();
    /* the sun and its glow */
    {const sy=cy-8,g=z.createRadialGradient(px,sy,0,px,sy,30);g.addColorStop(0,'rgba(255,200,110,.35)');g.addColorStop(1,'rgba(255,160,80,0)');z.fillStyle=g;z.fillRect(0,cy-17,w,34)}
    /* far dunes and the desert floor */
    z.fillStyle='#8a5a34';z.beginPath();z.moveTo(0,base);for(let x=0;x<=w;x+=3)z.lineTo(x,base-3-Math.sin(x*.045+1.3)*2.2-Math.sin(x*.11)*.8);z.lineTo(w,cy+17);z.lineTo(0,cy+17);z.fill();
    {const g=z.createLinearGradient(0,base-2,0,cy+17);g.addColorStop(0,'#c8904e');g.addColorStop(1,'#6a4222');z.fillStyle=g}z.beginPath();z.moveTo(0,base);for(let x=0;x<=w;x+=3)z.lineTo(x,base+Math.sin(x*.07)*.8);z.lineTo(w,cy+17);z.lineTo(0,cy+17);z.fill();
    /* the pile becoming a pyramid: its outline blends a soft mound into straight sides */
    const prof=x=>{const u=Math.abs(x-cx)/hw;if(u>=1)return 0;const pile=Math.pow(1-u*u,1.5),pyr=1-u;return H*(pile+(pyr-pile)*Math.pow(m,1.3))};
    const sh=(left)=>{z.beginPath();z.moveTo(left?cx-hw:cx,base);for(let x=left?cx-hw:cx;left?x<=cx:x<=cx+hw;x+=.8)z.lineTo(x,base-prof(x));z.lineTo(cx,base);z.closePath()};
    {const g=z.createLinearGradient(0,base-H,0,base);g.addColorStop(0,`rgb(${Math.round(240)},${Math.round(196+20*m)},${Math.round(130+10*m)})`);g.addColorStop(1,'#b07a40');z.fillStyle=g}sh(true);z.fill();
    {const g=z.createLinearGradient(0,base-H,0,base);g.addColorStop(0,`rgb(${Math.round(176-40*m)},${Math.round(120-40*m)},${Math.round(76-30*m)})`);g.addColorStop(1,'#6a4424');z.fillStyle=g}sh(false);z.fill();
    /* the soft grain of a pile, fading as it turns to stone */
    if(m<.8){z.fillStyle=`rgba(90,56,26,${(.25*(1-m/.8)).toFixed(3)})`;for(let i=0;i<70;i++){const h1=Math.sin(i*12.98)*43758.5,h2=Math.sin(i*78.2)*43758.5,x=cx-hw+(h1-Math.floor(h1))*hw*2,y=base-(h2-Math.floor(h2))*prof(x);z.fillRect(x,y,.6,.6)}}
    /* stone courses, near the top of the range */
    if(m>.45){const a=clamp((m-.45)/.4,0,1);z.save();sh(true);sh(false);z.clip();z.strokeStyle=`rgba(80,48,20,${(.45*a).toFixed(3)})`;z.lineWidth=.35;
      for(let k=1;k<9;k++){const y=base-H*k/9;z.beginPath();z.moveTo(cx-hw,y);z.lineTo(cx+hw,y);z.stroke();for(let x=cx-hw+((k%2)?2:0);x<cx+hw;x+=4){z.beginPath();z.moveTo(x,y);z.lineTo(x,y+H/9);z.stroke()}}z.restore()}
    /* the gold capstone at full */
    if(m>.85){const a=clamp((m-.85)/.15,0,1),ty=base-H,ch=H*.12,cw=ch*(hw/H);z.globalAlpha=a;z.shadowColor='rgba(255,210,100,.9)';z.shadowBlur=5;z.fillStyle='#ffd866';z.beginPath();z.moveTo(cx,ty);z.lineTo(cx-cw,ty+ch);z.lineTo(cx,ty+ch);z.fill();
      z.fillStyle='#c8902a';z.beginPath();z.moveTo(cx,ty);z.lineTo(cx+cw,ty+ch);z.lineTo(cx,ty+ch);z.fill();z.shadowBlur=0;z.globalAlpha=1}
    /* grains slide off its sides and blow away on the wind */
    if(Math.random()<dt*(10+14*(1-m))){const sd=Math.random()<.5?-1:1,x=cx+sd*rand(.15,.9)*hw;SD.gr.push({x,y:base-prof(x),vx:rand(6,14),vy:rand(-1,2),t:0,life:rand(.8,1.8)})}
    for(let i=SD.gr.length-1;i>=0;i--){const q=SD.gr[i];q.t+=dt;if(q.t>q.life){SD.gr.splice(i,1);continue}q.x+=q.vx*dt*slow;q.y+=q.vy*dt*slow;q.vy+=dt*4;if(q.y>base+2)q.y=base+2;
      z.fillStyle=`rgba(236,196,130,${(.8*(1-q.t/q.life)).toFixed(3)})`;z.fillRect(q.x,q.y,.7,.7)}
    if(SD.gr.length>120)SD.gr.splice(0,SD.gr.length-120);
    z.restore();cap();z.strokeStyle=`rgba(${Math.round(150+80*vol)},${Math.round(110+50*vol)},70,.8)`;z.lineWidth=1;z.stroke();
    /* the pull: the sun */
    {const sy=cy-8;z.save();z.shadowColor='rgba(255,190,90,.9)';z.shadowBlur=7+5*vol;const g=z.createRadialGradient(px-1,sy-1,0,px,sy,4.6);g.addColorStop(0,'#fff6d0');g.addColorStop(.5,'#ffc860');g.addColorStop(1,'#e07a28');
      z.fillStyle=g;z.beginPath();z.arc(px,sy,4.6,0,6.283);z.fill();z.restore()}}
  /* WET'S ZIPPER: a night sea. Far swells roll in layers under a low moon; at the pull one swell rises, its back long and
     gentle, its face steepening and going glassy green where the light comes through; near the top the lip throws forward
     and curls into a dark barrel, fringed with foam that hangs in claws off the lip, spray flying and whitewater at its foot. */
  const WV={sp:[],fm:[],v:0};
  const qb=(a,b,c,t)=>[(1-t)*(1-t)*a[0]+2*(1-t)*t*b[0]+t*t*c[0],(1-t)*(1-t)*a[1]+2*(1-t)*t*b[1]+t*t*c[1]];
  function wave(w,cy,pad,dt,vol){
    const tt=performance.now()/1000,slow=RM.matches?.3:1,px=Z.x;WV.v+=(vol-WV.v)*Math.min(1,dt*2.5);const v=WV.v,S=cy+9,H=1.5+22*v,curl=clamp((v-.35)/.55,0,1),CX=pad+6+(w*.52-pad-6)*v;
    const cap=()=>{z.beginPath();z.roundRect(2,cy-17,w-4,34,17)};
    z.save();cap();{const g=z.createLinearGradient(0,cy-17,0,S);g.addColorStop(0,'#020814');g.addColorStop(1,'#0b2640');z.fillStyle=g}z.fill();z.clip();
    {const g=z.createRadialGradient(px,cy-10,0,px,cy-10,46);g.addColorStop(0,'rgba(170,210,240,.16)');g.addColorStop(1,'rgba(170,210,240,0)');z.fillStyle=g;z.fillRect(0,cy-17,w,34)}
    /* far swells, three layers rolling at their own pace */
    for(const [yo,a,sp,c] of [[-3,1.1,.5,'#0a2a44'],[-1,1.4,.8,'#0d3654'],[1.2,1.6,1.1,'#10405f']]){z.beginPath();z.moveTo(0,cy+17);for(let x=0;x<=w;x+=2)z.lineTo(x,S+yo+Math.sin(x*.09-tt*sp*slow)*a+Math.sin(x*.031+tt*sp*.6*slow+yo)*a*.8);z.lineTo(w,cy+17);z.closePath();z.fillStyle=c;z.fill()}
    /* the moon's path on the water */
    for(let k=0;k<7;k++){const yy=S+1+k*1.1,ww=6-k*.5+Math.sin(tt*2+k)*1.4;z.fillStyle=`rgba(210,230,250,${(.22-k*.025).toFixed(3)})`;z.fillRect(px-ww/2+Math.sin(tt*1.3+k*2)*1.2,yy,ww,.45)}
    /* the wave: back, crest, lip, tip, the hollow under it and the face down to the sea */
    const L=2.5+H*.85*curl,C=[CX,S-H],T=[CX+L,S-H*(1-.5*curl)],lipC=[CX+L*.95,S-H*(1+.08*curl)],inn=[CX+L*.4,S-H*(.62-.12*curl)],innC=[CX+L*.95,S-H*.36],
      foot=[CX+L*1.15+3+2*(1-curl),S],faceC=[CX+L*.15,S-H*.05],back0=Math.max(0,CX-12-H*2.4);
    const body=()=>{z.beginPath();z.moveTo(0,cy+17);z.lineTo(0,S);z.lineTo(back0,S);z.bezierCurveTo(back0+(CX-back0)*.55,S,CX-H*.45,S-H*.92,C[0],C[1]);
      z.quadraticCurveTo(lipC[0],lipC[1],T[0],T[1]);z.quadraticCurveTo(innC[0],innC[1],inn[0],inn[1]);z.quadraticCurveTo(faceC[0],faceC[1],foot[0],foot[1]);z.lineTo(w,S);z.lineTo(w,cy+17);z.closePath()};
    if(curl>.02){/* the barrel: dark water seen inside the curl */z.beginPath();z.moveTo(T[0],T[1]);z.quadraticCurveTo(T[0]+1.5,S-H*.25,foot[0]-1,S);z.lineTo(inn[0],S);z.lineTo(inn[0],inn[1]);z.closePath();z.fillStyle='#04182a';z.fill()}
    body();{const g=z.createLinearGradient(0,S-H,0,cy+17);g.addColorStop(0,'#3fb6c8');g.addColorStop(.3,'#13708e');g.addColorStop(.7,'#08405e');g.addColorStop(1,'#021626');z.fillStyle=g}z.fill();
    /* light through the thin face, glassy green */
    if(v>.06){z.save();body();z.clip();const g=z.createRadialGradient(CX+L*.35,S-H*.5,0,CX+L*.35,S-H*.5,4+H*.75);g.addColorStop(0,`rgba(120,240,210,${(.55*v).toFixed(3)})`);g.addColorStop(.6,`rgba(60,190,190,${(.25*v).toFixed(3)})`);g.addColorStop(1,'rgba(60,190,190,0)');z.fillStyle=g;z.fillRect(0,cy-17,w,34);
      /* lines of water drawn up the face */
      z.strokeStyle='rgba(200,245,250,.18)';z.lineWidth=.4;for(let k=1;k<5;k++){const f=k/5;z.beginPath();z.moveTo(back0+(CX-back0)*f,S-H*f*f*.6);z.quadraticCurveTo(CX+L*.1,S-H*(.35+f*.5),inn[0]+L*.2*f,inn[1]+(S-inn[1])*(1-f)*.7);z.stroke()}z.restore()}
    /* the crest line */
    z.beginPath();z.moveTo(back0,S);z.bezierCurveTo(back0+(CX-back0)*.55,S,CX-H*.45,S-H*.92,C[0],C[1]);z.quadraticCurveTo(lipC[0],lipC[1],T[0],T[1]);z.strokeStyle='rgba(225,245,250,.75)';z.lineWidth=.7;z.stroke();
    /* foam along the lip, and claws hanging from it */
    if(v>.25){const fa=clamp((v-.25)/.4,0,1);z.fillStyle='rgba(238,248,252,.92)';
      for(let i=0;i<=14;i++){const t=i/14,p=qb(C,lipC,T,t),r=(.5+.9*t)*fa*(.8+.3*Math.sin(tt*6+i*1.9));z.globalAlpha=.55+.4*t;z.beginPath();z.arc(p[0]-.3,p[1]-.2,r,0,6.283);z.fill()}
      if(curl>.3){for(let k=0;k<5;k++){const t=.55+k*.1,p=qb(C,lipC,T,t),len=(1.2+k*.5)*curl*(.8+.3*Math.sin(tt*4+k));z.globalAlpha=.75;z.beginPath();z.arc(p[0]+.4,p[1]+len*.5,.55+.12*k,0,6.283);z.fill();z.beginPath();z.arc(p[0]+.9,p[1]+len,.4+.1*k,0,6.283);z.fill()}}
      z.globalAlpha=1}
    /* spray off the lip, whitewater at the foot */
    if(curl>.2&&!document.hidden){let n=dt*curl*70;while(n>0){if(Math.random()<n)WV.sp.push({x:T[0]+rand(-1.5,1),y:T[1]+rand(-1,1),vx:rand(2,14),vy:rand(-12,-3),t:0,life:rand(.4,.9),r:rand(.35,.9)});n-=1}}
    if(v>.8&&Math.random()<dt*40*(v-.8)*5)WV.fm.push({x:foot[0]+rand(-3,4),y:S+rand(-1.5,.5),t:0,life:rand(.5,1.1),r:rand(.8,1.8)});
    if(Math.random()<dt*(2+14*v))WV.fm.push({x:back0+rand(0,Math.max(1,CX-back0)),y:0,t:0,life:rand(1.2,2.4),r:0,l:rand(1.5,4)});
    z.fillStyle='rgba(238,248,252,.9)';
    for(let i=WV.sp.length-1;i>=0;i--){const q=WV.sp[i];q.t+=dt;if(q.t>q.life){WV.sp.splice(i,1);continue}q.x+=q.vx*dt*slow;q.y+=q.vy*dt*slow;q.vy+=dt*30;z.globalAlpha=1-q.t/q.life;z.beginPath();z.arc(q.x,q.y,q.r*(1+q.t),0,6.283);z.fill()}
    for(let i=WV.fm.length-1;i>=0;i--){const q=WV.fm[i];q.t+=dt;if(q.t>q.life){WV.fm.splice(i,1);continue}const f=q.t/q.life;z.globalAlpha=.7*Math.sin(Math.PI*f);
      if(q.r){z.beginPath();z.arc(q.x+f*4,q.y-f*1.5,q.r*(1+f),0,6.283);z.fill()}else{const yy=S-1-H*Math.pow(clamp((q.x-back0)/Math.max(1,CX-back0),0,1),2)*.85;z.fillRect(q.x-f*3,yy+.4,q.l,.45)}}
    z.globalAlpha=1;if(WV.sp.length>160)WV.sp.splice(0,WV.sp.length-160);if(WV.fm.length>80)WV.fm.splice(0,WV.fm.length-80);
    z.restore();cap();z.strokeStyle=`rgba(${Math.round(80+80*vol)},${Math.round(150+60*vol)},${Math.round(190+40*vol)},.75)`;z.lineWidth=1;z.stroke();
    /* the pull: a low moon over the sea */
    z.save();z.shadowColor='rgba(190,225,250,.8)';z.shadowBlur=6;const mg=z.createRadialGradient(px-1,cy-11,0,px,cy-10,3.8);mg.addColorStop(0,'#ffffff');mg.addColorStop(.6,'#dfeaf4');mg.addColorStop(1,'#9ab4c8');z.fillStyle=mg;z.beginPath();z.arc(px,cy-10,3.8,0,6.283);z.fill();z.restore()}
  /* HEAT'S ZIPPER: the pull is a coal in the dark,
     its cracks glowing and breathing. Turned up, the glow grows, then a flame catches on it and rises to a full fire, flickering and throwing
     orange sparks. A bed of embers behind it glows with it. Shut, the coal is nearly dark. */
  const HT={sp:[],tr:[],v:0,last:null};
  function ember(w,cy,pad,dt,vol){
    const tt=performance.now()/1000,slow=RM.matches?.3:1,px=Z.x;HT.v+=(vol-HT.v)*Math.min(1,dt*3);const v=HT.v,fl=clamp((v-.12)/.7,0,1),cby=cy+9,low=P.b[0]||0;if(HT.last==null)HT.last=px;const mv=px-HT.last;HT.last=px;
    /* dragging leaves sparks and embers along the way */
    if(Math.abs(mv)>.05&&!document.hidden){const n=Math.min(30,Math.abs(mv)*(1.2+2*v));for(let i=0;i<n;i++){const x=px-mv*Math.random();if(Math.random()<.55)HT.tr.push({x,y:cby+rand(-1,3),vx:rand(-2,2),vy:rand(-1.5,.5),t:0,life:rand(1.4,3.2),r:rand(.5,1.2),k:0});else HT.sp.push({x,y:cby-rand(0,4),vx:-mv*rand(2,6)+rand(-8,8),vy:-rand(8,30),t:0,life:rand(.4,1.1)})}}
    const cap=()=>{z.beginPath();z.roundRect(2,cy-17,w-4,34,17)};
    z.save();cap();z.fillStyle='#070302';z.fill();z.clip();
    /* the fire's light on everything */
    {const g=z.createRadialGradient(px,cby-4,0,px,cby-4,20+60*v);g.addColorStop(0,`rgba(255,110,30,${(.08+.42*v).toFixed(3)})`);g.addColorStop(1,'rgba(255,60,0,0)');z.fillStyle=g;z.fillRect(0,cy-17,w,34)}
    /* the ember bed behind the coal */
    for(let i=0;i<40;i++){const h1=Math.sin(i*12.9898)*43758.5,h2=Math.sin(i*78.233)*43758.5,x=4+(h1-Math.floor(h1))*Math.max(0,px-8),y=cby+2+(h2-Math.floor(h2))*5,r=1+(h2-Math.floor(h2))*1.4;
      const br=v*(.4+.6*Math.pow(Math.abs(Math.sin(tt*(.6+(i%5)*.2)*slow+i)),2))*clamp(x/(px+1)+.3,0,1);
      z.fillStyle='#1a0c06';z.beginPath();z.arc(x,y,r,0,6.283);z.fill();if(br>.03){z.fillStyle=`rgba(255,${Math.round(70+90*br)},20,${(.75*br).toFixed(3)})`;z.beginPath();z.arc(x,y,r*.55,0,6.283);z.fill()}}
    /* the flame: tongues of fire that flicker, red outside, gold within, pale at the heart */
    if(fl>.01){const Hf=5+38*fl*(.9+.2*low);z.globalCompositeOperation='lighter';
      {const g=z.createRadialGradient(px,cby-Hf*.4,0,px,cby-Hf*.4,6+Hf*.9);g.addColorStop(0,`rgba(255,120,30,${(.35*fl).toFixed(3)})`);g.addColorStop(1,'rgba(255,40,0,0)');z.fillStyle=g;z.fillRect(px-60,cy-17,120,34)}
      for(let k=0;k<7;k++){const ox=(k-3)*1.7*(1+fl*.7),hh=Hf*(k===3?1:.5+.14*((k*5)%4))*(.82+.3*Math.sin(tt*(7+k*1.7)+k*2)),wd=2.6+3.2*fl-(Math.abs(k-3))*.35,sway=Math.sin(tt*(3.4+k)+k)*1.6*fl;
        const bx=px+ox,top=cby-2-hh;const tg=[[255,60,10,.55],[255,140,30,.6],[255,214,120,.65]];
        tg.forEach(([r,g2,b2,a],j)=>{const sc=1-j*.3,ww=wd*sc,hgt=hh*(1-j*.22);z.fillStyle=`rgba(${r},${g2},${b2},${(a*Math.min(1,fl*2)).toFixed(3)})`;
          z.beginPath();z.moveTo(bx-ww,cby-1);z.quadraticCurveTo(bx-ww*1.1,cby-1-hgt*.45,bx+sway*(1-j*.2),cby-1-hgt);z.quadraticCurveTo(bx+ww*1.1,cby-1-hgt*.45,bx+ww,cby-1);z.closePath();z.fill()})}
      z.globalCompositeOperation='source-over';
      /* sparks rise from it */
      if(!document.hidden)for(let q=0;q<2;q++)if(Math.random()<dt*(6+46*fl)){HT.sp.push({x:px+rand(-3,3),y:cby-4-rand(0,Hf*.6),vx:rand(-6,6),vy:-rand(10,26),t:0,life:rand(.5,1.2)})}}
    for(let i=HT.sp.length-1;i>=0;i--){const q=HT.sp[i];q.t+=dt;if(q.t>q.life){HT.sp.splice(i,1);continue}q.x+=(q.vx+Math.sin(q.t*9+i)*6)*dt*slow;q.y+=q.vy*dt*slow;const f=1-q.t/q.life;
      q.vy+=dt*14;z.fillStyle=`rgba(255,${Math.round(120+100*f)},40,${f.toFixed(3)})`;z.fillRect(q.x,q.y,.9,.9)}
    if(HT.sp.length>160)HT.sp.splice(0,HT.sp.length-160);
    /* the trail: embers that glow on the ground, cool through orange to dark red and go out */
    z.globalCompositeOperation='lighter';for(let i=HT.tr.length-1;i>=0;i--){const q=HT.tr[i];q.t+=dt;if(q.t>q.life){HT.tr.splice(i,1);continue}const f=1-q.t/q.life,fl2=.75+.25*Math.sin(tt*9+i);q.x+=q.vx*dt*slow;q.y+=q.vy*dt*slow;q.vy+=dt*1.2;q.vx*=.98;
      const g=z.createRadialGradient(q.x,q.y,0,q.x,q.y,q.r*3.2);g.addColorStop(0,`rgba(255,${Math.round(90+130*f*f)},${Math.round(30+60*f*f)},${(f*fl2).toFixed(3)})`);g.addColorStop(.35,`rgba(255,70,10,${(.45*f*fl2).toFixed(3)})`);g.addColorStop(1,'rgba(255,30,0,0)');z.fillStyle=g;z.fillRect(q.x-q.r*3.2,q.y-q.r*3.2,q.r*6.4,q.r*6.4)}
    z.globalCompositeOperation='source-over';if(HT.tr.length>220)HT.tr.splice(0,HT.tr.length-220);
    z.restore();cap();z.strokeStyle=`rgba(${Math.round(90+150*v)},${Math.round(40+60*v)},20,.8)`;z.lineWidth=1;z.stroke();
    /* the coal itself: a rough dark lump whose cracks glow and breathe */
    {z.save();z.translate(px,cby);const br=.15+.85*v,pulse=.75+.25*Math.sin(tt*2.2*slow);
      z.shadowColor=`rgba(255,90,20,${(.3+.6*v).toFixed(2)})`;z.shadowBlur=4+8*v;const g=z.createRadialGradient(-1.4,-1.6,0,0,0,5.6);g.addColorStop(0,'#3a2a24');g.addColorStop(1,'#0c0806');z.fillStyle=g;
      z.beginPath();const pts=[[-5.4,.6],[-4.4,-2.6],[-1.6,-4.2],[1.8,-3.8],[4.6,-2.2],[5.6,.8],[3.8,3.4],[-.6,3.8],[-4,3]];pts.forEach(([x,y],i)=>i?z.lineTo(x,y):z.moveTo(x,y));z.closePath();z.fill();z.shadowBlur=0;
      z.globalCompositeOperation='lighter';z.lineCap='round';
      for(const cr of [[[-4,-1],[-1.6,0],[.6,-1.6],[3.4,-1]],[[-1.6,0],[-.6,2.4],[2,2.8]],[[.6,-1.6],[1.2,-3.4]]]){
        for(const [wd,c] of [[1.6,[255,70,10,.45]],[.6,[255,180,70,.9]]]){z.strokeStyle=`rgba(${c[0]},${c[1]},${c[2]},${(c[3]*br*pulse).toFixed(3)})`;z.lineWidth=wd;z.beginPath();cr.forEach(([x,y],i)=>i?z.lineTo(x,y):z.moveTo(x,y));z.stroke()}}
      z.globalCompositeOperation='source-over';z.restore()}}
  /* BREATH'S ZIPPER: soft mist drifts along a night sky; turned up,
     it gathers into the curling cloud spirals of Japanese painting, brushed in pale silver with gold edges, more and fuller the louder, each
     turning slowly with a tail of mist behind it. The pull is a small gold spiral crest. */
  const BR={v:0};
  function mistSwirl(w,cy,pad,dt,vol){
    const tt=performance.now()/1000,slow=RM.matches?.3:1,px=Z.x;BR.v+=(vol-BR.v)*Math.min(1,dt*2);const v=BR.v;
    const cap=()=>{z.beginPath();z.roundRect(2,cy-17,w-4,34,17)};
    z.save();cap();{const g=z.createLinearGradient(0,cy-17,0,cy+17);g.addColorStop(0,'#0c1224');g.addColorStop(1,'#04060e');z.fillStyle=g}z.fill();z.clip();
    /* the mist: long soft bands drifting, thinning as it gathers into swirls */
    for(let i=0;i<7;i++){const x=((i*37+tt*(2+i%3)*slow)%(w+60))-30,y=cy-10+(i%4)*6+Math.sin(tt*.3+i)*1.5,rw=26+(i%3)*10,a=(.12+.06*(i%2))*(1-.6*v);
      z.save();z.translate(x,y);z.scale(1,.22);const g=z.createRadialGradient(0,0,0,0,0,rw);g.addColorStop(0,`rgba(200,214,232,${a.toFixed(3)})`);g.addColorStop(1,'rgba(200,214,232,0)');z.fillStyle=g;z.beginPath();z.arc(0,0,rw,0,6.283);z.fill();z.restore()}
    /* a brushed stroke: drawn as short pieces, the width swelling then tapering like a brush */
    const brush=(pts,wmax,col)=>{const n=pts.length;for(let i=1;i<n;i++){const f=i/n,wd=wmax*Math.sin(Math.PI*Math.min(1,f*1.15))+.15;z.strokeStyle=col;z.lineWidth=wd;z.beginPath();z.moveTo(pts[i-1][0],pts[i-1][1]);z.lineTo(pts[i][0],pts[i][1]);z.stroke()}};
    z.lineCap='round';
    /* the swirls, left of the pull, appearing in order as it is turned up */
    for(let i=0;;i++){const x=12+i*19,yy=cy+((i%2)?3.5:-3.5);if(x>px-4||x>w-10)break;const a=clamp(v*1.9-i*.12,0,1)*clamp((px-x)/12,0,1);if(a<.03)continue;
      const R=3.2+3.6*a,turns=1.1+1.3*a,rot=tt*.5*slow*(i%2?-1:1)+i,pts=[];
      /* the tail of mist streaming back from the swirl */
      for(let k=0;k<=14;k++){const f=k/14;pts.push([x-R-f*(10+8*a),yy+R*.95-Math.sin(f*3.1)*1.2*a])}pts.reverse();
      for(let k=0;k<=40;k++){const f=k/40,th=rot+Math.PI*.5+f*turns*6.283,r=R*(1-f*.92);pts.push([x+Math.cos(th)*r,yy+Math.sin(th)*r])}
      brush(pts,2.2*a,`rgba(214,180,96,${(.55*a).toFixed(3)})`);brush(pts,1.4*a,`rgba(226,234,246,${(.85*a).toFixed(3)})`)}
    z.restore();cap();z.strokeStyle=`rgba(${Math.round(120+90*vol)},${Math.round(130+60*vol)},${Math.round(160-20*vol)},.75)`;z.lineWidth=1;z.stroke();
    /* the pull: a gold spiral crest */
    {z.save();z.translate(px,cy);z.shadowColor='rgba(230,200,120,.7)';z.shadowBlur=4+4*v;z.fillStyle='#0e1426';z.beginPath();z.arc(0,0,5.2,0,6.283);z.fill();z.shadowBlur=0;
      z.strokeStyle='#e0c070';z.lineWidth=.9;z.beginPath();z.arc(0,0,5.2,0,6.283);z.stroke();z.lineWidth=.8;z.lineCap='round';z.beginPath();
      for(let k=0;k<=36;k++){const f=k/36,th=-tt*.8*slow+f*2.2*6.283,r=4.2*(1-f*.9);k?z.lineTo(Math.cos(th)*r,Math.sin(th)*r):z.moveTo(Math.cos(th)*r,Math.sin(th)*r)}z.stroke();z.restore()}}
  /* BREATH'S ZIPPER: a misty wind pushing across a sparkling cosmos. Mist streams in from the left up to the pull and is
     carried by a wind that curls into slow swirls (a few drifting eddies bend it round); turned up, the wind thickens and quickens
     and the eddies spin harder with the sound; dragging the pull sends a gust through it. Behind it the stars twinkle softly in
     pale blue, lilac and gold, brighter where the mist passes over them. The pull is a small orb of turning mist. */
  const CW={p:[],v:0,gust:0,last:null,vx:[{x:.2,y:-4,s:1},{x:.55,y:5,s:-1},{x:.85,y:-2,s:1}],spr:null};
  const cwSprite=()=>{const c=document.createElement('canvas');c.width=c.height=48;const g=c.getContext('2d'),q=g.createRadialGradient(24,24,0,24,24,24);
    q.addColorStop(0,'rgba(214,224,250,.9)');q.addColorStop(.35,'rgba(196,208,244,.45)');q.addColorStop(1,'rgba(180,192,236,0)');g.fillStyle=q;g.fillRect(0,0,48,48);return c};
  function cosmicWind(w,cy,pad,dt,vol){
    const tt=performance.now()/1000,slow=RM.matches?.3:1,px=Z.x;CW.v+=(vol-CW.v)*Math.min(1,dt*1.6);const v=CW.v;if(!CW.spr)CW.spr=cwSprite();
    if(CW.last==null)CW.last=px;const mv=px-CW.last;CW.last=px;CW.gust+=(clamp(mv/Math.max(dt,.008)*.35,-60,60)-CW.gust)*Math.min(1,dt*2.2);
    const snd=(P.b[2]+P.b[3]+P.b[4])/3,low=(P.b[0]+P.b[1])/2;
    z.save();capP(w,cy);{const g=z.createLinearGradient(0,cy-17,0,cy+17);g.addColorStop(0,'#070818');g.addColorStop(.55,'#0d0c26');g.addColorStop(1,'#120a2a');z.fillStyle=g}z.fill();z.clip();
    /* faint nebulae drifting */
    for(let i=0;i<3;i++){const nx=w*(.18+.33*i)+Math.sin(tt*.05+i*2)*12,ny=cy+Math.sin(tt*.07+i)*5,g=z.createRadialGradient(nx,ny,0,nx,ny,34);
      const c=[[120,90,200],[60,120,190],[150,90,170]][i];g.addColorStop(0,`rgba(${c[0]},${c[1]},${c[2]},${(.13+.08*v).toFixed(3)})`);g.addColorStop(1,`rgba(${c[0]},${c[1]},${c[2]},0)`);z.fillStyle=g;z.fillRect(0,cy-17,w,34)}
    /* the stars: soft points that twinkle; the mist lights them as it passes */
    for(let i=0;i<70;i++){const h1=Math.sin(i*12.9898)*43758.5453,h2=Math.sin(i*78.233)*12543.17,x=(h1-Math.floor(h1))*w,y=cy-15+(h2-Math.floor(h2))*30;
      const tw=.5+.5*Math.sin(tt*(1.1+(i%7)*.37)*slow+i*1.7),near=x<px?clamp(v*1.6,0,1):.25,a=(.18+.5*tw)*(.45+.55*near)*(1+snd*.6);
      const c=i%5===0?'255,226,170':i%3===0?'212,196,255':'198,218,255',r=(i%9===0?.95:.5)*(.8+.4*tw);
      if(i%9===0){const g=z.createRadialGradient(x,y,0,x,y,r*4);g.addColorStop(0,`rgba(${c},${(a*.5).toFixed(3)})`);g.addColorStop(1,`rgba(${c},0)`);z.fillStyle=g;z.fillRect(x-r*4,y-r*4,r*8,r*8)}
      z.fillStyle=`rgba(${c},${Math.min(.9,a).toFixed(3)})`;z.beginPath();z.arc(x,y,r,0,6.283);z.fill()}
    /* the wind: a steady push to the right bent round a few drifting eddies */
    const U=(8+46*v)*slow+CW.gust*.6,G=(26+70*v)*(1+snd*.8)*slow;
    CW.vx.forEach((e,j)=>{e.x+=((4+10*v)*slow/w)*dt;if(e.x>1.15){e.x=-.15;e.y=rand(-6,6);e.s=Math.random()<.5?-1:1}});
    const vel=(x,y)=>{let ux=U,uy=Math.sin(x*.05+tt*.6)*(2+4*v);for(const e of CW.vx){const ex=e.x*w,ey=cy+e.y,dx=x-ex,dy=y-ey,d2=dx*dx+dy*dy+36;const f=e.s*G*Math.exp(-d2/900);ux+=-dy*f/Math.sqrt(d2);uy+=dx*f/Math.sqrt(d2)}return [ux,uy]};
    let n=dt*(10+75*Math.pow(v,1.2))*(px>pad+2?1:0);while(n>0){if(Math.random()<n)CW.p.push({x:rand(-14,-2),y:cy+rand(-15,15),t:0,life:rand(4,8),sz:rand(4,9),wisp:Math.random()<.3,ox:null,oy:null});n-=1}
    if(CW.p.length<6&&v>.02)for(let k=0;k<40;k++)CW.p.push({x:rand(0,Math.max(4,px)),y:cy+rand(-15,15),t:rand(0,3),life:rand(4,8),sz:rand(4,9),wisp:Math.random()<.3,ox:null,oy:null});
    for(let i=CW.p.length-1;i>=0;i--){const q=CW.p[i],[ux,uy]=vel(q.x,q.y);q.ox=q.x;q.oy=q.y;q.x+=ux*dt;q.y+=uy*dt;q.t+=dt;
      if(q.t>q.life||q.x>px+14||q.y<cy-24||q.y>cy+24){CW.p.splice(i,1);continue}
      const f=q.t/q.life,edge=clamp((px+8-q.x)/16,0,1)*clamp((q.x+14)/26,0,1),a=Math.min(1,f*5)*(1-f)*edge*(.06+.1*v)*(1+low*.5);if(a<.004)continue;
      const sp=Math.hypot(ux,uy),ang=Math.atan2(uy,ux),r=q.sz*(.8+f*.9);
      z.save();z.translate(q.x,q.y);z.rotate(ang);z.scale(1+Math.min(1.6,sp/40),.55);z.globalAlpha=a;z.drawImage(CW.spr,-r,-r,r*2,r*2);z.restore();
      if(q.wisp&&q.ox!=null){z.globalAlpha=a*2.2;z.strokeStyle='rgba(220,230,255,1)';z.lineWidth=.35;z.beginPath();z.moveTo(q.x-ux*.12,q.y-uy*.12);z.lineTo(q.x,q.y);z.stroke()}}
    z.globalAlpha=1;if(CW.p.length>420)CW.p.splice(0,CW.p.length-420);
    z.restore();capP(w,cy);z.strokeStyle=`rgba(${Math.round(150+60*v)},${Math.round(160+50*v)},230,.7)`;z.lineWidth=1;z.stroke();
    /* the pull: an orb of turning mist */
    {z.save();z.translate(px,cy);z.shadowColor='rgba(190,206,255,.85)';z.shadowBlur=5+5*v+snd*4;
      const g=z.createRadialGradient(-1.6,-1.8,0,0,0,6);g.addColorStop(0,'#eef2ff');g.addColorStop(.5,'#9aa8d8');g.addColorStop(1,'#2a2e5a');z.fillStyle=g;z.beginPath();z.arc(0,0,6,0,6.283);z.fill();z.shadowBlur=0;
      z.strokeStyle='rgba(240,244,255,.85)';z.lineWidth=.8;z.lineCap='round';for(let a2=0;a2<2;a2++){z.beginPath();
        for(let k=0;k<=30;k++){const f=k/30,th=-tt*(1.2+v)*slow+a2*Math.PI+f*1.6*6.283,r=5*(1-f*.85);k?z.lineTo(Math.cos(th)*r,Math.sin(th)*r*.8):z.moveTo(Math.cos(th)*r,Math.sin(th)*r*.8)}z.stroke()}
      z.restore()}}
  const capP=(w,cy)=>{z.beginPath();z.roundRect(2,cy-17,w-4,34,17)};
  /* FREEZE'S ZIPPER: a snowfall at night. Fine distant flakes, mid flakes with a few turning crystals, and big soft flakes close by, each depth
     at its own speed; dragging blows a wind through them; turned up, the snow thickens and the drifts deepen under a soft moon and snowy pines.
     The pull is a large glowing crystal. */
  const FZ={fl:[],v:0,gust:0,last:null};
  const crystal=(r,lw)=>{z.lineWidth=lw;z.lineCap='round';for(let k=0;k<6;k++){z.rotate(Math.PI/3);z.beginPath();z.moveTo(0,0);z.lineTo(0,-r);z.moveTo(0,-r*.55);z.lineTo(-r*.28,-r*.78);z.moveTo(0,-r*.55);z.lineTo(r*.28,-r*.78);z.moveTo(0,-r*.3);z.lineTo(-r*.18,-r*.42);z.moveTo(0,-r*.3);z.lineTo(r*.18,-r*.42);z.stroke()}};
  function snowDeer(w,cy,pad,dt,vol){
    const tt=performance.now()/1000,slow=RM.matches?.3:1,px=Z.x;FZ.v+=(vol-FZ.v)*Math.min(1,dt*1.5);const v=FZ.v;
    if(FZ.last==null)FZ.last=px;const mv=px-FZ.last;FZ.last=px;FZ.gust+=(clamp(mv/Math.max(dt,.008)*.12,-14,14)-FZ.gust)*Math.min(1,dt*1.6);
    z.save();capP(w,cy);{const g=z.createLinearGradient(0,cy-17,0,cy+17);g.addColorStop(0,'#0a1636');g.addColorStop(.6,'#13244a');g.addColorStop(1,'#1c3058');z.fillStyle=g}z.fill();z.clip();
    /* the moon behind the snow, and its halo */
    {const mx=w*.8,my=cy-8,g=z.createRadialGradient(mx,my,0,mx,my,34);g.addColorStop(0,`rgba(214,228,255,${(.28+.1*v).toFixed(3)})`);g.addColorStop(.12,'rgba(200,218,255,.16)');g.addColorStop(1,'rgba(200,218,255,0)');z.fillStyle=g;z.fillRect(0,cy-17,w,34);
      z.fillStyle='rgba(236,242,255,.85)';z.beginPath();z.arc(mx,my,3.4,0,6.283);z.fill()}
    /* far pines, snow on their shoulders */
    for(let i=0;i<14;i++){const h1=Math.sin(i*41.7)*43758.5,x=(h1-Math.floor(h1))*w,hgt=7+(i%4)*2.4,b2=cy+12;z.fillStyle='rgba(12,26,50,.85)';z.beginPath();z.moveTo(x,b2-hgt);z.lineTo(x-3.4,b2);z.lineTo(x+3.4,b2);z.fill();
      z.fillStyle=`rgba(220,232,250,${(.35+.4*v).toFixed(3)})`;z.beginPath();z.moveTo(x,b2-hgt);z.lineTo(x-1.1,b2-hgt+3);z.lineTo(x+1.1,b2-hgt+3);z.fill()}
    /* the falling snow: three depths */
    if(!FZ.fl.length)for(let k=0;k<50;k++)FZ.fl.push({L:k%3?0:1,x:rand(0,w),y:rand(cy-17,cy+12),r:k%3?rand(.3,.55):rand(.65,1.05),vy:k%3?rand(2.6,4.2):rand(5,7.5),ph:rand(0,6.28),rot:0,vr:0});
    let n=dt*(8+150*Math.pow(v,1.3));while(n>0){if(Math.random()<n){const r0=Math.random(),L=r0<.5?0:r0<.85?1:r0<.95?2:3;
      FZ.fl.push({L,x:rand(-10,w+10),y:cy-19-rand(0,4),r:[rand(.3,.55),rand(.65,1.05),rand(1.6,2.7),rand(1.4,2.1)][L],vy:[rand(2.6,4.2),rand(5,7.5),rand(9,13),rand(4,6)][L],ph:rand(0,6.28),rot:rand(0,6.28),vr:rand(-.8,.8)})}n-=1}
    const ground=x=>cy+13.6-2.6*v+Math.sin(x*.07+1)*1.1+Math.sin(x*.19)*.4;
    for(let i=FZ.fl.length-1;i>=0;i--){const q=FZ.fl[i],par=[.35,.7,1.3,.8][q.L];q.y+=q.vy*dt*slow;q.x+=(FZ.gust*par+Math.sin(tt*.9+q.ph)*(1.4+q.L))*dt*slow;q.rot+=q.vr*dt;
      if(q.y>(q.L===2?cy+19:ground(q.x)+.5)||q.x<-14||q.x>w+14){FZ.fl.splice(i,1);continue}
      if(q.L===2){const g=z.createRadialGradient(q.x,q.y,0,q.x,q.y,q.r);g.addColorStop(0,'rgba(240,246,255,.42)');g.addColorStop(1,'rgba(240,246,255,0)');z.fillStyle=g;z.fillRect(q.x-q.r,q.y-q.r,q.r*2,q.r*2)}
      else if(q.L===3){z.save();z.translate(q.x,q.y);z.rotate(q.rot);z.strokeStyle='rgba(236,244,255,.85)';crystal(q.r,.3);z.restore()}
      else{z.fillStyle=`rgba(244,248,255,${q.L?.88:.55})`;z.beginPath();z.arc(q.x,q.y,q.r,0,6.283);z.fill()}}
    if(FZ.fl.length>520)FZ.fl.splice(0,FZ.fl.length-520);
    /* the drifts, deepening */
    {const g=z.createLinearGradient(0,cy+6,0,cy+17);g.addColorStop(0,'#f2f6ff');g.addColorStop(1,'#9eb4d4');z.fillStyle=g}z.beginPath();z.moveTo(0,ground(0));for(let x=0;x<=w;x+=2)z.lineTo(x,ground(x));z.lineTo(w,cy+17);z.lineTo(0,cy+17);z.fill();
    z.strokeStyle='rgba(255,255,255,.5)';z.lineWidth=.4;z.beginPath();for(let x=0;x<=w;x+=2)x?z.lineTo(x,ground(x)):z.moveTo(x,ground(x));z.stroke();
    z.restore();capP(w,cy);z.strokeStyle='rgba(180,206,240,.85)';z.lineWidth=1;z.stroke();
    /* the pull: a large crystal */
    z.save();z.translate(px,cy-3);z.rotate(tt*.25*slow);z.shadowColor='rgba(190,224,255,.95)';z.shadowBlur=6+4*v;z.strokeStyle='#eef6ff';crystal(6.4,.9);z.shadowBlur=0;z.fillStyle='#eef6ff';z.beginPath();z.arc(0,0,1,0,6.283);z.fill();z.restore()}

  /* AVERNUS'S ZIPPER: a caterpillar inches along a branch with the pull; past a third it wraps itself in a
     jade chrysalis; past six tenths a butterfly with shifting blue wings opens out of it and hovers. The louder, the more small blue butterflies fly. */
  const MB={v:0};
  function butterfly(w,cy,pad,dt,vol){
    const tt=performance.now()/1000,slow=RM.matches?.3:1,px=Z.x;MB.v+=(vol-MB.v)*Math.min(1,dt*3);const m=MB.v,by=x=>cy+8+Math.sin(x*.06)*1.6;
    z.save();capP(w,cy);{const g=z.createLinearGradient(0,cy-17,0,cy+17);g.addColorStop(0,'#1c0c34');g.addColorStop(1,'#06020c');z.fillStyle=g}z.fill();z.clip();
    {const g=z.createRadialGradient(px,cy,0,px,cy,40);g.addColorStop(0,`rgba(80,140,255,${(.05+.18*m).toFixed(3)})`);g.addColorStop(1,'rgba(80,140,255,0)');z.fillStyle=g;z.fillRect(0,cy-17,w,34)}
    /* the branch and its leaves */
    z.beginPath();for(let x=0;x<=w;x+=1.5)x?z.lineTo(x,by(x)):z.moveTo(x,by(x));z.strokeStyle='#4a3020';z.lineWidth=1.6;z.stroke();
    for(let x=8;x<w;x+=17){const up=(x/17|0)%2?-1:1;z.save();z.translate(x,by(x));z.rotate(up*.6+Math.sin(tt+x)*.08);const g=z.createLinearGradient(0,0,6,0);g.addColorStop(0,'#3a7a2a');g.addColorStop(1,'#1c4a14');z.fillStyle=g;
      z.beginPath();z.moveTo(0,0);z.quadraticCurveTo(3,-2.4*up,6.5,0);z.quadraticCurveTo(3,1.2*up,0,0);z.fill();z.restore()}
    const wing=(x,y,sc,flap,ph,al)=>{const op=.18+.82*Math.abs(Math.cos(flap));z.save();z.translate(x,y);z.scale(sc,sc);z.globalAlpha=al;
      for(const sd of [-1,1]){z.save();z.scale(sd*op,1);const h=208+26*Math.sin(tt*1.3+ph+sd),g=z.createRadialGradient(2,-1,0,4,0,11);g.addColorStop(0,`hsl(${h},100%,62%)`);g.addColorStop(.55,`hsl(${h+28},92%,42%)`);g.addColorStop(1,'#04040c');z.fillStyle=g;
        z.beginPath();z.moveTo(.3,-.6);z.bezierCurveTo(4,-8,10,-9.5,11,-4.6);z.bezierCurveTo(11.4,-2,6,-.6,.4,.2);z.fill();
        z.beginPath();z.moveTo(.3,.4);z.bezierCurveTo(6,1.2,9,4.6,6.4,7.6);z.bezierCurveTo(4,9,1.2,5,.3,1.4);z.fill();
        z.strokeStyle='rgba(0,0,0,.85)';z.lineWidth=.6;z.beginPath();z.moveTo(.3,-.6);z.bezierCurveTo(4,-8,10,-9.5,11,-4.6);z.stroke();
        z.fillStyle='rgba(235,240,255,.8)';z.beginPath();z.arc(9.4,-5.6,.5,0,6.283);z.arc(8,-7.2,.4,0,6.283);z.fill();z.restore()}
      z.fillStyle='#120a18';z.beginPath();z.ellipse(0,0,.9,4,0,0,6.283);z.fill();z.strokeStyle='#120a18';z.lineWidth=.35;z.beginPath();z.moveTo(0,-3.6);z.quadraticCurveTo(-1,-6,-2.4,-6.6);z.moveTo(0,-3.6);z.quadraticCurveTo(1,-6,2.4,-6.6);z.stroke();z.restore();z.globalAlpha=1};
    /* the little butterflies, more the louder */
    const N=Math.round(Math.pow(m,1.2)*12);for(let i=0;i<N;i++){const x=((i*53.7+tt*(5+(i%4)*3)*slow)%(w+20))-10,y=cy-4+Math.sin(tt*(1.1+i*.17)*slow+i)*9;wing(x,y,.26+(i%3)*.05,tt*(9+i%3)+i,i,Math.min(1,m*3))}
    /* the caterpillar */
    const ca=0;if(ca>.01){z.globalAlpha=ca;for(let i=8;i>=0;i--){const ph=tt*3*slow-i*.6,x=px-i*2.3*(1-.12*Math.sin(ph)),y=by(x)-1.8-Math.max(0,Math.sin(ph))*1.3;
      const g=z.createRadialGradient(x-.5,y-.6,0,x,y,1.9);g.addColorStop(0,'#c8f070');g.addColorStop(1,'#3a8a18');z.fillStyle=g;z.beginPath();z.arc(x,y,i===0?2.1:1.75,0,6.283);z.fill();
      if(i>0){z.fillStyle='#1a2a08';z.beginPath();z.arc(x,y-1,.35,0,6.283);z.fill();z.fillStyle='#f0d040';z.beginPath();z.arc(x+.5,y-.9,.25,0,6.283);z.fill()}}
      const hx=px,hy=by(px)-2;z.fillStyle='#000';z.beginPath();z.arc(hx+1,hy-.5,.45,0,6.283);z.fill();z.strokeStyle='#2a4a10';z.lineWidth=.35;z.beginPath();z.moveTo(hx+.4,hy-1.6);z.lineTo(hx+1.6,hy-3.4);z.stroke();z.globalAlpha=1}
    /* the chrysalis */
    const cr=1-clamp((m-.6)/.12,0,1);if(cr>.01){z.globalAlpha=cr;const tr=clamp((m-.35)/.25,0,1),x=px+Math.sin(tt*(5+14*tr))*(.2+.9*tr),y0=by(px);z.strokeStyle='#4a3020';z.lineWidth=.5;z.beginPath();z.moveTo(px,y0);z.lineTo(x,y0-1.5);z.stroke();
      z.save();/* it stands on the branch (there is no room below it) */
      const sh=.5+.5*Math.sin(tt*1.4),g=z.createLinearGradient(x-3.6,0,x+3.6,0);g.addColorStop(0,'#5a5e6a');g.addColorStop(.3+.25*sh,'#f6f8fc');g.addColorStop(.75,'#a4aab6');g.addColorStop(1,'#3e424c');z.fillStyle=g;
      z.shadowColor='rgba(200,215,255,.6)';z.shadowBlur=3;z.beginPath();z.moveTo(x,y0-1.5);z.bezierCurveTo(x+4.6,y0-3,x+3.6,y0-11,x,y0-12.6);z.bezierCurveTo(x-3.6,y0-11,x-4.6,y0-3,x,y0-1.5);z.fill();z.shadowBlur=0;
      z.strokeStyle='rgba(60,64,76,.5)';z.lineWidth=.3;for(let k=1;k<6;k++){const yy=y0-1.5-k*1.9;z.beginPath();z.moveTo(x-3.2+Math.abs(k-3)*.4,yy);z.quadraticCurveTo(x,yy+.7,x+3.2-Math.abs(k-3)*.4,yy);z.stroke()}
      if(tr>.5){z.strokeStyle=`rgba(150,200,255,${((tr-.5)*2).toFixed(3)})`;z.lineWidth=.5;z.beginPath();z.moveTo(x-.2,y0-12.4);z.lineTo(x+.6,y0-10.6);z.lineTo(x-.4,y0-9.2);z.lineTo(x+.4,y0-7.8);z.stroke()}
      z.restore();z.globalAlpha=1}
    /* the butterfly */
    const bu=clamp((m-.6)/.15,0,1);if(bu>.01){const sc=.55+.55*clamp((m-.6)/.4,0,1);wing(Math.min(px,w-15),cy-4+Math.sin(tt*2*slow)*1.5,sc,tt*5.5,0,bu)}
    z.restore();capP(w,cy);z.strokeStyle=`rgba(${Math.round(110+40*m)},${Math.round(80+100*m)},${Math.round(200+50*m)},.8)`;z.lineWidth=1;z.stroke()}

  /* ANIMAL ATTRACTION'S ZIPPER, painted like an Aztec codex: two jaguars in flat ochre with black ring spots and heavy
     black outlines, turquoise and red collars, walk toward each other between bands of stepped temples as the volume
     goes up; near the top they meet in the middle, close their eyes and touch noses, and little codex flowers rise. */
  const LP={ht:[],v:0};
  const AZ={ink:'#140a04',och:'#e3a32c',cre:'#f1e2b8',tq:'#2fa59a',red:'#b8321e',dk:'#3a120a'};
  const azf=(fill,lw)=>{z.fillStyle=fill;z.fill();z.strokeStyle=AZ.ink;z.lineWidth=lw||.8;z.stroke()};
  const leopard=(kiss,tt,sid,step)=>{/* drawn facing right, the nose tip near (9,-3) */
    z.lineJoin='round';z.lineCap='round';
    /* tail: a thick curl, outlined, with rings */
    const tw=Math.sin(tt*1.4+sid)*1.2;
    const tail=()=>{z.beginPath();z.moveTo(-23,0);z.bezierCurveTo(-30,-1,-31,-8+tw,-27,-10+tw);z.bezierCurveTo(-24.5,-11+tw,-23.5,-8+tw,-25.5,-7.5+tw)};
    tail();z.strokeStyle=AZ.ink;z.lineWidth=3.4;z.stroke();tail();z.strokeStyle=AZ.och;z.lineWidth=1.9;z.stroke();
    z.strokeStyle=AZ.ink;z.lineWidth=.6;for(const [x,y] of [[-27.4,-2.2],[-29.4,-5.6],[-27.6,-9.6+tw]]){z.beginPath();z.arc(x,y,.55,0,6.283);z.stroke()}
    /* legs: blocky, with claws */
    const lg=[[-21.5,step],[-17.5,-step],[-6.5,-step],[-2.5,step]];
    for(const [lx,o] of lg){z.beginPath();z.rect(lx,4.5,3.2,6.4+o*.4);azf(AZ.och,.7);z.beginPath();z.rect(lx-.4,10.4+o*.4,4,1.3);azf(AZ.cre,.6);
      z.strokeStyle=AZ.ink;z.lineWidth=.4;for(let k=1;k<3;k++){z.beginPath();z.moveTo(lx-.4+k*1.33,10.4+o*.4);z.lineTo(lx-.4+k*1.33,11.7+o*.4);z.stroke()}}
    /* body: a long flat-backed block, cream belly band */
    z.beginPath();z.roundRect(-24,-3.6,26,10,[4,2,3,4]);azf(AZ.och,.9);
    z.save();z.beginPath();z.roundRect(-24,-3.6,26,10,[4,2,3,4]);z.clip();z.fillStyle=AZ.cre;z.fillRect(-24,4.2,26,3);z.strokeStyle=AZ.ink;z.lineWidth=.5;z.beginPath();z.moveTo(-24,4.2);z.lineTo(2,4.2);z.stroke();z.restore();
    /* ring spots, each with a dot */
    z.strokeStyle=AZ.ink;z.fillStyle=AZ.ink;z.lineWidth=.55;
    for(const [x,y] of [[-20.5,-.8],[-16,0],[-11.5,-1],[-7,.2],[-18.2,2.6],[-13.6,2.6],[-9.2,2.8],[-4.8,2.4],[-22.4,2]]){z.beginPath();z.arc(x,y,1.25,0,6.283);z.stroke();z.beginPath();z.arc(x,y,.35,0,6.283);z.fill()}
    /* collar: turquoise beads on red */
    z.beginPath();z.rect(-1.4,-4.6,2.8,10);azf(AZ.red,.6);for(let k=0;k<4;k++){z.beginPath();z.arc(0,-3.4+k*2.5,.8,0,6.283);azf(AZ.tq,.4)}
    /* head: squared, turned a little into the kiss */
    z.save();z.translate(4,-3.6);z.rotate(kiss*.12);
    z.beginPath();z.moveTo(-3.4,-4);z.lineTo(1.6,-5.4);z.lineTo(5.4,-3.4);z.lineTo(5.6,-1);z.lineTo(4.2,1.8);z.lineTo(-3.4,3.2);z.closePath();azf(AZ.och,.9);
    /* ear with a red plug */
    z.beginPath();z.arc(-1.4,-4.6,1.7,Math.PI,0);z.closePath();azf(AZ.och,.7);z.beginPath();z.arc(-1.4,-4.7,.6,0,6.283);azf(AZ.red,.4);
    /* muzzle and nose */
    z.beginPath();z.moveTo(2.4,-.6);z.lineTo(5.6,-1);z.lineTo(4.2,1.8);z.lineTo(1.4,2.2);z.closePath();azf(AZ.cre,.6);
    z.beginPath();z.arc(5.4,-1.6,.75,0,6.283);azf(AZ.ink,.3);
    /* mouth: a red line with a white fang, closed in the kiss */
    if(kiss<.5){z.beginPath();z.moveTo(1.8,1.2);z.lineTo(4.4,.7);z.strokeStyle=AZ.red;z.lineWidth=.8;z.stroke();z.beginPath();z.moveTo(3.2,.8);z.lineTo(3.6,2);z.lineTo(4,.8);z.closePath();azf('#fff8e8',.3)}
    /* the codex eye: a white almond with a black dot, or a closed line */
    if(kiss>.5){z.strokeStyle=AZ.ink;z.lineWidth=.7;z.beginPath();z.arc(1.6,-2.6,1.2,.2,Math.PI-.2);z.stroke()}
    else{z.beginPath();z.ellipse(1.6,-2.4,1.6,1.1,-.1,0,6.283);azf('#fff8e8',.6);z.beginPath();z.arc(2.3,-2.4,.6,0,6.283);z.fillStyle=AZ.ink;z.fill()}
    /* spots on the head and a black brow stroke */
    z.strokeStyle=AZ.ink;z.lineWidth=.45;for(const [x,y] of [[-2,-1.6],[-1.8,1],[.4,-3.9]]){z.beginPath();z.arc(x,y,.6,0,6.283);z.stroke()}
    z.restore()};
  /* a band of stepped temples, flat red on cream, outlined */
  const azBand=(w,y,h,up)=>{z.fillStyle=AZ.cre;z.fillRect(0,y,w,h);z.fillStyle=AZ.red;z.strokeStyle=AZ.ink;z.lineWidth=.45;
    for(let x=-2;x<w+8;x+=9){const b=up?y+h:y,d=up?-1:1,s=h/3;z.beginPath();z.moveTo(x,b);z.lineTo(x,b+d*s);z.lineTo(x+1.5,b+d*s);z.lineTo(x+1.5,b+d*s*2);z.lineTo(x+3,b+d*s*2);z.lineTo(x+3,b+d*h);z.lineTo(x+4,b+d*h);z.lineTo(x+4,b+d*s*2);z.lineTo(x+5.5,b+d*s*2);z.lineTo(x+5.5,b+d*s);z.lineTo(x+7,b+d*s);z.lineTo(x+7,b);z.closePath();z.fill();z.stroke()}
    z.fillStyle=AZ.tq;for(let x=2.5;x<w;x+=9){z.fillRect(x+5.6,up?y+h-1.3:y+.3,1.8,1)}
    z.strokeStyle=AZ.ink;z.lineWidth=.7;z.beginPath();z.moveTo(0,up?y:y+h);z.lineTo(w,up?y:y+h);z.stroke()};
  const azFlower=(x,y,s,a,col)=>{z.save();z.translate(x,y);z.scale(s,s);z.globalAlpha=a;for(let k=0;k<4;k++){z.rotate(Math.PI/2);z.beginPath();z.ellipse(0,-1.5,1,1.4,0,0,6.283);azf(col,.45)}z.beginPath();z.arc(0,0,.8,0,6.283);azf(AZ.och,.4);z.restore()};
  function leopards(w,cy,pad,dt,vol){
    const tt=performance.now()/1000,slow=RM.matches?.3:1;LP.v+=(vol-LP.v)*Math.min(1,dt*2.5);const v=LP.v,kiss=clamp((v-.9)/.08,0,1),g0=(1-v)*(w*.5-38),hl=w*.5-1.2-g0,hr=w*.5+1.2+g0;
    z.save();capP(w,cy);{const g=z.createLinearGradient(0,cy-17,0,cy+17);g.addColorStop(0,'#5a1c0e');g.addColorStop(1,AZ.dk);z.fillStyle=g}z.fill();z.clip();
    {const g=z.createRadialGradient(w*.5,cy,0,w*.5,cy,26+40*v);g.addColorStop(0,`rgba(240,170,60,${(.05+.2*v).toFixed(3)})`);g.addColorStop(1,'rgba(240,170,60,0)');z.fillStyle=g;z.fillRect(0,cy-17,w,34)}
    azBand(w,cy-17,4.2,false);azBand(w,cy+12.4,4.6,true);
    const walking=v<.88,step=walking?Math.sin(tt*5*slow):0,bob=walking?Math.abs(Math.sin(tt*5*slow))*.5:0;
    z.save();z.translate(hl-9,cy+.4-bob);leopard(kiss,tt,0,step);z.restore();
    z.save();z.translate(hr+9,cy+.4-bob);z.scale(-1,1);leopard(kiss,tt,2,-step);z.restore();
    if(kiss>.5&&Math.random()<dt*2)LP.ht.push({x:w*.5+rand(-2,2),y:cy-8,t:0,life:rand(1.4,2.2),s:rand(.7,1.1),c:Math.random()<.5?AZ.red:AZ.tq});
    for(let i=LP.ht.length-1;i>=0;i--){const q=LP.ht[i];q.t+=dt;if(q.t>q.life){LP.ht.splice(i,1);continue}const f=q.t/q.life;azFlower(q.x+Math.sin(q.t*3)*1.5,q.y-q.t*3,q.s*(1+f*.4),Math.sin(Math.PI*f),q.c)}
    z.restore();capP(w,cy);z.strokeStyle=`rgba(${Math.round(200+40*v)},${Math.round(150-30*v)},60,.85)`;z.lineWidth=1;z.stroke()}

  /* GOLD'S ZIPPER: a glass vial of liquid gold glitter. Translucent amber fills the vial up to the pull; thousands of
     gold flakes hang in it and turn slowly, each catching the light as it faces you; dragging stirs them into a swirl
     that settles again. The vial has a gold cap at the quiet end and light on its glass. */
  const LG={fl:null,stir:0,last:null};
  function liquidGold(w,cy,pad,dt,vol){
    const tt=performance.now()/1000,slow=RM.matches?.3:1,px=Z.x,top=cy-12.5,bot=cy+12.5,x0=13;
    if(LG.last==null)LG.last=px;const mv=px-LG.last;LG.last=px;LG.stir=Math.min(6,LG.stir*Math.pow(.35,dt)+Math.abs(mv)*.06);
    if(!LG.fl){LG.fl=[];for(let i=0;i<420;i++)LG.fl.push({u:Math.random(),y:Math.random(),a:rand(0,6.28),va:rand(.6,2.2)*(Math.random()<.5?-1:1),s:rand(.45,1.25),h:rand(0,1),ph:rand(0,6.28)})}
    z.save();capP(w,cy);z.fillStyle='#07060a';z.fill();z.clip();
    /* the vial: glass tube, rounded at the far end */
    const tube=()=>{z.beginPath();z.moveTo(x0,top);z.lineTo(w-14,top);z.arc(w-14,cy,12.5,-Math.PI/2,Math.PI/2);z.lineTo(x0,bot);z.closePath()};
    tube();{const g=z.createLinearGradient(0,top,0,bot);g.addColorStop(0,'rgba(200,210,230,.14)');g.addColorStop(.5,'rgba(120,130,150,.05)');g.addColorStop(1,'rgba(200,210,230,.12)');z.fillStyle=g}z.fill();
    /* the liquid up to the pull, its meniscus bowed */
    const fx=y=>px+Math.sin(y*.5+tt*2.4*slow)*(.5+.25*LG.stir)-2.4*Math.pow((y-cy)/12.5,2);
    const liq=()=>{z.beginPath();z.moveTo(x0,top);for(let y=top;y<=bot;y+=1)z.lineTo(Math.min(fx(y),w-14+Math.sqrt(Math.max(0,156-(y-cy)*(y-cy)))),y);z.lineTo(x0,bot);z.closePath()};
    z.save();tube();z.clip();liq();{const g=z.createLinearGradient(0,top,0,bot);g.addColorStop(0,'rgba(255,214,110,.78)');g.addColorStop(.45,'rgba(214,150,36,.82)');g.addColorStop(1,'rgba(110,62,8,.9)');z.fillStyle=g}z.fill();
    z.save();liq();z.clip();
    /* the glitter: flakes that turn and catch the light, swirling when stirred */
    const L=Math.max(1,px-x0),sw=.25+LG.stir;
    for(const f of LG.fl){f.a+=f.va*dt*slow*(1+LG.stir*.8);f.ph+=dt*slow*(.4+.5*sw);
      const x=x0+((f.u+Math.sin(f.ph*.7+f.y*6)*.012*sw)%1+1)%1*L,y=top+1+(((f.y+Math.sin(f.ph+f.u*9)*.03*sw)%1+1)%1)*(bot-top-2);
      const c=Math.abs(Math.cos(f.a)),b=Math.pow(c,6);if(c<.08)continue;
      z.save();z.translate(x,y);z.rotate(f.a*.5);z.fillStyle=`rgba(${Math.round(190+65*b)},${Math.round(130+110*b*(f.h<.7?1:.85))},${Math.round(30+120*b*(f.h<.3?1:.5))},${(.35+.65*c).toFixed(3)})`;z.fillRect(-f.s*.5,-f.s*c*.5,f.s,Math.max(.25,f.s*c));z.restore();
      if(b>.9){z.fillStyle=`rgba(255,240,190,${((b-.9)*6).toFixed(3)})`;z.beginPath();z.arc(x,y,f.s*.9,0,6.283);z.fill()}}
    /* a soft glow from the deep and the light along the surface */
    {const g=z.createLinearGradient(0,top,0,bot);g.addColorStop(0,'rgba(255,240,180,.18)');g.addColorStop(.3,'rgba(255,240,180,0)');z.fillStyle=g;z.fillRect(x0,top,L+4,bot-top)}
    z.restore();
    z.beginPath();for(let y=top;y<=bot;y+=1)y===top?z.moveTo(fx(y),y):z.lineTo(fx(y),y);z.strokeStyle='rgba(255,236,170,.7)';z.lineWidth=.7;z.stroke();
    z.restore();
    /* light on the glass */
    z.save();tube();z.clip();{const g=z.createLinearGradient(0,top,0,top+5);g.addColorStop(0,'rgba(255,255,255,.32)');g.addColorStop(1,'rgba(255,255,255,0)');z.fillStyle=g;z.fillRect(x0,top+1,w,4)}
    z.strokeStyle='rgba(255,255,255,.1)';z.lineWidth=.8;z.beginPath();z.moveTo(x0+3,bot-2.5);z.lineTo(w-18,bot-2.5);z.stroke();z.restore();
    tube();z.strokeStyle='rgba(210,220,240,.42)';z.lineWidth=.8;z.stroke();
    /* the gold cap at the quiet end */
    {const g=z.createLinearGradient(0,top-2,0,bot+2);g.addColorStop(0,'#fff0b0');g.addColorStop(.35,'#d8a030');g.addColorStop(.7,'#8a5a10');g.addColorStop(1,'#4a3006');z.fillStyle=g;z.beginPath();z.moveTo(3,top+1);z.lineTo(x0+1,top-1.5);z.lineTo(x0+1,bot+1.5);z.lineTo(3,bot-1);z.closePath();z.fill();
      z.strokeStyle='rgba(60,36,4,.6)';z.lineWidth=.4;for(let k=1;k<4;k++){z.beginPath();z.moveTo(3+k*2.6,top+.8-k*.6);z.lineTo(3+k*2.6,bot-.8+k*.6);z.stroke()}}
    z.restore();capP(w,cy);z.strokeStyle='rgba(230,180,70,.85)';z.lineWidth=1;z.stroke()}

  /* MAGNETISM'S ZIPPER: a blue ringed planet and a red one drift toward each other
     from the ends as the volume goes up, with field lines between them; near the top they meet and strike: a burst of sparks, then sparks and
     little arcs while they touch. */
  const MG={sp:[],hit:false};
  function planets(w,cy,pad,dt,vol){
    const tt=performance.now()/1000,slow=RM.matches?.3:1,r=7,gap=Math.max(0,(1-vol/.96)*(w-44)),xa=w*.5-r-gap/2,xb=w*.5+r+gap/2,hit=gap<.5;
    z.save();capP(w,cy);z.fillStyle='#04040c';z.fill();z.clip();
    for(let i=0;i<30;i++){const h1=Math.sin(i*91.7)*43758.5,h2=Math.sin(i*27.1)*43758.5;z.fillStyle=`rgba(210,220,255,${(.2+.4*Math.abs(Math.sin(tt*.4+i))).toFixed(3)})`;z.fillRect(3+(h1-Math.floor(h1))*(w-6),cy-16+(h2-Math.floor(h2))*32,.7,.7)}
    /* the field between them */
    z.setLineDash([1.6,2.2]);z.lineDashOffset=-tt*8*slow;for(let k=1;k<=4;k++){for(const sd of [-1,1]){const a=(.08+.3*vol)*(1-k*.12);z.strokeStyle=`rgba(150,${170+k*10},255,${a.toFixed(3)})`;z.lineWidth=.5;
      z.beginPath();z.moveTo(xa+r*.6,cy+sd*k*1.4);z.bezierCurveTo(xa+r+gap*.3,cy+sd*(k*3.6+gap*.06),xb-r-gap*.3,cy+sd*(k*3.6+gap*.06),xb-r*.6,cy+sd*k*1.4);z.stroke()}}z.setLineDash([]);
    if(!hit&&gap<24&&Math.random()<dt*(10-gap*.35)){MG.arc=.12}
    if(MG.arc>0){MG.arc-=dt;z.globalCompositeOperation='lighter';z.strokeStyle='rgba(140,200,255,.8)';z.lineWidth=.6;z.beginPath();const n=6;for(let k=0;k<=n;k++){const x=xa+r+(xb-r-xa-r)*k/n,y=cy+(k&&k<n?rand(-2.4,2.4):0);k?z.lineTo(x,y):z.moveTo(x,y)}z.stroke();z.globalCompositeOperation='source-over'}
    const ball=(x,c0,c1,c2,ring,rot)=>{z.save();z.translate(x,cy);z.shadowColor=c1;z.shadowBlur=6+6*vol;const g=z.createRadialGradient(-2.4,-2.6,.5,0,0,r);g.addColorStop(0,c0);g.addColorStop(.55,c1);g.addColorStop(1,c2);z.fillStyle=g;z.beginPath();z.arc(0,0,r,0,6.283);z.fill();z.shadowBlur=0;
      z.save();z.beginPath();z.arc(0,0,r,0,6.283);z.clip();z.strokeStyle='rgba(0,0,0,.22)';z.lineWidth=1.2;for(let k=-2;k<=2;k++){z.beginPath();z.ellipse(0,k*2.6+Math.sin(tt*.6+k)*.3,r*1.2,.9,rot,0,6.283);z.stroke()}z.restore();
      if(ring){z.strokeStyle='rgba(200,220,255,.55)';z.lineWidth=.9;z.beginPath();z.ellipse(0,0,r*1.55,r*.36,-.3,Math.PI*.05,Math.PI*.95,true);z.stroke()}z.restore()};
    ball(xa,'#cfe0ff','#3a6ae0','#0a1440',true,.1);ball(xb,'#ffd0b8','#d8402a','#3a0806',false,-.1);
    /* the strike */
    if(hit&&!MG.hit){for(let k=0;k<46;k++){const a=rand(0,6.283),sp=rand(20,70);MG.sp.push({x:w*.5,y:cy,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0,life:rand(.4,1),c:Math.random()<.5?[255,200,90]:[120,200,255]})}MG.flash=1}
    MG.hit=hit;if(hit&&Math.random()<dt*(14+30*(P.b[3]||0))){const a=rand(0,6.283),sp=rand(14,40);MG.sp.push({x:w*.5,y:cy+rand(-2,2),vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,t:0,life:rand(.25,.6),c:Math.random()<.5?[255,200,90]:[120,200,255]})}
    MG.flash=Math.max(0,(MG.flash||0)-dt*2.5);
    z.globalCompositeOperation='lighter';
    if(hit||MG.flash>0){const a=.25+.5*MG.flash,g=z.createRadialGradient(w*.5,cy,0,w*.5,cy,8+26*MG.flash);g.addColorStop(0,`rgba(255,230,170,${a.toFixed(3)})`);g.addColorStop(1,'rgba(255,140,60,0)');z.fillStyle=g;z.fillRect(0,cy-17,w,34)}
    for(let i=MG.sp.length-1;i>=0;i--){const q=MG.sp[i];q.t+=dt;if(q.t>q.life){MG.sp.splice(i,1);continue}const f=1-q.t/q.life;q.x+=q.vx*dt;q.y+=q.vy*dt;q.vx*=1-dt*2;q.vy*=1-dt*2;
      z.strokeStyle=`rgba(${q.c},${f.toFixed(3)})`;z.lineWidth=.6;z.beginPath();z.moveTo(q.x,q.y);z.lineTo(q.x-q.vx*.03,q.y-q.vy*.03);z.stroke()}
    z.globalCompositeOperation='source-over';if(MG.sp.length>200)MG.sp.splice(0,MG.sp.length-200);
    z.restore();capP(w,cy);z.strokeStyle=`rgba(${Math.round(120+100*vol)},${Math.round(140+40*vol)},230,.8)`;z.lineWidth=1;z.stroke()}

  /* DREAM'S ZIPPER: a kitten
     rides a cloud at the pull through a dusk sky. Turned down he curls up asleep, with Zs drifting up; turned up he sits, half-lidded, a joint in
     his paw, its tip glowing as he draws, smoke curling off it and puffed out in rings. */
  const KT={sm:[],zz:[],v:0,dr:0};
  function kitten(w,cy,pad,dt,vol){
    const tt=performance.now()/1000,slow=RM.matches?.3:1,px=Z.x;KT.v+=(vol-KT.v)*Math.min(1,dt*2);const v=KT.v,aw=clamp((v-.15)/.3,0,1),bob=Math.sin(tt*1.2*slow)*.8,KS=1.55,cx=clamp(px,18,w-22),ky=cy+4+bob;
    z.save();capP(w,cy);{const g=z.createLinearGradient(0,cy-17,0,cy+17);g.addColorStop(0,'#160c30');g.addColorStop(1,'#3a1a4a');z.fillStyle=g}z.fill();z.clip();
    for(let i=0;i<28;i++){const h1=Math.sin(i*91.7)*43758.5,h2=Math.sin(i*27.1)*43758.5;z.fillStyle=`rgba(255,230,250,${(.2+.45*Math.abs(Math.sin(tt*.5+i))).toFixed(3)})`;z.fillRect(3+(h1-Math.floor(h1))*(w-6),cy-16+(h2-Math.floor(h2))*22,.8,.8)}
    for(let i=0;i<4;i++){const x=((i*61+tt*2.4*slow)%(w+40))-20,y=cy+9+(i%2)*3;z.fillStyle='rgba(200,170,230,.14)';for(const [ox,r] of [[-5,3],[0,4],[5,3]]){z.beginPath();z.arc(x+ox,y,r,0,6.283);z.fill()}}
    /* the cat and his cloud, drawn large: everything below is in his own scale */
    z.save();z.translate(cx,cy+.6);z.scale(KS,KS);z.translate(-cx,-cy);
    /* smoke from the joint and his mouth */
    for(let i=KT.sm.length-1;i>=0;i--){const q=KT.sm[i];q.t+=dt;if(q.t>q.life){KT.sm.splice(i,1);continue}const f=q.t/q.life;q.x+=(q.vx+Math.sin(q.t*2+q.ph)*2)*dt*slow;q.y+=q.vy*dt*slow;
      z.strokeStyle=z.fillStyle=`rgba(214,206,226,${(.4*(1-f)).toFixed(3)})`;if(q.ring){z.lineWidth=.7;z.beginPath();z.ellipse(q.x,q.y,1.4+f*4,.9+f*2.4,0,0,6.283);z.stroke()}else{z.beginPath();z.arc(q.x,q.y,.7+f*3.6,0,6.283);z.fill()}}
    if(KT.sm.length>90)KT.sm.splice(0,KT.sm.length-90);
    /* the cloud he rides */
    z.fillStyle='rgba(246,236,255,.95)';for(const [ox,oy,r] of [[-8,9,3.4],[-4,7,4.4],[1,6.4,4.8],[6,7.4,4],[9.6,9.2,3],[0,10,4.4]]){z.beginPath();z.arc(cx+ox,cy+oy+bob*.6,r,0,6.283);z.fill()}
    z.fillStyle='rgba(170,140,210,.5)';z.beginPath();z.ellipse(cx+1,cy+13+bob*.6,10,1.6,0,0,6.283);z.fill();
    const fur='#f0a860',dk='#c8742a';
    /* asleep: curled up */
    if(aw<1){z.globalAlpha=1-aw;const y=cy+3+bob*.6;
      z.fillStyle=fur;z.beginPath();z.ellipse(cx+1.5,y,6.4,3.4,0,0,6.283);z.fill();z.strokeStyle=dk;z.lineWidth=.6;for(const ox of [-1,1.6,4.2]){z.beginPath();z.moveTo(cx+ox,y-3.2);z.quadraticCurveTo(cx+ox+.6,y-1.6,cx+ox,y-.4);z.stroke()}
      z.strokeStyle=fur;z.lineWidth=1.6;z.lineCap='round';z.beginPath();z.moveTo(cx+7.4,y+.6);z.quadraticCurveTo(cx+5,y+3.6,cx-3,y+3);z.stroke();
      z.fillStyle=fur;z.beginPath();z.arc(cx-4,y-.6,3.2,0,6.283);z.fill();for(const ex of [-6.2,-3]){z.beginPath();z.moveTo(ex-1.2,y-2.6);z.lineTo(ex,y-5);z.lineTo(ex+1.3,y-2.6);z.fill()}
      z.strokeStyle='#3a1a08';z.lineWidth=.45;for(const ex of [-5.4,-2.8]){z.beginPath();z.arc(ex,y-.8,.8,.2,Math.PI-.2);z.stroke()}z.fillStyle='#e88a9a';z.beginPath();z.arc(cx-4.2,y+.6,.4,0,6.283);z.fill();
      if(Math.random()<dt*.7)KT.zz.push({x:cx-2,y:y-5,t:0});z.globalAlpha=1}
    for(let i=KT.zz.length-1;i>=0;i--){const q=KT.zz[i];q.t+=dt;if(q.t>2.4){KT.zz.splice(i,1);continue}const f=q.t/2.4;z.fillStyle=`rgba(240,230,255,${(Math.sin(Math.PI*f)*.85*(1-aw)).toFixed(3)})`;z.font=`${(3.6+f*3).toFixed(1)}px "Texturina",serif`;z.fillText('z',q.x+f*4+Math.sin(q.t*3),q.y-f*9)}
    /* awake: sitting up, half-lidded, smoking */
    if(aw>0){z.globalAlpha=aw;const y=cy+bob*.6;KT.dr=(KT.dr+dt/4.5)%1;const draw=KT.dr<.18,glow=draw?.6+.4*Math.sin(KT.dr/.18*Math.PI):.35+.1*Math.sin(tt*3);
      z.strokeStyle=fur;z.lineWidth=1.4;z.lineCap='round';z.beginPath();z.moveTo(cx+3.6,y+5.4);z.quadraticCurveTo(cx+9,y+5,cx+8+Math.sin(tt*1.4)*1.2,y-1);z.stroke();
      {const g=z.createLinearGradient(0,y-2,0,y+7);g.addColorStop(0,'#f6b46c');g.addColorStop(1,'#d8843a');z.fillStyle=g}z.beginPath();z.ellipse(cx,y+2.6,4.2,4.8,0,0,6.283);z.fill();
      z.fillStyle='#fae0c0';z.beginPath();z.ellipse(cx-.4,y+3.6,2.2,3,0,0,6.283);z.fill();
      z.fillStyle=fur;z.beginPath();z.arc(cx+.3,y-4.4,3.9,0,6.283);z.fill();for(const [ex,rt] of [[-2.6,-.2],[2.9,.2]]){z.save();z.translate(cx+ex,y-7);z.rotate(rt);z.beginPath();z.moveTo(-1.5,1);z.lineTo(0,-2.6);z.lineTo(1.5,1);z.fill();z.fillStyle='#f0a0a8';z.beginPath();z.moveTo(-.7,.7);z.lineTo(0,-1.4);z.lineTo(.7,.7);z.fill();z.restore();z.fillStyle=fur}
      z.strokeStyle=dk;z.lineWidth=.55;for(const ox of [-1,.4,1.8]){z.beginPath();z.moveTo(cx+ox,y-8.1);z.lineTo(cx+ox,y-6.6);z.stroke()}
      for(const ex of [-1.2,1.9]){z.fillStyle='#6ad07a';z.beginPath();z.ellipse(cx+ex,y-4.6,.95,.5,0,0,Math.PI);z.fill();z.strokeStyle='#3a1a08';z.lineWidth=.45;z.beginPath();z.moveTo(cx+ex-1.1,y-4.7);z.lineTo(cx+ex+1.1,y-4.7);z.stroke()}
      z.fillStyle='#e88a9a';z.beginPath();z.moveTo(cx-.2,y-3.6);z.lineTo(cx+.9,y-3.6);z.lineTo(cx+.35,y-3);z.fill();
      /* the joint in his paw, at his mouth */
      z.fillStyle=fur;z.beginPath();z.ellipse(cx+3.4,y-1.4,1.3,1.1,0,0,6.283);z.fill();
      z.save();z.translate(cx+1.4,y-2.6);z.rotate(-.22);z.fillStyle='#f4eee0';z.fillRect(0,-.42,6.4,.84);z.fillStyle='#c8b48a';z.fillRect(0,-.42,1,.84);
      z.shadowColor='rgba(255,120,40,.9)';z.shadowBlur=2+4*glow;z.fillStyle=`rgba(255,${Math.round(90+80*glow)},40,${(.6+.4*glow).toFixed(3)})`;z.fillRect(6.2,-.5,.9,1);z.restore();
      if(Math.random()<dt*(5+10*v))KT.sm.push({x:cx+8.4,y:y-4.2,vx:rand(-1,2),vy:-rand(3,6),t:0,life:rand(1.4,2.4),ph:rand(0,6)});
      if(KT.dr>.32&&KT.dr<.34&&!KT.pu){KT.pu=1;for(let k=0;k<5;k++)KT.sm.push({x:cx+2,y:y-3,vx:rand(4,9),vy:-rand(1,3),t:0,life:rand(1.2,2),ph:rand(0,6),ring:k===4})}if(KT.dr>.5)KT.pu=0;
      z.globalAlpha=1}
    z.restore();z.restore();capP(w,cy);z.strokeStyle=`rgba(${Math.round(170+40*v)},${Math.round(130+40*v)},230,.8)`;z.lineWidth=1;z.stroke()}
  /* RAW'S ZIPPER:
     the track is pale skin in low light, flushing with the sound. The pull is a cheetah's forepaw lying along it, reaching the way it is
     dragged: tawny fur with solid black spots, a cream edge underneath, four toes and long dark claws that slide further out each time it
     presses down. Each press leaves its mark on the skin: the pad and four toes and, in front of them, four claw scratches; pale for a
     moment, then red, redder at the edges, deeper and slower to fade the louder it is. Shut, the paw rests lifted and leaves nothing. */
  const HP={pr:[],last:null,acc:0,dir:0,at:-9,flush:0,spr:null};
  const TOE=[[5.6,-4.9,1.75,1.5],[7.3,-1.75,1.85,1.6],[7.3,1.75,1.85,1.6],[5.6,4.9,1.75,1.5]];
  const SCR=[[7.6,-5.6,12.2,-7],[9.4,-2,14.6,-2.6],[9.4,2,14.6,2.6],[7.6,5.6,12.2,7]];
  const pShape=(g,grow)=>{const E=(x,y,a,b)=>{g.beginPath();g.ellipse(x,y,a+grow*.5,b+grow*.5,0,0,6.283);g.fill()};
    E(.4,0,3.4,4.3);E(-1.3,-2.3,2.3,2);E(-1.3,2.3,2.3,2);for(const [x,y,a,b] of TOE)E(x,y,a,b);
    g.lineCap='round';g.lineWidth=.55+grow*.6;for(const [x0,y0,x1,y1] of SCR){g.beginPath();g.moveTo(x0,y0);g.quadraticCurveTo((x0+x1)/2,(y0+y1)/2+(y1>0?.5:-.5),x1,y1);g.stroke()}};
  const pSprite=(rgb,core)=>{const S=4,W=22,H=20,c=document.createElement('canvas');c.width=W*S;c.height=H*S;const g=c.getContext('2d');
    const t=document.createElement('canvas');t.width=c.width;t.height=c.height;const tg=t.getContext('2d');
    const layer=(grow,col,al)=>{tg.setTransform(1,0,0,1,0,0);tg.clearRect(0,0,t.width,t.height);tg.setTransform(S,0,0,S,6*S,10*S);tg.fillStyle=tg.strokeStyle=col;pShape(tg,grow);g.globalAlpha=al;g.drawImage(t,0,0);g.globalAlpha=1};
    layer(1.6,`rgb(${rgb})`,.3);layer(.7,`rgb(${rgb})`,.55);layer(0,`rgb(${core})`,1);
    g.setTransform(S,0,0,S,6*S,10*S);g.globalCompositeOperation='destination-out';
    for(const [x,y,r] of [[-.2,0,3.4],...TOE.map(([x,y,a])=>[x,y,a*.85])]){const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,'rgba(0,0,0,.45)');q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,6.283);g.fill()}
    g.globalCompositeOperation='source-over';return c};
  /* the paw from above */
  const pawBody=g=>{g.beginPath();g.ellipse(1,0,6.1,6.3,0,0,6.283);g.fill();for(const [x,y] of [[6.2,-4.5],[7.8,-1.55],[7.8,1.55],[6.2,4.5]]){g.beginPath();g.ellipse(x,y,2.5,2.1,0,0,6.283);g.fill()}};
  const SPOT=[[-14.5,-1.6,.9],[-12.6,2.5,.85],[-11,-3,.85],[-9.4,.9,.95],[-7.6,-1.6,.85],[-6.4,3.1,.8],[-4.9,-3.7,.72],[-3.4,.4,.9],[-1.5,-2.6,.72],[.2,2.8,.72],[1.6,-.7,.66],[3.1,-3.6,.56],[3.5,2.2,.58],[-1.2,4.6,.5],[5.9,-4.7,.36],[8,-1.2,.32],[7.9,1.9,.3],[6,4.9,.36],[-16.5,1.3,.8],[-13,-.2,.5],[-8.6,-4,.55],[-10.4,4,.6]];
  function handprint(w,cy,pad,dt,vol){
    const tt=performance.now()/1000,px=Z.x,y0=cy+1,LIFE=5+4*vol,on=vol>.02;
    if(!HP.spr)HP.spr={red:pSprite('170,24,40','140,12,28'),pale:pSprite('255,236,232','255,246,244')};
    HP.flush+=(vol-HP.flush)*Math.min(1,dt*1.5);const F=HP.flush;
    if(HP.last==null)HP.last=px;const mv=px-HP.last;HP.last=px;if(Math.abs(mv)>.05)HP.dir+=((mv>0?1:-1)-HP.dir)*Math.min(1,dt*8);
    const dr=HP.dir<-.1?-1:1,hx=dr>0?clamp(px-4,17,w-16):clamp(px+4,16,w-17);
    const stamp=()=>{HP.at=tt;HP.acc=0;HP.pr.push({x:hx+rand(-.8,.8),r:rand(-.14,.14),s:rand(.92,1),d:dr,t:tt,k:.35+.65*vol});if(HP.pr.length>40)HP.pr.shift()};
    HP.acc+=Math.abs(mv);
    if(on&&HP.acc>18&&tt-HP.at>.12)stamp();else if(on&&tt-HP.at>2.8&&Math.abs(mv)<.05)stamp();
    while(HP.pr.length&&tt-HP.pr[0].t>LIFE+1)HP.pr.shift();
    const cap=()=>{z.beginPath();z.roundRect(2,cy-17,w-4,34,17)};
    z.save();cap();
    {const g=z.createLinearGradient(0,cy-17,0,cy+17),m=(a,b)=>Math.round(a+(b-a)*F);
      g.addColorStop(0,`rgb(${m(206,214)},${m(176,160)},${m(172,158)})`);g.addColorStop(.5,`rgb(${m(170,184)},${m(136,118)},${m(136,120)})`);g.addColorStop(1,`rgb(${m(86,98)},${m(58,44)},${m(66,54)})`);z.fillStyle=g}z.fill();z.clip();
    {const sx=w*(.4+.12*Math.sin(tt*.27)),g=z.createRadialGradient(sx,cy-11,0,sx,cy-11,w*.45);g.addColorStop(0,'rgba(255,226,214,.16)');g.addColorStop(1,'rgba(255,226,214,0)');z.fillStyle=g;z.fillRect(0,cy-17,w,34)}
    z.fillStyle='rgba(60,28,36,.11)';for(let i=0;i<130;i++){const h1=Math.sin(i*12.9898)*43758.5453,h2=Math.sin(i*78.233)*43758.5453;z.fillRect(3+(h1-Math.floor(h1))*(w-6),cy-16+(h2-Math.floor(h2))*32,.6,.6)}
    for(const q of HP.pr){const a=tt-q.t,pale=a<.5?(1-a/.5)*.55*q.k:0,red=clamp((a-.08)/.6,0,1)*Math.pow(clamp(1-(a-.7)/LIFE,0,1),1.4)*.75*q.k;
      z.save();z.translate(q.x,y0);z.scale(q.d*q.s,q.s);z.rotate(q.r);
      if(red>.005){z.globalAlpha=red;z.drawImage(HP.spr.red,-6,-10,22,20)}
      if(pale>.005){z.globalAlpha=pale;z.drawImage(HP.spr.pale,-6,-10,22,20)}
      z.restore()}
    z.globalAlpha=1;
    {const g=z.createRadialGradient(px,cy,0,px,cy,34+26*F);g.addColorStop(0,`rgba(150,20,40,${(.05+.16*F).toFixed(3)})`);g.addColorStop(1,'rgba(150,20,40,0)');z.fillStyle=g;z.fillRect(0,cy-17,w,34)}
    {const g=z.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(18,6,12,.35)');g.addColorStop(.18,'rgba(18,6,12,0)');g.addColorStop(.82,'rgba(18,6,12,0)');g.addColorStop(1,'rgba(18,6,12,.35)');z.fillStyle=g;z.fillRect(0,cy-17,w,34)}
    z.restore();cap();z.strokeStyle=`rgba(${Math.round(110+40*F)},${Math.round(64-24*F)},${Math.round(70-20*F)},.85)`;z.lineWidth=1;z.stroke();
    /* the paw: down when it presses, lifted between, the claws sliding out as it comes down */
    const a=tt-HP.at,press=on?(a<.1?a/.1:a<.34?1:Math.max(0,1-(a-.34)/.3)):0,L=1-press,sc=.9*(1+.07*L),cl=1+.45*press;
    z.save();z.translate(hx,y0);z.scale(dr*sc,sc);
    /* shadow */
    z.save();z.translate(1.2+2.6*L,1.8+2.8*L);z.fillStyle=`rgba(24,8,4,${(.34-.12*L).toFixed(3)})`;z.filter='none';pawBody(z);
      {const g=z.createLinearGradient(-17,0,-2,0);g.addColorStop(0,'rgba(24,8,4,0)');g.addColorStop(1,`rgba(24,8,4,${(.34-.12*L).toFixed(3)})`);z.fillStyle=g;z.beginPath();z.moveTo(-1,-5.4);z.quadraticCurveTo(-9,-4.8,-17,-4.6);z.lineTo(-17,4.8);z.quadraticCurveTo(-9,5,-1,5.6);z.closePath();z.fill()}
    z.restore();
    /* the leg, fading back into the dark */
    {const g=z.createLinearGradient(0,-5,0,5);g.addColorStop(0,'#f0c878');g.addColorStop(.55,'#d49c4c');g.addColorStop(1,'#93622a');
      z.save();z.beginPath();z.moveTo(-1,-5.2);z.quadraticCurveTo(-9,-4.6,-17,-4.4);z.lineTo(-17,4.6);z.quadraticCurveTo(-9,4.8,-1,5.4);z.closePath();z.clip();
      for(let x=-17;x<-1;x+=.5){z.globalAlpha=clamp((x+17)/8,0,1);z.fillStyle=g;z.fillRect(x,-6,.55,12);z.fillStyle='rgba(246,232,206,.55)';z.fillRect(x,3,.55,2.6)}z.globalAlpha=1;z.restore()}
    /* the paw */
    {const g=z.createLinearGradient(0,-7,0,7);g.addColorStop(0,'#f2cc80');g.addColorStop(.5,'#d9a352');g.addColorStop(.85,'#a8742f');g.addColorStop(1,'#7c5222');z.fillStyle=g}pawBody(z);
    z.save();z.beginPath();z.ellipse(1,0,6.1,6.3,0,0,6.283);for(const [x,y] of [[6.2,-4.5],[7.8,-1.55],[7.8,1.55],[6.2,4.5]])z.ellipse(x,y,2.5,2.1,0,0,6.283);z.clip();
      z.fillStyle='rgba(248,236,212,.6)';z.beginPath();z.ellipse(2.4,6.2,7.5,2.2,0,0,6.283);z.fill();
      /* fur: short fine hairs laid back from the toes */
      for(let i=0;i<70;i++){const h1=Math.sin(i*12.9898)*43758.5453,h2=Math.sin(i*78.233)*43758.5453,x=-5+(h1-Math.floor(h1))*14,y=-6.5+(h2-Math.floor(h2))*13;
        z.strokeStyle=i%3?'rgba(255,236,190,.28)':'rgba(110,70,26,.3)';z.lineWidth=.22;z.beginPath();z.moveTo(x,y);z.lineTo(x-1.1,y+(y>0?.25:-.25));z.stroke()}
      {const g=z.createRadialGradient(0,-2.6,0,0,-2.6,6);g.addColorStop(0,'rgba(255,246,222,.35)');g.addColorStop(1,'rgba(255,246,222,0)');z.fillStyle=g;z.fillRect(-6,-8,16,10)}
    z.restore();
    /* solid black spots, smaller toward the toes, faded where the leg fades */
    for(const [x,y,r] of SPOT){const al=clamp((x+17)/7,0,1);if(al<.02)continue;z.fillStyle=`rgba(16,9,6,${(.88*al).toFixed(3)})`;z.beginPath();z.ellipse(x,y,r*.86,r*.72,.4,0,6.283);z.fill()}
    /* the creases between the toes */
    z.strokeStyle='rgba(70,40,14,.55)';z.lineWidth=.35;z.lineCap='round';for(const y of [-3.05,0,3.05]){z.beginPath();z.moveTo(5.4,y*.9);z.quadraticCurveTo(7.4,y,9.6,y*1.05);z.stroke()}
    /* the claws: dark horn, hooked, a light line down the curve */
    TOE.forEach(([x,y,a],k)=>{const bx=x+2.1+(k===0||k===3?-.5:0),by=y*1.02+(y<0?-.1:.1),len=(k===0||k===3?3.6:4.2)*cl,sp=y*.09;
      const tx=bx+len,ty=by+sp*len+(y<0?-.5:.5);
      const g=z.createLinearGradient(bx,by,tx,ty);g.addColorStop(0,'#6b5446');g.addColorStop(.5,'#2a1c16');g.addColorStop(1,'#080504');z.fillStyle=g;
      z.beginPath();z.moveTo(bx,by-.62);z.quadraticCurveTo(bx+len*.55,by-.62+sp*len*.5-(y<0?.5:-.15),tx,ty);z.quadraticCurveTo(bx+len*.5,by+.62+sp*len*.5+(y<0?-.15:.5),bx,by+.62);z.closePath();z.fill();
      z.strokeStyle='rgba(240,226,206,.45)';z.lineWidth=.2;z.beginPath();z.moveTo(bx+.4,by-.3);z.quadraticCurveTo(bx+len*.5,by-.3+sp*len*.5,tx-.6,ty-.1);z.stroke()});
    z.restore()}
  /* RAW'S ZIPPER, THE WHITE ALLIGATOR:
     the track is clear water seen through aquarium glass, deep electric blue, with the surface seen from below near the top and
     magenta light above it, slow light rays, caustics moving over everything, drifting specks and rising bubbles. A white alligator
     swims along it, side on, its snout at the pull, facing the way it is dragged: pale scaled skin lit blue from above, a ridge of
     scutes down the back and a doubled row down the tail, legs tucked against the flanks, a toothed jaw line and a dark wet eye.
     It glides after the pull, its tail sweeping faster the faster it goes. The water it has swum through is bright and clear; ahead
     of it the water is deep. Louder, the caustics brighten and more bubbles rise. Shut, it sleeps low in the dark water, eye closed. */
  const GA={x:null,v:0,dir:1,turn:1,ph:0,bub:[],mote:null,cv:null,cg:null,img:null,last:null};
  const GPRO=[[0,1.3],[.04,2],[.09,2.6],[.14,3.5],[.17,3.9],[.21,3.5],[.27,4.6],[.38,5.4],[.5,5],[.58,3.8],[.7,2.5],[.85,1.2],[1,.25]];
  const gH=s=>{for(let i=1;i<GPRO.length;i++)if(s<=GPRO[i][0]){const [a,ha]=GPRO[i-1],[b,hb]=GPRO[i],k=(s-a)/(b-a),e=k*k*(3-2*k);return ha+(hb-ha)*e}return .25};
  function gatorSwim(w,cy,pad,dt,vol){
    const tt=performance.now()/1000,px=Z.x,on=vol>.02,top=cy-17,H=34;
    if(GA.last==null)GA.last=px;const mv=px-GA.last;GA.last=px;if(Math.abs(mv)>.05)GA.dir+=((mv>0?1:-1)-GA.dir)*Math.min(1,dt*6);
    const dr=GA.dir<-.1?-1:1;GA.turn+=(dr-GA.turn)*Math.min(1,dt*5);
    const hx=dr>0?clamp(px+3,24,w-7):clamp(px-3,7,w-24);if(GA.x==null)GA.x=hx;
    const ox=GA.x;GA.x+=(hx-GA.x)*Math.min(1,dt*4.5);GA.v+=((Math.abs(GA.x-ox)/Math.max(dt,.001))-GA.v)*Math.min(1,dt*4);
    const sp=Math.min(1,GA.v/60);GA.ph+=dt*(on?1.6+7*sp:.5);
    const b=k=>(typeof P!=='undefined'&&P.b&&P.b[k])||0,lo=b(1),hi=b(4);
    /* the water */
    const cap=()=>{z.beginPath();z.roundRect(2,top,w-4,H,17)};
    z.save();cap();
    {const g=z.createLinearGradient(0,top,0,top+H);g.addColorStop(0,'#5a1d7a');g.addColorStop(.17,'#3b2fb8');g.addColorStop(.24,'#2f49e0');g.addColorStop(.6,'#1b2c9c');g.addColorStop(1,'#080d3c');z.fillStyle=g}z.fill();z.clip();
    const sY=x=>top+6.2+.7*Math.sin(x*.13+tt*1.4)+.45*Math.sin(x*.31-tt*2.1)+.25*Math.sin(x*.7+tt*3)*(.5+vol);
    /* above the surface: magenta lamps through the water's skin */
    {const g=z.createLinearGradient(0,top,0,top+7);g.addColorStop(0,'rgba(200,60,200,.55)');g.addColorStop(1,'rgba(120,40,190,0)');z.fillStyle=g;z.fillRect(0,top,w,8);
      for(const [lx,k] of [[.22,0],[.63,1],[.86,2]]){const x=w*lx+3*Math.sin(tt*.4+k),r=z.createRadialGradient(x,top+2,0,x,top+2,9);r.addColorStop(0,`rgba(255,110,230,${(.35+.2*vol).toFixed(3)})`);r.addColorStop(1,'rgba(255,110,230,0)');z.fillStyle=r;z.fillRect(x-9,top,18,10)}}
    /* light rays slanting down from the surface */
    z.save();z.globalCompositeOperation='lighter';
    for(let i=0;i<6;i++){const x0=((i*47.3+tt*(3+i*.7))%(w+60))-30,wd=6+i%3*4,a=(.035+.05*vol)*(.6+.4*Math.sin(tt*.5+i*1.7));
      const g=z.createLinearGradient(0,top+6,0,top+H);g.addColorStop(0,`rgba(150,180,255,${a.toFixed(3)})`);g.addColorStop(1,'rgba(150,180,255,0)');z.fillStyle=g;
      z.beginPath();z.moveTo(x0,top+6);z.lineTo(x0+wd,top+6);z.lineTo(x0+wd+14,top+H);z.lineTo(x0+14,top+H);z.closePath();z.fill()}
    z.restore();
    /* caustics: a small field of light lines, drawn at half size and laid over the water */
    const CW=Math.max(8,Math.round(w)),CH=29;
    if(!GA.cv||GA.cv.width!==CW){GA.cv=document.createElement('canvas');GA.cv.width=CW;GA.cv.height=CH;GA.cg=GA.cv.getContext('2d');GA.img=GA.cg.createImageData(CW,CH)}
    {const d=GA.img.data,t=tt*(.7+.5*vol),cx=GA.x;
      for(let y=0;y<CH;y++)for(let x=0;x<CW;x++){const X=x*.21,Y=y*.25,a=Math.sin(X*.9+t*1.1+Math.sin(Y*1.3+t*.7)*1.2),c=Math.sin(Y*1.4-t*.9+Math.sin(X*.7-t*.5)*1.3),e=Math.sin((X+Y)*.8+t*.6+Math.sin(X*.3+t*.4));
        let L=1-Math.abs(a+c+e)/3;L=L*L*L;L=L*L;
        const behind=dr>0?x<cx:x>cx,dd=Math.abs(x-cx),k=(behind?.3+.6*vol:Math.max(.1,(.3+.6*vol)*(1-dd/28)))*.62,depth=1-y/CH*.55,i=(y*CW+x)*4;
        d[i]=150;d[i+1]=200;d[i+2]=255;d[i+3]=Math.min(255,L*255*k*depth*(on?.95:.35)+(y<3?0:0))}
      GA.cg.putImageData(GA.img,0,0)}
    z.save();z.globalCompositeOperation='lighter';z.imageSmoothingEnabled=true;z.drawImage(GA.cv,0,top+5,w,H-5);z.restore();
    /* the deep ahead of it */
    {const x0=GA.x,g=z.createLinearGradient(x0,0,x0+dr*90,0);g.addColorStop(0,'rgba(4,6,30,0)');g.addColorStop(1,`rgba(4,6,30,${(.55-.25*vol).toFixed(3)})`);z.fillStyle=g;dr>0?z.fillRect(x0,top,w-x0,H):z.fillRect(0,top,x0,H)}
    /* the surface from below: a bright wavering skin with its mirror just under it */
    z.beginPath();for(let x=0;x<=w;x+=2){const y=sY(x);x?z.lineTo(x,y):z.moveTo(x,y)}z.lineTo(w,top);z.lineTo(0,top);z.closePath();z.fillStyle='rgba(120,50,170,.35)';z.fill();
    z.beginPath();for(let x=0;x<=w;x+=2){const y=sY(x);x?z.lineTo(x,y):z.moveTo(x,y)}z.strokeStyle=`rgba(200,190,255,${(.55+.25*vol).toFixed(3)})`;z.lineWidth=.8;z.stroke();
    z.beginPath();for(let x=0;x<=w;x+=2){const y=sY(x)+1.6+.4*Math.sin(x*.5+tt*2);x?z.lineTo(x,y):z.moveTo(x,y)}z.strokeStyle='rgba(140,160,255,.22)';z.lineWidth=.6;z.stroke();
    /* specks drifting in the water */
    if(!GA.mote){GA.mote=[];for(let i=0;i<46;i++)GA.mote.push({x:Math.random(),y:Math.random(),s:.25+Math.random()*.6,p:Math.random()*6.283})}
    for(const m of GA.mote){const x=((m.x*w+tt*2*m.s+Math.sin(tt*.3+m.p)*3)%w+w)%w,y=top+8+((m.y*26+Math.sin(tt*.4+m.p)*1.5)%26),a=.18+.25*Math.max(0,Math.sin(tt*.8+m.p));
      z.fillStyle=`rgba(170,190,255,${a.toFixed(3)})`;z.fillRect(x,y,m.s*1.1,m.s*1.1)}
    /* the alligator */
    const L=74*(.92+.08*Math.abs(GA.turn)),A=(on?.9+1.4*sp:.35),y0=on?cy+2.6+.6*Math.sin(tt*.9):cy+8.5,sleep=!on;
    const spine=s=>{const amp=A*s*s*1.6;return[-s*L,y0+amp*Math.sin(GA.ph-s*5.2)+.4*Math.sin(tt*.7)]};
    const N=30,T=[],B=[];for(let i=0;i<=N;i++){const s=i/N,[x,y]=spine(s),h=gH(s),tw=s>.58?.85+.15*Math.cos(GA.ph*1.0-s*5.2):1,eb=1.5*Math.exp(-Math.pow((s-.135)/.022,2));T.push([x,y-h*.92*tw-eb]);B.push([x,y+h*1.02*tw])}
    z.save();z.translate(GA.x,0);z.scale(GA.turn>=0?Math.max(.15,GA.turn):Math.min(-.15,GA.turn),1);
    const body=()=>{z.beginPath();z.moveTo(T[0][0],T[0][1]);for(let i=1;i<=N;i++)z.lineTo(T[i][0],T[i][1]);for(let i=N;i>=0;i--)z.lineTo(B[i][0],B[i][1]);z.closePath()};
    /* its shadow in the water below */
    z.save();z.translate(2,5);z.globalAlpha=.25;body();z.fillStyle='#02041a';z.fill();z.restore();
    /* far legs, behind the body */
    const leg=(s,far)=>{const [x,y]=spine(s),h=gH(s),k=far?.7:1;z.beginPath();z.moveTo(x+2*k,y+h*.3);z.quadraticCurveTo(x-1,y+h*1.25,x-6*k,y+h*1.05);z.quadraticCurveTo(x-9*k,y+h*.95,x-10.5*k,y+h*.55);z.quadraticCurveTo(x-5,y+h*.55,x-2,y);z.closePath()};
    z.fillStyle='#4656b8';leg(.3,true);z.fill();leg(.56,true);z.fill();
    {const g=z.createLinearGradient(0,y0-6,0,y0+6);g.addColorStop(0,'#f2ecff');g.addColorStop(.35,'#c9d3fb');g.addColorStop(.7,'#8a9cec');g.addColorStop(1,'#46559f');z.fillStyle=g}body();z.fill();
    /* scales: rows of small plates, larger and squarer on the back and tail */
    z.save();body();z.clip();z.lineWidth=.35;
    for(let i=1;i<N*2;i++){const s=i/(N*2),[x,y]=spine(s),h=gH(s),rows=Math.max(2,Math.round(h*1.25));
      for(let r=0;r<rows;r++){const f=(r+.5)/rows,yy=y-h*.8+f*h*1.75,hs=Math.sin(i*12.9898+r*78.233)*43758.5453,j=hs-Math.floor(hs),off=(r%2)*.6+(j-.5)*.4,belly=f>.62;
        z.strokeStyle=belly?'rgba(60,70,160,.22)':`rgba(50,60,150,${(.18+.22*j).toFixed(3)})`;z.beginPath();
        if(belly){z.moveTo(x+off-.6,yy-.6);z.lineTo(x+off-.6,yy+.6)}else{z.ellipse(x+off,yy,.75+.25*j,.55+.2*j,0,0,6.283)}z.stroke()}}
    /* caustic light on its skin */
    z.globalCompositeOperation='lighter';z.globalAlpha=.55;z.drawImage(GA.cv,-L-4,top+5,L+8,H-5);z.globalAlpha=1;z.globalCompositeOperation='source-over';
    /* lit from above, the belly in shade */
    {const g=z.createLinearGradient(0,y0-6,0,y0+6);g.addColorStop(0,'rgba(255,190,250,.2)');g.addColorStop(.3,'rgba(255,190,250,0)');g.addColorStop(.75,'rgba(10,16,70,0)');g.addColorStop(1,'rgba(10,16,70,.45)');z.fillStyle=g;z.fillRect(-L-4,y0-9,L+8,18)}
    z.restore();
    /* scutes down the back, doubling on the tail */
    for(let i=7;i<N;i++){const s=i/N,[x,y]=[T[i][0],T[i][1]],h=gH(s),k=s>.58?1.15:.8,n=Math.sin((i/N)*80);z.fillStyle=s>.58?'#b4c0f4':'#d0d7fa';
      z.beginPath();z.moveTo(x-.9,y+.3);z.lineTo(x-.2,y-(.55+.3*Math.abs(n))*k);z.lineTo(x+.6,y+.3);z.closePath();z.fill()}
    /* near legs, tucked back along the flanks */
    {const g=z.createLinearGradient(0,y0-1,0,y0+6);g.addColorStop(0,'#c4cdf8');g.addColorStop(1,'#5a69c4');z.fillStyle=g;leg(.29,false);z.fill();leg(.55,false);z.fill();
      z.strokeStyle='rgba(40,50,130,.5)';z.lineWidth=.35;leg(.29,false);z.stroke();leg(.55,false);z.stroke();
      z.fillStyle='#e6e8ff';for(const s of [.29,.55]){const [x,y]=spine(s),h=gH(s);for(let t=0;t<3;t++){z.beginPath();z.arc(x-10-t*.3,y+h*.55+t*.45-.4,.32,0,6.283);z.fill()}}}
    /* the head: jaw line with its teeth, nostril, eye */
    {const p=s=>spine(s),h=s=>gH(s);
      z.strokeStyle='rgba(30,36,110,.85)';z.lineWidth=.55;z.beginPath();for(let i=0;i<=10;i++){const s=.005+i*.016,[x,y]=p(s);const yy=y+h(s)*.18+.25*Math.sin(i*1.7);i?z.lineTo(x,yy):z.moveTo(x,yy)}z.stroke();
      z.fillStyle='#eef0ff';for(let i=0;i<9;i++){const s=.02+i*.016,[x,y]=p(s),yy=y+h(s)*.18+.25*Math.sin((i+.5)*1.7*10/10),up=i%2;z.beginPath();if(up){z.moveTo(x-.45,yy);z.lineTo(x,yy-.9);z.lineTo(x+.45,yy)}else{z.moveTo(x-.45,yy);z.lineTo(x,yy+1);z.lineTo(x+.45,yy)}z.closePath();z.fill()}
      {const [x,y]=p(.012);z.fillStyle='#dfe4ff';z.beginPath();z.ellipse(x-.6,y-h(.012)*.95,1,.8,0,0,6.283);z.fill();z.fillStyle='#1a1e5a';z.beginPath();z.arc(x-.4,y-h(.012)*.95-.15,.3,0,6.283);z.fill()}
      {const s=.135,[x,y]=p(s),ey=y-h(s)*.85;z.fillStyle='#e4e6ff';z.beginPath();z.ellipse(x,ey-.5,2.1,1.6,0,Math.PI,0);z.fill();
        if(sleep){z.strokeStyle='#2a2f80';z.lineWidth=.5;z.beginPath();z.moveTo(x-1.3,ey-.4);z.quadraticCurveTo(x,ey+.3,x+1.3,ey-.4);z.stroke()}
        else{z.fillStyle='#0b0c26';z.beginPath();z.ellipse(x,ey-.3,1.25,.95,0,0,6.283);z.fill();z.fillStyle='rgba(120,180,140,.7)';z.beginPath();z.ellipse(x+.25,ey-.3,.75,.6,0,0,6.283);z.fill();
          z.fillStyle='#05060f';z.fillRect(x+.13,ey-.85,.25,1.1);z.fillStyle='rgba(200,215,255,.85)';z.beginPath();z.arc(x+.55,ey-.75,.28,0,6.283);z.fill()}
        z.strokeStyle='rgba(40,46,120,.6)';z.lineWidth=.35;z.beginPath();z.ellipse(x,ey-.5,2.1,1.6,0,Math.PI,0);z.stroke()}}
    z.strokeStyle='rgba(30,36,110,.5)';z.lineWidth=.4;body();z.stroke();
    z.restore();
    /* bubbles: from its nostrils as it swims, and up from the deep with the sound */
    {const [nx,ny]=[GA.x+(GA.turn>=0?1:-1)*.5,y0-2.5];
      if(on&&Math.random()<dt*(1.5+6*sp+4*lo))GA.bub.push({x:nx+rand(-1,1),y:ny,r:rand(.45,1.1),vx:rand(-2,2),t:0,ph:rand(0,6)});
      if(Math.random()<dt*(on?.6+5*hi*vol:.2))GA.bub.push({x:rand(4,w-4),y:top+H-1,r:rand(.35,.9),vx:0,t:0,ph:rand(0,6)});
      for(let i=GA.bub.length-1;i>=0;i--){const q=GA.bub[i];q.t+=dt;q.y-=dt*(9+q.r*7);q.x+=q.vx*dt+Math.sin(q.t*7+q.ph)*.12;
        if(q.y<sY(q.x)+.5){GA.bub.splice(i,1);continue}
        z.strokeStyle='rgba(185,205,255,.75)';z.lineWidth=.4;z.beginPath();z.arc(q.x,q.y,q.r,0,6.283);z.stroke();z.fillStyle='rgba(170,195,255,.14)';z.fill();
        z.fillStyle='rgba(215,225,255,.8)';z.beginPath();z.arc(q.x-q.r*.35,q.y-q.r*.35,q.r*.28,0,6.283);z.fill()}
      if(GA.bub.length>90)GA.bub.splice(0,GA.bub.length-90)}
    /* the glass: soft dark at the ends, a faint reflection along the top */
    {const g=z.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(4,4,24,.45)');g.addColorStop(.12,'rgba(4,4,24,0)');g.addColorStop(.88,'rgba(4,4,24,0)');g.addColorStop(1,'rgba(4,4,24,.45)');z.fillStyle=g;z.fillRect(0,top,w,H)}
    {const g=z.createLinearGradient(0,top,0,top+H);g.addColorStop(0,'rgba(220,210,255,.12)');g.addColorStop(.12,'rgba(220,210,255,0)');z.fillStyle=g;z.fillRect(0,top,w,H)}
    z.restore();cap();z.strokeStyle=`rgba(${Math.round(120+60*vol)},${Math.round(130+40*vol)},255,.85)`;z.lineWidth=1;z.stroke()}
  /* GOLD'S ZIPPER, THE GREAT WORK:
     the track is dark hammered lead engraved with the seven metals in their order from lead to gold: Saturn (lead), Jupiter (tin),
     Mars (iron), Venus (copper), Mercury, the Moon (silver) and the Sun (gold), joined by a fine engraved line. The pull is the
     philosopher's stone (circle, square, triangle, circle). Each symbol the stone has passed turns: gold forms inside its engraving
     first, then spreads out from it through the lead along fine cracks, until the metal round it is polished gold. Each lit symbol
     glows with its own band of the sound. Dragging sheds gold leaf. Shut, all of it is lead again and the stone goes dark. */
  const AL={g:null,tex:null,m:null,mg:null,on:[0,0,0,0,0,0,0],fl:[],cr:null,W:0};
  const AGLY=[
    g=>{g.moveTo(-.55,-1);g.lineTo(-.55,.5);g.moveTo(-.95,-.6);g.lineTo(-.15,-.6);g.moveTo(-.55,-.05);g.bezierCurveTo(-.2,-.45,.55,-.4,.5,.05);g.bezierCurveTo(.45,.45,.1,.6,.3,.9);g.quadraticCurveTo(.45,1.05,.7,.9)},
    g=>{g.moveTo(-.85,-.55);g.bezierCurveTo(-.75,-1.05,.05,-1,-.1,-.45);g.quadraticCurveTo(-.3,0,-.85,.35);g.lineTo(.85,.35);g.moveTo(.4,-1);g.lineTo(.4,1)},
    g=>{g.moveTo(.08,-.32);g.arc(-.3,.3,.58,-1,5.283);g.moveTo(.1,-.1);g.lineTo(.85,-.85);g.moveTo(.3,-.85);g.lineTo(.85,-.85);g.lineTo(.85,-.3)},
    g=>{g.moveTo(.48,-.42);g.arc(0,-.42,.48,0,6.283);g.moveTo(0,.06);g.lineTo(0,1);g.moveTo(-.4,.55);g.lineTo(.4,.55)},
    g=>{g.moveTo(-.38,-1.05);g.arc(0,-1.05,.38,Math.PI,0,true);g.moveTo(.4,-.3);g.arc(0,-.3,.4,0,6.283);g.moveTo(0,.1);g.lineTo(0,1);g.moveTo(-.36,.6);g.lineTo(.36,.6)},
    g=>{g.moveTo(.2,-.95);g.bezierCurveTo(-.75,-.75,-.75,.75,.2,.95);g.bezierCurveTo(-.3,.6,-.3,-.6,.2,-.95)},
    g=>{g.moveTo(.82,0);g.arc(0,0,.82,0,6.283);g.moveTo(.14,0);g.arc(0,0,.14,0,6.283)}];
  const aTex=(w,gold)=>{const c=document.createElement('canvas'),S=2;c.width=w*S;c.height=34*S;const g=c.getContext('2d');g.scale(S,S);
    const L=g.createLinearGradient(0,0,0,34);
    if(gold){L.addColorStop(0,'#fbe08a');L.addColorStop(.28,'#e6b23c');L.addColorStop(.55,'#b97c14');L.addColorStop(.8,'#8a560a');L.addColorStop(1,'#5e3806')}
    else{L.addColorStop(0,'#5d636e');L.addColorStop(.35,'#3f444d');L.addColorStop(.7,'#2c3037');L.addColorStop(1,'#1b1d22')}
    g.fillStyle=L;g.fillRect(0,0,w,34);
    for(let i=0;i<(gold?260:420);i++){const h1=Math.sin(i*12.9898+(gold?3:0))*43758.5453,h2=Math.sin(i*78.233+(gold?7:0))*43758.5453,x=(h1-Math.floor(h1))*w,y=(h2-Math.floor(h2))*34,r=.6+((h1*7)%1+1)%1*2.2;
      const q=g.createRadialGradient(x,y-r*.3,0,x,y,r);
      if(gold){q.addColorStop(0,'rgba(255,236,160,.28)');q.addColorStop(1,'rgba(120,70,0,0)')}else{q.addColorStop(0,'rgba(150,158,170,.16)');q.addColorStop(.7,'rgba(10,12,16,.12)');q.addColorStop(1,'rgba(0,0,0,0)')}
      g.fillStyle=q;g.beginPath();g.arc(x,y,r,0,6.283);g.fill()}
    if(gold){g.globalCompositeOperation='lighter';for(let i=0;i<5;i++){const x=w*(i+.5)/5,q=g.createLinearGradient(x-14,0,x+14,34);q.addColorStop(0,'rgba(255,220,120,0)');q.addColorStop(.5,'rgba(255,220,120,.16)');q.addColorStop(1,'rgba(255,220,120,0)');g.fillStyle=q;g.fillRect(x-20,0,40,34)}}
    return c};
  function goldAlchemy(w,cy,pad,dt,vol){
    const tt=performance.now()/1000,px=Z.x,on=vol>.02,top=cy-17,H=34;
    if(AL.W!==Math.round(w)){AL.W=Math.round(w);AL.lead=aTex(AL.W,false);AL.gold=aTex(AL.W,true);AL.m=document.createElement('canvas');AL.m.width=AL.W*2;AL.m.height=68;AL.mg=AL.m.getContext('2d');
      AL.cr=[];for(let j=0;j<7;j++){const arr=[];for(let k=0;k<7;k++){let a=k/7*6.283+Math.sin(j*3.1+k*1.7)*.5,x=0,y=0;const pts=[[0,0]];for(let s=0;s<6;s++){a+=Math.sin(j*9.7+k*4.3+s*2.9)*.6;x+=Math.cos(a)*4;y+=Math.sin(a)*2.6;pts.push([x,y])}arr.push(pts)}AL.cr.push(arr)}}
    const X=j=>16+j*(w-32)/6,b=k=>(typeof P!=='undefined'&&P.b&&P.b[k])||0;
    for(let j=0;j<7;j++){const want=on&&px>X(j)-2?1:0;AL.on[j]+=(want-AL.on[j])*Math.min(1,dt*(want?1.1:1.8))}
    const cap=()=>{z.beginPath();z.roundRect(2,top,w-4,H,17)};
    z.save();cap();z.clip();z.drawImage(AL.lead,0,top,w,H);
    /* the gold forms inside each lit symbol and spreads out through the lead along its cracks */
    {const m=AL.mg;m.setTransform(2,0,0,2,0,0);m.globalCompositeOperation='source-over';m.clearRect(0,0,w,34);
      for(let j=0;j<7;j++){const o=AL.on[j];if(o<.01)continue;const x=X(j),R=4+o*o*20+b(j)*3,q=m.createRadialGradient(x,17,0,x,17,R);q.addColorStop(0,'rgba(0,0,0,1)');q.addColorStop(.55,`rgba(0,0,0,${(.9*o).toFixed(3)})`);q.addColorStop(1,'rgba(0,0,0,0)');m.fillStyle=q;m.fillRect(x-R,17-R,R*2,R*2);
        m.strokeStyle=`rgba(0,0,0,${Math.min(1,o*1.6).toFixed(3)})`;m.lineCap='round';
        for(const pts of AL.cr[j]){const n=Math.max(1,Math.floor(o*1.4*pts.length));m.lineWidth=.9+o*.8;m.beginPath();m.moveTo(x+pts[0][0],17+pts[0][1]);for(let s=1;s<Math.min(n,pts.length);s++)m.lineTo(x+pts[s][0]*(1+o*.6),17+pts[s][1]*(1+o*.4));m.stroke()}}
      m.globalCompositeOperation='source-in';m.drawImage(AL.gold,0,0,w,34);
      /* a slow sheen crossing the gold */
      {const sx=((tt*.12)%1.6-.3)*w,q=m.createLinearGradient(sx-26,0,sx+26,0);q.addColorStop(0,'rgba(255,226,140,0)');q.addColorStop(.5,`rgba(255,226,140,${(.22+.25*vol).toFixed(3)})`);q.addColorStop(1,'rgba(255,226,140,0)');m.globalCompositeOperation='source-atop';m.fillStyle=q;m.fillRect(0,0,w,34)}
      m.setTransform(1,0,0,1,0,0)}
    z.drawImage(AL.m,0,top,w,H);
    /* the engraved line joining the metals */
    z.lineCap='round';
    z.strokeStyle='rgba(8,9,12,.7)';z.lineWidth=.8;z.beginPath();z.moveTo(8,cy);z.lineTo(w-8,cy);z.stroke();z.strokeStyle='rgba(160,166,178,.22)';z.lineWidth=.5;z.beginPath();z.moveTo(8,cy+.7);z.lineTo(w-8,cy+.7);z.stroke();
    /* the seven symbols */
    const U=5.2;
    for(let j=0;j<7;j++){const x=X(j),o=AL.on[j],pk=b(j);
      z.save();z.translate(x,cy);z.scale(U,U);
      {const q=z.createRadialGradient(0,-.3,0,0,0,1.32),m=(a,b2)=>Math.round(a+(b2-a)*o);q.addColorStop(0,`rgba(${m(26,128)},${m(28,74)},${m(34,8)},.9)`);q.addColorStop(1,`rgba(${m(10,62)},${m(11,32)},${m(14,2)},.92)`);z.fillStyle=q;z.beginPath();z.arc(0,0,1.32,0,6.283);z.fill()}
      z.lineCap='round';z.lineJoin='round';
      if(o<.99){z.globalAlpha=1-o;z.strokeStyle='rgba(6,7,10,.95)';z.lineWidth=.3;z.beginPath();AGLY[j](z);z.stroke();z.translate(0,.11);z.strokeStyle='rgba(150,156,168,.45)';z.lineWidth=.12;z.beginPath();AGLY[j](z);z.stroke();z.translate(0,-.11)}
      if(o>.01){z.globalAlpha=o;z.shadowColor=`rgba(255,180,50,${(.7+.3*pk).toFixed(3)})`;z.shadowBlur=(3+6*pk+2*Math.sin(tt*2+j))*o*Math.min(2,devicePixelRatio||1);
        z.strokeStyle='#c98712';z.lineWidth=.36;z.beginPath();AGLY[j](z);z.stroke();z.shadowBlur=0;
        z.strokeStyle=`rgb(255,${Math.round(196+34*pk)},${Math.round(84+50*pk)})`;z.lineWidth=.17;z.beginPath();AGLY[j](z);z.stroke()}
      z.globalAlpha=1;z.strokeStyle=`rgba(${o>.5?'230,170,60':'120,126,138'},${(.45+.3*o).toFixed(3)})`;z.lineWidth=.07;z.beginPath();z.arc(0,0,1.32,0,6.283);z.stroke();
      z.restore()}
    /* gold leaf shed by the stone */
    if(on&&Math.abs(Z.x-(AL.px??Z.x))>.4&&Math.random()<.7)AL.fl.push({x:px+rand(-3,3),y:cy+rand(-6,6),vx:rand(-6,6),vy:rand(-4,6),r:rand(0,6),vr:rand(-4,4),s:rand(.8,1.8),t:0});AL.px=Z.x;
    for(let i=AL.fl.length-1;i>=0;i--){const f=AL.fl[i];f.t+=dt;f.x+=f.vx*dt;f.y+=f.vy*dt;f.vy+=3*dt;f.r+=f.vr*dt;if(f.t>2.2){AL.fl.splice(i,1);continue}
      z.save();z.translate(f.x,f.y);z.rotate(f.r);z.scale(1,Math.abs(Math.cos(f.r*1.7))*.8+.2);z.globalAlpha=Math.min(1,(2.2-f.t)*1.2);z.fillStyle=Math.cos(f.r*1.7)>0?'#f2c55a':'#b07a1c';z.fillRect(-f.s,-f.s*.7,f.s*2,f.s*1.4);z.restore()}
    if(AL.fl.length>60)AL.fl.splice(0,AL.fl.length-60);z.globalAlpha=1;
    /* the ends in shade */
    {const g=z.createLinearGradient(0,0,w,0);g.addColorStop(0,'rgba(0,0,0,.4)');g.addColorStop(.08,'rgba(0,0,0,0)');g.addColorStop(.92,'rgba(0,0,0,0)');g.addColorStop(1,'rgba(0,0,0,.4)');z.fillStyle=g;z.fillRect(0,top,w,H)}
    z.restore();
    /* the philosopher's stone: circle, square, triangle, circle, turning slowly, red-gold when the work is on */
    {const R=11,lv=on?.4+.6*vol:0,lo=b(1),sx=clamp(px,R+3,w-R-3);
      z.save();z.translate(sx,cy);
      {const q=z.createRadialGradient(0,0,0,0,0,R*1.9);q.addColorStop(0,`rgba(255,120,40,${(.35*lv+.2*lo*lv).toFixed(3)})`);q.addColorStop(1,'rgba(255,120,40,0)');z.fillStyle=q;z.beginPath();z.arc(0,0,R*1.9,0,6.283);z.fill()}
      {const q=z.createRadialGradient(-R*.3,-R*.35,0,0,0,R);q.addColorStop(0,on?'#ffd27a':'#6a6e78');q.addColorStop(.5,on?'#b3261e':'#363a42');q.addColorStop(1,on?'#3a0606':'#14161a');z.fillStyle=q;z.beginPath();z.arc(0,0,R,0,6.283);z.fill()}
      z.rotate(tt*.25*(on?1:.2));z.lineJoin='round';
      z.shadowColor='rgba(255,190,70,.9)';z.shadowBlur=on?(3+5*lv)*Math.min(2,devicePixelRatio||1):0;
      z.strokeStyle=on?'#ffd36a':'#8a8f99';z.lineWidth=.9;
      const r1=R*.86,s=r1/Math.SQRT2,r3=s*.62;
      z.beginPath();z.arc(0,0,r1,0,6.283);z.stroke();
      z.beginPath();z.rect(-s,-s,s*2,s*2);z.stroke();
      z.beginPath();z.moveTo(0,-s);z.lineTo(s,s);z.lineTo(-s,s);z.closePath();z.stroke();
      z.beginPath();z.arc(0,s-r3*1.05,r3*.92,0,6.283);z.stroke();
      z.shadowBlur=0;z.restore();
      z.strokeStyle=on?'rgba(255,200,90,.9)':'rgba(120,126,138,.8)';z.lineWidth=.8;z.beginPath();z.arc(sx,cy,R,0,6.283);z.stroke()}
    cap();z.strokeStyle=`rgba(${Math.round(110+120*vol)},${Math.round(110+60*vol)},${Math.round(120-60*vol)},.85)`;z.lineWidth=1;z.stroke()}
  /* TEMPLE'S ZIPPER: a deep blue sky with clouds drifting round; the pull is the sun. Turned up, the moon slides across it,
     the sky darkens, and near the top it is a full eclipse: a black disc in a corona of deep blue and dark red whose streamers stir with
     the sound, a thin red rim on its lower edge. Shut, the sun sinks dim and low. */
  const EC={E:0,dim:0,cl:null,last:null};
  function eclipseSun(w,cy,pad,dt,vol){
    const tt=performance.now()/1000,slow=RM.matches?.35:1,px=Z.x,pr=8.6,B=k=>(typeof P!=='undefined'&&P.b)?(P.b[k]||0):0;
    EC.E+=(clamp((vol-.12)/.78,0,1)-EC.E)*Math.min(1,dt*2.2);EC.dim+=((vol<.02?1:0)-EC.dim)*Math.min(1,dt*3);const E=EC.E,dk=EC.dim,tot=clamp((E-.72)/.28,0,1);
    if(!EC.cl)EC.cl=Array.from({length:15},(_,i)=>({x:Math.random(),y:-12+Math.random()*24,s:.7+Math.random()*.8,sp:.004+Math.random()*.008,b:Array.from({length:5},()=>[(Math.random()-.5)*16,(Math.random()-.5)*5,4+Math.random()*5])}));
    const cap=()=>{z.beginPath();z.roundRect(2,cy-17,w-4,34,17)};
    z.save();cap();
    /* the sky: bright teal in daylight, deep teal toward black as the moon covers the sun */
    {const L=(1-E*.72)*(1-dk*.6),g=z.createLinearGradient(0,cy-17,0,cy+17);g.addColorStop(0,`rgb(${Math.round(6+16*L)},${Math.round(8+30*L)},${Math.round(22+120*L)})`);g.addColorStop(1,`rgb(${Math.round(4+8*L+10*E)},${Math.round(4+16*L)},${Math.round(12+70*L)})`);z.fillStyle=g;z.fill()}
    /* the sun's light on the sky around it */
    {const a=(1-E)*(1-dk)*.5+tot*.28,r=34+20*(1-E),g=z.createRadialGradient(px,cy,0,px,cy,r);g.addColorStop(0,tot>.5?`rgba(80,100,230,${a.toFixed(3)})`:`rgba(255,226,160,${a.toFixed(3)})`);g.addColorStop(1,'rgba(0,0,0,0)');z.fillStyle=g;z.fillRect(px-r,cy-17,r*2,34)}
    /* clouds drifting, each a soft clump of puffs that turns slowly; they dim and cool as the light goes */
    {const L=(1-E*.6)*(1-dk*.5);for(const c of EC.cl){c.x+=c.sp*dt*slow*(1+E*.6);if(c.x>1.12)c.x-=1.24;const cx=-.06*w+c.x*w*1.12,cy2=cy+c.y,ro=tt*slow*.08*(c.sp*120)+c.x*3;
      for(const [bx,by,br] of c.b){const ca=Math.cos(ro),sa=Math.sin(ro),X=cx+(bx*ca-by*sa*.4)*c.s,Y=cy2+(bx*sa*.12+by*ca)*c.s,R=br*c.s,near=Math.max(0,1-Math.abs(X-px)/50);
        const g=z.createRadialGradient(X-R*.25,Y-R*.3,0,X,Y,R);g.addColorStop(0,`rgba(${Math.round(110+70*L+90*near*tot)},${Math.round(120+80*L)},${Math.round(170+60*L)},${(.42*L+.1+near*.14).toFixed(3)})`);g.addColorStop(.6,`rgba(${Math.round(60+50*L+70*near*tot)},${Math.round(70+60*L)},${Math.round(130+60*L)},${(.2*L+.05).toFixed(3)})`);g.addColorStop(1,'rgba(40,50,120,0)');z.fillStyle=g;z.beginPath();z.arc(X,Y,R,0,6.283);z.fill()}}}
    /* still zipped: a faint line ahead of the sun */
    z.strokeStyle='rgba(170,214,226,.22)';z.lineWidth=.6;z.beginPath();z.moveTo(Math.min(w-pad+4,px+pr+3),cy);z.lineTo(w-pad+4,cy);z.stroke();
    z.restore();cap();z.strokeStyle=`rgba(${Math.round(70+90*E)},${Math.round(90-60*E)},${Math.round(210-120*E)},.7)`;z.lineWidth=1;z.stroke();
    z.save();z.translate(px,cy);
    /* the corona: a white-blue ring of light and streamers that grows as the eclipse closes, stirring with the sound */
    if(tot>0){const g=z.createRadialGradient(0,0,pr*.95,0,0,pr*2.3);g.addColorStop(0,`rgba(176,196,255,${(.9*tot).toFixed(3)})`);g.addColorStop(.18,`rgba(60,86,222,${(.6*tot).toFixed(3)})`);g.addColorStop(.6,`rgba(130,14,38,${(.3*tot).toFixed(3)})`);g.addColorStop(1,'rgba(20,6,20,0)');z.fillStyle=g;z.beginPath();z.arc(0,0,pr*2.3,0,6.283);z.fill();
      for(let k=0;k<14;k++){const an=k/14*6.283+Math.sin(tt*slow*.15+k)*.12+tt*slow*.02,len=pr*(1.5+.5*Math.sin(tt*slow*(.4+k*.07)+k*2.1)+1.1*B(k%7)),wd=.09+.04*Math.sin(k*3.7);
        const q=z.createLinearGradient(Math.cos(an)*pr,Math.sin(an)*pr,Math.cos(an)*len,Math.sin(an)*len);{const c=TEMPLEIRI(k/14+tt*slow*.02);q.addColorStop(0,`rgba(${c.map(v=>Math.round(v+(255-v)*.4)).join(',')},${(.55*tot).toFixed(3)})`);q.addColorStop(1,`rgba(${c.join(',')},0)`)}z.fillStyle=q;
        z.beginPath();z.moveTo(Math.cos(an-wd)*pr,Math.sin(an-wd)*pr);z.lineTo(Math.cos(an)*len,Math.sin(an)*len);z.lineTo(Math.cos(an+wd)*pr,Math.sin(an+wd)*pr);z.closePath();z.fill()}}
    /* the sun: gold, glowing, low and dim when shut */
    {const lit=(1-dk*.7);z.shadowColor=`rgba(255,${Math.round(200-150*E)},${Math.round(110-60*E)},${(.9*(1-E*.7)*lit).toFixed(2)})`;z.shadowBlur=(9+Math.sin(tt*2)*1.5)*(1-E)*lit;
      const rd=Math.min(1,E*1.15),mx=(a,c)=>a.map((v,k)=>Math.round((v+(c[k]-v)*rd)*lit)),q=z.createRadialGradient(-pr*.2,-pr*.25,pr*.05,0,0,pr);q.addColorStop(0,`rgb(${mx([255,246,214],[255,120,120])})`);q.addColorStop(.55,`rgb(${mx([255,206,110],[214,30,48])})`);q.addColorStop(1,`rgb(${mx([232,130,40],[130,8,26])})`);
      z.fillStyle=q;z.beginPath();z.arc(0,0,pr,0,6.283);z.fill();z.shadowBlur=0}
    /* the moon slides in from the upper left, black against the sun */
    {const off=pr*2.15*(1-E),ox=-off*.86,oy=-off*.5;z.save();z.beginPath();z.arc(0,0,pr+.4,0,6.283);z.clip();z.fillStyle='rgb(4,6,10)';z.beginPath();z.arc(ox,oy,pr*1.01,0,6.283);z.fill();z.restore();
      if(E>.02&&tot<1){z.fillStyle=`rgba(4,10,16,${(.22*E*(1-tot)).toFixed(3)})`;z.beginPath();z.arc(ox,oy,pr,0,6.283);z.fill()}
      if(tot>0){z.fillStyle='rgb(3,5,8)';z.beginPath();z.arc(ox,oy,pr*1.01,0,6.283);z.fill();
        /* the thin orange rim of the sun left on the lower right */
        z.strokeStyle=`rgba(${Math.round(200+40*B(2))},22,40,${(.9*tot).toFixed(3)})`;z.lineWidth=1.1;z.beginPath();z.arc(0,0,pr*.98,.05,1.45);z.stroke();
        z.strokeStyle=`rgba(150,170,255,${(.7*tot).toFixed(3)})`;z.lineWidth=.7;z.beginPath();z.arc(0,0,pr*1.03,1.6,6.33);z.stroke()}}
    z.restore()}
  const ZIPS={universe:draw,magic:candles,blood:bloodMoon,lust:nails,wyrm:dragon,celestial:vapor,dragon:goldDragon,nature:roses,sand:sandCym,wet:wave,heat:ember,breath:cosmicWind,
    freeze:eclipseSun,underworld:butterfly,animal:gatorSwim,gold:goldAlchemy,magnetism:planets,dream:butterfly};
  let tl=performance.now();
  const loop=n=>{requestAnimationFrame(loop);const dt=Math.min(.05,(n-tl)/1000);tl=n;
    const zf=typeof ENV!=='undefined'&&ZIPS[ENV],on=!!zf&&matchMedia('(min-width:1001px)').matches&&!document.body.classList.contains('vigil');
    document.body.classList.toggle('uniZip',on);if(!on||document.hidden)return;
    const v=document.getElementById('vol'),box=document.getElementById('volBox');if(!v||!box)return;if(cv.parentNode!==box)box.appendChild(cv);
    const W=v.offsetWidth,H=v.offsetHeight,d=Math.min(2,devicePixelRatio||1);cv.style.left=v.offsetLeft+'px';cv.style.top=v.offsetTop+'px';cv.style.width=W+'px';cv.style.height=H+'px';
    if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}
    listen();eye.lx=Math.sin(n/1900)*.8;eye.ly=Math.sin(n/2700)*.6;
    const vol=clamp((+v.value-(+v.min||0))/((+v.max||1)-(+v.min||0)),0,1),k=H/34,w=W/k,pad=9,tgt=pad+(w-pad*2)*vol;if(Z.x==null)Z.x=tgt;Z.x+=(tgt-Z.x)*Math.min(1,dt*28);
    z.setTransform(d*k,0,0,d*k,0,0);z.clearRect(0,0,w,34);zf(w,17,pad,dt,vol)};
  /* test hook: draw a stone's zipper for `sec` seconds of frames at once (ramping from `from` to `vol`), so it can be checked without the page in view */
  window.ZIPSIM=(id,vol,sec,from)=>{const zf=ZIPS[id],v=document.getElementById('vol');if(!zf||!v)return false;const W=v.offsetWidth||180,H=v.offsetHeight||34,d=Math.min(2,devicePixelRatio||1),k=H/34,w=W/k,pad=9,n=Math.max(1,Math.round(sec*60));if(cv.width!==Math.round(W*d)||cv.height!==Math.round(H*d)){cv.width=Math.round(W*d);cv.height=Math.round(H*d)}
    for(let i=0;i<n;i++){const f=from==null?vol:from+(vol-from)*Math.min(1,i/(n*.4));Z.x=pad+(w-pad*2)*f;z.setTransform(d*k,0,0,d*k,0,0);z.clearRect(0,0,w,34);zf(w,17,pad,1/60,f)}return cv};
  requestAnimationFrame(loop);
}}

/* ================= BLACK MAGIC IN BLACK =================
   While Black Magic is the stone (`body.bmDark`): the beat dial's chrome and its film rings, every small dial, and the Monad's and the song gem's bezels
   turn black glass; the panels (top rows, states, Proof, Theta, the bottom deck) are dimmed on computers (a still filter; phones skip it, the iPhone rule).
   The film and the visualizer are not touched. Delete this block to undo. */
{const css=document.createElement('style');css.textContent=`
  body.bmDark #gChrome stop:nth-child(1){stop-color:#3a3942}body.bmDark #gChrome stop:nth-child(2){stop-color:#121117}body.bmDark #gChrome stop:nth-child(3){stop-color:#000}body.bmDark #gChrome stop:nth-child(4){stop-color:#2a2932}
  body.bmDark #gFilm stop{stop-color:#09080c}body.bmDark #gFilm stop:nth-child(2){stop-color:#241a33}body.bmDark #gFilm stop:nth-child(5){stop-color:#1a1322}
  body.bmDark .knob i{background-image:radial-gradient(circle,transparent 0 60%,rgba(0,0,0,.55) 61% 64%,transparent 65%),conic-gradient(from 30deg,#070709,#2a2930,#050506,#1c1b21,#070709)!important;box-shadow:0 7px 12px rgba(0,0,0,.85),0 0 0 1px #000,inset 0 1px 0 rgba(255,255,255,.12)!important}
  body.bmDark.twinOn #core>.monad,body.bmDark.twinOn #core>.songGem{box-shadow:0 0 0 1px #000,0 0 0 4px #050407,0 0 0 5px rgba(110,100,130,.32),0 10px 30px rgba(0,0,0,.85)!important}
  @media (min-width:1001px){body.bmDark .hud>.top,body.bmDark #row2,body.bmDark #shellL,body.bmDark #shellR,body.bmDark .hud>.deck,body.bmDark #rdBox{filter:brightness(.7) saturate(.85)}}`;document.head.appendChild(css);
  let was=null;setInterval(()=>{const on=typeof ENV!=='undefined'&&ENV==='magic';if(on!==was){was=on;document.body.classList.toggle('bmDark',on)}},400)}

/* ================= THE VISION DIALS GET ROOM =================
   Thirteen dials share two rows of seven in a 374 px panel, so full-size faces (46 px, a 60 px ring) touched. On computers the vision tab's dials
   are 38 px with a 50 px ring, a shorter pointer and 9 px labels on one line; ambiance and key dials are unchanged. */
{const css=document.createElement('style');css.textContent=`@media (min-width:1001px){
  #knobs[data-b=v]{grid-template-columns:repeat(7,50px)!important;gap:10px 3px!important}#knobs[data-b=v] .knob{width:50px}
  #knobs[data-b=v] .knob i{width:38px!important;height:38px!important;margin:0 auto 5px!important}
  #knobs[data-b=v] .knob::before{width:50px!important;height:50px!important;left:calc(50% - 25px)!important;top:-6px!important}
  #knobs[data-b=v] .knob i::after{height:11px!important}
  #knobs[data-b=v] .knob span{font-size:9px!important;letter-spacing:.02em;white-space:nowrap}}`;document.head.appendChild(css)}

/* ================= ANALOG DIALS =================
   Computers only. The dial names leave the row under each dial and are engraved round its foot, in the gap of the value ring,
   so the faces grow in the same panel: ambiance and key dials sit four to a row at 58 px, the vision dials seven to a row at
   43 px (their scale shows while one is turned). Each face is machined metal with a knurled grip, a brushed cap and an engraved pointer; the light on it stays still
   while the face turns, a scale of ticks sits round it, and the dial eases to its value like a weighted knob. The dial being
   turned lights its name (and the vision dials show their scale); dials keep their size. */
{if(window.CSS&&CSS.registerProperty){try{CSS.registerProperty({name:'--v',syntax:'<number>',inherits:true,initialValue:'0.5'})}catch(_){}}
  const css=document.createElement('style');css.textContent=`@media (min-width:1001px) and (pointer:fine){
  body:not(.vigil) #knobs{--kf:58px;--kr:68px}
  body:not(.vigil) #knobs[data-b=v]{--kf:43px;--kr:50px}
  body:not(.vigil) #knobs[data-b=s],body:not(.vigil) #knobs[data-b=k]{grid-template-columns:repeat(4,1fr)!important;gap:4px 0!important;justify-items:center}
  body:not(.vigil) #knobs[data-b=v]{grid-template-columns:repeat(7,52px)!important;gap:6px 0!important;justify-items:center}
  body:not(.vigil) :is(#knobs,#visDock) .knob{width:var(--kr)!important;height:calc(var(--kf)/2 + var(--kr)*.7)!important;margin-top:calc((var(--kr) - var(--kf))/2);
    transition:--v .16s cubic-bezier(.2,.75,.3,1),opacity .25s ease,filter .25s ease;z-index:1;opacity:.8;filter:brightness(.82)}
  body:not(.vigil) :is(#knobs,#visDock) .knob:hover{opacity:.9;filter:brightness(.92)}
  body:not(.vigil) :is(#knobs,#visDock) .knob:is(.kHeld,:focus-visible){opacity:1;filter:none}
  body:not(.vigil) :is(#knobs,#visDock) .knob>span{position:absolute!important;width:1px!important;height:1px!important;overflow:hidden!important;clip:rect(0 0 0 0)!important;white-space:nowrap}
  body:not(.vigil) :is(#knobs,#visDock) .knob::before{width:var(--kr)!important;height:var(--kr)!important;left:calc(50% - var(--kr)/2)!important;top:calc((var(--kf) - var(--kr))/2)!important;
    -webkit-mask:radial-gradient(circle closest-side,transparent 0 calc(100% - 4px),#000 calc(100% - 3.5px) calc(100% - .5px),transparent 100%)!important;
    mask:radial-gradient(circle closest-side,transparent 0 calc(100% - 4px),#000 calc(100% - 3.5px) calc(100% - .5px),transparent 100%)!important}
  body:not(.vigil) :is(#knobs,#visDock) .knob:not(.kHide) i{width:var(--kf)!important;height:var(--kf)!important;margin:0 auto!important;
    background:radial-gradient(circle,transparent 0 63%,rgba(0,0,0,.7) 64% 66%,rgba(255,255,255,.12) 67%,transparent 68%),
      repeating-radial-gradient(circle,rgba(255,255,255,.055) 0 .6px,rgba(0,0,0,.07) .9px 1.6px),
      radial-gradient(circle,#55585f 0,#3b3e44 45%,#26282c 64.5%,transparent 65%),
      repeating-conic-gradient(#121315 0 3.5deg,#4e5259 4.5deg 6.5deg,#121315 7.5deg 10deg)!important;
    box-shadow:0 6px 10px rgba(0,0,0,.8),0 2px 3px rgba(0,0,0,.9),0 0 0 1px #000!important}
  body:not(.vigil) :is(#knobs,#visDock) .knob:not(.kHide) i::after{left:50%!important;top:9%!important;width:2px!important;height:30%!important;margin:0 0 0 -1px!important;border-radius:1px!important;
    background:linear-gradient(#fff6ea,rgba(255,240,226,.55))!important;box-shadow:0 0 3px rgba(255,220,190,.55),0 1px 0 rgba(0,0,0,.8)!important}
  body:not(.vigil) :is(#knobs,#visDock) .knob .kGl{position:absolute;left:calc(50% - var(--kf)/2);top:0;width:var(--kf);height:var(--kf);border-radius:50%;pointer-events:none;
    background:radial-gradient(ellipse 46% 30% at 38% 24%,rgba(255,255,255,.34),transparent 70%),radial-gradient(circle at 50% 120%,rgba(0,0,0,.45),transparent 55%),
      conic-gradient(from 200deg,transparent,rgba(255,255,255,.1) 40deg,transparent 80deg,transparent 200deg,rgba(255,255,255,.06) 240deg,transparent 280deg)}
  body:not(.vigil) :is(#knobs,#visDock) .knob.kHide .kGl{display:none}
  body:not(.vigil) :is(#knobs,#visDock) .knob .kSv{position:absolute;width:calc(var(--kr)*1.36);height:calc(var(--kr)*1.36);left:calc(50% - var(--kr)*.68);top:calc(var(--kf)/2 - var(--kr)*.68);
    pointer-events:none;overflow:visible}
  body:not(.vigil) :is(#knobs,#visDock) .knob .kSv text{font-family:'Texturina',serif;font-size:var(--kt,15px);letter-spacing:.06em;fill:rgba(255,240,226,.78);paint-order:stroke;stroke:rgba(0,0,0,.75);stroke-width:2.5px}
  body:not(.vigil) :is(#knobs[data-b=v],#visDock) .knob .kSv text{--kt:16px}
  body:not(.vigil) :is(#knobs,#visDock) .knob .kSv line{stroke:rgba(255,240,226,.38);stroke-width:1.3;stroke-linecap:round}
  body:not(.vigil) :is(#knobs,#visDock) .knob .kSv line.mj{stroke:rgba(255,240,226,.6);stroke-width:1.8}
  body:not(.vigil) :is(#knobs,#visDock) .knob.kHeld .kSv text{fill:#fff6ea}
  body:not(.vigil) :is(#knobs,#visDock) .knob.kHide i{width:var(--kf)!important;height:var(--kf)!important;margin:0 auto!important}
  body:not(.vigil) :is(#knobs,#visDock) .knob.kHide .kSv line{display:none}
  body:not(.vigil) :is(#knobs,#visDock) .knob.kHide::before{display:none!important}
  body:not(.vigil) :is(#knobs[data-b=v],#visDock) .knob:not(.kHeld) .kSv line{display:none}
  }`;document.head.appendChild(css);
  const NS='http://www.w3.org/2000/svg',C=68;
  /* the scale (270 degrees from lower left over the top to lower right) and the name along the foot */
  const deco=k=>{const sp=k.querySelector(':scope>span');if(!sp)return;let sv=k.querySelector(':scope>.kSv');
    if(!sv){const gl=document.createElement('b');gl.className='kGl';k.appendChild(gl);
      sv=document.createElementNS(NS,'svg');sv.setAttribute('class','kSv');sv.setAttribute('viewBox','0 0 136 136');sv.setAttribute('aria-hidden','true');
      let h='';for(let t=0;t<=10;t++){const a=(135+t*27)*Math.PI/180,r1=52,r2=t%5?55.5:57.5;
        h+=`<line${t%5?'':' class="mj"'} x1="${(C+Math.cos(a)*r1).toFixed(2)}" y1="${(C+Math.sin(a)*r1).toFixed(2)}" x2="${(C+Math.cos(a)*r2).toFixed(2)}" y2="${(C+Math.sin(a)*r2).toFixed(2)}"/>`}
      const id='kp'+Math.random().toString(36).slice(2,8),R=62,a1=150*Math.PI/180,a2=30*Math.PI/180;
      h+=`<path id="${id}" fill="none" d="M${(C+Math.cos(a1)*R).toFixed(2)} ${(C+Math.sin(a1)*R).toFixed(2)} A${R} ${R} 0 0 0 ${(C+Math.cos(a2)*R).toFixed(2)} ${(C+Math.sin(a2)*R).toFixed(2)}"/>`+
        `<text text-anchor="middle"><textPath href="#${id}" startOffset="50%"></textPath></text>`;
      sv.innerHTML=h;k.appendChild(sv)}
    const tp=sv.querySelector('textPath'),w=sp.textContent.trim();if(tp.textContent!==w)tp.textContent=w};
  const run=()=>{if(MOBILE)return;document.querySelectorAll('#knobs .knob,#visDock .knob').forEach(deco)};run();setInterval(run,1000);
  /* the dial in hand is marked */
  let held=null,tm=0;const let_go=()=>{if(!held)return;const k=held;held=null;clearTimeout(tm);tm=setTimeout(()=>k.classList.remove('kHeld'),120)};
  document.addEventListener('pointerdown',e=>{if(MOBILE||e.pointerType==='touch')return;const k=e.target.closest&&e.target.closest('#knobs .knob,#visDock .knob');if(!k||k.classList.contains('kHide'))return;
    if(held&&held!==k)held.classList.remove('kHeld');clearTimeout(tm);held=k;k.classList.add('kHeld')},true);
  addEventListener('pointerup',let_go,true);addEventListener('pointercancel',let_go,true);addEventListener('blur',let_go);
  document.addEventListener('pointermove',e=>{if(held&&!e.buttons&&e.pointerType==='mouse')let_go()},true)}

/* ================= THETA UNDER THE PROOF =================
   Computers, outside Vigil. The Proof's three readings (left ear, right ear, difference) sit closer, and the band panel
   (Theta, Delta...) is held directly under the Proof, however tall the Proof is. */
{const css=document.createElement('style');css.textContent=`@media (min-width:1001px) and (pointer:fine){
  body:not(.vigil) #proof dl.read{margin:4px 0 4px!important}
  body:not(.vigil) #proof dl.read>*{padding-top:1px!important;padding-bottom:1px!important}
  body:not(.vigil) #proof dl.read dd{font-size:15px!important;line-height:1.2!important}}`;document.head.appendChild(css);
  const fit=()=>{const rd=document.getElementById('rdBox'),pr=document.getElementById('proof');if(!rd||!pr)return;
    if(MOBILE||innerWidth<=1000||document.body.classList.contains('vigil')||!pr.offsetParent||!rd.offsetParent){if(rd.style.marginBottom)rd.style.removeProperty('margin-bottom');return}
    const d=rd.getBoundingClientRect().top-(pr.getBoundingClientRect().bottom+8);if(Math.abs(d)<1.5)return;
    rd.style.setProperty('margin-bottom',Math.max(0,parseFloat(getComputedStyle(rd).marginBottom)+d)+'px','important')};
  setInterval(fit,500);addEventListener('resize',()=>setTimeout(fit,50))}

/* ================= THE VISION DIALS UNDER THETA =================
   Computers, outside Vigil. The vision dials leave the dial panel (its 'vision dials' tab goes) and sit in the right column
   under the band panel, five to a row at 47 px. They keep every behaviour: the screen clears while one turns, the readout names
   it, the eye hides the panels. Below 1001 px they go back to the dial panel. */
{const dock=document.createElement('div');dock.id='visDock';dock.className='jelly';dock.setAttribute('role','group');dock.setAttribute('aria-label','Vision dials');
  const css=document.createElement('style');css.textContent=`#visDock{display:none}
  @media (min-width:1001px) and (pointer:fine){
  body.vgDock:not(.vigil) #bHide{display:none!important}
  body:not(.vigil) .ktabs #bgSound.kSnd{margin-left:auto;font-family:Texturina,serif;font-size:11px;min-height:26px;padding:4px 14px!important}
  body:not(.vigil) #visDock .vdHead{grid-column:1/-1;justify-self:stretch;display:flex;justify-content:center;align-items:center;gap:5px;margin:0 0 1px}
  body:not(.vigil) #visDock .vdHead button.vdF{height:22px;min-height:0;padding:0 14px;font-size:13px;line-height:20px;min-width:46%;font-family:Texturina,serif}
  body:not(.vigil) #visDock .vdHead button.vdF b{font-family:Michroma,sans-serif;font-weight:400;font-size:10.5px;letter-spacing:.04em;margin-left:6px}
  body:not(.vigil) #visDock .vdHead button.vdB{height:22px;width:26px;min-height:0;padding:0;font-size:14px;line-height:20px}
  body.vgDock #visDock .kFilm{display:none!important}
  body:not(.vigil) #visDock.on{display:grid;position:absolute;z-index:4;grid-template-columns:repeat(5,1fr);justify-items:center;gap:2px 0;padding:4px 4px 0;box-sizing:border-box;
    --kf:47px;--kr:56px;background:none;border:0;box-shadow:none}
  body.vgDock .ktabs .pill[data-b=v]{display:none!important}
  body.peek .hud>#visDock{opacity:1!important}}`;document.head.appendChild(css);
  const hud=document.querySelector('.hud')||document.body;hud.appendChild(dock);
  const kn=()=>document.getElementById('knobs'),wide=()=>!MOBILE&&innerWidth>1000&&!document.body.classList.contains('vigil');
  /* the readout names the dial being turned, as in the panel */
  const read=e=>{const k=e.target.closest&&e.target.closest('.knob');if(!k)return;const ent=Object.entries(knobEls).find(([,el])=>el===k);if(!ent)return;
    const it=KN.find(x=>x[0]===ent[0]);if(it)requestAnimationFrame(()=>say(it[1]+' · '+Math.round((S[ent[0]]||0)*100)))};
  dock.addEventListener('pointermove',e=>{if(e.buttons)read(e)});dock.addEventListener('keydown',read);
  let ready=false;
  const move=()=>{const K=kn();if(!K)return;
    if(!ready){if(!K.querySelector('.knob.kHide'))return;ready=true}
    if(wide()){const vs=[...K.querySelectorAll(':scope>.knob[data-b=v]')];if(vs.length){vs.forEach(k=>dock.appendChild(k));
        if(K.dataset.b==='v'){const sb=document.querySelector('.ktabs .pill[data-b=s]');if(sb)sb.click()}}
      dock.classList.add('on');document.body.classList.add('vgDock')}
    else if(dock.querySelector('.knob')){[...dock.querySelectorAll(':scope>.knob')].forEach(k=>K.appendChild(k));dock.classList.remove('on');document.body.classList.remove('vgDock')}
    else{dock.classList.remove('on');document.body.classList.remove('vgDock')}};
  /* the Vision menu button leaves the top bar for the head of this box */
  const head=document.createElement('div');head.className='vdHead';dock.prepend(head);
  /* the head steps through the films: the big button goes to the next, the small one back; each film shows its number */
  const fBack=document.createElement('button'),fNext=document.createElement('button');fBack.className='pill vdB';fNext.className='pill vdF';
  fBack.textContent='‹';fBack.title='The film before';fBack.setAttribute('aria-label','previous film');fNext.title='The next film';
  const fPaint=()=>{if(typeof FILMS==='undefined')return;const t=`vision<b>${film+1} / ${FILMS.length}</b>`;if(fNext.innerHTML!==t){fNext.innerHTML=t;fNext.setAttribute('aria-label','next film, now '+(film+1)+' of '+FILMS.length)}};
  const fStep=d=>e=>{e.stopPropagation();setFilm(film+d);say('film · '+(film+1)+' of '+FILMS.length);fPaint()};
  /* the Vision menu button waits out of sight while the head steps films (older code forces it visible, so it is parked, not hidden) */
  const park=document.createElement('div');park.hidden=true;park.style.display='none';dock.appendChild(park);
    fBack.onclick=fStep(-1);fNext.onclick=fStep(1);head.append(fBack,fNext);fPaint();setInterval(fPaint,700);
  const vbtn=()=>{const b=document.getElementById('bgVision');if(!b)return;const want=dock.classList.contains('on');
    if(want&&b.parentNode!==park)park.appendChild(b);
    const r=document.querySelector('.grpRow');
    if(!want&&b.parentNode===park&&r)r.insertBefore(b,document.getElementById('bgRituals'));
    /* the Sound menu button leaves the top bar too: it sits after the dial tabs as 'sounds' */
    const sb=document.getElementById('bgSound'),kt=document.querySelector('.knobwrap .ktabs');if(!sb||!kt||!r)return;
    if(want&&sb.parentNode!==kt){kt.appendChild(sb);sb.textContent='sounds';sb.classList.add('kSnd')}
    if(!want&&sb.parentNode===kt){r.insertBefore(sb,r.firstChild);sb.textContent='Sound';sb.classList.remove('kSnd')}};
  /* the Proof and the band panel above match the dials' width */
  /* measured on screen, since these panels are both zoomed and scaled: width and left are corrected toward the dials' column */
  const fitTo=(e,L,W)=>{if(!e)return;const r=e.getBoundingClientRect(),cw=parseFloat(getComputedStyle(e).width)||1,f=r.width/cw;if(!f)return;
    e.style.setProperty('box-sizing','border-box','important');e.style.setProperty('width',(W/f).toFixed(1)+'px','important');
    const z=parseFloat(getComputedStyle(e).zoom)||1,ml=parseFloat(e.style.marginLeft)||0,dl=(L-(r.left+(r.width-W)/2))/z;if(Math.abs(dl)>.4)e.style.setProperty('margin-left',(ml+dl).toFixed(1)+'px','important')};
  const widen=on=>{const pr=document.getElementById('proof'),rd=document.getElementById('rdBox'),sr=document.getElementById('shellR');
    if(!on||!sr){[pr,rd].forEach(e=>{if(e){e.style.removeProperty('width');e.style.removeProperty('margin-left');e.style.removeProperty('box-sizing')}});return}
    const b=sr.getBoundingClientRect();fitTo(pr,b.left,b.width);fitTo(rd,b.left,b.width)};
  /* held under the band panel, at the right column's left edge and width */
  const place=()=>{move();vbtn();widen(dock.classList.contains('on'));if(!dock.classList.contains('on'))return;const rd=document.getElementById('rdBox'),sr=document.getElementById('shellR');if(!sr)return;
    const R=sr.getBoundingClientRect(),top=window.VDTOP&&VDTOP()!=null?VDTOP():rd&&rd.offsetParent?rd.getBoundingClientRect().bottom+5:R.top;
    dock.style.width=R.width+'px';const D=dock.getBoundingClientRect(),dl=R.left-D.left,dt=top-D.top;
    if(Math.abs(dl)>1)dock.style.left=(parseFloat(dock.style.left)||0)+dl+'px';if(Math.abs(dt)>1)dock.style.top=(parseFloat(dock.style.top)||0)+dt+'px'};
  setInterval(place,500);addEventListener('resize',()=>setTimeout(place,60))}

/* ================= THE FURNACE, ALIVE =================
   Computers only. The Fornax card's fire is a living flame (rising tongues of light, a white-gold core, sparks that drift up and
   fade, a glow that breathes on the bowl and the card); it roars when the mouse is on it and flares when a seal is forged.
   The seven planets are cut like the stone jewels, each in its own colour with its film in the window, glittering with the sound.
   The card's ground is the film on screen, darkened to deep red, with slow smoke turning over it and the fire's glow rising
   from below. One drawing loop, running only while the card is open. */
{if(!MOBILE){
  const card=document.getElementById('fxCard');if(card){
  const inn=card.querySelector('.fxIn'),fire=card.querySelector('.fxFire'),veil=document.getElementById('veil');
  const css=document.createElement('style');css.textContent=`
  #fxCard .fxIn{background:#0a0204!important;isolation:isolate;backdrop-filter:none!important;-webkit-backdrop-filter:none!important;
    border-color:rgba(255,120,90,.28)!important;box-shadow:0 18px 60px rgba(0,0,0,.75),0 0 50px rgba(150,10,10,.35),inset 0 1px 0 rgba(255,220,200,.14)!important}
  #fxCard .fxBg{position:absolute;inset:0;width:100%;height:100%;z-index:-1;border-radius:inherit;pointer-events:none}
  #fxCard .fxFire .fl,#fxCard .fxFire .em{display:none}
  #fxCard .fxFlame{position:absolute;left:50%;bottom:28px;width:110px;height:150px;margin-left:-55px;pointer-events:none}
  #fxCard .fxFire::before{z-index:1}
  #fxCard .fxP i{background:none!important;box-shadow:none!important;overflow:visible!important;color:transparent!important;text-shadow:none!important}
  #fxCard .fxP i::before,#fxCard .fxP i::after{display:none!important}
  #fxCard .fxP i canvas{position:absolute;left:50%;top:50%;width:66px;height:66px;margin:-33px 0 0 -33px;pointer-events:none}
  #fxCard .fxP.on i,#fxCard .fxP:hover i{box-shadow:none!important}`;document.head.appendChild(css);
  /* the ground */
  const bg=document.createElement('canvas');bg.className='fxBg';inn.prepend(bg);const bgx=bg.getContext('2d');
  /* the flame */
  const fc=document.createElement('canvas');fc.className='fxFlame';fire.prepend(fc);const fx=fc.getContext('2d');
  /* the planets */
  const pls=[...card.querySelectorAll('.fxP')].map(b=>{const i=b.querySelector('i'),c=document.createElement('canvas');i.appendChild(c);
    const m=/url\(['"]?([^'")]+)/.exec(b.style.getPropertyValue('--pim')||''),im=new Image();if(m)im.src=m[1];
    return{b,c,g:c.getContext('2d'),im,col:b.style.getPropertyValue('--pc').trim()||'#c8c8d6',seed:Math.random()*100}});
  /* a soft round sprite for the fire */
  const spr=document.createElement('canvas');spr.width=spr.height=64;{const g=spr.getContext('2d'),q=g.createRadialGradient(32,32,0,32,32,32);
    q.addColorStop(0,'rgba(255,255,255,1)');q.addColorStop(.35,'rgba(255,255,255,.55)');q.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=q;g.fillRect(0,0,64,64)}
  const tint={};const sprite=(r,gg,b)=>{const k=r+','+gg+','+b;if(tint[k])return tint[k];const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');
    g.drawImage(spr,0,0);g.globalCompositeOperation='source-in';g.fillStyle=`rgb(${k})`;g.fillRect(0,0,64,64);return tint[k]=c};
  /* the fire's colour by age: white-gold at the root, amber, orange, deep red, then gone */
  const RAMP=[[255,250,225],[255,214,120],[255,150,50],[240,80,20],[170,24,8],[90,6,4]];
  const rampAt=t=>{const x=Math.min(.999,Math.max(0,t))*(RAMP.length-1),i=x|0,f=x-i,a=RAMP[i],b=RAMP[i+1];return[0,1,2].map(k=>Math.round((a[k]+(b[k]-a[k])*f)/16)*16)};
  const P=[],E=[];let heat=.6,hover=false,flare=0,tL=0,acc=0,fk=0;
  fire.addEventListener('pointerenter',()=>hover=true);fire.addEventListener('pointerleave',()=>hover=false);
  fire.addEventListener('click',()=>setTimeout(()=>{if(card.classList.contains('flare'))flare=1},40));
  /* smoke for the ground */
  const SM=Array.from({length:7},(_,i)=>({x:Math.random(),y:Math.random(),r:.35+Math.random()*.4,vx:(Math.random()-.5)*.012,vy:-.006-Math.random()*.01,ph:Math.random()*6.28,c:i%3}));
  const fit=(c,w,h)=>{const d=Math.min(2,devicePixelRatio||1),W=Math.round(w*d),H=Math.round(h*d);if(c.width!==W||c.height!==H){c.width=W;c.height=H}return d};
  const frame=now=>{requestAnimationFrame(frame);if(card.hidden||document.hidden)return;const T=now/1000,dt=Math.min(.05,T-(tL||T));tL=T;
    const H=window.HEAR||{lvl:0,kick:0},lv=Math.min(1,H.lvl||0),charging=card.classList.contains('charging');
    const want=(hover?1:.62)+(charging?.6:0)+lv*.25;heat+=(want-heat)*Math.min(1,dt*3);flare=Math.max(0,flare-dt*.9);
    const flick=.5+.5*Math.sin(T*9.3)*Math.sin(T*5.7+1)*Math.sin(T*2.3+2);
    /* ---- the ground: the film, darkened to deep red, slow smoke, the fire's glow ---- */
    {const r=inn.getBoundingClientRect(),w=r.width,h=inn.clientHeight||r.height,d=fit(bg,w,h);bgx.setTransform(d,0,0,d,0,0);
      bgx.globalCompositeOperation='source-over';bgx.fillStyle='#0b0204';bgx.fillRect(0,0,w,h);
      if(veil&&veil.readyState>=2){const vw=veil.videoWidth||16,vh=veil.videoHeight||9,k=Math.max(w/vw,h/vh)*(1.12+.05*Math.sin(T*.11)),dw=vw*k,dh=vh*k;
        bgx.globalAlpha=.5;try{bgx.drawImage(veil,(w-dw)/2+Math.sin(T*.07)*w*.03,(h-dh)/2+Math.cos(T*.05)*h*.02,dw,dh)}catch(_){}bgx.globalAlpha=1}
      bgx.globalCompositeOperation='multiply';bgx.fillStyle='#7a1016';bgx.fillRect(0,0,w,h);
      bgx.globalCompositeOperation='lighter';
      for(const s of SM){s.x+=s.vx*dt;s.y+=s.vy*dt;s.ph+=dt*.3;if(s.y<-.4){s.y=1.3;s.x=Math.random()}if(s.x<-.4)s.x=1.3;if(s.x>1.4)s.x=-.3;
        const R=s.r*Math.max(w,h)*(1+.1*Math.sin(s.ph)),col=s.c===0?[120,14,12]:s.c===1?[90,8,20]:[140,40,10],q=bgx.createRadialGradient(s.x*w,s.y*h,0,s.x*w,s.y*h,R);
        q.addColorStop(0,`rgba(${col},${.16+.06*Math.sin(s.ph*1.7)})`);q.addColorStop(1,`rgba(${col},0)`);bgx.fillStyle=q;bgx.fillRect(0,0,w,h)}
      /* the fire lights the card from below */
      {const fr=fire.getBoundingClientRect(),fx0=fr.left+fr.width/2-r.left,fy0=fr.top+fr.height*.55-r.top+inn.scrollTop,gr=h*(.55+.12*heat+.25*flare),q=bgx.createRadialGradient(fx0,fy0,0,fx0,fy0,gr);
        q.addColorStop(0,`rgba(255,110,40,${.16+.1*flick*heat+.25*flare})`);q.addColorStop(.4,`rgba(180,30,10,${.08+.05*heat})`);q.addColorStop(1,'rgba(120,10,6,0)');bgx.fillStyle=q;bgx.fillRect(0,0,w,h)}
      bgx.globalCompositeOperation='source-over';
      {const q=bgx.createRadialGradient(w/2,h*.45,Math.min(w,h)*.35,w/2,h*.5,Math.max(w,h)*.75);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(1,'rgba(4,0,2,.7)');bgx.fillStyle=q;bgx.fillRect(0,0,w,h)}
      bgx.fillStyle='rgba(6,1,3,.28)';bgx.fillRect(0,0,w,h)}
    /* ---- the flame ---- */
    {const w=110,h=150,d=fit(fc,w,h);fx.setTransform(d,0,0,d,0,0);fx.clearRect(0,0,w,h);const bx=w/2,by=h-8;
      acc+=(40+40*heat+200*flare)*dt;const n=acc|0;acc-=n;for(let k=0;k<n;k++){const a=Math.random()*6.283,rr=Math.random()*(12+6*heat);
        P.push({x:bx+Math.cos(a)*rr,y:by-2+Math.random()*3,vx:(Math.random()-.5)*10,vy:-(44+Math.random()*50)*(.75+.45*heat+.9*flare),age:0,life:.7+Math.random()*.7*(.7+.5*heat),s:5+Math.random()*6+4*flare,sd:Math.random()*100,tg:Math.floor(Math.random()*5)})}
      if(Math.random()<dt*(3+5*heat+20*flare))E.push({x:bx+(Math.random()-.5)*16,y:by-10,vx:(Math.random()-.5)*16,vy:-(40+Math.random()*50)*(1+flare),age:0,life:1+Math.random()*1.4,sd:Math.random()*100});
      /* the glow on the bowl */
      {const q=fx.createRadialGradient(bx,by-6,0,bx,by-6,30+10*heat+14*flare);q.addColorStop(0,`rgba(255,150,60,${.35+.2*flick})`);q.addColorStop(1,'rgba(255,60,10,0)');fx.fillStyle=q;fx.fillRect(0,0,w,h)}
      fx.globalCompositeOperation='lighter';
      /* the body: tongues in three layers, deep red outside, orange, gold; each tongue's tip sways on its own clock */
      const tongue=(ox,wd,ht,sw,c0,c1,a)=>{const tx=bx+ox+sw,ty=by-ht,q=fx.createLinearGradient(0,by,0,ty);q.addColorStop(0,`rgba(${c0},${a})`);q.addColorStop(.55,`rgba(${c1},${a*.75})`);q.addColorStop(1,`rgba(${c1},0)`);
        fx.fillStyle=q;fx.beginPath();fx.moveTo(bx+ox-wd,by);fx.bezierCurveTo(bx+ox-wd*1.05,by-ht*.42,tx-wd*.35-sw*.3,by-ht*.72,tx,ty);fx.bezierCurveTo(tx+wd*.35-sw*.3,by-ht*.72,bx+ox+wd*1.05,by-ht*.42,bx+ox+wd,by);
        fx.quadraticCurveTo(bx+ox,by+wd*.5,bx+ox-wd,by);fx.fill()};
      const nz=(k,sp)=>Math.sin(T*sp+k*1.7)*.6+Math.sin(T*sp*2.13+k*3.1)*.3+Math.sin(T*sp*4.7+k*.9)*.1;
      const HB=(56+26*heat+34*flare)*(.92+.12*flick);
      fx.filter='blur(2.5px)';
      for(let k=0;k<5;k++){const ox=(k-2)*5.2,ht=HB*(k===2?1:k===1||k===3?.78:.55)*(1+.18*nz(k,3.3)),sw=nz(k+7,2.4)*(8+6*heat)*(ht/HB);tongue(ox*1.35,13-Math.abs(k-2)*2,ht,sw,'220,40,10','150,10,4',.55)}
      fx.filter='blur(1.6px)';
      for(let k=0;k<3;k++){const ox=(k-1)*4,ht=HB*(k===1?.78:.55)*(1+.16*nz(k+3,4.1)),sw=nz(k+11,3)*(6+4*heat)*(ht/HB);tongue(ox*1.3,10-Math.abs(k-1)*2,ht,sw,'255,150,40','240,70,12',.7)}
      fx.filter='blur(1.2px)';
      {const ht=HB*.5*(1+.15*nz(21,5)),sw=nz(23,3.6)*4;tongue(0,7,ht,sw,'255,236,170','255,170,60',.85)}
      fx.filter='blur(2px)';{const q=fx.createRadialGradient(bx,by-6,0,bx,by-6,7);q.addColorStop(0,`rgba(255,252,236,${.7+.2*flick})`);q.addColorStop(1,'rgba(255,220,150,0)');fx.fillStyle=q;fx.beginPath();fx.ellipse(bx,by-7,6,10,0,0,6.283);fx.fill()}
      fx.filter='none';
      /* licks: loose flames that break off the tips and fade as they rise */
      for(let i=P.length-1;i>=0;i--){const p=P[i];p.age+=dt;const t=p.age/p.life;if(t>=1){P.splice(i,1);continue}
        const lean=Math.sin(T*(2.3+p.tg*.7)+p.tg*1.9+p.y*.06)*(14+8*heat);p.vx+=((bx-p.x)*2.4+lean)*dt;p.vy-=18*dt;p.x+=p.vx*dt;p.y+=p.vy*dt;
        if(p.y>by-HB*.35)continue;const c=rampAt(.35+t*.65),sz=p.s*(1-t*.5),al=Math.sin(Math.PI*t)*.3;fx.globalAlpha=al;fx.drawImage(sprite(...c),p.x-sz*.8,p.y-sz*1.8,sz*1.6,sz*3.6)}
      fx.globalAlpha=1;
      for(let i=E.length-1;i>=0;i--){const e=E[i];e.age+=dt;const t=e.age/e.life;if(t>=1||e.y<0){E.splice(i,1);continue}
        e.vx+=Math.sin(T*2+e.sd)*30*dt;e.vy+=8*dt;e.x+=e.vx*dt;e.y+=e.vy*dt;const tw=.6+.4*Math.sin(T*22+e.sd);
        fx.globalAlpha=(1-t)*tw;fx.fillStyle=t<.4?'#ffe2a0':'#ff8a3a';fx.beginPath();fx.arc(e.x,e.y,1.1*(1-t*.5),0,6.283);fx.fill()}
      fx.globalAlpha=1;fx.globalCompositeOperation='source-over';if(P.length>420)P.splice(0,P.length-420)}
    /* ---- the planets, cut like the stones ---- */
    fk^=1;if(window.JEWELDRAW&&fk){for(const q of pls){const on=q.b.classList.contains('on'),hv=q.b.matches(':hover'),w=66,d=fit(q.c,w,w);
      q.g.setTransform(d,0,0,d,0,0);q.g.clearRect(0,0,w,w);
      try{JEWELDRAW(q.g,w/2,w/2,w*(on?.27:.24),q.col,q.im,T+q.seed,{lvl:on?Math.max(.45,lv):hv?.38:.2+lv*.3,kick:on?(H.kick||0):0,cells:1.1})}catch(_){}}}
    };
  requestAnimationFrame(frame)}}}


/* ================= THE TRANSMUTE DIAL CLICKS =================
   Computers only. The transmute dial is notched: one notch for off and one for each machine round its scale, always shown,
   the chosen one lit. The pointer snaps notch to notch, the face knocks in a little on each step, a ring of light
   flashes and the machine's number and name show above the dial for a moment. Nothing sounds. */
{if(!MOBILE){
  const css=document.createElement('style');css.textContent=`@media (min-width:1001px){
  body:not(.vigil) .knob.kTrans{transition:--v .09s ease-out,opacity .25s ease,filter .25s ease!important}
  body:not(.vigil) .knob.kTrans .kSv line{display:none!important}
  body:not(.vigil) .knob.kTrans .kSv circle.nt{fill:rgba(255,240,226,.5);transition:fill .2s,r .2s}
  body:not(.vigil) .knob.kTrans .kSv circle.nt.on{fill:#ffcf8a;filter:drop-shadow(0 0 3px #ff9a3a)}
  body:not(.vigil) .knob.kTrans .kSv circle.nt.off{fill:rgba(255,240,226,.55)}
  body:not(.vigil) .knob.kTrans i{transition:transform .2s cubic-bezier(.3,1.6,.5,1)}
  body:not(.vigil) .knob.kTrans.kKnock i{transform:scale(.965)}
  body:not(.vigil) .knob.kTrans .kRing{position:absolute;left:calc(50% - var(--kf)/2 - 3px);top:-3px;width:calc(var(--kf) + 6px);height:calc(var(--kf) + 6px);border-radius:50%;pointer-events:none;
    box-shadow:0 0 0 1.5px rgba(255,190,110,.9),0 0 12px rgba(255,140,50,.7);opacity:0}
  body:not(.vigil) .knob.kTrans.kKnock .kRing{animation:kRing .45s ease-out}
  @keyframes kRing{0%{opacity:1;transform:scale(.96)}100%{opacity:0;transform:scale(1.22)}}
  body:not(.vigil) .kTag{position:fixed;z-index:60;pointer-events:none;transform:translate(-50%,-100%);padding:3px 10px;border-radius:9px;white-space:nowrap;
    background:rgba(12,5,6,.88);border:1px solid rgba(255,190,110,.45);color:#fff2e2;font:13px Texturina,serif;box-shadow:0 4px 14px rgba(0,0,0,.6);opacity:0;transition:opacity .25s}
  body:not(.vigil) .kTag.on{opacity:1}
  body:not(.vigil) .kTag b{font:400 10px Michroma,sans-serif;color:#ffcf8a;margin-right:7px}}`;document.head.appendChild(css);
  const NS='http://www.w3.org/2000/svg',C=68;
  const tag=document.createElement('div');tag.className='kTag';document.body.appendChild(tag);let tagT=0,knT=0;
  /* notches: from lower left over the top to lower right, like the dial's own scale */
  const notch=()=>{const k=document.querySelector('.knob.kTrans'),sv=k&&k.querySelector(':scope>.kSv'),n=window.TRANS?TRANS.names.length:0;if(!sv||!n)return null;
    if(!k.querySelector(':scope>.kRing')){const r=document.createElement('b');r.className='kRing';k.appendChild(r)}
    let g=sv.querySelector('g.nts');if(!g||g.childElementCount!==n+1){if(g)g.remove();g=document.createElementNS(NS,'g');g.setAttribute('class','nts');let h='';
      for(let t=0;t<=n;t++){const a=(135+t*270/n)*Math.PI/180,r=55.5;h+=`<circle class="nt${t?'':' off'}" cx="${(C+Math.cos(a)*r).toFixed(2)}" cy="${(C+Math.sin(a)*r).toFixed(2)}" r="${t?2.4:2.9}"/>`}
      g.innerHTML=h;sv.appendChild(g)}return{k,g,n}};
  const light=st=>{const o=notch();if(!o)return;[...o.g.children].forEach((c,i)=>c.classList.toggle('on',i===st))};
  setInterval(()=>{const o=notch();if(o&&!o.g.querySelector('.on')){const v=parseFloat(getComputedStyle(o.k).getPropertyValue('--v'))||0;light(Math.round(v*o.n))}},1000);
  addEventListener('bd-transmute',e=>{const st=e.detail,o=notch();if(!o)return;light(st);
    o.k.classList.remove('kKnock');void o.k.offsetWidth;o.k.classList.add('kKnock');clearTimeout(knT);knT=setTimeout(()=>o.k.classList.remove('kKnock'),460);
    const r=o.k.getBoundingClientRect();tag.style.left=(r.left+r.width/2)+'px';tag.style.top=(r.top-6)+'px';
    tag.innerHTML=st?`<b>${st} / ${o.n}</b>${TRANS.names[st-1]}`:'<b>0</b>off';tag.classList.add('on');clearTimeout(tagT);tagT=setTimeout(()=>tag.classList.remove('on'),1300)})}}


/* ================= FOUR VISION DIALS TAKEN OUT =================
   rotate (the visualizer never read it), split (only showed inside the lens), grain and lens did too little to keep. Their
   dials are hidden and their settings held at zero, so a saved session or the dice cannot leave them on unseen. The other
   vision dials in the box under Theta are bigger. */
{const css=document.createElement('style');css.textContent=`.knob.kGone{display:none!important}
  @media (min-width:1001px){body.vgDock:not(.vigil) #visDock.on{--kf:56px;--kr:66px;row-gap:6px}}`;document.head.appendChild(css);
  const GONE=['rotate','split','grain','lens'];
  const tag=()=>{document.querySelectorAll('.knob[data-b=v]').forEach(k=>{const sp=k.querySelector(':scope>span'),w=(k.getAttribute('aria-label')||(sp&&sp.textContent)||'').trim();if(GONE.includes(w))k.classList.add('kGone')})};
  const zero=()=>{if(typeof S==='undefined')return;if(S.grain)S.grain=0;if(S.lens)S.lens=0;if(S.split)S.split=0};
  tag();zero();setInterval(()=>{tag();zero()},1000)}

/* ================= TALLER KEYS =================
   Computers outside Vigil. The keys are taller (124 px, sounding now moves up to make room) and built like real keys:
   dark smoked glass with a polished top, lit edges, a bevelled front lip and a gap shadow between them. A press sinks the
   key, folds its lip in and lets the stone's colour glow up through the glass. Where you press sets how hard: near the top
   of a key plays soft, the lower half plays full. Typed keys play full. */
{if(!MOBILE){
  const css=document.createElement('style');css.textContent=`@media (min-width:1001px){
  body:not(.vigil) .deck #keys{height:124px!important;gap:3px!important}
  body:not(.vigil) .deck #live{margin-bottom:134px!important}
  body:not(.vigil) .deck #keys .key{height:124px!important;border-radius:3px 3px 7px 7px!important;border:0!important;overflow:hidden;
    background:linear-gradient(180deg,color-mix(in srgb,var(--th,#f2455c) 10%,#1d1519) 0%,#130d10 38%,#0b0709 78%,#060405 100%)!important;
    box-shadow:inset 1px 0 0 rgba(255,236,220,.12),inset -1px 0 0 rgba(0,0,0,.7),inset 0 1px 0 rgba(255,240,226,.16),0 7px 10px rgba(0,0,0,.7),0 1px 0 rgba(0,0,0,.9)!important;
    transition:transform .07s ease-out,box-shadow .12s ease-out,background .12s!important}
  /* the polished top: a long soft reflection */
  body:not(.vigil) .deck #keys .key::before{content:"";position:absolute;left:12%;right:12%;top:4px;height:44%;border-radius:2px 2px 40% 40%/2px 2px 18px 18px;pointer-events:none;
    background:linear-gradient(180deg,rgba(255,244,232,.16),rgba(255,244,232,.03) 70%,transparent);transition:opacity .12s}
  /* the front lip */
  body:not(.vigil) .deck #keys .key::after{content:""!important;display:block!important;position:absolute!important;left:0!important;right:0!important;top:auto!important;bottom:0!important;width:auto!important;height:11px!important;border-radius:0 0 7px 7px!important;filter:none!important;pointer-events:none;
    background:linear-gradient(180deg,rgba(255,236,220,.2),rgba(255,236,220,.06) 30%,#050304 100%)!important;box-shadow:inset 0 1px 0 rgba(255,240,226,.22);transform-origin:50% 100%;transition:transform .07s ease-out}
  body:not(.vigil) .deck #keys .key kbd{bottom:17px!important;font-family:Texturina,serif!important;font-size:12px!important;letter-spacing:.06em;color:rgba(255,236,220,.55);text-shadow:0 -1px 0 rgba(0,0,0,.9),0 1px 0 rgba(255,255,255,.06)}
  /* pressed: it sinks, the lip folds under, the far end goes into shadow and the stone's colour glows up through it */
  body:not(.vigil) .deck #keys .key.on{transform:translateY(4px)!important;
    background:linear-gradient(180deg,#050304 0%,color-mix(in srgb,var(--th,#f2455c) 22%,#140c0f) 40%,color-mix(in srgb,var(--th,#f2455c) 38%,#1a0e12) 100%)!important;
    box-shadow:inset 0 14px 16px -6px rgba(0,0,0,.85),inset 0 -30px 34px -16px color-mix(in srgb,var(--th,#f2455c) 70%,transparent),inset 1px 0 0 rgba(255,236,220,.1),0 2px 3px rgba(0,0,0,.8),0 0 18px color-mix(in srgb,var(--th,#f2455c) 35%,transparent)!important}
  body:not(.vigil) .deck #keys .key.on::after{transform:scaleY(.35)}
  body:not(.vigil) .deck #keys .key.on::before{opacity:.35}
  body:not(.vigil) .deck #keys .key.on kbd{color:#fff2e2}
  body:not(.vigil) .deck #keys .key:hover:not(.on){background:linear-gradient(180deg,color-mix(in srgb,var(--th,#f2455c) 16%,#231a1e) 0%,#160f12 38%,#0c080a 78%,#060405 100%)!important}}`;document.head.appendChild(css);
  /* how hard: from where the key is pressed */
  const keysEl=document.getElementById('keys');let vNext=null;
  if(keysEl)keysEl.addEventListener('pointerdown',e=>{const k=e.target.closest('.key');if(!k||document.body.classList.contains('vigil')||innerWidth<1001){vNext=null;return}
    const r=k.getBoundingClientRect(),f=Math.max(0,Math.min(1,(e.clientY-r.top)/r.height));vNext=Math.min(1,.45+1.1*f)},true);
  const on0=noteOn;noteOn=function(id,i,vel){if(vNext!=null&&typeof id==='string'&&id[0]==='p'&&/^p\d+$/.test(id)){const v=vNext;vNext=null;return on0.call(this,id,i,(vel==null?1:vel)*v)}return on0.apply(this,arguments)}}}

/* ================= THE VISION DIALS TURN TRUE =================
   Computers outside Vigil, the dials in the vision box under Theta. The 'hide panels' eye leaves the dials for a small eye
   button in the box's head beside the film stepper, so eight dials sit four to a row with room between them. Turning them
   is calmer: a press alone never moves a dial (it waits for 4 px of movement), a full turn takes 280 px of mouse travel
   instead of 160, a held dial follows the hand with no easing (kGrip), and the transmute dial has firm notches: one machine
   every 26 px, holding its notch until the hand is well past halfway, so it never flickers between two. */
{if(!MOBILE){
  const css=document.createElement('style');css.textContent=`@media (min-width:1001px){
  body.vgDock:not(.vigil) #visDock.on{grid-template-columns:repeat(4,1fr)!important;--kf:54px;--kr:64px;row-gap:12px!important;padding:5px 8px 2px!important}
  body.vgDock:not(.vigil) #visDock .knob.kHide{display:none!important}
  body:not(.vigil) #visDock .vdHead button.vdH{height:22px;width:30px;min-height:0;padding:0;display:inline-flex;align-items:center;justify-content:center}
  body:not(.vigil) #visDock .vdHead button.vdH svg{width:17px;height:11px;fill:none;stroke:currentColor;stroke-width:1.3;opacity:.85}
  body:not(.vigil) #visDock .vdHead button.vdH:hover svg{opacity:1}}`;document.head.appendChild(css);
  /* the eye in the head */
  const addEye=()=>{const hd=document.querySelector('#visDock .vdHead');if(!hd){setTimeout(addEye,500);return}if(hd.querySelector('.vdH'))return;
    const b=document.createElement('button');b.className='pill vdH';b.title='Hide the panels and see the picture. A touch brings them back.';b.setAttribute('aria-label','hide panels');
    b.innerHTML='<svg viewBox="0 0 17 11"><path d="M1 5.5C3.5 1.8 6 .8 8.5 .8s5 1 7.5 4.7c-2.5 3.7-5 4.7-7.5 4.7S3.5 9.2 1 5.5z"/><circle cx="8.5" cy="5.5" r="2.2"/></svg>';
    b.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();document.body.classList.remove('peek');const h=document.getElementById('bHide');if(h)h.click()});
    hd.appendChild(b)};
  addEye();
  /* calmer turning: this takes the drag over from the dial's own handler */
  const RANGE=280,DEAD=4,STEP=26,HYS=.18;let D=null;
  const inDock=k=>k&&k.closest('#visDock')&&!k.classList.contains('kHide')&&document.body.classList.contains('vgDock')&&!document.body.classList.contains('vigil');
  document.addEventListener('pointerdown',e=>{if(e.pointerType==='touch'||e.button!==0)return;const k=e.target.closest&&e.target.closest('.knob');if(!inDock(k)||typeof k._set!=='function')return;
    e.stopPropagation();try{k.setPointerCapture(e.pointerId)}catch(_){}
    D={k,id:e.pointerId,y0:e.clientY,v0:parseFloat(k.style.getPropertyValue('--v'))||0,live:false};try{k.focus({preventScroll:true})}catch(_){}},true);
  document.addEventListener('pointermove',e=>{if(!D||e.pointerId!==D.id)return;e.stopPropagation();if(!e.buttons){D.k.classList.remove('kGrip');D=null;return}
    const dy=D.y0-e.clientY;if(!D.live){if(Math.abs(dy)<DEAD)return;D.live=true;D.k.classList.add('kGrip')}
    /* the transmute dial has firm notches: one machine every STEP px, and it holds its notch until the hand is well past halfway */
    if(D.k.classList.contains('kTrans')&&window.TRANS){const n=TRANS.names.length;if(D.st==null)D.st=Math.round(D.v0*n);
      const p=D.v0*n+(dy-Math.sign(dy)*DEAD)/STEP;if(Math.abs(p-D.st)>.5+HYS){const ns=Math.max(0,Math.min(n,Math.round(p)));if(ns!==D.st){D.st=ns;D.k._set(ns/n)}}}
    else D.k._set(Math.max(0,Math.min(1,D.v0+(dy-Math.sign(dy)*DEAD)/RANGE)));
    /* the readout names the dial, as before */
    const ent=typeof knobEls==='object'&&Object.entries(knobEls).find(([,el])=>el===D.k),it=ent&&KN.find(x=>x[0]===ent[0]);
    if(it){const nm=(D.k.querySelector(':scope>span')||{}).textContent||it[1];say(nm+' · '+Math.round((S[ent[0]]||0)*100))}},true);
  const end=e=>{if(D&&(!e||e.pointerId===D.id)){D.k.classList.remove('kGrip');D=null}};
  ['pointerup','pointercancel','lostpointercapture'].forEach(t=>document.addEventListener(t,end,true));addEventListener('blur',()=>{D=null})}}

/* ================= THE KEYS' GOLD VOLUME =================
   The keys' level dial (MIX.keys, first of the key dials) reads 'volume' and is cut in gold: a brushed gold face with a gold
   knurled grip, a dark engraved pointer and gold lettering, so it stands apart from the steel dials around it. */
{const lv=()=>document.querySelector('#knobs .knob[aria-label="keys level"]');
  const name=()=>{const k=lv();if(!k){setTimeout(name,500);return}k.classList.add('kGold');k.title='Volume of the keys';const s=k.querySelector(':scope>span');if(s&&s.textContent!=='volume')s.textContent='volume'};
  name();setInterval(name,1500);
  const css=document.createElement('style');css.textContent=`
  body:not(.vigil) #knobs .knob.kGold i{background:radial-gradient(circle,transparent 0 63%,rgba(60,32,0,.75) 64% 66%,rgba(255,240,190,.35) 67%,transparent 68%),
      repeating-radial-gradient(circle,rgba(255,246,210,.09) 0 .6px,rgba(70,40,0,.1) .9px 1.6px),
      radial-gradient(circle,#f3d27a 0,#c99a3c 45%,#8a6320 64.5%,transparent 65%),
      repeating-conic-gradient(#4a3008 0 3.5deg,#d9ad55 4.5deg 6.5deg,#4a3008 7.5deg 10deg)!important;
    box-shadow:0 6px 10px rgba(0,0,0,.8),0 2px 3px rgba(0,0,0,.9),0 0 0 1px #2a1a02,0 0 10px rgba(240,190,90,.18)!important}
  body:not(.vigil) #knobs .knob.kGold i::after{background:linear-gradient(#2a1804,rgba(42,24,4,.75))!important;box-shadow:0 1px 0 rgba(255,240,200,.45)!important}
  body:not(.vigil) #knobs .knob.kGold .kSv text{fill:#e8c06a!important}
  body:not(.vigil) #knobs .knob.kGold .kSv line{stroke:#c99a3c!important}
  #knobs .knob.kGold>span{color:#e8c06a}
  #knobs .knob.kGold{--kGoldOn:1}`;document.head.appendChild(css)}


/* ================= THE BOTTOM ROW EVENED =================
   Computers outside Vigil, while the vision dials are docked. The vision dials come down to the bottom right, level with the
   key dials on the left, so the row reads dials | keys | dials. The keys bar, sounding now and the keys fill the space between
   with the same gap on each side, and their foot lines up with the dials' foot. At the two ends of the keys bar sit two stones like the
   beat dial's lever: silence (the stone's colour; empties the board; the top bar's silence button is hidden where this stone shows, and the stone presses it) and record (blood red;
   records a WAV, as 'record wav' does, and burns brighter while it records). */
{if(!MOBILE){
  const $i=id=>document.getElementById(id),on=()=>document.body.classList.contains('vgDock')&&!document.body.classList.contains('vigil')&&innerWidth>1000;
  window.VDTOP=()=>{if(!on())return null;const kw=document.querySelector('.knobwrap');if(!kw||!kw.offsetParent)return null;return kw.getBoundingClientRect().top};
  const css=document.createElement('style');css.textContent=`@media (min-width:1001px){
  body.rowEven:not(.vigil) #keysBar,body.rowEven:not(.vigil) #live,body.rowEven:not(.vigil) #keys{margin-right:var(--rowR,0px)!important;margin-left:var(--rowL,0px)!important}
  body.rowEven:not(.vigil) #keysBar{justify-self:center!important;width:max-content!important}
  body.rowEven:not(.vigil) #visDock.on{row-gap:0!important;padding:0 8px 0!important}
  body.rowEven:not(.vigil) #visDock .vdHead{margin:0 0 4px!important}
  #keysBar .kOrb{width:50px;height:50px;margin:-9px 2px;padding:0;border:0;background:none;cursor:pointer;flex:none;position:relative;border-radius:50%}
  body.rowEven:not(.vigil) #keysBar{position:relative}
  body.rowEven:not(.vigil) #keysBar .kOrb{position:absolute;top:50%;margin:-25px 0 0;left:var(--ox,0px)}
  #keysBar .kOrb canvas{width:50px;height:50px;display:block}
  #keysBar .kOrb:focus-visible{outline:1px solid rgba(255,230,200,.5);outline-offset:2px}
  body.vigil #keysBar .kOrb{display:none}
  body:not(.vigil) #bBlank{display:none!important}}
  @media (max-width:1000px){#keysBar .kOrb{display:none}}`;document.head.appendChild(css);
  /* the keys fill the space between the two dial blocks */
  const GAP=32;
  const even=()=>{const b=document.body;if(!on()){b.classList.remove('rowEven');return}
    const kw=document.querySelector('.knobwrap'),dk=$i('visDock'),ks=$i('keys');if(!kw||!dk||!ks||!dk.offsetParent)return;
    b.classList.add('rowEven');const cs=getComputedStyle(ks),mr=parseFloat(cs.marginRight)||0,ml=parseFloat(cs.marginLeft)||0,r=ks.getBoundingClientRect();
    const colL=r.left-ml,colR=r.right+mr,want=dk.getBoundingClientRect().left-GAP,L=Math.max(0,kw.getBoundingClientRect().right+GAP-colL),R=Math.max(0,colR-want);
    const z=parseFloat(getComputedStyle(document.querySelector('.deck')).zoom)||1;
    b.style.setProperty('--rowR',(R/z).toFixed(1)+'px');b.style.setProperty('--rowL',(L/z).toFixed(1)+'px')};
  setInterval(even,500);addEventListener('resize',()=>setTimeout(even,80));
  /* the two orbs */
  const orb=(cls,label,title,act)=>{const b=document.createElement('button');b.className='kOrb '+cls;b.type='button';b.setAttribute('aria-label',label);b.title=title;
    const c=document.createElement('canvas');c.width=c.height=100;b.appendChild(c);b.addEventListener('click',e=>{e.stopPropagation();act()});b._c=c;return b};
  const sil=orb('kOrbSil','silence','Silence: stop everything and empty the board',()=>{const t=document.querySelector('button[title^="Stop everything and empty"]');if(t)t.click();kick.sil=1});
  const rec=orb('kOrbRec','record','Record what you hear as a WAV. Press again to stop and save.',()=>{const t=$i('bRec');if(t)t.click();kick.rec=1});
  const kick={sil:0,rec:0};
  const put=()=>{const kb=$i('keysBar'),v=$i('bVoice');if(!kb||!v){setTimeout(put,500);return}
    if(kb.firstElementChild!==sil)kb.prepend(sil);if(kb.lastElementChild!==rec)kb.append(rec)};
  put();setInterval(put,1500);
  /* the two stones stand over the two ends of the keyboard, the same distance from each edge, whatever the bar holds */
  const ends=()=>{if(!document.body.classList.contains('rowEven'))return;const kb=$i('keysBar'),ks=$i('keys');if(!kb||!ks||!kb.offsetParent)return;
    const z=parseFloat(getComputedStyle(document.querySelector('.deck')).zoom)||1,b=kb.getBoundingClientRect(),k=ks.getBoundingClientRect();
    sil.style.setProperty('--ox',((k.left-b.left)/z).toFixed(1)+'px');rec.style.setProperty('--ox',((k.right-b.left)/z-50).toFixed(1)+'px')};
  setInterval(ends,500);addEventListener('resize',()=>setTimeout(ends,120));
  /* drawn like the beat dial's lever stone: the film on screen in a round window, square-cropped, on the Monad's slow sway,
     a light rim, a thin ring in the stone's light colour, a soft glow in its colour and a glint; the mark sits small in the window */
  const cssv=(n,f)=>{const v=getComputedStyle(document.body).getPropertyValue(n).trim()||getComputedStyle(document.documentElement).getPropertyValue(n).trim();return v||f};
  const draw=()=>{requestAnimationFrame(draw);if(document.hidden||!on())return;const T=performance.now()/1000,vl=$i('veil'),ok=vl&&vl.readyState>=2;
    const isRec=!!($i('bRec')&&$i('bRec').classList.contains('on')),th=cssv('--th','#f2455c'),thL=cssv('--thL','#ffd696');
    [[sil,'sil'],[rec,'rec']].forEach(([b,k])=>{const g=b._c.getContext('2d'),C=50,R=31;kick[k]*=.9;g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,100,100);
      const glowC=k==='rec'&&isRec?'#ff2a3a':th,ga=k==='rec'&&isRec?.55+.25*Math.sin(T*4):.3+kick[k]*.4;
      g.save();g.globalAlpha=Math.max(0,Math.min(1,ga));g.filter='blur(6px)';g.fillStyle=glowC;g.beginPath();g.arc(C,C,R+8,0,6.283);g.fill();g.restore();
      g.save();g.beginPath();g.arc(C,C,R,0,6.283);g.clip();g.fillStyle='#040205';g.fillRect(0,0,100,100);
      if(ok){const vw=vl.videoWidth||1,vh=vl.videoHeight||1,sq=Math.min(vw,vh),zz=R*2*1.15;g.translate(C,C);g.rotate(Math.sin(T*.17)*.22+(k==='rec'?.6:0));try{g.drawImage(vl,(vw-sq)/2,(vh-sq)/2,sq,sq,-zz/2,-zz/2,zz,zz)}catch(_){}g.setTransform(1,0,0,1,0,0)}
      const vg=g.createRadialGradient(C,C,0,C,C,R);vg.addColorStop(.5,'rgba(0,0,0,0)');vg.addColorStop(.8,'rgba(60,18,4,.45)');vg.addColorStop(1,'rgba(4,2,5,.95)');g.fillStyle=vg;g.fillRect(0,0,100,100);g.restore();
      g.lineWidth=2.8;g.strokeStyle='rgba(255,248,238,.8)';g.beginPath();g.arc(C,C,R,0,6.283);g.stroke();
      g.lineWidth=1.8;g.globalAlpha=.6;g.strokeStyle=thL;g.beginPath();g.arc(C,C,R+4.6,0,6.283);g.stroke();g.globalAlpha=1;
      g.fillStyle='rgba(255,255,255,.85)';g.beginPath();g.ellipse(C-12.5,C-11.3,3.3,2.9,0,0,6.283);g.fill();
      /* the mark: a red dot for record; the silence stone is bare */
      g.save();g.lineCap='round';g.shadowColor='rgba(0,0,0,.8)';g.shadowBlur=4;
      if(k==='rec'){g.fillStyle=isRec?'#ff3a48':'#d0182a';g.shadowColor=isRec?'rgba(255,40,40,.95)':'rgba(0,0,0,.8)';g.shadowBlur=isRec?10+6*Math.sin(T*4):4;g.beginPath();g.arc(C,C,isRec?8:7,0,6.283);g.fill();
        g.shadowBlur=0;g.lineWidth=1.4;g.strokeStyle='rgba(255,240,235,.85)';g.beginPath();g.arc(C,C,isRec?8:7,0,6.283);g.stroke()}
      g.restore()})};
  requestAnimationFrame(draw)}}

/* ================= THE DIAL'S RING STEPS THE STONES =================
   Computers outside Vigil. A press on the left side of the beat dial's outer engraved ring goes to the previous stone, on the
   right side to the next, in the order of the stone row; choosing it there is the same as pressing the stone (its sounds, scale,
   room and its song). Only the band outside the lever's path counts, so the lever is still grabbed and turned as before, and a
   press that moves is left alone. Two still red points sit at the ring's east and west, like the song gem's. Arrow keys on the
   focused dial are unchanged. */
{if(!MOBILE){
  const $i=id=>document.getElementById(id),on=()=>innerWidth>1000&&!document.body.classList.contains('vigil');
  const geo=()=>{const d=$i('dial');if(!d||!d.getBoundingClientRect().width)return null;const r=d.getBoundingClientRect(),R=r.width/2;return {cx:r.left+R,cy:r.top+R,R}};
  const zone=e=>{if(!on())return 0;const G=geo();if(!G)return 0;const dx=e.clientX-G.cx,dy=e.clientY-G.cy,d=Math.hypot(dx,dy),k=G.R/172;
    if(d<174*k||d>200*k)return 0;if(Math.abs(dy)>Math.abs(dx)*1.1)return 0;return dx<0?-1:1};
  const stones=()=>[...document.querySelectorAll('#stones .stone[data-id]')];
  const step=k=>{const L=stones();if(!L.length)return;const cur=typeof ENV!=='undefined'?ENV:null;let i=L.findIndex(s=>s.dataset.id===cur);i=i<0?(k>0?0:L.length-1):(i+k+L.length)%L.length;
    L[i].click()};
  let P=null;
  document.addEventListener('pointerdown',e=>{if(e.button!==0)return;const z=zone(e);if(!z){P=null;return}if(e.target.closest&&e.target.closest('#handle'))return;
    e.stopPropagation();e.preventDefault();P={z,x:e.clientX,y:e.clientY,id:e.pointerId}},true);
  document.addEventListener('pointerup',e=>{if(!P||e.pointerId!==P.id)return;const p=P;P=null;if(Math.hypot(e.clientX-p.x,e.clientY-p.y)>6)return;e.stopPropagation();step(p.z)},true);
  document.addEventListener('click',e=>{if(zone(e))e.stopPropagation()},true);
  /* the hand shows over the two places */
  document.addEventListener('pointermove',e=>{if(e.buttons)return;const z=zone(e),c=document.body;if(z){c.style.cursor='pointer';c.dataset.dlCur='1'}else if(c.dataset.dlCur){c.style.cursor='';delete c.dataset.dlCur}},true);
  /* two still red points at east and west */
  const mk=document.createElement('div');mk.id='dlStep';mk.setAttribute('aria-hidden','true');mk.innerHTML='<i></i><i></i>';document.body.appendChild(mk);
  const css=document.createElement('style');css.textContent=`#dlStep{position:fixed;left:0;top:0;width:0;height:0;pointer-events:none;z-index:7}
  #dlStep i{position:absolute;width:7px;height:7px;margin:-3.5px 0 0 -3.5px;border-radius:50%;background:radial-gradient(circle at 35% 35%,#ff7a88,#e0122e 55%,#6a0010);box-shadow:0 0 6px rgba(255,30,60,.7),0 0 0 1px rgba(0,0,0,.5)}
  body.vigil #dlStep,body.idle #dlStep,body.peek #dlStep{display:none}
  @media (max-width:1000px){#dlStep{display:none}}`;document.head.appendChild(css);
  const place=()=>{const G=on()&&geo();if(!G){mk.style.display='none';return}mk.style.display='';const k=G.R/172,r=187*k,[a,b]=mk.children;
    a.style.left=(G.cx-r)+'px';a.style.top=G.cy+'px';b.style.left=(G.cx+r)+'px';b.style.top=G.cy+'px'};
  setInterval(place,500);addEventListener('resize',()=>setTimeout(place,60));place()}}

/* ================= SOUNDING NOW, BETTER BUTTONS =================
   Each sound in 'sounding now' is a small glass plate: a lamp lit in the stone's colour, the name, a thin gauge under the name
   that shows its level (the middle is as made), and a round × that turns it off. The name still opens the level slider.
   The gauges follow the levels four times a second. Plain CSS shadows, nothing animated but the hover, so phones are spared. */
{
  const css=document.createElement('style');css.textContent=`
  #live>b{font:400 10px Texturina,serif!important;letter-spacing:.22em!important;text-transform:uppercase;opacity:.55!important;margin-right:6px!important}
  @media (min-width:1001px){body .deck>#live,body #live{flex-wrap:nowrap!important;overflow-x:auto!important;overflow-y:hidden!important;max-height:none!important;align-content:center!important;justify-content:safe center!important;scrollbar-width:none;padding:1px 2px}#live::-webkit-scrollbar{display:none}}
  #live .lv{position:relative;height:24px;flex:none!important;box-sizing:border-box;align-items:center!important;padding:0 2px 0 9px!important;gap:0;border-radius:12px!important;
    border:1px solid color-mix(in srgb,var(--thL,#ffd696) 30%,transparent)!important;
    background:linear-gradient(180deg,rgba(255,255,255,.09),rgba(255,255,255,.015) 48%,rgba(0,0,0,.25) 52%,rgba(0,0,0,.4))!important,rgba(10,5,10,.72)!important;
    box-shadow:inset 0 1px 0 rgba(255,255,255,.12),inset 0 -1px 0 rgba(0,0,0,.5),0 2px 6px rgba(0,0,0,.45)!important;backdrop-filter:none!important;transition:border-color .2s}
  #live .lv:hover{border-color:color-mix(in srgb,var(--thL,#ffd696) 60%,transparent)!important}
  #live .lv .lvL{width:7px;height:7px;border-radius:50%;flex:none;margin-right:7px;
    background:radial-gradient(circle at 35% 30%,#fff 0,color-mix(in srgb,var(--thL,#ffd696) 80%,#fff) 18%,var(--th,#f2455c) 60%,color-mix(in srgb,var(--th,#f2455c) 40%,#000));
    box-shadow:0 0 6px var(--th,#f2455c),0 0 1px rgba(0,0,0,.8)}
  #live .lv .lvN{position:relative;padding:0 8px 3px 0!important;font:400 12px Texturina,serif!important;color:#f1e6d6!important;line-height:20px;letter-spacing:.02em}
  #live .lv .lvN:hover{color:#fff!important}
  #live .lv .lvG{position:absolute;left:0;right:8px;bottom:2px;height:2px;border-radius:1px;background:rgba(255,255,255,.1);overflow:hidden;pointer-events:none}
  #live .lv .lvG i{position:absolute;left:0;top:0;bottom:0;width:var(--lvv,50%);border-radius:1px;background:linear-gradient(90deg,color-mix(in srgb,var(--th,#f2455c) 60%,#000),var(--thL,#ffd696))}
  #live .lv .lvG::after{content:'';position:absolute;left:50%;top:-1px;bottom:-1px;width:1px;background:rgba(255,255,255,.35)}
  #live .lv .lvX{width:18px;height:18px;padding:0!important;margin:0 2px 0 0;border-radius:50%;display:grid;place-items:center;flex:none;opacity:1!important;
    font:400 13px/1 Texturina,serif!important;color:rgba(255,236,220,.7)!important;background:radial-gradient(circle at 40% 30%,rgba(255,255,255,.14),rgba(0,0,0,.55));
    box-shadow:inset 0 0 0 1px rgba(255,255,255,.14);transition:color .15s,background .15s}
  #live .lv .lvX:hover{color:#fff!important;background:radial-gradient(circle at 40% 30%,#ff8a8a,#a3101c 70%);box-shadow:inset 0 0 0 1px rgba(255,170,170,.5)}
  #live .lv.lvOne{padding-right:10px!important}
  #live .lv::after{content:none!important}`;document.head.appendChild(css);
  const dress=()=>{const el=document.getElementById('live');if(!el||!el.offsetParent)return;let L=[];try{L=liveList()}catch(_){return}
    el.querySelectorAll('.lv').forEach(c=>{const nb=c.querySelector('.lvN');if(!nb)return;const n=nb.textContent,E=L.find(x=>x[0]===n);
      if(!c.querySelector('.lvL')){const l=document.createElement('i');l.className='lvL';l.setAttribute('aria-hidden','true');c.prepend(l)}
      c.classList.toggle('lvOne',!c.querySelector('.lvX'));
      let g=nb.querySelector('.lvG');if(E&&E[2]){if(!g){g=document.createElement('span');g.className='lvG';g.setAttribute('aria-hidden','true');g.appendChild(document.createElement('i'));nb.appendChild(g)}
        let v=.5;try{v=+E[2][0]()}catch(_){}g.style.setProperty('--lvv',(Math.max(0,Math.min(1,v))*100).toFixed(1)+'%')}
      else if(g)g.remove()})};
  setInterval(dress,250);dress()}


/* ================= SLOWER FILMS =================
   A film listed here plays at its own slower speed wherever it shows (the screen, and every centre that draws from it).
   Sand's film (the macro fisheye) and Black Magic's (the darkwave montage) play at half speed. */
{const SLOW={'film-19-macro-fisheye-lens':.5,'film-15-darkwave-montage-using':.5,'film-52-alligator-embrace':.5};
  setInterval(()=>{const v=document.getElementById('veil');if(!v||typeof FILMS==='undefined'||typeof film==='undefined')return;const want=SLOW[FILMS[film]]||1;
    if(v.defaultPlaybackRate!==want)v.defaultPlaybackRate=want;if(Math.abs(v.playbackRate-want)>.001)v.playbackRate=want},250)}


/* ================= SOLID VISION DIALS =================
   Computers. A dial in the hand follows it exactly: no easing on its pointer while held. And the transmute machines are drawn
   once each, out of sight, a few seconds after entering, so turning to a machine for the first time no longer freezes the
   picture while the graphics card prepares it. */
{if(!MOBILE){
  const css=document.createElement('style');css.textContent=`@media (min-width:1001px){.knob.kGrip,.knob.kGrip.kTrans{transition:opacity .25s ease,filter .25s ease!important}}`;document.head.appendChild(css);
  let warmed=false;
  const warm=()=>{if(warmed)return;const T=window.TRANS;if(!T||!T.draw||!T.names||T.on||document.hidden||!document.body.classList.contains('entered')&&!document.querySelector('.hud:not([hidden])')){setTimeout(warm,1500);return}
    warmed=true;const n=T.names.length;let i=0;
    const one=()=>{if(T.on)return;try{T.pick(i);T.draw(performance.now())}catch(_){}i++;if(i<n)setTimeout(one,120);else{try{T.pick(0)}catch(_){}}};one()};
  setTimeout(warm,5000)}}

/* ================= THE READOUT GOES ROUND =================
   When nothing new has been said for a few seconds, the readout on the top line rolls through what is on: the visualizer, the song,
   the stone, and the Monad's planet while sound is playing. Anything said by a control takes the line at once and holds it a while. */
{let last=performance.now(),k=0;
  const css=document.createElement('style');css.textContent=`#lcd .rdRoll{display:inline-block;animation:rdRoll .55s cubic-bezier(.2,.7,.2,1)}@keyframes rdRoll{from{transform:translateY(110%);opacity:0}to{transform:none;opacity:1}}
    @media (prefers-reduced-motion:reduce){#lcd .rdRoll{animation:none}}`;document.head.appendChild(css);
  const s0=say;say=function(m){last=performance.now();return s0.apply(this,arguments)};
  const filmName=f=>String(f||'').replace(/^(film|gate)-(\d+-)?/,'').replace(/-/g,' ');
  const items=()=>{const out=[];
    try{out.push('vision '+(film+1)+' / '+FILMS.length+' · '+filmName(FILMS[film]))}catch(_){}
    try{out.push(window.SONG&&SONG.on?'the song · '+SONG.nameFor():'music off')}catch(_){}
    try{const e=ENV&&ENVS.find(x=>x.id===ENV);out.push(e?'the stone · '+e.n:'no stone')}catch(_){}
    try{const t=(document.getElementById('monadT')||{}).textContent||'',p=t.split('·')[0].trim();if(p&&A.ctx&&A.ctx.state==='running')out.push('the planet · '+p)}catch(_){}
    return out};
  setInterval(()=>{const el=document.getElementById('lcd');if(!el||!A.ctx||document.hidden)return;if(performance.now()-last<6000)return;
    const it=items();if(!it.length)return;k=k%it.length;const sp=document.createElement('span');sp.className='rdRoll';sp.textContent=it[k++];el.replaceChildren(sp)},3500)}

/* ================= THE VIGIL ON PHONES =================
   Phones. The Fornax card says the vigil is the better way in on a phone: a line under the two buttons, and when no choice has been
   kept yet, the vigil button is the lit one. */
{if(MOBILE){const card=document.getElementById('fxCard');if(card){
  const go=card.querySelector('.fxGo');if(go&&!card.querySelector('.fxPhone')){const p=document.createElement('p');p.className='fxPhone';p.textContent='On a phone, the vigil is best.';go.after(p)}
  const css=document.createElement('style');css.textContent=`#fxCard .fxPhone{margin:8px 0 0;text-align:center;font:13px/1.4 Texturina,serif;opacity:.75}`;document.head.appendChild(css);
  const lite=()=>{if(card.hidden)return;let kept=null;try{kept=localStorage.getItem('bd-mode')}catch(_){}if(kept)return;
    card.querySelectorAll('.fxSkip').forEach(b=>b.classList.toggle('on',b.dataset.m==='vigil'))};
  new MutationObserver(lite).observe(card,{attributes:true,attributeFilter:['hidden']});lite()}}}

/* ================= THE TWO WINDOWS =================
   Computers, outside Vigil, while the vision dials sit in their box. A small box under Theta holds two windows: the films and the
   transmute machines. Each shows its number large with the name under it; a press on its upper half goes up one, on its lower half down
   one; the wheel and the arrow keys do the same. The film window shows the film itself behind the number, the transmute window a live
   trace of the sound. The film stepper, the eye and the transmute dial in the vision box are taken out, since these and the pearl do their work. */
{if(!MOBILE){
  const css=document.createElement('style');css.textContent=`
  #vxBox{position:fixed;z-index:31;display:none;gap:7px;padding:6px;border-radius:12px;box-sizing:border-box;
    background:linear-gradient(180deg,rgba(20,14,22,.72),rgba(6,4,8,.78));border:1px solid rgba(255,255,255,.08);box-shadow:inset 0 1px 0 rgba(255,255,255,.06),0 8px 24px rgba(0,0,0,.45)}
  body.vgDock:not(.vigil) #vxBox{display:grid;grid-template-columns:1fr 1fr}
  body.vgDock:not(.vigil) #visDock .vdB,body.vgDock:not(.vigil) #visDock .vdF,body.vgDock:not(.vigil) #visDock .vdH,body.vgDock:not(.vigil) #visDock .knob.kTrans{display:none!important}
  body.idle #vxBox,body.peek #vxBox,body.hidePanels #vxBox{opacity:0;pointer-events:none}
  #vxBox .vxW{position:relative;height:76px;border-radius:9px;overflow:hidden;cursor:pointer;outline:none;background:#050307;
    border:1px solid color-mix(in srgb,var(--th,#c80) 35%,transparent);box-shadow:inset 0 0 18px rgba(0,0,0,.9),0 0 10px color-mix(in srgb,var(--th,#c80) 14%,transparent);transition:box-shadow .25s,border-color .25s}
  #vxBox .vxW:hover,#vxBox .vxW:focus-visible{border-color:color-mix(in srgb,var(--thL,#fc8) 60%,transparent);box-shadow:inset 0 0 18px rgba(0,0,0,.9),0 0 16px color-mix(in srgb,var(--th,#c80) 30%,transparent)}
  #vxBox canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
  #vxBox .vxL{position:absolute;left:8px;top:5px;font:9px Texturina,serif;letter-spacing:.14em;color:color-mix(in srgb,var(--thL,#fc8) 80%,#fff);opacity:.8;text-transform:lowercase}
  #vxBox .vxN{position:absolute;left:0;right:14px;top:17px;text-align:center;font:400 22px Michroma,sans-serif;color:#fff;
    text-shadow:0 0 10px var(--th,#c80),0 0 2px #000,0 1px 2px #000}
  #vxBox .vxN.roll{animation:vxRoll .32s cubic-bezier(.2,.7,.2,1)}#vxBox .vxN.rollD{animation:vxRollD .32s cubic-bezier(.2,.7,.2,1)}
  @keyframes vxRoll{from{transform:translateY(40%);opacity:0;filter:blur(2px)}to{transform:none;opacity:1;filter:none}}
  @keyframes vxRollD{from{transform:translateY(-40%);opacity:0;filter:blur(2px)}to{transform:none;opacity:1;filter:none}}
  #vxBox .vxT{position:absolute;left:6px;right:16px;bottom:5px;text-align:center;font:11px/1.2 Texturina,serif;color:#f3e9ff;opacity:.85;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;text-shadow:0 1px 2px #000}
  #vxBox .vxA{position:absolute;right:4px;width:10px;height:10px;opacity:.35;transition:opacity .15s}
  #vxBox .vxA.u{top:18px}#vxBox .vxA.d{bottom:22px}
  #vxBox .vxA svg{width:10px;height:10px;display:block;fill:var(--thL,#fc8)}
  #vxBox .vxW.hu .vxA.u,#vxBox .vxW.hd .vxA.d{opacity:1}
  #vxBox .vxW.flash{animation:vxFl .35s}@keyframes vxFl{0%{filter:brightness(1.9) saturate(1.4)}100%{filter:none}}
  @media (prefers-reduced-motion:reduce){#vxBox .vxN.roll,#vxBox .vxN.rollD,#vxBox .vxW.flash{animation:none}}`;
  document.head.appendChild(css);
  const box=document.createElement('div');box.id='vxBox';box.setAttribute('role','group');box.setAttribute('aria-label','films and transmute machines');
  const up='<svg viewBox="0 0 10 10"><path d="M5 1L9.5 8H.5z"/></svg>',dn='<svg viewBox="0 0 10 10"><path d="M5 9L.5 2h9z"/></svg>';
  const mkW=(lab,aria)=>{const w=document.createElement('div');w.className='vxW';w.tabIndex=0;w.setAttribute('role','spinbutton');w.setAttribute('aria-label',aria);
    w.innerHTML=`<canvas></canvas><span class="vxL">${lab}</span><span class="vxN"></span><span class="vxT"></span><span class="vxA u">${up}</span><span class="vxA d">${dn}</span>`;box.appendChild(w);return w};
  const wf=mkW('vision','film'),wt=mkW('transmute','transmute machine');
  (document.querySelector('.hud')||document.body).appendChild(box);
  const nice=f=>String(f||'').replace(/^(film|gate)-(\d+-)?/,'').replace(/-/g,' ');
  const TK=()=>document.querySelector('.knob.kTrans'),TN=()=>(window.TRANS&&TRANS.names?TRANS.names.length:16);
  let tStep=0;{const k=TK();if(k)tStep=Math.round((parseFloat(k.style.getPropertyValue('--v'))||0)*TN())}
  addEventListener('bd-transmute',e=>{const was=tStep;tStep=+e.detail||0;if(was!==tStep)paint(wt,tStep>was?1:-1)});
  const fNow=()=>({n:film+1,of:FILMS.length,name:nice(FILMS[film])});
  const tNow=()=>({n:tStep,of:TN(),name:tStep?(TRANS.names[tStep-1]||''):'off'});
  const paint=(w,dir)=>{const s=w===wf?fNow():tNow(),N=w.querySelector('.vxN'),T=w.querySelector('.vxT');
    if(N.textContent!==String(s.n)){N.textContent=s.n;if(dir){N.classList.remove('roll','rollD');void N.offsetWidth;N.classList.add(dir>0?'roll':'rollD');w.classList.remove('flash');void w.offsetWidth;w.classList.add('flash')}}
    T.textContent=s.name;w.setAttribute('aria-valuenow',s.n);w.setAttribute('aria-valuetext',s.n+' of '+s.of+', '+s.name)};
  const stepF=d=>{setFilm(film+d);say('vision '+(film+1)+' / '+FILMS.length+' · '+nice(FILMS[film]));paint(wf,d)};
  const stepT=d=>{const k=TK(),n=TN(),to=Math.max(0,Math.min(n,tStep+d));if(!k||!k._set||to===tStep)return;k._set(to/n);tStep=to;paint(wt,d);
    say(to?'transmute '+to+' / '+n+' · '+TRANS.names[to-1]:'transmute · off')};
  const wire=(w,step)=>{
    w.addEventListener('pointerdown',e=>{if(e.button!==0)return;e.preventDefault();e.stopPropagation();const r=w.getBoundingClientRect();step(e.clientY<r.top+r.height/2?1:-1)});
    w.addEventListener('pointermove',e=>{const r=w.getBoundingClientRect(),u=e.clientY<r.top+r.height/2;w.classList.toggle('hu',u);w.classList.toggle('hd',!u)});
    w.addEventListener('pointerleave',()=>w.classList.remove('hu','hd'));
    w.addEventListener('click',e=>e.stopPropagation());
    w.addEventListener('wheel',e=>{e.preventDefault();e.stopPropagation();if(Math.abs(e.deltaY)<4)return;const now=performance.now();if(now-(w._wt||0)<140)return;w._wt=now;step(e.deltaY<0?1:-1)},{passive:false});
    w.addEventListener('keydown',e=>{const u=e.key==='ArrowUp'||e.key==='ArrowRight',d=e.key==='ArrowDown'||e.key==='ArrowLeft';if(!u&&!d)return;e.preventDefault();e.stopPropagation();step(u?1:-1)})};
  wire(wf,stepF);wire(wt,stepT);
  /* place it under Theta, as wide as Theta */
  const place=()=>{const on=document.body.classList.contains('vgDock')&&!document.body.classList.contains('vigil');if(!on)return;const rd=document.getElementById('rdBox');if(!rd)return;
    const r=rd.getBoundingClientRect();if(!r.width)return;box.style.left=Math.round(r.left)+'px';box.style.width=Math.round(r.width)+'px';box.style.top=Math.round(r.bottom+8)+'px';
    paint(wf);paint(wt)};
  setInterval(place,500);place();
  /* the live pictures: the film itself in the film window, a trace of the sound in the transmute window */
  const veil=document.getElementById('veil');let an=null,buf=null,lastD=0;
  const draw=now=>{requestAnimationFrame(draw);if(document.hidden||getComputedStyle(box).display==='none'||now-lastD<33)return;lastD=now;
    const cs=getComputedStyle(document.body),th=cs.getPropertyValue('--th').trim()||'#c80',thL=cs.getPropertyValue('--thL').trim()||'#fc8';
    for(const w of [wf,wt]){const c=w.querySelector('canvas'),W=Math.round(c.clientWidth*2),H=Math.round(c.clientHeight*2);if(!W||!H)continue;if(c.width!==W||c.height!==H){c.width=W;c.height=H}
      const g=c.getContext('2d');g.clearRect(0,0,W,H);
      if(w===wf){if(veil&&veil.readyState>=2&&veil.videoWidth){const vw=veil.videoWidth,vh=veil.videoHeight,s=Math.max(W/vw,H/vh);g.globalAlpha=.55;g.drawImage(veil,(W-vw*s)/2,(H-vh*s)/2,vw*s,vh*s);g.globalAlpha=1}}
      else{if(!an&&A.ctx&&A.out){an=A.ctx.createAnalyser();an.fftSize=512;buf=new Float32Array(512);A.out.connect(an)}
        if(an){an.getFloatTimeDomainData(buf);g.lineWidth=2;g.strokeStyle=th;g.globalAlpha=tStep?.75:.35;g.shadowColor=thL;g.shadowBlur=8;g.beginPath();
          for(let i=0;i<256;i++){const x=i/255*W,y=H*.5+buf[i*2]*H*1.6;i?g.lineTo(x,y):g.moveTo(x,y)}g.stroke();g.shadowBlur=0;g.globalAlpha=1}}
      /* a dark wash for the numbers, scan lines and a glass sheen */
      const sh=g.createLinearGradient(0,0,0,H);sh.addColorStop(0,'rgba(0,0,0,.25)');sh.addColorStop(.5,'rgba(0,0,0,.45)');sh.addColorStop(1,'rgba(0,0,0,.6)');g.fillStyle=sh;g.fillRect(0,0,W,H);
      g.fillStyle='rgba(0,0,0,.22)';for(let y=0;y<H;y+=4)g.fillRect(0,y,W,1.4);
      const gl=g.createLinearGradient(0,0,0,H*.5);gl.addColorStop(0,'rgba(255,255,255,.09)');gl.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=gl;g.fillRect(0,0,W,H*.5)}};
  requestAnimationFrame(draw)}}

/* ================= THE PEARL =================
   Computers, outside Vigil. Where the transmute dial sat in the vision box, a pearl of glitter in the stone's glitter: a press clears the
   board away and leaves the picture (the same as hide panels); a touch anywhere brings the panels back. */
{if(!MOBILE){
  const css=document.createElement('style');css.textContent=`
  .vxPearl{display:none}
  body.vgDock:not(.vigil) #visDock .vxPearl{display:flex;flex-direction:column;align-items:center;justify-content:flex-start;gap:7px;width:64px;padding-top:4px;margin:0 auto;cursor:pointer;background:none;border:0;outline:none}
  .vxPearl .pl{position:relative;width:46px;height:46px;border-radius:50%;overflow:hidden;
    background:#050307;
    box-shadow:0 0 0 1px rgba(255,255,255,.18),0 0 0 3px rgba(0,0,0,.55),0 0 0 4px color-mix(in srgb,var(--thL,#fc8) 45%,transparent),0 6px 14px rgba(0,0,0,.6),0 0 16px color-mix(in srgb,var(--th,#c80) 22%,transparent);
    transition:transform .2s,box-shadow .25s}
  .vxPearl .pl canvas{position:absolute;inset:0;width:100%;height:100%;display:block}
  .vxPearl .pl i{position:absolute;inset:0;border-radius:50%;box-shadow:inset 0 -5px 9px rgba(0,0,0,.45),inset 0 1px 2px rgba(255,255,255,.25)}
  .vxPearl:hover .pl,.vxPearl:focus-visible .pl{transform:scale(1.06);box-shadow:0 0 0 1px rgba(255,255,255,.3),0 0 0 3px rgba(0,0,0,.55),0 0 0 4px color-mix(in srgb,var(--thL,#fc8) 80%,transparent),0 6px 14px rgba(0,0,0,.6),0 0 24px color-mix(in srgb,var(--th,#c80) 45%,transparent)}
  .vxPearl:active .pl{transform:scale(.94)}
  .vxPearl .plT{font:9px Texturina,serif;letter-spacing:.16em;color:color-mix(in srgb,var(--thL,#fc8) 75%,#fff);opacity:.8;text-transform:lowercase}
  `;document.head.appendChild(css);
  const p=document.createElement('button');p.className='vxPearl';p.type='button';p.title='Clear the board and see the picture. A touch brings it back.';p.setAttribute('aria-label','clear the board');
  p.innerHTML='<span class="pl"><canvas></canvas><i></i></span><span class="plT">clear</span>';
  p.addEventListener('pointerdown',e=>e.stopPropagation(),true);
  p.addEventListener('click',e=>{e.preventDefault();e.stopPropagation();document.body.classList.remove('peek');const h=document.getElementById('bHide');if(h)h.click()});
  const seat=()=>{const d=document.getElementById('visDock'),k=document.querySelector('.knob.kTrans');if(!d||!k)return;if(k.parentNode===d){if(p.previousElementSibling!==k)k.after(p)}};
  setInterval(seat,500);seat();
  /* the pearl is a ball of glitter in the chosen stone's glitter: its colour toward white, Black Magic's blood red, cold blue and black,
     Sand's grains. The flakes sit over the ball and turn slowly with it; each catches the light now and then. */
  const cv=p.querySelector('canvas'),g=cv.getContext('2d'),D=2,SZ=46;cv.width=cv.height=SZ*D;
  const hex=h=>{h=(h||'#e8c27a').trim();if(h.length===4)h='#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3];const n=parseInt(h.slice(1),16);return[n>>16&255,n>>8&255,n&255]};
  const FL=Array.from({length:230},()=>{const u=Math.random()*2-1,a=Math.random()*6.283;return{lat:Math.asin(u),lon:a,s:.9+Math.random()*1.5,ph:Math.random()*6.283,rt:.6+Math.random()*2.2,m:Math.random(),rot:Math.random()*3.14}});
  let an=null,buf=null,lv=0,lastD=0;
  const draw=now=>{requestAnimationFrame(draw);if(document.hidden||!p.offsetWidth||now-lastD<33)return;lastD=now;const T=now/1000;
    if(!an&&window.A&&A.ctx&&A.out){an=A.ctx.createAnalyser();an.fftSize=256;buf=new Float32Array(256);A.out.connect(an)}
    if(an){an.getFloatTimeDomainData(buf);let q=0;for(const x of buf)q+=x*x;lv+=(Math.min(1,Math.sqrt(q/256)*6)-lv)*.2}
    const E=typeof ENV!=='undefined'?ENV:'',c=hex(window.ENVCOL||'#e8c27a'),hi=c.map(v=>Math.round(v+(255-v)*.55)),R=SZ/2,cx=R,cy=R;
    const pal=E==='magic'?[[176,8,22],[28,64,214],null]:E==='animal'?[0,.15,.3,.45,.6,.75,.9].map(t=>RAWIRI(t+T*.03)):E==='freeze'?[0,.15,.3,.45,.6,.75,.9].map(t=>TEMPLEIRI(t+T*.03).map(v=>Math.round(v+(255-v)*.12))):E==='sand'?[[226,190,130],[204,160,100],[242,214,162],[176,130,80]]:[c,hi,c.map(v=>Math.round(v*.7))];
    g.setTransform(D,0,0,D,0,0);g.clearRect(0,0,SZ,SZ);g.save();g.beginPath();g.arc(cx,cy,R,0,6.283);g.clip();
    /* the ball under the flakes: deep in the stone's colour, darker at the rim */
    const base=E==='magic'?[30,6,16]:c.map(v=>Math.round(v*.28)),bg=g.createRadialGradient(cx-R*.3,cy-R*.35,R*.1,cx,cy,R);
    bg.addColorStop(0,`rgb(${base.map(v=>Math.min(255,v*2.2|0)).join(',')})`);bg.addColorStop(.7,`rgb(${base.join(',')})`);bg.addColorStop(1,'rgb(4,3,6)');g.fillStyle=bg;g.fillRect(0,0,SZ,SZ);
    const spin=T*.35;
    for(const f of FL){const lon=f.lon+spin,x=Math.cos(f.lat)*Math.sin(lon),y=Math.sin(f.lat),z=Math.cos(f.lat)*Math.cos(lon);if(z<0)continue;
      const px=cx+x*R*.97,py=cy-y*R*.97,lim=Math.pow(z,.6),tw=Math.pow(.5+.5*Math.sin(T*f.rt*2.4+f.ph),6),lit=.25+.75*tw*(.7+.6*lv),k=Math.floor(f.m*pal.length),col=pal[Math.min(pal.length-1,k)];
      const S=f.s*(.55+.45*z);g.save();g.translate(px,py);g.rotate(f.rot+lon*.5);g.beginPath();g.moveTo(-S,0);g.lineTo(0,-S*.6);g.lineTo(S,0);g.lineTo(0,S*.6);g.closePath();
      if(!col){g.globalCompositeOperation='source-over';g.fillStyle=`rgba(2,1,4,${(.6+.3*lim).toFixed(3)})`;g.fill()}
      else{g.globalCompositeOperation='lighter';g.fillStyle=`rgba(${col.join(',')},${(lit*lim).toFixed(3)})`;g.fill()}
      g.restore()}
    g.globalCompositeOperation='source-over';
    /* a soft sheen in the stone's light colour, and the rim falling dark */
    const sh=g.createRadialGradient(cx-R*.38,cy-R*.42,0,cx-R*.38,cy-R*.42,R*.55);sh.addColorStop(0,`rgba(${hi.join(',')},.35)`);sh.addColorStop(1,`rgba(${hi.join(',')},0)`);g.fillStyle=sh;g.fillRect(0,0,SZ,SZ);
    const rim=g.createRadialGradient(cx,cy,R*.6,cx,cy,R);rim.addColorStop(0,'rgba(0,0,0,0)');rim.addColorStop(1,'rgba(0,0,0,.55)');g.fillStyle=rim;g.fillRect(0,0,SZ,SZ);g.restore()};
  requestAnimationFrame(draw)}}

/* ================= THE BOARD RESTS =================
   Computers, the instrument (Vigil has its own). After 20 seconds untouched the panels fade away and leave the picture, as hide panels
   does; the film and the transmute machine play on and the keys can still be played from the keyboard without waking them. Moving the
   mouse does not bring them back: a click does, and that click only wakes, it presses nothing underneath. Not while a drawer, card or
   the Dreamachine is open. */
{if(!MOBILE){const B=document.body,IDLE=29000;let t=0,eat=false;
  const busy=()=>!!document.querySelector('.drawer:not([hidden]),#fxCard:not([hidden]),#dream:not([hidden]),.pCard');
  const fire=()=>{if(!A.ctx||B.classList.contains('vigil')||document.hidden||busy()){arm();return}hidePanels=true;B.classList.add('idle')};
  const arm=()=>{clearTimeout(t);t=setTimeout(fire,IDLE)};
  const music=e=>e.type==='keydown'&&!e.metaKey&&!e.ctrlKey&&!e.altKey&&(KEYMAP+UPMAP+LOMAP+'-=90').includes(String(e.key).toLowerCase());
  ['pointermove','wheel','keydown'].forEach(ev=>addEventListener(ev,e=>{if(B.classList.contains('idle')||music(e))return;arm()},{capture:true,passive:true}));
  addEventListener('pointerdown',e=>{if(B.classList.contains('idle')&&!B.classList.contains('vigil')){e.preventDefault();e.stopImmediatePropagation();eat=true;wakeUI();arm();return}arm()},true);
  addEventListener('click',e=>{if(eat){eat=false;e.preventDefault();e.stopImmediatePropagation()}},true);
  arm()}}


/* ================= THE TWINS SEE THE TRANSMUTATION =================
   Computers. While a transmute machine is on, the Monad's centre and the song gem's centre show the transmuted picture instead of the
   plain film; the beat dial's centre keeps the film. The machine copies each finished frame into a small canvas (TRANSTAP, called
   from its draw in table.js while the picture is still in its buffer) and the two centres read that copy (TWINSRC). */
{if(!MOBILE){const snap=document.createElement('canvas'),sg=snap.getContext('2d');let at=0;
  window.TRANSTAP=c=>{if(!c.width||!c.height)return;const W=360,H=Math.max(1,Math.round(W*c.height/c.width));if(snap.width!==W||snap.height!==H){snap.width=W;snap.height=H}
    sg.drawImage(c,0,0,W,H);at=performance.now()};
  window.TWINSRC=v=>(window.TRANS&&TRANS.on&&performance.now()-at<250)?{src:snap,w:snap.width,h:snap.height}:{src:v,w:v.videoWidth||1,h:v.videoHeight||1}}}


/* ================= A NEW STONE, A CLEAN PICTURE =================
   Choosing a different stone (the stone row, the stones page, the dial's ring) turns the transmute machine off and puts the vision dials
   (trails, exposure, speed, twist, mirrors, warp, colour, and the hidden effect) back to their starting places. The stone's own film comes
   with the stone as before. Presets and reset are not touched here. */
{const VK=['vision','trails','veil','speed','twist','mirrors','warp','hue'];
  const clean=()=>{if(typeof S==='undefined'||typeof DEF==='undefined')return;VK.forEach(k=>{if(k in DEF)S[k]=DEF[k]});
    const kt=document.querySelector('.knob.kTrans');if(kt&&kt._set)kt._set(0);
    try{paintKnobs();applyAll()}catch(_){}const v=document.getElementById('veil');if(v)v.style.opacity=S.veil};
  document.addEventListener('click',e=>{const t=e.target;if(!t||!t.closest||!t.closest('#stones,#jwPage'))return;const was=ENV;
    setTimeout(()=>{if(ENV&&ENV!==was)clean()},0)},true)}

/* ================= THE STATES REST UNDER THE SONG =================
   A state is lit only while it sounds (its beat tone or its body chord above zero). A song rests both, so on entry,
   when the first song starts, every state shows off. Pressing a state while a song plays brings that state's beat tone
   and body chord in under the music at the levels they had before the song (or the start-up levels); the song keeps
   playing. Pressing it again turns it off as before. */
{const sts=()=>[...document.querySelectorAll('.st')];
  const sync=()=>{if(typeof S==='undefined')return;const sounding=S.tone>0||S.body>0,lit=sts().some(b=>b.classList.contains('on'));
    if(!sounding&&lit)sts().forEach(b=>b.classList.remove('on'));
    else if(sounding&&!lit&&S.state!=null){const b=sts()[S.state];if(b)b.classList.add('on')}};
  setInterval(sync,300);
  document.addEventListener('click',e=>{const b=e.target.closest&&e.target.closest('.st');if(!b)return;
    const wasLit=b.classList.contains('on');
    setTimeout(()=>{if(wasLit||!window.SONG||!SONG.on||!b.classList.contains('on'))return;
      if(S.tone>0||S.body>0)return;const p=SONG.SG&&SONG.SG.prev;
      S.tone=(p&&p.tone>0)?p.tone:DEF.tone;S.body=DEF.body>0?DEF.body:.3;paintKnobs();applyAll();
      try{say(STATES[S.state].name.toLowerCase()+' · under the song')}catch(_){}},0)},true)}

/* ================= ROOM ABOVE THE KEYS =================
   Computers, the instrument (body.rowEven): the bottom row is 214 px tall (it was set by its dials, about 192), so the
   keys bar and its two stones sit clear above 'sounding now', and the chips clear the keys. The keys stay at the foot. */
{if(!MOBILE){const st=document.createElement('style');st.textContent='body.rowEven .deck{min-height:214px}';document.head.appendChild(st)}}

/* ================= THE GLITTERING PAUSE =================
   Computers outside Vigil: the pause button stands where codex stood in the top row (codex moves one place right) and is
   a glass pill with glitter in the stone's colours turning behind its word (a canvas behind the button, in the top bar;
   the button's own text changes between 'pause' and 'sound on', so nothing is put inside it). Paused, the glitter slows
   to a stop and the pill glows in the stone's colour. No white. */
{if(!MOBILE){const $i=id=>document.getElementById(id),body=document.body;
  const css=document.createElement('style');css.textContent=`
  body.gPause #bSilence{position:relative;z-index:2;background:linear-gradient(180deg,rgba(255,255,255,.10),rgba(255,255,255,.02) 46%,rgba(0,0,0,.28))!important;
    border:1px solid color-mix(in srgb,var(--thL,#c9a2ff) 55%,transparent)!important;color:#fff!important;letter-spacing:.14em;
    text-shadow:0 0 6px var(--th,#a070ff),0 1px 1px #000;box-shadow:inset 0 1px 0 rgba(255,255,255,.28),inset 0 -1px 0 rgba(0,0,0,.5),0 0 12px color-mix(in srgb,var(--th,#a070ff) 45%,transparent)!important;
    border-radius:999px!important;padding:0 18px!important;min-width:92px}
  body.gPause #bSilence:hover{box-shadow:inset 0 1px 0 rgba(255,255,255,.34),0 0 18px color-mix(in srgb,var(--th,#a070ff) 70%,transparent)!important}
  body.gPause #bSilence.on{box-shadow:inset 0 1px 0 rgba(255,255,255,.3),0 0 22px var(--th,#a070ff),0 0 6px var(--thL,#c9a2ff)!important;border-color:var(--thL,#c9a2ff)!important}
  #gpCv{position:absolute;z-index:1;pointer-events:none;border-radius:999px;display:none}
  body.gPause #gpCv{display:block}`;document.head.appendChild(css);
  const cv=document.createElement('canvas');cv.id='gpCv';const g=cv.getContext('2d');
  const on=()=>matchMedia('(min-width:1001px)').matches&&!body.classList.contains('vigil');
  const P=[];for(let i=0;i<70;i++)P.push({x:Math.random(),y:Math.random(),s:.6+Math.random()*1.6,ph:Math.random()*6.283,sp:.6+Math.random()*1.8,c:Math.random()});
  const rgb=v=>{const m=String(v).match(/\d+(\.\d+)?/g);if(!m)return[180,140,255];if(/hsl/.test(v)){const h=+m[0]/360,s=+m[1]/100,l=+m[2]/100,f=n=>{const k=(n+h*12)%12,a=s*Math.min(l,1-l);return Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1))))};return[f(0),f(8),f(4)]}return m.slice(0,3).map(Number)};
  let cols=[[180,140,255],[220,200,255]],ck='',run=0,last=performance.now(),W=0,H=0;
  const place=()=>{const b=$i('bSilence'),cx=$i('bCodex'),top=document.querySelector('header.top');if(!b||!top)return;
    const want=on();body.classList.toggle('gPause',want);if(!want)return;
    if(cx&&cx.parentNode===top&&b.nextElementSibling!==cx)cx.before(b);
    if(cv.parentNode!==top)top.appendChild(cv);
    const r=b.getBoundingClientRect(),t=top.getBoundingClientRect(),d=Math.min(2,devicePixelRatio||1);
    cv.style.left=(r.left-t.left)+'px';cv.style.top=(r.top-t.top)+'px';cv.style.width=r.width+'px';cv.style.height=r.height+'px';
    if(W!==Math.round(r.width*d)||H!==Math.round(r.height*d)){W=cv.width=Math.round(r.width*d);H=cv.height=Math.round(r.height*d)}
    const cs=getComputedStyle(document.documentElement),th=cs.getPropertyValue('--th').trim(),tl=cs.getPropertyValue('--thL').trim(),k=th+tl+(window.ENV||'');
    if(k!==ck){ck=k;cols=window.ENV==='animal'&&window.RAWPAL?RAWPAL:window.ENV==='freeze'&&window.TEMPLEPAL?TEMPLEPAL.slice(0,4):[rgb(th),rgb(tl),rgb(th).map((v,i)=>Math.round(v*.6+rgb(tl)[i]*.4))]}};
  setInterval(place,500);setTimeout(place,1500);addEventListener('resize',place);
  const draw=now=>{requestAnimationFrame(draw);if(!body.classList.contains('gPause')||document.hidden||!W)return;
    const dt=Math.min(.1,(now-last)/1000);last=now;const b=$i('bSilence'),paused=b&&b.classList.contains('on');run+=dt*(paused?.08:1);
    const lv=window.HEAR?Math.min(1,(HEAR.lvl||0)*1.5):0;
    g.clearRect(0,0,W,H);g.save();const rr=H/2;g.beginPath();g.roundRect(0,0,W,H,rr);g.clip();
    const bg=g.createLinearGradient(0,0,0,H);bg.addColorStop(0,`rgba(${cols[0]},.30)`);bg.addColorStop(.55,`rgba(${cols[0].map(v=>v*.35|0)},.55)`);bg.addColorStop(1,'rgba(6,3,10,.75)');g.fillStyle=bg;g.fillRect(0,0,W,H);
    const sw=((run*.18)%1.6)-.3;{const q=g.createLinearGradient(W*(sw-.25),0,W*(sw+.25),H);q.addColorStop(0,'rgba(0,0,0,0)');q.addColorStop(.5,`rgba(${cols[1]},.22)`);q.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=q;g.fillRect(0,0,W,H)}
    for(const p of P){const tw=Math.max(0,Math.sin(run*p.sp*2.2+p.ph)),a=(.15+.85*tw*tw)*(paused?.9:.75+.25*lv),x=(p.x*W+run*6*p.sp)%W,y=p.y*H,s=p.s*(H/36)*(1+tw*.6);
      const c=cols[Math.floor(p.c*cols.length)%cols.length];g.fillStyle=`rgba(${c},${a.toFixed(3)})`;
      g.beginPath();g.moveTo(x,y-s*1.6);g.lineTo(x+s*.5,y);g.lineTo(x,y+s*1.6);g.lineTo(x-s*.5,y);g.closePath();g.fill();
}
    g.restore()};
  requestAnimationFrame(draw)}}

/* ================= SONGS ONLY =================
   Every stone plays a song now; the grooves made by the synth are no longer offered (the Loops drawer's groove section is hidden).
   The recorded loops stay. */
{const st=document.createElement('style');st.textContent='#loops .grooves{display:none!important}';document.head.appendChild(st)}

/* ================= TWO STONES PUT AWAY =================
   Avernus and Gold are taken out of the stone row (moved into a hidden holder, so the stones page, the dial ring's steps and MIDI
   program change, which all read the row, skip them too). Their sounds, songs and zippers stay in the code; delete this block to
   bring them back. */
{const GONEST=['underworld','gold'];let hold=null;
  const put=()=>{const row=document.getElementById('stones');if(!row)return;if(!hold){hold=document.createElement('div');hold.id='stonesAway';hold.hidden=true;document.body.appendChild(hold)}
    GONEST.forEach(id=>{const b=row.querySelector(`.stone[data-id="${id}"]`);if(b){if(b.classList.contains('on')&&typeof setEnv==='function')try{setEnv(null)}catch(_){}hold.appendChild(b)}})};
  put();setTimeout(put,600);setTimeout(put,2500)}

/* ================= THE PHONE PLAYS ONLY THE SONGS =================
   Phones: the recorded loops are not offered. The Loops drawer and its button are hidden and a loop left playing
   is stopped. Computers keep them. */
{if(MOBILE){const st=document.createElement('style');st.textContent='#bLoops,#loops{display:none!important}';document.head.appendChild(st);
  const off=()=>{try{if(window.LOOPS&&LOOPS.cur&&LOOPS.stop)LOOPS.stop()}catch(_){}};setTimeout(off,1500);setInterval(off,4000)}}

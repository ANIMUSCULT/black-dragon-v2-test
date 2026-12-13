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

/* ================= FORNAX AT THE DOOR (owner, 2026-11-28; whole furnace in the card 2026-11-29) =================
   Just after you enter, the card holds all of Fornax: write what you want and its seal draws itself live on the chosen
   planet's magic square (repeated letters struck out, the rest folded onto the square, as in the forge drawer). Seven
   planets as glowing glass spheres with their old glyphs; forge is a fire bowl, sound it a glass orb, charge it a ball
   of light that swells and carries you into the synth. 'take me to the synth' puts it away. Not on shared links. */
{const EX=['see clearly','prosper','sleep deep','be unseen','return to me','open the way'];
  const PL=[['Saturn','♄','#5d5a7a','#1c1a2c'],['Jupiter','♃','#4f7fd6','#132447'],['Mars','♂','#e0452e','#3d0d08'],['Sun','☉','#ffcf5a','#5a3600'],['Venus','♀','#5fd1a0','#0b3a2a'],['Mercury','☿','#d8dde6','#3a3f4a'],['Moon','☽','#e9e6ff','#2a2a44']];
  const seal=txt=>{const all=String(txt).toUpperCase().normalize('NFD').replace(/[^A-Z]/g,'');if(!all)return null;const L=[];for(const ch of all)if(!L.includes(ch))L.push(ch);
    const [,n]=KAMEA[MON.i],max=n*n;const nums=L.map(c=>{let v=c.charCodeAt(0)-64;while(v>max)v=dsum(v);return v});
    return {n,pts:nums.map(v=>{const [r,c]=MON.path[v-1];return [((c+.5)/n-.5)*160,((r+.5)/n-.5)*160]})}};
  const card=document.createElement('div');card.id='fxCard';card.hidden=true;card.setAttribute('role','dialog');card.setAttribute('aria-label','Fornax, the furnace of seals');
  card.innerHTML=`<div class="fxIn">
    <svg class="fxSeal" viewBox="-100 -100 200 200" aria-hidden="true"><g class="fxGrid"></g><polyline class="fxLine" points=""/><circle class="fxStart" r="6"/><line class="fxEnd" x1="0" y1="0" x2="0" y2="0"/></svg>
    <h3>Fornax</h3><p class="fxSub">the furnace of seals</p>
    <p class="fxTxt">Write what you want. Choose a planet. Forge the seal, sound it, then charge it.</p>
    <input id="fxIn" type="text" maxlength="80" placeholder="write your intention" aria-label="Your intention" autocomplete="off">
    <div class="fxPl" role="group" aria-label="Planet">${PL.map(([nm,g,c,d],i)=>`<button class="fxP" data-i="${i}" style="--pc:${c};--pd:${d}" title="${nm}, ${KAMEA[i][1]} by ${KAMEA[i][1]}" aria-label="${nm}"><i>${g}︎</i><span>${nm.toLowerCase()}</span></button>`).join('')}</div>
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
  /* two doors out of the furnace (owner, 2026-12-04): the full instrument or the vigil; the last one chosen is lit */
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

/* ================= A SECOND PRESS PUTS IT AWAY (owner, 2026-11-29) =================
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


/* ================= THE FURNACE ON PHONES (owner's iPhone 13, Safari, 2026-11-29) =================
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

/* ================= MIDI (owner, 2026-11-30) =================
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

/* ================= POSSESS, THE SOUNDSCAPE (owner, 2026-12-03: "deep and beautiful soundscapes... that change and expand
   and become beautiful and then swell and oscillate and tinkle") =================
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
    /* Possess plays alone (owner, 2026-12-04): it holds the board's hush while it plays; a ritual that starts on top still quiets it */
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

/* ================= DIALS LET GO (owner, 2026-12-04: 'a blue square... sticking... the dial is doing ghost movements') =================
   A dial stopped dragging only on its own pointerup; when that was missed (released off the dial, a window switch) it kept following
   the mouse. Now any mouse move with the button up, or a lost capture, ends the drag before the dial's own handler sees it, and a
   dial gives up focus when the mouse lets go, so the musical keys and the arrows never land on it by surprise. */
{const dl=e=>e.target&&e.target.closest&&e.target.closest('.knob,#dial');
  const end=(k,id)=>{try{k.dispatchEvent(new PointerEvent('pointerup',{pointerId:id}))}catch(_){}};
  document.addEventListener('pointermove',e=>{if(e.buttons||e.pointerType!=='mouse')return;const k=dl(e);if(k)end(k,e.pointerId)},true);
  document.addEventListener('lostpointercapture',e=>{const k=dl(e);if(k)end(k,e.pointerId)},true);
  document.addEventListener('pointerup',e=>{if(!e.isTrusted||e.pointerType!=='mouse')return;const k=dl(e);if(k&&k.blur)setTimeout(()=>k.blur(),0)},true)}

/* ================= THE DECK FITS THE WINDOW (owner, 2026-12-04: 'the keyboard is going out on the right hand side') =================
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

/* ================= VIGIL: SET IT AND LET IT PLAY (owner, 2026-12-04; mockup notes/mockups/two-modes.html) =================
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
    ['groove','The groove',()=>window.GROOVE?GROOVE.G.level:.5,v=>{if(window.GROOVE)GROOVE.setLevel(v)}],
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
  /* fading after 20 seconds untouched; a touch while faded only wakes the panels */
  let idleT=null,swallow=false;const IDLE=20000;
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

/* ================= EACH BODY PROGRAM ITS OWN PICTURE (owner, 2026-12-06) =================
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

/* ================= THE ONE MIXER (owner, 2026-12-12: 'does every single thing that makes noise have volume control when active?') =================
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

/* ================= THE LAYOUT CLEANUP (owner, 2026-12-12; mockup notes/mockups/layout-cleanup.html) =================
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
  .ktabs .visRow,.ktabs #bDice,.ktabs #bPossess{display:none!important}
  @media (min-width:1001px){
    .deck>#keyCtl{grid-column:3;grid-row:1;align-self:start;justify-self:stretch;margin-top:36px;z-index:2}
    .deck>#live{margin-top:72px!important;flex-wrap:nowrap!important;overflow-x:auto;justify-content:flex-start!important;scrollbar-width:none;max-height:28px}
    .deck>#live::-webkit-scrollbar{display:none}
    .deck>#keys{height:96px!important}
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
      /* owner, 2026-12-12 (1129zzc): the dials go back among the sound dials, before root: keys level, attack, release */
      {const kn=$i('knobs');if(kn&&knobEls.car&&knobEls.car.parentNode===kn){kn.insertBefore(lv,knobEls.car);kn.insertBefore(knobEls.att,knobEls.car);kn.insertBefore(knobEls.rel,knobEls.car)}else c.append(lv,knobEls.att,knobEls.rel)}
      const oc=document.createElement('span');oc.className='kcOct';oc.innerHTML='<span class="kcL">octave</span><button class="pill" aria-label="Octave down">−</button><b></b><button class="pill" aria-label="Octave up">+</button>';
      const op=()=>{oc.querySelector('b').textContent=(kOct>0?'+':'')+kOct};op();setInterval(op,500);
      oc.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;e.stopPropagation();kOct=clamp(kOct+(b.getAttribute('aria-label')==='Octave up'?1:-1),-2,2);op();say('keys · octave '+(kOct>0?'+':'')+kOct)});
      c.appendChild(oc);if(deck&&kb.parentNode===deck)kb.after(c);else kb.after(c);done.keys=true}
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

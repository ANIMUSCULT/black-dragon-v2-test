/* Black Dragon · 03-rituals.js: healing table, body programs and trance inductions, rites, the forge, the Monad that revs.
   A plain script, loaded after 02-env.js; every file shares one global scope (see js/README.md). */

DR.push('heal','body','trance','rites','forge');
DR.slice(-5).forEach(d=>{const b=document.createElement('button');b.className='pill dclose';b.textContent='close';b.onclick=()=>{$('#'+d).hidden=true};$('#'+d).prepend(b)});
[['bHeal','heal'],['bBody','body'],['bTrance','trance'],['bRites','rites'],['bForge','forge']].forEach(([b,d])=>$('#'+b).onclick=e=>{e.stopPropagation();openDr(d)});
const tg=t=>t?`<span class="tag ${t}">${t}</span>`:'';

/* ================= HEALING TABLE: banks of held tones, each in one of five tone recipes ================= */
const RECIPES=[['pure','One sine wave. Nothing but the frequency.',[1]],['glass','Odd overtones only, hollow and clear.',[1,3,5,7,9]],['choir','Doubled overtones that beat like voices.',[1,2,2.003,3,4,4.004]],
  ['bowl','The overtones of a struck metal bowl.',[1,2.76,5.4,8.93]],['tetractys','Overtones at 1, 2, 3, 4, 6, 8, 9 and 12, the Pythagorean numbers.',[1,2,3,4,6,8,9,12]]];
let recipe=0;
const HBANKS=[
 {n:'solfeggio',note:'The best known healing set, drawn from a number pattern in the Book of Numbers. Every tone here is exact, and the Proof panel measures each one while it plays.',
  t:[[174,'foundation'],[285,'renew'],[396,'release'],[417,'change'],[528,'miracle'],[639,'connect'],[741,'awaken'],[852,'intuition'],[963,'crown'],[432,'verdi'],[111,'cell'],[136.1,'om']]},
 {n:'cosmic',note:'Each tone is a real orbit or rotation doubled, octave after octave, until it reaches the hearing range (Hans Cousto, 1978). The arithmetic is exact.',
  t:[[126.22,'sun'],[210.42,'moon'],[141.27,'mercury'],[221.23,'venus'],[194.18,'earth day'],[136.1,'earth year'],[144.72,'mars'],[183.58,'jupiter'],[147.85,'saturn'],[207.36,'uranus'],[211.44,'neptune'],[172.06,'platonic year']]},
 {n:'brainwave',tag:ST,beat:1,note:'These set the beat, not a tone: a carrier at 136.1 Hz with the two ears set apart by the number shown. Pooled trials found effects on attention, memory, pain and anxiety.',
  t:[[.5,'delta, deepest'],[1.5,'delta'],[3,'delta'],[4.5,'theta'],[6,'theta'],[7.83,'schumann'],[10,'alpha'],[12,'alpha'],[14,'smr'],[18,'beta'],[25,'beta'],[40,'gamma']]},
 {n:'chakra',note:'Seven solfeggio tones mapped to the seven centres of the body, with Om beneath. The sounds drawer holds the other mapping, a scale built on C at 256 Hz.',
  t:[[396,'root'],[417,'sacral'],[528,'solar plexus'],[639,'heart'],[741,'throat'],[852,'third eye'],[963,'crown'],[136.1,'om']]},
 {n:'body',tag:ST,note:'Low tones used on the body rather than the ear. 40 Hz sound drove matching brain rhythms in MIT trials and eased fibromyalgia in one study. The Otto forks are pressed to bone by bodyworkers. Nogier used his seven frequencies in ear acupuncture. Felt best through a subwoofer or good headphones.',
  t:[[40,'gamma, vibro'],[52,'vibro'],[68,'vibro'],[86,'vibro'],[32,'otto'],[64,'otto'],[128,'otto'],[73,'nogier f'],[146,'nogier g'],[292,'nogier a'],[584,'nogier b'],[1168,'nogier c']]}
];
let hbank=0;
const hid=hz=>'h:'+hz;
function healGen(hz){return (ctx,out,L)=>{const rs=RECIPES[recipe][2];rs.forEach((r,k)=>{if(hz*r>15000)return;const o=ctx.createOscillator(),g=gn(ctx,(k?.42/(k+1):1)*(k&&hz*r>900?Math.pow(900/(hz*r),.8):1));o.frequency.value=hz*r;o.connect(g).connect(out);o.start();L.src.push(o);
  if(recipe===3&&k)L.src.push(lfo(ctx,.25+k*.21,.5*g.gain.value,g.gain))})}}
HBANKS.forEach(b=>{if(!b.beat)b.t.forEach(([hz,nm])=>{const id=hid(hz);if(!BK[id])BK[id]={id,n:`${hz} Hz, ${nm}`,cat:'healing table',tag:b.tag,bus:'tone',hz,lvl:hz<60?.7:hz>1000?.2:.35,gen:healGen(hz),info:b.note}})});
function healToggle(hz){const b=HBANKS[hbank];
  if(b.beat){S.fc=136.1;S.beat=hz;S.mode=hz>=30?'isochronic':'binaural';paintDial();paintModes();applyBeat();say(`beat · ${hz} hz · ${b.t.find(x=>x[0]===hz)[1]} · carrier 136.1`);paintHeal();return}
  const id=hid(hz);setLayer(id,id in S.layers?null:.5);paintHeal()}
function paintHeal(){const b=HBANKS[hbank];$$('#heal .hb').forEach(x=>{const hz=+x.dataset.hz;x.classList.toggle('on',b.beat?Math.abs(S.beat-hz)<.005:hid(hz) in S.layers)});
  $$('#heal .bk').forEach((x,i)=>x.classList.toggle('on',i===hbank));$$('#heal .rc').forEach((x,i)=>x.classList.toggle('on',i===recipe))}
function buildHeal(){const b=HBANKS[hbank],el=$('#heal'),keep=el.querySelector('.dclose');
  el.innerHTML=`<h3>Healing table</h3>
  <div class="vg">${HBANKS.map((x,i)=>`<button class="vb bk" data-i="${i}">${x.n}</button>`).join('')}</div>
  <div class="hgrid">${b.t.map(([hz,nm])=>`<button class="hb" data-hz="${hz}"><b>${hz}</b><span>${nm}</span></button>`).join('')}</div>
  ${b.beat?'':`<h4>Tone recipe</h4><div class="vg">${RECIPES.map((r,i)=>`<button class="vb rc" data-i="${i}">${r[0]}</button>`).join('')}</div>`}
  <button class="vb" id="hClear" style="margin-top:14px">let go of every tone</button>`;
  el.prepend(keep);paintHeal()}
$('#heal').addEventListener('click',e=>{const t=e.target.closest('button');if(!t)return;
  if(t.classList.contains('bk')){hbank=+t.dataset.i;buildHeal()}
  else if(t.classList.contains('rc')){recipe=+t.dataset.i;Object.keys(S.layers).filter(k=>k.startsWith('h:')).forEach(k=>{const v=S.layers[k];setLayer(k,null);setTimeout(()=>setLayer(k,v),560)});buildHeal();say('tone recipe · '+RECIPES[recipe][0])}
  else if(t.classList.contains('hb'))healToggle(+t.dataset.hz)
  else if(t.id==='hClear'){Object.keys(S.layers).filter(k=>k.startsWith('h:')).forEach(k=>setLayer(k,null));paintHeal()}});

/* ================= PROGRAM RUNNER: body programs and trance inductions ================= */
let RUN=null,plen=1;
const SNAPK=['fc','beat','mode','breath','veil','vision','trails','twist','mirrors','speed'];
const MIX={keys:.5,world:.5,tones:.5,monad:.5,rites:.5};
function showHud(on){$('#rhud').hidden=!on;$('#dial').classList.toggle('dimmed',on);if(!on)$('#kuji').innerHTML=''}
function hudSet(big,hint,cnt){$('#rBig').textContent=big||'';$('#rHint').textContent=hint||'';$('#rCnt').textContent=cnt||''}
function stopRun(quiet){if(!RUN)return;const r=RUN;RUN=null;clearInterval(r.tm);(r.timers||[]).forEach(clearTimeout);showHud(false);window.VMODE=null;
  (r.on||[]).forEach(id=>setLayer(id,null));Object.assign(S,r.snap);paintDial();paintModes();paintKnobs();applyAll();$('#bBreath').classList.toggle('on',S.breath);if(A.ctx)A.breathT0=A.ctx.currentTime;
  $$('.prun').forEach(b=>{b.classList.remove('on');b.textContent='begin'});if(!quiet)say(r.name+' · ended')}
$('#rStop').onclick=()=>stopRun();
function stageOn(r,st){
  (r.on||[]).forEach(id=>setLayer(id,null));r.on=[];const o=st[4]||{};
  S.fc=st[1];S.beat=Array.isArray(st[2])?st[2][0]:st[2];if(st[3])S.mode=st[3];S.breath=!!o.breath;if(o.dim!=null)S.veil=o.dim;if(o.vis!=null){S.vision=o.vis;S.rot=o.vis}if(o.twist!=null)S.twist=o.twist;if(o.speed!=null)S.speed=o.speed;
  window.VMODE=o.vm!=null?o.vm:null;if(A.ctx)A.breathT0=A.ctx.currentTime;
  (o.tones||[]).forEach(hz=>{const id=hid(hz);if(!BK[id])BK[id]={id,n:hz+' Hz',cat:'healing table',bus:'tone',hz,lvl:.35,gen:healGen(hz),info:''};if(!(id in S.layers)){setLayer(id,.45);r.on.push(id)}});
  Object.entries(o.layers||{}).forEach(([id,v])=>{if(BK[id]&&!(id in S.layers)){setLayer(id,v);r.on.push(id)}});
  paintDial();paintModes();paintKnobs();applyAll();$('#bBreath').classList.toggle('on',S.breath)}
function runProg(p,btn){
  if(!A.ctx)return;if(RUN){const same=RUN.name===p.n;stopRun(true);if(same)return}
  const tot=p.st.reduce((a,s)=>a+s[0],0),r=RUN={kind:'prog',name:p.n,snap:Object.fromEntries(SNAPK.map(k=>[k,S[k]])),on:[],si:-1,t0:performance.now(),timers:[]};
  if(btn){btn.classList.add('on');btn.textContent='stop'}showHud(true);DR.forEach(d=>$('#'+d).hidden=true);
  r.tm=setInterval(()=>{if(RUN!==r)return;const el=(performance.now()-r.t0)/60000/plen;let acc=0,si=p.st.length-1,into=0;for(let i=0;i<p.st.length;i++){if(el<acc+p.st[i][0]){si=i;into=(el-acc)/p.st[i][0];break}acc+=p.st[i][0]}
    if(el>=tot)return stopRun();const st=p.st[si],o=st[4]||{};if(si!==r.si){r.si=si;stageOn(r,st)}
    if(Array.isArray(st[2])){const b=+Math.exp(Math.log(st[2][0])+(Math.log(st[2][1])-Math.log(st[2][0]))*into).toFixed(2);if(Math.abs(b-S.beat)>=.01){S.beat=b;paintDial();applyBeat()}}
    const sc=o.script,line=sc?sc[Math.min(sc.length-1,Math.floor(into*sc.length))]:(o.text||''),left=Math.max(0,(tot-el)*plen*60);
    hudSet(line,`${p.n} · ${si+1} of ${p.st.length} · ${S.fc} hz, ${S.beat} hz ${S.mode}`,`${Math.floor(left/60)}:${String(Math.floor(left%60)).padStart(2,'0')} left`)},250);
  say(`${p.n} · ${Math.round(tot*plen)} minutes`)}

/* stage: [minutes, carrier, beat or [from,to], beat type, {tones, layers, breath, dim, vm, script or text}] */
const BODY=[
 {n:'Pain',tag:ST,why:'Hypnosis lowers pain in 85 controlled trials (effect size 0.54 to 0.76), most strongly with a direct suggestion that the pain is fading. Music lowers pain too (Cochrane, 12 trials). This is a hypnotic induction with that suggestion, on slow breath.',
  st:[[3,136.1,[10,7],'binaural',{breath:1,script:['Sit or lie back.\nLet the breath slow.','In with the ring.\nOut with the ring.','Let the shoulders drop.','Let the jaw go loose.']}],
      [6,136.1,[7,4.5],'binaural',{breath:1,tones:[174],script:['Find the place that hurts.','Give it a shape\nand a colour.','Watch the colour fade.','The shape grows smaller.','It is further away now.','Cool. Distant. Quiet.']}],
      [3,136.1,[4.5,8],'binaural',{breath:1,tones:[285],script:['Keep the quiet.','Take it with you.','Come back slowly.']}]]},
 {n:'Deep sleep',tag:ST,why:'Pink noise timed to slow brain waves deepened sleep and doubled next-day word recall (Ngo, 2013). This plays that sound with a delta beat, slow breath and a screen dimmed to deep red, the light that least holds back melatonin.',
  st:[[4,136.1,[6,3],'binaural',{breath:1,dim:.18,layers:{pink:.35},text:'Lie down.\nEyes closed.'}],[4,136.1,[3,1.5],'binaural',{dim:.08,layers:{pink:.45},text:'Sinking.'}],[4,111,[1.5,.8],'binaural',{dim:.03,layers:{pink:.5,bw1:.2},text:'Sleep.'}]]},
 {n:'Calm',tag:ST,why:'Breathing six times a minute is the best supported way to quiet the body: it makes the heart rhythm swing its widest. Alpha beat beneath, and a heartbeat at a resting sixty.',
  st:[[4,396,10,'binaural',{breath:1,layers:{heartbeat:.3},text:'Breathe with the ring.'}],[4,432,[10,8],'binaural',{breath:1,layers:{heartbeat:.3},text:'Longer out than in.'}],[4,528,[8,6],'binaural',{breath:1,text:'Nothing to do.'}]]},
 {n:'Focus',tag:ST,why:'Sound and light at 40 Hz drove matching brain rhythms in MIT trials. This plays a 40 Hz beat with a little white noise under it.',
  st:[[3,432,14,'isochronic',{text:'Settle on one task.'}],[3,528,18,'isochronic',{text:'Narrow.'}],[6,136.1,40,'isochronic',{tones:[40],layers:{white:.12},text:'Hold.'}]]},
 {n:'Vibro, 40 Hz',tag:ST,why:'Low-frequency sound felt through the body. Women with fibromyalgia reported large gains from 40 Hz sessions. Needs a subwoofer, a transducer cushion or strong headphones.',
  st:[[4,80,[10,6],'monaural',{tones:[40],breath:1,text:'Feel it in the chest.'}],[8,80,6,'monaural',{tones:[40,52],breath:1,text:'Let it move through.'}]]},
 {n:'Teeth',why:'The tones given for teeth and jaw, on the pain induction.',
  st:[[4,285,3,'binaural',{tones:[285],breath:1,text:'Unclench the jaw.'}],[4,528,6,'binaural',{tones:[528],breath:1,text:'Tongue off the roof\nof the mouth.'}],[4,174,2,'binaural',{tones:[174],breath:1,text:'Cool. Distant.'}]]},
 {n:'Pineal',why:'The tones the old books give the gland they call the third eye. The screen goes near black.',
  st:[[4,136.1,6.3,'binaural',{tones:[936],dim:.1,vm:4,text:'Close your eyes.\nLet the room go dark.'}],[4,136.1,4,'binaural',{tones:[963],dim:.04,vm:4,text:'Attention between\nthe eyebrows.'}],[4,136.1,7.83,'binaural',{tones:[852],dim:.02,vm:4,text:'Stay in the dark.'}]]},
 {n:'Headache',why:'The tones given for the head. Tension eases with relaxation and slow breathing, which is what the alpha beat and breath ring are for.',
  st:[[4,174,10,'binaural',{tones:[174],breath:1,dim:.15,text:'Soften the forehead.'}],[4,285,8,'binaural',{tones:[285],breath:1,dim:.1,text:'Soften behind the eyes.'}],[4,432,6,'binaural',{tones:[432],breath:1,dim:.08,text:'Let the scalp loosen.'}]]},
 {n:'Cramps',why:'The tones given for cramps, over slow breath. Add heat.',
  st:[[4,174,2,'binaural',{tones:[174],breath:1,text:'Breathe low,\ninto the belly.'}],[4,285,5,'binaural',{tones:[285],breath:1,text:'Let it unknot.'}],[4,396,9,'binaural',{tones:[396],breath:1,text:'Warmth spreading.'}]]},
 {n:'Body aches',why:'The tones given for the aching body, on the pain induction above.',
  st:[[4,174,2,'binaural',{tones:[174],breath:1,text:'Heavy limbs.'}],[4,285,3,'binaural',{tones:[285],breath:1,text:'Each part lets go.'}],[4,528,6,'binaural',{tones:[528],breath:1,text:'Warm and loose.'}]]},
 {n:'Arthritis',why:'The tones given for the joints, held low and slow so they are felt as much as heard.',
  st:[[4,174,1.5,'binaural',{tones:[174],breath:1,text:'Rest the joints.'}],[4,285,4,'binaural',{tones:[285],breath:1,text:'Warmth in the hands.'}],[4,136.1,7.83,'binaural',{tones:[136.1],breath:1,text:'Easy.'}]]},
 {n:'Vision',why:'The tones given for the eyes. This dims the screen and asks you to close them.',
  st:[[4,528,10,'binaural',{tones:[528],dim:.1,text:'Close your eyes.'}],[4,639,12,'binaural',{tones:[639],dim:.06,text:'Let them rest back\nin the head.'}],[4,852,7,'binaural',{tones:[852],dim:.04,text:'Dark and soft.'}]]}
];
const TRANCE=[
 {n:'Fixation',tag:ST,why:'James Braid, 1843: fix the eyes on one bright point until the lids grow heavy. Eye fixation is part of nearly every induction since.',
  st:[[3,136.1,[10,8],'binaural',{vm:1,twist:.25,speed:.2,script:['Look at the centre\nof the glass.','Do not look away.','Let the edges blur.','The lids grow heavy.']}],[5,136.1,[8,5],'binaural',{vm:1,twist:.4,speed:.15,breath:1,script:['Heavier.','You could close them.','Let them close.','Deeper with each breath.']}],[2,136.1,[5,9],'binaural',{script:['Rising.','Eyes open.']}]]},
 {n:'Staircase',tag:ST,why:'The countdown deepener: ten steps down, the beat falling with you from alpha to low theta. Counting is the most used deepening method there is.',
  st:[[1,136.1,10,'binaural',{breath:1,text:'Ten steps down.'}],...[10,9,8,7,6,5,4,3,2,1].map((k,i)=>[.8,136.1,+(10-i*.65).toFixed(2),'binaural',{breath:1,text:String(k)}]),[3,136.1,3.5,'binaural',{breath:1,dim:.12,text:'The bottom.\nStay.'}],[1.5,136.1,[3.5,9],'binaural',{text:'Climb back.'}]]},
 {n:'Fractionation',why:'Brought up and dropped again, each drop goes deeper than the last. A stage hypnotist\'s tool since the 1940s.',
  st:[[2,136.1,[10,5],'binaural',{breath:1,text:'Down.'}],[.7,136.1,[5,11],'binaural',{text:'Up. Eyes open.'}],[2,136.1,[11,4.2],'binaural',{breath:1,text:'Down, deeper.'}],[.7,136.1,[4.2,11],'binaural',{text:'Up.'}],[2.5,136.1,[11,3.5],'binaural',{breath:1,dim:.1,text:'Down. Deeper still.'}],[.7,136.1,[3.5,11],'binaural',{text:'Up.'}],[3,136.1,[11,3],'binaural',{breath:1,dim:.06,text:'All the way down.'}],[1.4,136.1,[3,9],'binaural',{text:'Return.'}]]},
 {n:'The pass',why:'Mesmer, Paris, 1780s: slow passes of the hands down the body while the glass armonica played. A royal commission with Franklin and Lavoisier was sent to investigate him. Choose the glass armonica voice.',
  st:[[4,146.8,7.5,'monaural',{breath:1,vm:3,layers:{'e:breath:6':.3},script:['A hand passes\nfrom your crown downward.','Slowly. Again.','Something follows it down.','Again.']}],[6,146.8,[7.5,5],'monaural',{breath:1,vm:3,layers:{'e:breath:6':.3,fifth:.2},script:['Warmth where it passes.','Heavier each time.','Let the crisis come\nor let it not.','Stillness.']}]]},
 {n:'Ganzfeld',tag:ST,why:'A featureless field of light and steady noise. Most people begin to see things within minutes, and EEG shows an active, attentive state, not sleep (Wackermann, 2008). Keep your eyes open and soft.',
  st:[[12,136.1,10,'binaural',{vm:4,vis:1,layers:{pink:.45},script:['Eyes open.\nLook at nothing.','Let the field fill\nyour whole sight.','Whatever appears,\nlet it.','Do not chase it.']}]]},
 {n:'Gateway',why:'The Monroe Institute\'s first state, "mind awake, body asleep": a theta beat under pink noise with a resonant hum on the out-breath. A US Army report assessed the method in 1983 and was declassified in 2003.',
  st:[[3,100,[8,4],'binaural',{breath:1,layers:{pink:.3},script:['Put your worries\nin a box. Close it.','Hum on the out-breath.','Feel it in the skull.']}],[9,100,4,'binaural',{layers:{pink:.35},dim:.08,script:['Body asleep.','Mind awake.','Stay at the edge.','Drift, but do not fall.']}]]},
 {n:'Monotony',tag:ST,why:'One tone, one noise, nothing changing. Hebb\'s McGill experiments in the 1950s found that unchanging input raised suggestibility and brought on visions.',
  st:[[15,110,6,'monaural',{vm:4,vis:.4,speed:.05,layers:{brown:.4},script:['Nothing will change.','Wait.','Still nothing.','Notice what the mind\nmakes on its own.']}]]},
 {n:'Confusion',why:'Milton Erickson\'s method: overload the watching mind until it lets go. Here a tone rises forever while another falls, then everything stops.',
  st:[[4,136.1,[12,7],'binaural',{vm:2,twist:.5,speed:.7,layers:{shepard:.3,'e:underworld:14':.4},script:['Is it rising\nor falling?','Follow both.','You cannot.','Stop trying.']}],[6,136.1,[7,4],'binaural',{breath:1,dim:.1,vm:4,script:['Stillness.','There is nothing\nto follow now.','Rest in it.']}]]}
];
function buildProgs(id,title,intro,list){const el=$('#'+id),keep=el.querySelector('.dclose');
  el.innerHTML=`<h3>${title}</h3>${intro?`<p class="vh">${intro}</p>`:''}<div class="vg" style="margin:8px 0 4px">${[[.5,'short'],[1,'full'],[2,'long']].map(([m,l])=>`<button class="vb pl${m===plen?' on':''}" data-m="${m}">${l}</button>`).join('')}</div>`
    +list.map((p,i)=>{const t=p.st.reduce((a,s)=>a+s[0],0);
      /* the healing programs show only their name and the numbers they play: the beat in hertz, then any held tones */
      if(id==='body'){const bs=[...new Set(p.st.flatMap(s=>Array.isArray(s[2])?s[2]:[s[2]]))],ts=[...new Set(p.st.flatMap(s=>(s[4]&&s[4].tones)||[]))];
        return `<div class="prow"><div><b>${p.n}</b> <span class="vh">${bs.join(' → ')} Hz${ts.length?' · '+ts.join(', ')+' Hz':''} · ${Math.round(t*plen)} min</span></div><button class="vb prun" data-l="${id}" data-i="${i}">begin</button></div>`}
      return `<div class="prow"><div><b>${p.n}</b> <span class="vh">${Math.round(t*plen)} min</span><p>${tg(p.tag)}${p.why}</p></div><button class="vb prun" data-l="${id}" data-i="${i}">begin</button></div>`}).join('');
  el.prepend(keep)}
function buildAllProgs(){buildProgs('body','Body programs','',BODY);
  buildProgs('trance','Extasis','Hypnotic inductions built from how hypnotists actually work. The words appear in the glass; follow them. Headphones, a dark room, alone.',TRANCE)}
['body','trance'].forEach(id=>$('#'+id).addEventListener('click',e=>{const b=e.target.closest('button'),row=e.target.closest('.prow');
  if(row&&(!b||b.classList.contains('prun'))){const pb=row.querySelector('.prun'),i=+pb.dataset.i,L=id==='body'?BODY:TRANCE;if(RUN&&RUN.name===L[i].n&&b)return stopRun();return bodyCard(i,id)}
  if(!b)return;
  if(b.classList.contains('pl')){plen=+b.dataset.m;buildAllProgs()}else if(b.classList.contains('prun'))runProg((b.dataset.l==='body'?BODY:TRANCE)[+b.dataset.i],b)}));
/* the program card: pressing a program opens a small window with its name, the numbers it plays and
   short, full or long; begin starts it. A press outside the window closes only the window, so the body page stays open. */
function bodyCard(i,lid='body'){const L=lid==='body'?BODY:TRANCE,p=L[i];let c=document.querySelector('.pCard');if(!c){c=document.createElement('div');c.className='pCard';c.setAttribute('role','dialog');document.body.appendChild(c);
    c.addEventListener('click',e=>{e.stopPropagation();const x=e.target;if(x===c||x.classList.contains('pcX')){c.remove();return}
      if(x.classList.contains('pcL')){plen=+x.dataset.m;buildAllProgs();bodyCard(+c.dataset.i,c.dataset.l)}
      else if(x.classList.contains('pcGo')){const k=+c.dataset.i,l=c.dataset.l,q=(l==='body'?BODY:TRANCE)[k];c.remove();if(RUN&&RUN.name===q.n){stopRun();return}runProg(q,document.querySelector(`#${l} .prun[data-i="${k}"]`))}})}
  const uniq=a=>[...new Set(a)],cs=uniq(p.st.map(s=>s[1])),bs=uniq(p.st.flatMap(s=>Array.isArray(s[2])?s[2]:[s[2]])),ts=uniq(p.st.flatMap(s=>(s[4]&&s[4].tones)||[])),t=p.st.reduce((a,s)=>a+s[0],0),on=RUN&&RUN.name===p.n;
  c.dataset.i=i;c.dataset.l=lid;c.setAttribute('aria-label',p.n);
  c.innerHTML=`<div class="pcIn"><button class="pcX" aria-label="Close">×</button><h4>${p.n}</h4>
    <p class="pcHz"><span>carrier</span><b>${cs.join(' · ')}</b> Hz</p><p class="pcHz"><span>beat</span><b>${(bs.length>5?uniq([bs[0],Math.min(...bs),bs[bs.length-1]]):bs).join(' → ')}</b> Hz</p>${ts.length?`<p class="pcHz"><span>tones</span><b>${ts.join(' · ')}</b> Hz</p>`:''}${lid==='trance'&&p.why?`<p class="pcWhy">${p.why}</p>`:''}
    <div class="vg pcLens">${[[.5,'short'],[1,'full'],[2,'long']].map(([m,l])=>`<button class="vb pcL${m===plen?' on':''}" data-m="${m}">${l} · ${Math.round(t*m)} min</button>`).join('')}</div>
    <button class="vb pcGo${on?' on':''}">${on?'stop':'begin'}</button></div>`}
{const st=document.createElement('style');st.textContent=`
  .pCard{position:fixed;inset:0;z-index:60;display:grid;place-items:center;background:rgba(4,2,8,.45)}
  .pCard .pcIn{position:relative;width:min(390px,92vw);box-sizing:border-box;padding:18px 20px 16px;border-radius:14px;background:rgba(14,8,14,.96);border:1px solid rgba(242,69,92,.45);box-shadow:0 14px 50px rgba(0,0,0,.7);text-align:center;color:#efe7da}
  .pCard h4{margin:0 0 10px;font:600 26px "Grenze Gotisch",serif;color:#fff}
  .pCard .pcHz{margin:3px 0;font:13px var(--body)}.pCard .pcHz span{opacity:.6;margin-right:6px}.pCard .pcHz b{font:500 13px Michroma,sans-serif;letter-spacing:.02em}
  .pCard .pcLens{display:flex;gap:6px;justify-content:center;margin:14px 0 10px}.pCard .pcL{font-size:11px;padding:6px 8px;white-space:nowrap}
  .pCard .pcGo{width:100%;min-height:40px;font-size:13px;letter-spacing:.12em}
  .pCard .pcWhy{margin:10px 0 0;font:12.5px/1.45 var(--body);opacity:.8;text-align:left}
  .pCard .pcX{position:absolute;top:6px;right:8px;background:none;border:0;color:#efe7da;font-size:20px;cursor:pointer;opacity:.7}
  #body .prow,#trance .prow{cursor:pointer}#body .prow:hover,#trance .prow:hover{background:rgba(255,255,255,.04)}`;document.head.appendChild(st)}

/* ================= RITES, carried over from Black Dragon 01 ================= */
const V7=['I','Ē','O','U','E','A','Ō'],ABRA=['ABRACADABRA','ABRACADABR','ABRACADAB','ABRACADA','ABRACAD','ABRACA','ABRAC','ABRA','ABR','AB','A'],SATOR='SATOR\nAREPO\nTENET\nOPERA\nROTAS';
const VOWEL_F={A:[800,1150,2900],E:[400,1700,2600],'Ē':[550,1900,2500],I:[280,2250,2900],O:[450,800,2830],U:[325,700,2530],'Ō':[400,640,2400]};
const VSAY={I:'"ee"','Ē':'"ay"',O:'"o" as in "ought"',U:'"oo"',E:'"eh"',A:'"ah"','Ō':'a long "oh"'};
const RITUALS=[
 {name:'The Twenty-Two Vowels',src:'Gospel of the Egyptians · Nag Hammadi Codex III',line:'The seven vowels, each sung twenty-two times.',
  intent:'In the Gospel of the Egyptians, also called the Holy Book of the Great Invisible Spirit, the seven vowels are written out in full, each repeated twenty-two times, as a hymn to the powers above the archons. It is sung here as a rite of authority over hostile powers.',
  how:['Sit upright in the dark with your spine straight.','Sing each vowel on the tone you hear, one sound per pulse. Let the counter carry you; do not count yourself.','Feel each vowel in a different part of the body, rising from the belly to the crown.'],
  script:'I ×22   Ē ×22   O ×22   U ×22   E ×22   A ×22   Ō ×22',realm:4,vis:6,spiral:.3,beat:7.83,
  steps:[{t:'say',big:'Close the door.\nBreathe.',dur:8,hint:'Settle. The first vowel comes next.'},...V7.map((v,i)=>({t:'v',v,n:22,dur:.95,deg:i,hint:`Sing ${v}: ${VSAY[v]}. One sound per pulse.`})),{t:'say',big:'It is spoken.',dur:6,hint:'Sit in the silence.'}]},
 {name:'The Seven Heavens',src:'Greek Magical Papyri · PGM XIII, the Eighth Book of Moses',line:'One vowel to each direction and sphere.',
  intent:'The Eighth Book of Moses tells the operator to speak a vowel to each direction: east, north, west, south, the earth, the sky and the whole world. Ancient writers matched the seven vowels to the seven planetary spheres.',
  how:['Stand if you can. Turn to each direction as the screen tells you.','Hold each vowel for the whole tone, three times.','Keep your eyes on the centre of the screen between turns.'],
  script:'East: A   North: E   West: Ē   South: I   Earth: O   Sky: U   World: Ō',realm:3,vis:9,spiral:0,beat:10,
  steps:[['A','Face east. Right hand outstretched.'],['E','Face north.'],['Ē','Face west.'],['I','Face south.'],['O','Look down to the earth.'],['U','Look up to the sky.'],['Ō','Hand on your heart. Face the whole world.']].flatMap(([v,d],i)=>[{t:'say',big:d,dur:4,hint:'Turn now.'},{t:'v',v,n:3,dur:3.6,deg:i,hint:`Hold ${v}: ${VSAY[v]}.`}])},
 {name:'The Headless One',src:'Greek Magical Papyri · PGM V 96–172, the Stele of Jeu',line:'The ancient exorcism: every spirit made subject.',
  intent:'Written for driving out daimons, this rite calls on the Headless One who made heaven and earth, then commands that every spirit of the sky, the air, the earth, the underworld, the land and the water be made obedient. The Golden Dawn later adapted it as the Bornless Ritual.',
  how:['Speak the lines aloud with a low, steady voice.','When a name appears, intone it on the tone you hear.','The final command should be spoken as if it is already true.'],
  script:'I call you, the Headless One...\nIAŌ ×7   SABAŌTH ×3\nHear me, and make every spirit subject to me...',realm:7,vis:2,spiral:.5,beat:4,
  steps:[{t:'say',big:'I call you,\nthe Headless One,',dur:5,hint:'Speak aloud.'},{t:'say',big:'who created earth\nand heaven,',dur:5},{t:'say',big:'who created night\nand day,',dur:5},{t:'say',big:'who created light\nand darkness.',dur:6},
   {t:'word',w:'IAŌ',n:7,dur:3,deg:0,hint:'Intone the name: ee-ah-oh.'},{t:'word',w:'SABAŌTH',n:3,dur:3.6,deg:2,hint:'Intone: sa-ba-oath.'},
   {t:'say',big:'Hear me, and make\nevery spirit subject to me,',dur:7,hint:'With authority.'},{t:'say',big:'of the sky and of the air,\nupon the earth and under the earth,\non dry land and in the water,',dur:10},{t:'say',big:'that they may\nobey me.',dur:6},{t:'phat',big:'IAŌ',dur:3}]},
 {name:'The Mithras Liturgy',src:'Greek Magical Papyri · PGM IV 475–829',line:'Breathe in the rays and ascend in silence.',
  intent:'The only surviving ascent ritual of its kind from the ancient world. The initiate draws breath from the sun\'s rays to rise through the air, hisses and pops to pass the guardians, and calls on Silence as the symbol of the living, incorruptible god.',
  how:['Breathe in fully three times as the screen swells.','When told, make a long hiss, then a sharp popping sound with your lips.','Speak the call to Silence slowly.'],
  script:'Breathe ×3\nSilence! Silence! Silence!\nSymbol of the living, incorruptible god, guard me.\nSSSS ×2   P ×2',realm:3,vis:9,spiral:.2,beat:6,
  steps:[{t:'say',big:'Draw in breath\nfrom the rays.',dur:6,hint:'Three times, as much as you can.'},{t:'breath',n:3,dur:8,hint:'Breathe in. Rise.'},{t:'say',big:'Silence!\nSilence!\nSilence!',dur:6,hint:'Speak it.'},
   {t:'say',big:'Symbol of the living,\nincorruptible god.\nGuard me, Silence.',dur:9},{t:'hiss',n:2,dur:4,hint:'A long hiss.'},{t:'pop',n:2,dur:1.6,hint:'A sharp pop with the lips.'},{t:'say',big:'You are lifted.\nLook upward.',dur:9,hint:'Stay with the screen.'}]},
 {name:'Abracadabra',src:'Serenus Sammonicus · Liber Medicinalis, 3rd century',line:'The shrinking word that drives out sickness.',
  intent:'The earliest record of the word: a physician to Roman emperors wrote it as a triangle, one letter shorter on each line, and had it worn to drive out fever. As the word shrinks, the illness shrinks with it.',
  how:['Name, silently, what you want gone.','Chant each line on the tone. Each line loses a letter.','On the final A, let it go completely.'],
  script:ABRA.join('\n'),realm:6,vis:3,spiral:.2,beat:5,
  steps:[{t:'say',big:'Name what\nyou want gone.',dur:6,hint:'Silently.'},...ABRA.map((w,i)=>({t:'word',w,dur:Math.max(1.6,w.length*.42),deg:10-i,hint:i<10?'One letter falls away.':'Let it go.'})),{t:'say',big:'Gone.',dur:5}]},
 {name:'The Sator Square',src:'Pompeii, before AD 79',line:'The palindrome that reads the same four ways.',
  intent:'Scratched into a column at Pompeii and carved across Europe for centuries after, the square reads the same across, down, backward and upward. It was used as a protective charm against fire, fever and harm.',
  how:['Read the square once in silence.','Chant each word on its tone, forward, then backward.','Three rounds.'],
  script:SATOR,realm:0,vis:3,spiral:0,beat:8,
  steps:[{t:'say',big:SATOR,dur:8,hint:'Across, down, backward, up. The same.'},...[0,1,2].flatMap(()=>[...['SATOR','AREPO','TENET','OPERA','ROTAS'],...['ROTAS','OPERA','TENET','AREPO','SATOR']].map((w,i)=>({t:'word',w,dur:2.2,deg:i%5,hint:i<5?'Forward.':'Backward.'}))),{t:'say',big:SATOR,dur:7,hint:'Sealed.'}]},
 {name:'The First Key',src:'Enochian · John Dee and Edward Kelley, 1584',line:'The first call in the angelic tongue.',
  intent:'Received letter by letter through a scrying stone, the forty-eight Keys were Dee\'s calls to the angels in their own language. The First Key opens with God\'s claim of reign over all things.',
  how:['Speak each line in Enochian, slowly, as written.','The English meaning appears beneath it.','Let the tone carry the vowels.'],
  script:'Ol sonf vorsg, goho Iad balt,\nlansh calz vonpho;\nsobra z-ol ror i ta nazpsad,\ngraa ta malprg.',realm:5,vis:11,spiral:0,beat:12,
  steps:[['Ol sonf vorsg,','I reign over you,'],['goho Iad balt,','saith the God of Justice,'],['lansh calz vonpho;','in power exalted above the firmaments of wrath;'],['sobra z-ol ror i ta nazpsad,','in whose hands the sun is as a sword'],['graa ta malprg.','and the moon as a through-thrusting fire.']].map(([w,h],i)=>({t:'word',w,dur:6,deg:i,hint:h})).concat([{t:'say',big:'Zacar, ca, od zamran.',dur:7,hint:'Move, therefore, and show yourselves.'}])},
 {name:'Chöd: The Cut',src:'Tibetan Buddhism · Machig Labdrön, 11th century',line:'Offer everything to the demons, then cut.',
  intent:'In Chöd the practitioner offers their own body to demons and hungry spirits, cutting through fear and the grasping self. The syllable PHAT is the blade.',
  how:['Picture what you fear most in front of you.','On each PHAT, shout it sharply from the belly.','Between rounds, let go of whatever was cut.'],
  script:'PHAT ×7 · Let it be cut · PHAT ×7 · Let it be cut · PHAT ×7',realm:7,vis:7,spiral:.4,beat:3,
  steps:[{t:'say',big:'Offer everything\nyou cling to.',dur:8,hint:'Hold nothing back.'},...[0,1,2].flatMap(r=>[{t:'phat',n:7,dur:1.8,hint:'Shout it. Cut.'},{t:'say',big:'Let it be cut.',dur:5}]),{t:'say',big:'…',dur:8,hint:'Rest in what remains.'}]}
];
const KUJI=['RIN','PYŌ','TŌ','SHA','KAI','JIN','RETSU','ZAI','ZEN'];
const HIFUMI=[['HI FU MI YO I MU NA YA KO TO',10],['MO CHI RO RA NE SHI KI RU',8],['YU I TSU WA NU SO WO TA HA KU ME KA',12],['U O E NI SA RI HE TE',8],['NO MA SU A SE E HO RE KE',9]];
const PISTIS=['AEĒIOUŌ','IAŌ','AŌI','ŌIA','PSINŌTHER','THERNŌPS','NŌPSITHER','ZAGOURĒ','PAGOURĒ','NETHMOMAŌTH','NEPSIOMAŌTH','MARACHACHTHA','THŌBARRABAU','THARNACHACHAN','ZOROKOTHORA','IEOU','SABAŌTH'];
RITUALS.push(
 {name:'The Nine Cuts',src:'Kuji-in · Ge Hong\'s Baopuzi, 4th century; Shugendō',line:'Nine syllables, nine cuts: the grid that seals out harm.',
  intent:'Ge Hong wrote down nine characters to be spoken when entering the mountains, to keep away evil spirits and danger. Japanese mountain ascetics carried them into kuji-kiri: one syllable for each cut of the hand-sword, across and down in turn, until a grid of nine lines seals the space around you.',
  how:['Make the sword hand: index and middle fingers straight, the others folded under the thumb.','Speak each syllable sharply and cut the air the way the line is drawn: across, then down.','Three rounds. The grid is wiped and drawn again each time.'],
  script:'RIN · PYŌ · TŌ · SHA · KAI · JIN · RETSU · ZAI · ZEN',realm:5,vis:13,spiral:0,beat:10,
  steps:[{t:'say',big:'Make the\nsword hand.',dur:6,hint:'Two fingers straight. The rest folded.',clear:1},...[0,1,2].flatMap(r=>[{t:'say',big:r?'Again.':'Cut.',dur:2.5,clear:1},...KUJI.map((w,i)=>({t:'cut',w,ci:i,dur:2.4,deg:i,hint:i%2?'Cut down':'Cut across'}))]),{t:'phat',big:'RIN PYŌ TŌ\nSHA KAI JIN\nRETSU ZAI ZEN',dur:4},{t:'say',big:'Sealed.',dur:6,hint:'Leave the grid standing.'}]},
 {name:'The Immovable One',src:'Shingon Buddhism · the mantra of Fudō Myōō',line:'The wrathful protector who burns away every obstacle.',
  intent:'Fudō Myōō sits in a halo of flame holding a sword to cut through delusion and a rope to bind demons. His mantra is chanted in the goma fire rite while offerings burn. Its words honour the vajras and call on the violent, greatly wrathful one to destroy whatever stands in the way.',
  how:['Sit with your back straight. Picture a wall of fire in front of you.','Chant the short mantra seven times on the tone, then the long mantra three times.','Let the voice come from low in the belly, steady and hard.'],
  script:'Nōmaku sanmanda bazaradan kan ×7\nNōmaku sanmanda bazaradan senda makaroshada sowataya un tarata kanman ×3',realm:7,vis:14,spiral:.2,beat:4,
  steps:[{t:'say',big:'Fire before you.\nBreathe.',dur:7,hint:'See it burning.'},{t:'word',w:'NŌMAKU SANMANDA\nBAZARADAN KAN',n:7,dur:5.2,deg:0,hint:'no-ma-ku san-man-da ba-za-ra-dan kan'},
   {t:'word',w:'NŌMAKU SANMANDA BAZARADAN\nSENDA MAKAROSHADA\nSOWATAYA UN TARATA KANMAN',n:3,dur:11,deg:0,hint:'Long mantra. One vowel per tone.'},{t:'phat',big:'KAN',dur:3},{t:'say',big:'Nothing\nmoves you.',dur:8,hint:'Sit in the fire.'}]},
 {name:'The Hifumi Norito',src:'Shinto · the forty-seven sounds',line:'Every sound of the old tongue, spoken once, to turn misfortune.',
  intent:'A Shinto purification chant of forty-seven syllables, each sound of the old Japanese syllabary used once. The old story says it was first sung to draw the sun goddess Amaterasu out of the cave where she hid, and it is said to turn misfortune into fortune. It closes by shaking the ten sacred treasures.',
  how:['Kneel or sit. Clap twice when the screen tells you.','Chant one syllable on each tone, evenly, like a slow drum.','Three times through, then the closing words.'],
  script:HIFUMI.map(h=>h[0].toLowerCase()).join('\n')+'\nfurube yura yura to furube',realm:1,vis:10,spiral:0,beat:8,
  steps:[{t:'clap',big:'Clap twice.',dur:4,hint:'Two sharp claps.'},...[0,1,2].flatMap(()=>HIFUMI.map(([w,n],i)=>({t:'word',w,dur:n*.62,deg:i,hint:'One syllable per tone.'}))),{t:'word',w:'FURUBE YURA YURA TO FURUBE',dur:6,deg:2,hint:'Shake the treasures.'},{t:'clap',big:'Clap twice.',dur:4},{t:'say',big:'Purified.',dur:6}]},
 {name:'The Saviour\'s Invocation',src:'Pistis Sophia · Askew Codex, 4th century',line:'The secret names called out over the Ocean.',
  intent:'In the Pistis Sophia, the risen Jesus gathers his disciples by the Ocean, turns to the four corners of the world and calls out a chain of vowels and secret names before he opens the mysteries. The book\'s heart is Sophia, Wisdom, who fell from the light and was lifted back up.',
  how:['Turn to each corner of the room as the screen tells you.','Intone IAŌ three times, then each name of the invocation on its tone.','Slowly. Let every name ring out.'],
  script:'IAŌ IAŌ IAŌ\n'+PISTIS.map(w=>w.toLowerCase()).join(' · '),realm:2,vis:8,spiral:.25,beat:6,
  steps:[{t:'say',big:'Turn to the\nfour corners.',dur:8,hint:'East, south, west, north.'},{t:'word',w:'IAŌ',n:3,dur:3.4,deg:0,hint:'ee-ah-oh'},...PISTIS.map((w,i)=>({t:'word',w,dur:Math.max(2.4,[...w].filter(c=>VOWEL_F[c]).length*.7),deg:i%7,hint:i?'':'The seven vowels.'})),{t:'say',big:'The light\ncomes down.',dur:9,hint:'Stay in the stillness.'}]});
/* The six healing sounds: breathe in through the nose, breathe the sound out in a whisper, three times for each organ, in the order of the five elements' generating cycle. */
const SIX=[
 {o:'Lungs',s:'SSSS',e:'Metal · autumn · white',m:'Grief out. Courage in.',h:'Teeth together, lips apart. Breathe out slowly through the teeth.',f:[3600,5200],g:.6,deg:0},
 {o:'Kidneys',s:'CHOOO',e:'Water · winter · deep blue',m:'Fear out. Calm in.',h:'Round the lips as if blowing out a candle.',f:[325,700,2530],deg:2},
 {o:'Liver',s:'SHHHH',e:'Wood · spring · green',m:'Anger out. Kindness in.',h:'Eyes wide open. A long, soft shh.',f:[2300,3400],deg:3},
 {o:'Heart',s:'HAAAW',e:'Fire · summer · red',m:'Hate out. Joy in.',h:'Mouth open. A soft haw from the chest.',f:[800,1150,2900],deg:4},
 {o:'Spleen',s:'WHOOO',e:'Earth · late summer · yellow',m:'Worry out. Openness in.',h:'Lips rounded. The sound comes from the throat.',f:[400,640,2400],deg:1},
 {o:'Triple warmer',s:'HEEEE',e:'The three burners · chest, belly, below',m:'Heat evened from head to feet.',h:'Lie back if you can. Let the hee run down the whole body.',f:[280,2250,2900],deg:7}];
function sixBreath(x,dur){const ctx=A.ctx,t=ctx.currentTime,bus=MB('riteBus'),tin=dur*.36,t1=t+tin,te=t+dur*.95;
  const a=loopN(ctx,NB.pink),af=bq(ctx,'bandpass',450,1),ag=gn(ctx,0);af.frequency.setValueAtTime(450,t);af.frequency.linearRampToValueAtTime(1300,t1);
  ag.gain.setValueAtTime(0,t);ag.gain.linearRampToValueAtTime(.4,t+tin*.8);ag.gain.linearRampToValueAtTime(0,t1+.2);a.connect(af).connect(ag).connect(bus);a.stop(t1+.3);
  const b=loopN(ctx,NB.pink),bg=gn(ctx,0),soft=bq(ctx,'lowpass',x.f.length<3?6000:4200,.5);x.f.forEach((ff,k)=>b.connect(bq(ctx,'bandpass',ff,x.f.length<3?2:8)).connect(gn(ctx,(x.f.length<3?[1,.6]:[1,.5,.16])[k]*(x.f.length<3?1:2.4))).connect(soft));
  const w=.95*(x.g||1);bg.gain.setValueAtTime(0,t1);bg.gain.linearRampToValueAtTime(w,t1+.8);bg.gain.linearRampToValueAtTime(w*.7,te-1.2);bg.gain.linearRampToValueAtTime(0,te);soft.connect(bg).connect(bus);b.stop(te+.1);
  let f=degFreq(x.deg);while(f>260)f/=2;const tg=gn(ctx,0);tg.gain.setValueAtTime(0,t);tg.gain.linearRampToValueAtTime(.06,t1);tg.gain.setValueAtTime(.06,te-1.6);tg.gain.linearRampToValueAtTime(0,te);tg.connect(bus);
  [[f,1],[f*2,.3],[f*1.5,.18]].forEach(([hz,v])=>{const o=ctx.createOscillator();o.frequency.value=hz;o.connect(gn(ctx,v)).connect(tg);o.start(t);o.stop(te+.1)});
  return tin}
RITUALS.push(
 {name:'The Six Healing Sounds',src:'Daoist qigong · Tao Hongjing, about AD 500; the Liu Zi Jue',line:'Six breaths, one for each organ, breathed out as a whispered sound.',
  intent:'Tao Hongjing wrote down six ways of breathing out, each a different sound, to clear heat and sickness from the organs. Later masters gave each sound its organ, element, season and colour, and set them in the order of the generating cycle: metal feeds water, water feeds wood, wood feeds fire, fire feeds earth. The last sound evens the heat of the whole body.',
  how:['Sit with your back straight, hands on your thighs.','Breathe in slowly through the nose as the screen swells.','Breathe the sound out in a whisper, slow and even, until the lungs are empty. Three times for each organ.','Between organs, picture its colour and smile into it.'],
  script:SIX.map(x=>`${x.o}: ${x.s.toLowerCase()} · ${x.e.toLowerCase()}`).join('\n'),realm:3,vis:9,spiral:.15,beat:6,
  steps:[{t:'say',big:'Sit straight.\nHands on your thighs.',dur:8,hint:'Breathe in through the nose, out through the mouth.'},
   ...SIX.flatMap(x=>[{t:'say',big:x.o+'\n'+x.e,dur:7,hint:x.m},{t:'six',x,n:3,dur:12,hint:x.h}]),
   {t:'say',big:'Breathe normally.\nSmile into the body.',dur:9,hint:'Sit in the stillness.'}]});
const MB=n=>{if(!A[n]){A[n]=A.ctx.createGain();A[n].gain.value=MIX[n==='monBus'?'monad':'rites']*2;const sh=A.ctx.createBiquadFilter();sh.type='highshelf';sh.frequency.value=4200;sh.gain.value=-4.5;A[n].connect(sh).connect(A.master)}return A[n]};
function kujiCut(i){const h=i%2===0,k=Math.floor(i/2),ln=document.createElementNS('http://www.w3.org/2000/svg','line'),sc=n=>(n-50)*2.2;
  if(h){const y=sc(30+k*10);ln.setAttribute('x1',sc(26));ln.setAttribute('x2',sc(74));ln.setAttribute('y1',y);ln.setAttribute('y2',y)}else{const x=sc(32+k*12);ln.setAttribute('x1',x);ln.setAttribute('x2',x);ln.setAttribute('y1',sc(24));ln.setAttribute('y2',sc(76))}
  $('#kuji').appendChild(ln)}
function chant(v,f,dur){const ctx=A.ctx,t=ctx.currentTime,out=ctx.createGain(),fm=VOWEL_F[v]||VOWEL_F.A,pre=ctx.createGain();while(f>260)f/=2;
  out.gain.setValueAtTime(0,t);out.gain.linearRampToValueAtTime(.5,t+Math.min(.3,dur*.2));out.gain.setValueAtTime(.5,t+dur*.75);out.gain.linearRampToValueAtTime(0,t+dur*.98);
  [-7,0,6].forEach(d=>{const o=ctx.createOscillator();o.type='sawtooth';o.frequency.value=f;o.detune.value=d;o.connect(pre);o.start(t);o.stop(t+dur)});
  const soft=bq(ctx,'lowpass',3000,.5);fm.forEach((ff,k)=>pre.connect(bq(ctx,'bandpass',ff,7)).connect(gn(ctx,[1,.5,.16][k]*2)).connect(soft));soft.connect(out);out.connect(MB('riteBus'))}
function riteStep(r,i){
  if(RUN!==r)return;const st=r.steps[i];if(!st)return stopRun();const n=st.n||1,ctx=A.ctx;let k=0;
  const one=()=>{if(RUN!==r)return;k++;const cnt=n>1?`${k} of ${n}`:'',hint=st.hint||'',t=ctx.currentTime;
    if(st.clear)$('#kuji').innerHTML='';
    if(st.t==='say')hudSet(st.big,hint,cnt);
    else if(st.t==='v'){hudSet(st.v,hint,cnt);chant(st.v,degFreq(st.deg||0),st.dur*.95);pluck=1}
    else if(st.t==='word'){hudSet(st.w,hint,cnt);const id='R'+i+'_'+k,d=((st.deg||0)%15+15)%15;noteOn(id,d,.8);r.timers.push(setTimeout(()=>noteOff(id,d),st.dur*820))}
    else if(st.t==='breath'){hudSet('Breathe in',hint,cnt);const s=ctx.createBufferSource(),f=bq(ctx,'bandpass',500,1),g=ctx.createGain();s.buffer=NB.pink;f.frequency.linearRampToValueAtTime(1500,t+st.dur*.5);f.frequency.linearRampToValueAtTime(400,t+st.dur);
      g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.6,t+st.dur*.45);g.gain.linearRampToValueAtTime(0,t+st.dur);s.connect(f).connect(g).connect(MB('riteBus'));s.start(t,0,st.dur)}
    else if(st.t==='hiss'){hudSet('SSSS',hint,cnt);const s=ctx.createBufferSource(),g=ctx.createGain();s.buffer=NB.white;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.4,t+.5);g.gain.linearRampToValueAtTime(0,t+st.dur*.9);s.connect(bq(ctx,'highpass',2400)).connect(bq(ctx,'lowpass',6500)).connect(g).connect(MB('riteBus'));s.start(t,0,st.dur)}
    else if(st.t==='pop'){hudSet('P',hint,cnt);blip(ctx,MB('riteBus'),t,800,2,.06,2,0);pluck=1.4}
    else if(st.t==='phat'){hudSet(st.big||'PHAT',hint,cnt);blip(ctx,MB('riteBus'),t,1000,1.2,.16,2.4,0);ping(ctx,MB('riteBus'),t,110,45,.35,1,0,.004);pluck=1.8}
    else if(st.t==='cut'){if(st.ci===0)$('#kuji').innerHTML='';hudSet(st.w,hint,cnt);kujiCut(st.ci);blip(ctx,MB('riteBus'),t,1500,2.5,.12,1.6,0);const id='R'+i+'_'+k,d=((st.deg||0)%15+15)%15;noteOn(id,d,.9);r.timers.push(setTimeout(()=>noteOff(id,d),st.dur*700));pluck=1.5}
    else if(st.t==='six'){hudSet('Breathe in',hint,cnt);const tin=sixBreath(st.x,st.dur);r.timers.push(setTimeout(()=>{if(RUN===r){hudSet(st.x.s,hint,cnt);pluck=1}},tin*1000))}
    else if(st.t==='clap'){hudSet(st.big||'Clap twice.',hint,cnt);[0,.32].forEach(d=>blip(ctx,MB('riteBus'),t+d,1050,1.2,.14,2.1,0));pluck=1.3}
    r.timers.push(setTimeout(k<n?one:()=>riteStep(r,i+1),st.dur*1000))};one()}
function runRite(rt,btn){
  if(!A.ctx)return;if(RUN){const same=RUN.name===rt.name;stopRun(true);if(same)return}
  const r=RUN={kind:'rite',name:rt.name,snap:Object.fromEntries(SNAPK.map(k=>[k,S[k]])),on:[],timers:[],steps:rt.steps};
  S.beat=clamp(rt.beat||6,.5,40);paintDial();applyBeat();if(btn){btn.classList.add('on');btn.textContent='stop'}showHud(true);DR.forEach(d=>$('#'+d).hidden=true);say(rt.name.toLowerCase());riteStep(r,0)}
function buildRites(){const el=$('#rites'),keep=el.querySelector('.dclose');
  el.innerHTML=`<h3>The ritual chamber</h3><p class="vh">Rites from the written record. Choose one, read how it is done, then begin. The instrument sounds the tones and puts the words in the glass.</p>`
    +RITUALS.map((r,i)=>`<div class="prow"><div><b>${r.name}</b><p>${r.src}. ${r.line}</p><details><summary class="vh">how it is done</summary><p>${r.intent}</p><p>${r.how.map((h,k)=>`${k+1}. ${h}`).join('<br>')}</p><p style="white-space:pre-line;font-family:var(--serif);font-style:italic;font-size:16px">${r.script}</p></details></div><button class="vb prun" data-i="${i}">begin</button></div>`).join('');
  el.prepend(keep)}
$('#rites').addEventListener('click',e=>{const b=e.target.closest('.prun');if(b)runRite(RITUALS[+b.dataset.i],b)});

/* ================= THE FORGE: an intention made into a seal on a planet's square ================= */
let FORGED=null;
const dsum=v=>String(v).split('').reduce((a,c)=>a+ +c,0);
function forge(){
  const txt=$('#fIn').value.trim(),all=txt.toUpperCase().normalize('NFD').replace(/[^A-Z]/g,'');if(!all){say('write an intention first, in letters');return}
  const letters=[];for(const ch of all)if(!letters.includes(ch))letters.push(ch);const [pn,n]=KAMEA[MON.i],max=n*n;
  const nums=letters.map(c=>{let v=c.charCodeAt(0)-64;while(v>max)v=dsum(v);return v}),sum=[...all].reduce((s,c)=>s+c.charCodeAt(0)-64,0);let hz=sum;while(hz<110)hz*=2;while(hz>=440)hz/=2;
  const pt=v=>{const [r,c]=MON.path[v-1];return [((c+.5)/n-.5)*176,((r+.5)/n-.5)*176]};FORGED={nums,letters,sum,hz,pn,n,pts:nums.map(pt)};
  $('#seal').setAttribute('points',FORGED.pts.map(p=>p.join(',')).join(' '));$('#monadG').setAttribute('opacity',1);$('#sealDot').setAttribute('cx',FORGED.pts[0][0]);$('#sealDot').setAttribute('cy',FORGED.pts[0][1]);$('#sealDot').setAttribute('opacity',1);
  $('#fRead').innerHTML=`<b>Kept letters</b> ${letters.join(' ')}<br><b>Numbers</b> ${nums.join(' · ')}<br><b>Square of ${pn}</b> ${n} by ${n}, every line adding to ${n*(n*n+1)/2}<br><b>Sum of all letters</b> ${sum}, which folds to a tone of <b>${hz.toFixed(2)} Hz</b>`;
  say(`seal forged on the square of ${pn.toLowerCase()} · ${hz.toFixed(2)} hz`)}
function forgeSound(){if(!FORGED||!A.ctx)return say('forge a seal first');const F=FORGED,ctx=A.ctx;ping(ctx,A.vBus,ctx.currentTime,F.hz,F.hz,F.nums.length*.42+4,.2,0,.4);
  F.nums.forEach((v,j)=>setTimeout(()=>{const d=Math.round((v-1)/(F.n*F.n-1)*14),id='F'+j;noteOn(id,d,.8);setTimeout(()=>noteOff(id,d),700);$('#sealDot').setAttribute('cx',F.pts[j][0]);$('#sealDot').setAttribute('cy',F.pts[j][1])},j*420));say('the seal, sounded')}
function buildForge(){const el=$('#forge'),keep=el.querySelector('.dclose');
  el.innerHTML=`<h3>Fornax</h3><p class="vh">Write an intention. The furnace strikes out repeated letters (Austin Osman Spare's method), turns the rest into numbers, and traces them across the magic square of the planet you choose (Agrippa, 1533). The seal appears in the glass.</p>
  <input id="fIn" type="text" maxlength="80" placeholder="write your intention" aria-label="Intention">
  <h4>Planet</h4><div class="vg">${KAMEA.map(([nm,n],i)=>`<button class="vb fp${i===MON.i?' on':''}" data-i="${i}">${nm.toLowerCase()} ${n}×${n}</button>`).join('')}</div>
  <div class="vg" style="margin-top:14px"><button class="vb" id="fGo">forge</button><button class="vb" id="fSnd">sound it</button><button class="vb" id="fChg">charge it</button></div>
  <p id="fRead" class="note">The arithmetic is exact and shown here once you forge.</p>`;el.prepend(keep)}
$('#forge').addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
  if(b.classList.contains('fp')){setKamea(+b.dataset.i);$$('#forge .fp').forEach((x,i)=>x.classList.toggle('on',i===MON.i));if($('#fIn').value.trim())forge()}
  else if(b.id==='fGo')forge();else if(b.id==='fSnd')forgeSound();else if(b.id==='fChg'){if(!FORGED)return say('forge a seal first');$('#forge').hidden=true;revStart();setTimeout(revStop,9500)}});
$('#forge').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='fIn')forge()});

/* ================= THE MONAD: hold to rev through its five stages ================= */
const STAGES=['monad','dyad','triad','tetrad','decad'];let REV=null;
function revStart(){
  if(REV||!A.ctx||silenced)return;const ctx=A.ctx,t=ctx.currentTime,g=gn(ctx,0),base=hBase();g.gain.setTargetAtTime(.5,t,.3);g.connect(MB('monBus'));g.connect(A.verb);
  const nz=loopN(ctx,NB.pink),bp=bq(ctx,'bandpass',200,4);bp.frequency.setValueAtTime(200,t);bp.frequency.exponentialRampToValueAtTime(2600,t+9);nz.connect(bp).connect(gn(ctx,window.UMBRAJ&&UMBRAJ.mon?.22:.12)).connect(g);/* the whoosh sits lower under the keys, not in the Umbra journey */
  const ris=ctx.createOscillator();ris.type='sawtooth';ris.frequency.setValueAtTime(base/2,t);ris.frequency.exponentialRampToValueAtTime(base*4,t+9);ris.connect(bq(ctx,'lowpass',1200)).connect(gn(ctx,.07)).connect(g);ris.start();
  REV={g,src:[nz,ris],st:-1,t0:performance.now(),base};$('#monad').classList.add('rev');REV.tm=setInterval(revTick,110);revTick()}
function revTick(){
  if(!REV)return;const el=(performance.now()-REV.t0)/1000,st=Math.min(4,Math.floor(el/1.8)),R=Math.min(1,el/9),ctx=A.ctx;window.REVV=R;pluck=Math.max(pluck,.35+R);
  if(st>REV.st){REV.st=st;const r=[1,2,3,4,8][st],o=ctx.createOscillator(),og=gn(ctx,0),b=REV.base;o.frequency.value=b*r;og.gain.setTargetAtTime(.24/(st+1),ctx.currentTime,.4);o.connect(og).connect(REV.g);o.start();REV.src.push(o);
    ping(ctx,A.vBus,ctx.currentTime,b*r*2,b*r*2,st===4?6:2.5,st===4?.22:.12,0,.004);if(st===4)[1,1.5,2,3,4].forEach((q,i)=>ping(ctx,A.vBus,ctx.currentTime+i*.06,b*q*2,b*q*2,5,.08,(i-2)*.35,.004));
    $('#monP').textContent=STAGES[st];say(`monad · ${STAGES[st]} · the number ${[1,2,3,4,10][st]}`)}
  $('#monN').textContent=Math.round(R*100)}
function revStop(){if(!REV)return;const r=REV;REV=null;clearInterval(r.tm);$('#monad').classList.remove('rev');r.g.gain.setTargetAtTime(0,A.ctx.currentTime,.9);setTimeout(()=>{r.src.forEach(s=>{try{s.stop()}catch(_){}});r.g.disconnect()},4500);
  const fade=setInterval(()=>{window.REVV=Math.max(0,(window.REVV||0)-.04);if(!window.REVV)clearInterval(fade)},60);const [nm,n]=KAMEA[MON.i];$('#monP').textContent=nm.toLowerCase();$('#monN').textContent=n*(n*n+1)/2}
monadStart=()=>{MON.held=true;revStart()};monadStop=()=>{MON.held=false;revStop()};

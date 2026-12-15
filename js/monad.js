/* Black Dragon II · monad.js: THE MONAD, one heart for every moving picture.
   A plain script, loaded in the page's head before the main inline script, so it is in place before any picture asks
   for a frame. Every file shares one global scope (see js/README.md).

   ================= THE MONAD =================
   The board has dozens of drawing loops (the glass, the dials, the gems, the sand, the readouts, the films), and each
   one asks the browser for frames on its own with requestAnimationFrame. Left alone they all run as fast as the screen
   refreshes: 60 a second, 120 on some screens, on every phone.

   The Monad takes the place of requestAnimationFrame. Every loop still calls requestAnimationFrame exactly as before,
   but the request goes to the Monad, which keeps one heartbeat and decides when the loops are fed:
     - phones: 30 pictures a second, stepping down to 20 when the drawing work grows heavy, and back up when it eases;
     - computers: at most 60 a second, so a 120 Hz screen does not double the work;
     - MONAD.rest(true) stops every picture (the sound goes on), for sleep, study and screen-off listening;
       MONAD.rest(false) wakes them.
   Sound is never touched: the audio engine runs on its own thread and its own timers.

   Testing it:
     ?monad=off      the board as it was, with no Monad (compare against this; ?diag shows the audio health readout)
     ?fps=24         a fixed pace for the pictures
     MONAD.report()  in the console: the pace now, how long the pictures take per beat, and the heaviest loops by name.

   Loops that already skipped every other frame on phones read MONAD.on and stop doing so while the Monad runs,
   since the Monad sets the phone's pace itself. */
(()=>{
  const Q=new URLSearchParams(location.search);
  const PHONE=matchMedia('(max-width:1000px),(pointer:coarse)').matches;
  if(Q.get('monad')==='off'){window.MONAD={on:false,phone:PHONE,report:()=>'the Monad is off (?monad=off)',rest:()=>{}};return}

  const nativeRAF=window.requestAnimationFrame.bind(window),nativeCancel=window.cancelAnimationFrame.bind(window);
  const fixed=+Q.get('fps')||0;
  const CEIL=fixed||(PHONE?30:60),FLOOR=fixed||(PHONE?20:30);
  /* how much drawing work a beat may cost before the Monad slows the pace, and how light it must be to speed back up */
  const HEAVY=PHONE?14:10,LIGHT=PHONE?7:5;

  let queue=new Map(),running=null,nextId=1,handle=0,last=0,target=CEIL,resting=false;
  let ema=0,heavyFor=0,lightFor=0;
  const st={beats:0,skipped:0,t0:performance.now(),byName:new Map()};

  const schedule=()=>{if(!handle&&!resting&&queue.size)handle=nativeRAF(beat)};
  function beat(now){
    handle=0;
    const interval=1000/target;
    /* not yet time: wait for the next screen refresh (0.85 lets a 60 Hz screen land exactly on 30 and 20) */
    if(last&&now-last<interval*.85){st.skipped++;schedule();return}
    const gap=last?now-last:interval;last=now;
    running=queue;queue=new Map();
    const t0=performance.now();
    for(const [id,fn] of running){
      const a=performance.now();
      try{fn(now)}catch(e){setTimeout(()=>{throw e})}
      const k=fn.name||'(unnamed)',c=performance.now()-a,r=st.byName.get(k);
      if(r){r.ms+=c;r.n++}else st.byName.set(k,{ms:c,n:1});
    }
    running=null;st.beats++;
    adapt(performance.now()-t0,gap);
    schedule();
  }
  /* the pace follows the work: about two seconds of heavy beats step it down, about five seconds of light beats step it up */
  function adapt(cost,gap){
    if(fixed)return;
    ema+=(cost-ema)*.1;
    if(ema>HEAVY){lightFor=0;heavyFor+=gap;if(heavyFor>2000&&target>FLOOR){target=FLOOR;heavyFor=0}}
    else if(ema<LIGHT){heavyFor=0;lightFor+=gap;if(lightFor>5000&&target<CEIL){target=CEIL;lightFor=0}}
    else{heavyFor=0;lightFor=0}
  }

  window.requestAnimationFrame=fn=>{const id=nextId++;queue.set(id,fn);schedule();return id};
  window.cancelAnimationFrame=id=>{if(!queue.delete(id)&&running)running.delete(id);if(!queue.size&&handle){nativeCancel(handle);handle=0}};

  /* a page coming back into view starts the pace fresh, so the first beat is not judged against a long gap */
  document.addEventListener('visibilitychange',()=>{last=0;heavyFor=0;lightFor=0});

  window.MONAD={
    on:true,phone:PHONE,
    get fps(){return target},
    set fps(v){target=Math.max(1,Math.min(120,+v||CEIL))},
    rest(on){resting=!!on;if(resting){if(handle){nativeCancel(handle);handle=0}}else{last=0;schedule()}},
    get resting(){return resting},
    report(){
      const secs=(performance.now()-st.t0)/1000;
      const top=[...st.byName].sort((a,b)=>b[1].ms-a[1].ms).slice(0,12)
        .map(([k,r])=>({loop:k,'ms per second':+(r.ms/secs).toFixed(2),'calls per second':+(r.n/secs).toFixed(1)}));
      console.table(top);
      return {phone:PHONE,pace:target+' per second',ceiling:CEIL,floor:FLOOR,'beats per second':+(st.beats/secs).toFixed(1),
        'refreshes skipped per second':+(st.skipped/secs).toFixed(1),'average work per beat (ms)':+ema.toFixed(2),
        'loops waiting':queue.size,resting};
    },
    reset(){st.beats=0;st.skipped=0;st.t0=performance.now();st.byName.clear()}
  };
})();

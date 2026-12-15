/* Black Dragon II · 00-clock.js: one clock for the parts of the screen that look after themselves.
   A plain script, loaded first; every file shares one global scope (see js/README.md). */

/* ================= THE BOARD'S CLOCK =================
   Many blocks keep a part of the screen in place or in step with the sound: a panel placed under another, a button
   lit while something plays, a dial repainted from its value. Each joins this one clock with EVERY(name, ms, fn)
   instead of starting a timer of its own. Each job keeps its own period; a job that fails is reported once in the
   console and the others go on. EVERY.list() names every job, EVERY.stop(name) stops one.
   Timers that keep sound in time (drums, grooves, the tide, rituals, meters) keep their own. */
(()=>{
  const jobs=[];let clock=0;
  const run=()=>{
    const now=performance.now();
    for(const j of jobs){
      if(now<j.due)continue;
      j.due+=j.ms;if(j.due<now)j.due=now+j.ms;
      try{j.fn()}catch(e){if(!j.failed){j.failed=true;console.error('clock job "'+j.name+'"',e)}}
    }
  };
  window.EVERY=(name,ms,fn)=>{
    jobs.push({name,ms,fn,due:performance.now()+ms});
    if(!clock)clock=setInterval(run,50);
    return name;
  };
  EVERY.list=()=>jobs.map(j=>j.name+' · '+j.ms+' ms');
  EVERY.stop=name=>{const i=jobs.findIndex(j=>j.name===name);if(i>=0)jobs.splice(i,1)};
})();

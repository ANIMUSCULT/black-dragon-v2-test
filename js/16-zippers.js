/* Black Dragon II · 16-zippers.js: the volume slider, drawn for each stone.
   A plain script, loaded after 15-key-dials.js; every file shares one global scope (see js/README.md). */

/* ================= THE ZIPPERS: THE VOLUME SLIDER, DRAWN FOR EACH STONE =================
   Computers only, outside Vigil. ZIPS (at the end of this block) maps each stone to its drawer; a stone without one keeps the plain slider.
   Universe's comes first and the shared machinery (Z, P, the track, the analyser) is built with it.
   Universe, on the Universe stone: A port of THE PEARL's HEY GOD zipper (src/levels/04-hey-god/draw.js, eclZip and eclZipPull): a little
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
  /* OBSESSION'S ZIPPER:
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
  /* OCEAN'S ZIPPER: a night sea. Far swells roll in layers under a low moon; at the pull one swell rises, its back long and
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
  /* AVERNUS'S ZIPPER, AND DREAM'S: a silver cocoon on a branch with the pull; past six tenths a butterfly with shifting blue wings opens out of it and hovers. The louder, the more small blue butterflies fly. */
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
    freeze:eclipseSun,animal:gatorSwim,magnetism:planets,dream:butterfly};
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

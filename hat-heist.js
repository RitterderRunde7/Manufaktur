(() => {
'use strict';
function littleChef(header){
 const mark=header.querySelector('.chef-mark');
 const layer=document.createElement('canvas'), ctx=layer.getContext('2d');
 layer.setAttribute('aria-hidden','true');
 layer.style.cssText='position:absolute;inset:0 auto auto 0;z-index:5;pointer-events:none;background:transparent';
 header.append(layer);
 const pi=Math.PI, {sin,cos,min,max,abs}=Math;
 const ramp=x=>min(1,max(0,x)),smooth=x=>(x=ramp(x),x*x*(3-2*x)),mix=(a,b,f)=>a+(b-a)*f;
 const phase=(x,a,b)=>smooth((x-a)/(b-a)), frac=x=>x-Math.floor(x);
 const point=(x,y)=>({x,y}),lerp=(p,q,k)=>point(mix(p.x,q.x,k),mix(p.y,q.y,k));
 function move(o,x,y,r=0){return point(o.x+x*cos(r)-y*sin(r),o.y+y*cos(r)+x*sin(r))}
 let w,s,base,hatW,hatHem,run,finish,approach,exit,dist,endDist,ratio,offset;
 const original=new Path2D(mark.querySelector('path').getAttribute('d'));
 function measure(){
   mark.style.transform='none';
   const a=header.getBoundingClientRect(),b=mark.getBoundingClientRect();
   const bar=header.querySelector('.bar')?.getBoundingClientRect()||a;
   const top=max(0,bar.top-a.top), bottom=min(a.height,bar.bottom-a.top);
   // The existing drawing has ~84 units of vertical extent (including the cap).
   // Fit that entire drawing in the actual navigation row, not below the header.
   w=a.width;hatW=b.width;s=min(hatW/25,max(.18,(bottom-top-4)/84));
   base=bottom-2;
   hatHem=b.top+b.height*(32.5/36)-a.top;
   offset=b.left+b.width/2-a.left;
   dist=(w-offset)/s+26;endDist=offset/s+53+117;
   const speed=(86+min(34,max(0,w-380)*.044))*(hatW/25)/s;
   approach=dist/speed+.35;exit=endDist/(speed*.92)+.30;
   run=.42+approach;finish=run+4.72+exit;
   ratio=Math.min(8192/w,Math.max(2,Math.min(4,devicePixelRatio*2)));
   layer.width=Math.ceil(w*ratio);layer.height=Math.ceil(a.height*ratio);
   layer.style.width=w+'px';layer.style.height=a.height+'px';
   return finish;
 }
 function state(t){
   const z=t-run, u=z-4.72;
   const easeDist=(v,b)=>v<=0?0:v>=b?v-b/2:v*v*v/(b*b)*(1-v*.5/b);
   let distance=dist*easeDist(min(approach,-z),.7)/(approach-.35)-endDist*easeDist(min(exit,u),.60)/(exit-.30);
   const v=phase(-z,0,.7)+phase(u,0,.60);
   const cycle=-distance/38+.083, beat=cycle*2*pi;
   const wave=phase(z,2.95,3.38)*(1-phase(z,4.19,4.63));
   const walk=phase(z,4.42,4.98);
   const up=phase(z,-.08,.88),
     bend=phase(z,.83,1.30)*(1-phase(z,1.45,2.08)),
     duck=phase(z,1.55,2.05)*(1-phase(z,2.35,2.75)),
     check=phase(z,2.43,2.78)*(1-phase(z,2.78,3.15)),
     breathe=sin(4.1*t);
   const lift=phase(z,1.33,1.98),fit=phase(z,2.08,2.46),reach=phase(z,.49,1.26),letGo=phase(z,2.48,2.95);
   const bob=walk*v*.86*cos(beat*2-.5);
   let hip=point(0,-18.3-.76*v*sin(beat*2+.24)*(1-walk)+3.55*up+.35*breathe-3.1*walk+bob);
   const head=point(-38.5+26*up-2.6*bend+1.6*duck+3.1*wave-2*walk+walk*v*.7*sin(beat),
      -24.9-20*up+3.2*bend+6*duck+v*.62*sin(beat*2-.5)*(1-walk)+.46*breathe-1.6*check-1.1*wave-1.72*walk+.65*bob);
   let angle=.022*sin(beat*2-.8)*v+.08*phase(z,-.53,.39)*(1-phase(z,1.2,1.7))-.105*duck+.085*check+.105*wave-.026*walk;
   const seat=move(head,-3,-12.72,angle), size=mix(hatW/s,22.8,phase(z,1.35,2.10));
   // Before lifting, the unscaled original logo's real hem is the grip point.
   // Preserve the exact logo at handoff; then let it smoothly fit the smaller head.
   let pivot=point(-53,(hatHem-base)/s);
   const grip=phase(z,1.12,1.33),arc=phase(z,1.65,2.20);
   pivot.x+=.8*grip;
   pivot.y+=1.25*grip;
   pivot.x=mix(pivot.x,seat.x,arc)-1.9*sin(lift*pi);
   pivot.y=mix(pivot.y,-58.9,lift);
   pivot.y=mix(pivot.y,seat.y,fit)+.27*sin(pi*phase(z,2.46,2.64));
   const rot=-.085*grip*(1-lift)+.145*sin(pi*arc)+angle*fit;
   if(z<1.12)pivot.x-=distance;
   const origin=point(offset+s*(53+distance),base);
   return {z,t,v,walk,wave,cycle,beat,up,bend,duck,check,hip,head,angle,seat,size,pivot,rot,origin,reach,letGo,lift,fit,distance};
 }
 function draw(c,m){
  const {z,t,v,walk,wave,cycle,beat,up,bend,duck,check,hip,head,angle,size,pivot,rot,reach,letGo,lift,fit,distance}=m;
  c.lineCap=c.lineJoin='round';c.strokeStyle=c.fillStyle='#000';
  function stroke(path,width=1.04,cut=false){
    let p=typeof path==='string'?new Path2D(path):path;
    if(cut){c.save();c.clip(p);c.clearRect(-512,-512,1024,1024);c.restore()}
    c.lineWidth=width;c.stroke(p)
  }
  function oval(x,y,a,b,r=0,line=1.04,cut=true){
   const path=new Path2D();path.ellipse(x,y,a,b,r,0,2*pi);stroke(path,line,cut)
  }
  function local(p,r,draw){c.save();c.translate(p.x,p.y);c.rotate(r);draw();c.restore()}
  function curve(p,cp,q,r){return 'M'+p.x+' '+p.y+'C'+cp.x+' '+cp.y+' '+q.x+' '+q.y+' '+r.x+' '+r.y}
  const path=p=>p.x+' '+p.y;
  // The travelling wave decays at the base of the tail and follows the pelvis.
  let tail=[],lower=[];
  for(let i=0;i<=52;i++){
    let k=i/52;
    let x=9+78*k-3*k*k+1.7*k*sin(t*3-4*k);
    let y=mix(hip.y+4,-4.5,phase(k,0,.45))-(2.3+v*2.6)*sin(k*7.9-3.4*t)*k-10*k**5-1.2*k;
    let radius=1.66*(1-k)**1.15+.04;
    tail.push([x,y-radius]);lower.unshift([x,y+radius]);
  }
  stroke('M'+tail.concat(lower).map(a=>a.join(' ')).join('L')+'Z',.84,true);
  // Foot stance is a linear function of world distance. Toes lift only on return.
  function foot(front,far){
    let f=frac(cycle+(front?.445:0)+(far?.5:0));
    const hold=.615, swing=ramp((f-hold)/(1-hold)), roll=sin(pi*swing);
    let stride=38*(f-hold*.5-smooth(swing));
    let step=point((front?-30:0)+stride,-.8-4.4*roll-(far?1.75:0));
    return {p:step,roll:roll*.38*cos(pi*swing)}
  }
  function backLeg(far){
    let {p,roll}=foot(false,far);
    const thigh=move(hip,far?-4:-1,far?-1:0);
    const hock=move(p,2,-4.8);
    const knee=point(mix(thigh.x,hock.x,.34)-8.8,thigh.y+6);
    let d='M'+path(move(thigh,5,-3))+' Q'+path(move(thigh,10,4))+' '+path(move(hock,0,.4))+' L'+path(move(p,1,0))+' L'+path(move(p,-5,-1))+' Q'+path(move(knee,-3,3))+' '+path(knee)+' Q'+path(move(knee,0,-6))+' '+path(move(thigh,-2,-4));
    stroke(d,1.06,true);
    local(p,roll,()=>{stroke('M2 -4 Q4 -1 1 0 L-8 0 C-11 0 -11 -2 -8.5 -3 Q-6 -4 -2 -4.5',1,true);stroke('M-7 0 Q-7.5 -1.5 -5.7 -2.4 M-4.1 0 Q-4.6 -1.4 -3.2 -1.9',.71)});
  }
  const shoulder=point(mix(-26,-11,up)-3*bend+3*phase(z,2.95,3.38)*(1-phase(z,4.19,4.63)),head.y+8.7);
  function arm(far){
    let {p,roll}=foot(true,far);
    const root=move(shoulder,(far?-3:3)-2*reach*(1-letGo),far?-1:0);
    const swing=(far?-1:1)*walk*v*cos(beat+.85);
    let rest=move(root,(far?-10:-8)+7.1*swing,11+sin(t*4)*.5-2.6*swing*swing);
    let hand=lerp(p,rest,phase(z,.01,.62));
    let gripPos=move(pivot,(far?-10.6:10.6)*size/36,-size*.088,rot);
    let k=reach*(1-letGo);
    hand=lerp(hand,gripPos,k);
    hand.y-=-2.6*sin(pi*reach)+1.85*sin(pi*letGo);hand.x+=sin(pi*letGo)*(far?-9:9);
    const greet=far?0:wave;
    const wag=.42*sin(2*pi*2.15*(z-3.33))+.17;
    const raised=point(19.5+5.4*sin(wag),-39.2-7.3*cos(wag));
    hand=lerp(hand,raised,greet);
    hand.y+=sin(pi*greet)*7;hand.x+=sin(pi*greet)*4;
    const mid=lerp(root,hand,.51);
    let elbow=move(mid,4.4-3*up+(far?-1:1)+(far?-7:11)*lift*k,2.8+3.5*up+4.4*k*(1-lift));
    elbow=lerp(elbow,point(16,-23.9),greet);
    const dx=hand.x-root.x,dy=hand.y-root.y,ln=Math.hypot(dx,dy)||1;
    const normal=point(-dy/ln,dx/ln);
    const a=move(hand,normal.x*2,normal.y*2),b=move(hand,-normal.x*2,-normal.y*2);
    let r=Math.atan2(dy,dx);
    const armPath='M'+path(move(root,0,3.45,r))+' Q'+path(move(elbow,normal.x*4.8,normal.y*4.8))+' '+path(a)+' L'+path(b)+' Q'+path(move(elbow,-normal.x*4.3,-normal.y*4.3))+' '+path(move(root,-1,-3.6,r));
    stroke(armPath,.94,true);
    if(greet>.01){
      local(hand,wag*greet,()=>{
       const f=greet;
       c.scale(.72+.28*f,.72+.28*f);
       stroke('M-2 2.5 Q-4 .5 -5 -2.6 C-5.8 -4.7 -4.2 -5 -3 -3.4 L-2 -2.3 L-2.6 -6.6 C-2.8 -8.7 -.35 -8.9 -.27 -6.7 L0 -4.6 L.15 -7.9 C.25 -10 2.55 -9.7 2.5 -7.4 L2.4 -4.4 L3 -6.4 C3.8 -8.4 5.65 -7.4 5.16 -5.3 Q4.8 .8 2 2.8',.97,true);
       stroke('M-1 -1.6 Q.7 -2.8 2 -.8',.67);
      });return;
    }
    local(hand,mix(roll,far?1.21:1.96,k),()=>{
     stroke('M1.6 -3.2 Q3.4 0 .4 .2 L-5 .2 C-7.8 .2 -8 -2.5 -6 -3.6 Q-5 -5 -1.5 -4.1 Q-.1 -4.5 .8 -3.6',1,true);
     stroke('M-4.9 .1 Q-5.9 -1.4 -4.6 -2.4 M-2.7 .1 Q-3.6 -1.5 -2.6 -2',.69)
    })
  }
  backLeg(true);arm(true);
  let rump=move(hip,12.5,1.7),neck=move(head,9,0);
  let spine=curve(neck,move(neck,13-10*up,-2.5+17*up),move(hip,10-8*up,-28+12*up),rump);
  spine+=' C'+path(move(rump,1,9))+' '+path(move(hip,6,13))+' '+path(move(hip,-2,10.2));
  spine+=' Q'+path(point(-20+4.5*up,-8+up*4))+' '+path(move(shoulder,-4,5))+' L'+path(move(head,-6,9));
  stroke(spine,1.13,true);
  backLeg(false);
  local(head,angle,()=>{
   c.save();c.translate(-8,-11);c.scale(1,1-.93*phase(z,1.71,2.055));c.translate(8,11);
   stroke('M-10 -10 C-16 -21 -5 -24 -1 -15 L1 -9',1.04,true);
   stroke('M-11 -12 Q-12.5 -18 -9 -18.4',.78);c.restore();
   stroke('M9 5 Q15 -7 5 -12 C-3 -17 -11 -13 -14 -7 Q-17 -3 -26 -1 C-29 1 -23 8 -16 8 Q-12 13 -4 11 L.5 9',1.12,true);
   stroke('M-18 7.6 Q-13 8.6 -8 5.1 M-9.2 4.7 Q-7.6 4.8 -7.5 6.3 M-15.5 8 Q-13 12 -10 6.6',.81);
   oval(-25.8,.05,3.55,2.67,-.23,1.13);
   stroke('M-27.4 -.8 Q-27 -1.5 -25.4 -1.4',.74);
   local(point(8.7,-9),.12+.32*fit+.13*duck+.04*sin(beat-.4)*v,()=>{
    stroke('M-4 -1 C-1 -11 11 -12 12 -3 C13 6 3 10 -3 5.4',1.08,true);
    stroke('M-1 -1 C1 -6 8 -8 8.7 -3 Q9.2 1.2 5 2.7 M.2 2.8 Q1 1.3 3.2 1.5',.8)
   });
   const blink=Math.max(phase(z,-.29,-.21)*(1-phase(z,-.21,-.104)),phase(z,2.22,2.31)*(1-phase(z,2.34,2.46)),Math.pow(max(0,cos(2.03*t+.7)),160)*(1-phase(z,2.9,3.1)));
   local(point(-7.3,-5.2),-.25,()=>{
    c.scale(1,1-.91*blink);oval(0,0,3.45,4.65,0,1.01);
    let pupil=point(-.97+1.48*phase(z,2.87,3.26)*(1-phase(z,4.15,4.54)),.45-1.13*phase(z,-.35,.61)*(1-letGo));
    oval(pupil.x,pupil.y,1.65,2.46,0,1.36);
    oval(pupil.x+.42,pupil.y-.68,.51,.7,0,.42);
   });
   stroke('M-10.3 -9.9 Q-8.5 '+(-13.05-.3*check)+' -5 -11.8',.97);
   stroke('M-20 2 Q-12 .5 -4 3.5 M-20 3.6 Q-12 3.2 -5.3 7 M-20 5.2 Q-14 7 -10 13.1 M-24 3 Q-29 4 -33 7 M-24 4 Q-29 7 -30 10',.63);
  });
  local(pivot,rot,()=>{
    c.scale(size/36,size/36);c.translate(-18,-32.5);
    c.clip(original);c.clearRect(-1,-1,38,38)
  });
  arm(false);
 }
 return {measure,remove:()=>layer.remove(),get timing(){return {finish,run,approach,exit}},paint(t){
  let m=state(t);ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,layer.width,layer.height);
  ctx.setTransform(s*ratio,0,0,s*ratio,m.origin.x*ratio,m.origin.y*ratio);
  // The real logo stays inside the original hit target. Transform its lower hem.
  let scale=m.size*s/hatW,x=m.origin.x+m.pivot.x*s-offset,y=m.origin.y+m.pivot.y*s-hatHem;
  mark.style.transformOrigin='50% 90.2777778%';
  mark.style.pointerEvents='none';
  mark.style.transform=t>=finish||m.z<1.12?'none':'translate('+x+'px,'+y+'px) rotate('+m.rot+'rad) scale('+scale+')';
  mark.style.opacity=t>=finish?0:1;
  if(t<finish)draw(ctx,m);
  return m;
 }}
}
// Production: independent chance per contact with increasing odds and a hard daily limit of 200 contacts.
const header=document.getElementById('masthead');
const animationSupported=!!(header?.querySelector('#recipe-sound-toggle .chef-mark')&&window.Path2D);
const HEIST_MAX_CONTACTS=200;
function heistChance(count){
  if(count>=HEIST_MAX_CONTACTS)return 1;
  return .005+.025*Math.max(0,count-100)/99;
}
const HEIST_PROGRESS_KEY='manufaktur:chef-heist-daily-progress';
const HEIST_ERROR_KEY='manufaktur:chef-heist-last-error';
const HEIST_DAY_KEY='manufaktur:chef-heist-last-local-day';
const HEIST_LOCK='manufaktur:chef-heist-daily-reservation';
const reduced=window.matchMedia?.('(prefers-reduced-motion: reduce)');
let lastNativeTouchAt=-Infinity,armed=false,armedDay=null,launched=false,claiming=false,pendingFrame=0,dialogObserver=null;
let goneDay=null;
const supportsPointer='PointerEvent' in window;
const supportsNativeTouch='ontouchstart' in window||(window.navigator?.maxTouchPoints||0)>0;
const observed={touch:0,pointer:0,mouse:0};
const clickOptions={capture:true,passive:true};

// Use local calendar components, not UTC or a rolling 24-hour timer.
function localCalendarDay(){
  const now=new Date();
  return now.getFullYear()+'-'+String(now.getMonth()+1).padStart(2,'0')+'-'+String(now.getDate()).padStart(2,'0');
}
function eligibleToday(){
  try {return window.localStorage.getItem(HEIST_DAY_KEY)!==localCalendarDay();}
  catch {return false;} // A denied storage area cannot guarantee the daily cap.
}
function countTowardHeist(){
  // Persist the running contact count and a successful roll. A winning
  // contact while the header is hidden remains pending even after a reload.
  try{
    const storage=window.localStorage,day=localCalendarDay();
    if(storage.getItem(HEIST_DAY_KEY)===day)return false;
    let progress;
    try{progress=JSON.parse(storage.getItem(HEIST_PROGRESS_KEY)||'null');}catch{}
    if(!progress||progress.day!==day||!Number.isInteger(progress.count)||progress.count<0)progress={day,count:0,won:false};
    // Migrate the previous 40–120 milestone counter without discarding today's contacts.
    const won=progress.won===true;
    const count=Math.min(HEIST_MAX_CONTACTS,progress.count+1);
    progress={day,count,won:won||count>=HEIST_MAX_CONTACTS||Math.random()<heistChance(count)};
    storage.setItem(HEIST_PROGRESS_KEY,JSON.stringify(progress));
    return progress.won;
  }catch{return false;}
}
function reserveToday(){
  // Recheck immediately before the animation starts and write synchronously.
  // The key is shared by same-origin tabs and survives a normal reload.
  try {
    const storage=window.localStorage,day=localCalendarDay();
    if(storage.getItem(HEIST_DAY_KEY)===day)return false;
    storage.setItem(HEIST_DAY_KEY,day);
    return storage.getItem(HEIST_DAY_KEY)===day;
  } catch {return false;} // Fail closed rather than risk repeated daily heists.
}

function isDiagnosticTarget(e){return !!e.target?.closest?.('#heist-version,#heist-auth-dialog,#heist-diagnostics');}
function touchStart(e){
  if(!e.isTrusted||isDiagnosticTarget(e))return;
  lastNativeTouchAt=performance.now();
  // Each new finger contact counts once at touchstart, even if a swipe
  // or scroll follows. Movement or release never generate extra chances.
  const contacts=e.changedTouches?.length||1;
  for(let n=0;n<contacts&&!armed&&!launched;n++)recordTap('touch');
}
function touchFinished(){lastNativeTouchAt=performance.now();}
function pointerDown(e){
  if(!e.isTrusted||isDiagnosticTarget(e)||(supportsNativeTouch&&e.pointerType==='touch'))return;
  // Actual mouse presses and pointer-only touch/pen input, not synthetic clicks.
  if(e.pointerType==='mouse'&&e.button!==0)return;
  if(e.pointerType==='mouse'&&e.sourceCapabilities?.firesTouchEvents)return;
  recordTap(e.pointerType==='mouse'?'mouse':'pointer');
}
function fallbackMouseDown(e){
  if(!e.isTrusted||e.button!==0||isDiagnosticTarget(e)||e.sourceCapabilities?.firesTouchEvents)return;
  if(supportsNativeTouch&&performance.now()-lastNativeTouchAt<800)return;
  recordTap('mouse');
}
function removeClickCounter(){
  document.removeEventListener('pointerdown',pointerDown,true);
  document.removeEventListener('mousedown',fallbackMouseDown,true);
  document.removeEventListener('touchstart',touchStart,true);
  document.removeEventListener('touchend',touchFinished,true);
  document.removeEventListener('touchcancel',touchFinished,true);
}
function recordTap(source){
  observed[source]=(observed[source]||0)+1;
  if(armed||launched||reduced?.matches||!animationSupported)return;
  // A demo does not reserve the day. Keep its missing hat just like a
  // production heist until reload or the next local calendar day.
  if(header.classList.contains('chef-gone')&&goneDay!==localCalendarDay()){
    header.classList.remove('chef-gone');goneDay=null;
    const mark=header.querySelector('.chef-mark');
    mark.style.opacity='';mark.style.transform='';mark.style.pointerEvents='';
  }
  if(!eligibleToday()||!countTowardHeist())return;
  armed=true;armedDay=localCalendarDay();
  removeClickCounter();
  // If the header is off-screen/covered, play once as soon as it is visible.
  window.addEventListener('scroll',queueLaunch,{capture:true,passive:true});
  window.addEventListener('resize',queueLaunch,{passive:true});
  document.addEventListener('visibilitychange',queueLaunch);
  document.addEventListener('click',queueLaunch,true);
  if(window.MutationObserver){
    dialogObserver=new MutationObserver(queueLaunch);
    for(const d of document.querySelectorAll('dialog'))dialogObserver.observe(d,{attributes:true,attributeFilter:['open']});
  }
  queueLaunch();
}
function readyToLaunch(){
  if(document.hidden||reduced?.matches||document.querySelector('dialog[open]'))return false;
  // The actual navigation row must be visible. The standalone iOS safe-area
  // padding in the surrounding header may lie outside the visual viewport.
  const rect=(header.querySelector('.bar')||header).getBoundingClientRect();
  const viewport=window.visualViewport;
  const top=viewport?.offsetTop||0,bottom=top+(viewport?.height||innerHeight);
  return !!rect.width&&rect.top>=top-2&&rect.bottom<=bottom+2;
}
function stopWaiting(){
  window.removeEventListener('scroll',queueLaunch,true);
  window.removeEventListener('resize',queueLaunch);
  document.removeEventListener('visibilitychange',queueLaunch);
  document.removeEventListener('click',queueLaunch,true);
  dialogObserver?.disconnect();
  dialogObserver=null;
}
function claimAndLaunch(){
  if(!armed||launched||!readyToLaunch())return;
  if(armedDay!==localCalendarDay()){
    armed=false;armedDay=null;stopWaiting();attachClickCounter();return;
  }
  // A lucky click can have been waiting behind a dialog while another tab
  // already claimed today. Only the successful reservation may show the rat.
  if(!reserveToday()){
    armed=false;armedDay=null;
    stopWaiting();
    attachClickCounter();
    return;
  }
  launched=true;
  stopWaiting();
  launch(false);
}
function queueLaunch(){
  if(!armed||launched||claiming||pendingFrame)return;
  pendingFrame=requestAnimationFrame(()=>{
    pendingFrame=0;
    if(armedDay!==localCalendarDay()){
      armed=false;armedDay=null;stopWaiting();attachClickCounter();return;
    }
    if(!readyToLaunch())return;
    // Serialize the same-origin reservation across tabs where Web Locks
    // are supported; otherwise retain the immediate localStorage recheck.
    let locks;
    try{locks=window.navigator?.locks;}catch{}
    if(locks?.request){
      claiming=true;
      let entered=false;
      const settled=()=>{claiming=false;if(armed&&!launched&&readyToLaunch())queueLaunch();};
      try{
        Promise.resolve(locks.request(HEIST_LOCK,()=>{
          entered=true;
          claimAndLaunch();
        })).catch(()=>{if(!entered)claimAndLaunch();}).finally(settled);
      }catch{if(!entered)claimAndLaunch();settled();}
    }else claimAndLaunch();
  });
}
function saveAnimationError(error){
  try{window.localStorage.setItem(HEIST_ERROR_KEY,JSON.stringify({day:localCalendarDay(),message:String(error?.message||error).slice(0,180)}));}catch{}
}
function launch(testOnly=false){
  const mark=header.querySelector('.chef-mark'),wasGone=header.classList.contains('chef-gone'),previousGoneDay=goneDay;
  let thief,elapsed=0,previous=null,frame=0,finished=false;
  function cleanUp(error){
    if(finished)return;finished=true;
    if(error)saveAnimationError(error);
    cancelAnimationFrame(frame);
    header.classList.remove('chef-visit');
    thief?.remove();
    window.removeEventListener('resize',resize);
    document.removeEventListener('visibilitychange',wake);
    if(!error||(testOnly&&wasGone)){
      header.classList.add('chef-gone');
      goneDay=error?previousGoneDay:localCalendarDay();
      mark.style.opacity='0';mark.style.transform='';mark.style.pointerEvents='';
    }else{
      header.classList.remove('chef-gone');goneDay=null;
      mark.style.opacity='';mark.style.transform='';mark.style.pointerEvents='';
    }
    armed=false;armedDay=null;launched=false;
    if(animationSupported&&!reduced?.matches)attachClickCounter();
  }
  function resize(){
    try{
      const old=thief.timing;
      thief.measure();
      const next=thief.timing;
      if(old.finish){
        const z=elapsed-old.run;
        elapsed=z<0?elapsed*next.run/old.run:next.run+(z<=4.72?z:4.72+(z-4.72)*next.exit/old.exit);
      }
      thief.paint(elapsed);
    }catch(error){cleanUp(error);}
  }
  function animate(now){
    if(document.hidden||finished)return;
    // Never spend the animation while navigation or a modal hides the
    // mascot. Resume from the same frame when the navigation row reappears.
    if(!testOnly&&!readyToLaunch()){previous=null;frame=requestAnimationFrame(animate);return;}
    try{
      if(previous!==null)elapsed+=Math.min(.075,(now-previous)/1000);
      previous=now;
      thief.paint(elapsed);
      if(elapsed<thief.timing.finish)frame=requestAnimationFrame(animate);
      else cleanUp();
    }catch(error){cleanUp(error);}
  }
  function wake(){
    cancelAnimationFrame(frame);previous=null;
    if(!document.hidden&&!finished)frame=requestAnimationFrame(animate);
  }
  try{
    header.classList.remove('chef-gone');mark.style.opacity='';mark.style.transform='';
    thief=littleChef(header);
    header.classList.add('chef-visit');
    resize();if(finished)return;
    window.addEventListener('resize',resize);
    document.addEventListener('visibilitychange',wake);
    wake();
  }catch(error){cleanUp(error);}
}
function attachClickCounter(){
  if(supportsNativeTouch){
    document.addEventListener('touchstart',touchStart,clickOptions);
    document.addEventListener('touchend',touchFinished,clickOptions);
    document.addEventListener('touchcancel',touchFinished,clickOptions);
  }
  if(supportsPointer)document.addEventListener('pointerdown',pointerDown,clickOptions);
  else document.addEventListener('mousedown',fallbackMouseDown,clickOptions);
}
function setupDiagnostic(){
  const version=document.getElementById('heist-version'),panel=document.getElementById('heist-diagnostics'),output=document.getElementById('heist-diagnostic-output');
  const menu=document.getElementById('global-menu'),auth=document.getElementById('heist-auth-dialog'),form=document.getElementById('heist-password-form'),input=document.getElementById('heist-password'),errorMessage=document.getElementById('heist-password-status');
  if(!version||!panel||!output||!menu||!auth||!form||!input||!errorMessage)return;
  // This is a local visibility gate for the owner, not server authentication.
  // Never publish the passcode as clear text or persist an unlocked session.
  const PIN_HASH='389d8bcec7ea4fb654da9d09ed66910e0c9994c83b75a4dc1f55f2892aad2456';
  let taps=0,last=0,unlocked=false,generation=0;
  function lock(){
    generation++;unlocked=false;taps=0;last=0;
    panel.hidden=true;output.textContent='';input.value='';errorMessage.textContent='';
    if(auth.open)auth.close();
  }
  function positionAuth(){
    if(!auth.open)return;
    const viewport=window.visualViewport;
    const visibleHeight=viewport?.height||window.innerHeight;
    const top=viewport?.offsetTop||0;
    const left=viewport?.offsetLeft||0;
    const visibleWidth=viewport?.width||window.innerWidth;
    auth.style.setProperty('--auth-top',(top+visibleHeight/2)+'px');
    auth.style.setProperty('--auth-left',(left+visibleWidth/2)+'px');
    auth.style.setProperty('--auth-max-height',Math.max(100,visibleHeight-24)+'px');
  }
  window.visualViewport?.addEventListener('resize',positionAuth,{passive:true});
  window.visualViewport?.addEventListener('scroll',positionAuth,{passive:true});
  window.addEventListener('resize',positionAuth,{passive:true});
  async function checkPassword(pin){
    if(!window.crypto?.subtle)return false;
    const bytes=await window.crypto.subtle.digest('SHA-256',new TextEncoder().encode('manufaktur-local-diagnostic-v1:'+pin));
    return Array.from(new Uint8Array(bytes),b=>b.toString(16).padStart(2,'0')).join('')===PIN_HASH;
  }
  function update(){
    if(!unlocked)return;
    let progress=null,already=false,storageOK=false,error=null;
    try{
      const storage=window.localStorage;
      const key='manufaktur:heist-diagnostics-probe';storage.setItem(key,'1');storageOK=storage.getItem(key)==='1';storage.removeItem(key);
      progress=JSON.parse(storage.getItem(HEIST_PROGRESS_KEY)||'null');
      already=storage.getItem(HEIST_DAY_KEY)===localCalendarDay();
      error=JSON.parse(storage.getItem(HEIST_ERROR_KEY)||'null');
    }catch{}
    const daily=progress?.day===localCalendarDay()?progress:null;
    const standalone=window.navigator?.standalone||window.matchMedia?.('(display-mode: standalone)').matches;
    const bar=header?.querySelector('.bar')?.getBoundingClientRect();
    output.textContent=[
      version.textContent.trim().replace(/^Version\s*/,'Version: '),
      'Modus: '+(standalone?'Installierte Web-App':'Browser'),
      'Speicher: '+(storageOK?'OK':'blockiert'),
      'Bewegung reduzieren: '+(reduced?.matches?'AN':'AUS'),
      'Animation unterstützt: '+(animationSupported?'Ja':'Nein'),
      'Heute: '+(already?'Bereits ausgelöst':'Noch nicht ausgelöst'),
      'Tageszähler: '+(daily?daily.count+' / '+HEIST_MAX_CONTACTS:'0 / '+HEIST_MAX_CONTACTS),
      'Chance nächste Aktion: '+(heistChance(Math.min(HEIST_MAX_CONTACTS,(daily?.count||0)+1))*100).toFixed(2)+' %',
      'Zufall bereits getroffen: '+(daily?.won?'Ja':'Nein'),
      'Seit App-Start: Touch '+observed.touch+', Pointer '+observed.pointer+', Maus '+observed.mouse,
      'Wartet auf sichtbare Kopfzeile: '+(armed?'Ja':'Nein'),
      'Kopfzeile: '+(bar?Math.round(bar.top)+' bis '+Math.round(bar.bottom)+' px':'nicht gefunden'),
      'Letzter Animationsfehler: '+(error?error.message:'keiner')
    ].join('\n');
  }
  version.addEventListener('click',()=>{
    const now=performance.now();if(now-last>1200)taps=0;last=now;
    if(++taps<5)return;
    const wasOpen=unlocked||auth.open;
    lock();if(wasOpen)return;
    auth.showModal();positionAuth();input.focus({preventScroll:true});
  });
  form.addEventListener('submit',async e=>{
    e.preventDefault();
    const pin=input.value,attempt=++generation;input.value='';
    let valid=false;try{valid=await checkPassword(pin);}catch{}
    if(attempt!==generation||!auth.open||!menu.open)return;
    if(!valid){errorMessage.textContent='Passwort falsch.';input.focus({preventScroll:true});positionAuth();return;}
    unlocked=true;errorMessage.textContent='';input.blur();auth.close();panel.hidden=false;update();
    requestAnimationFrame(()=>{if(unlocked&&menu.open)panel.scrollIntoView({block:'nearest',behavior:'instant'});});
  });
  document.getElementById('heist-password-cancel')?.addEventListener('click',lock);
  auth.addEventListener('close',()=>{if(!auth.open&&!unlocked)lock();});
  menu.addEventListener('close',lock);
  document.addEventListener('visibilitychange',()=>{if(document.hidden)lock();});
  document.getElementById('heist-diagnostic-refresh')?.addEventListener('click',update);
  document.getElementById('heist-diagnostic-test')?.addEventListener('click',()=>{
    if(!unlocked)return;
    if(!animationSupported||launched){update();return;}
    document.getElementById('global-menu')?.close();
    window.scrollTo({top:0,behavior:'instant'});
    // A manually requested demo must not claim a pending daily win.
    // The stored win remains available for the next ordinary contact.
    if(armed){stopWaiting();armed=false;armedDay=null;}
    removeClickCounter();launched=true;
    requestAnimationFrame(()=>requestAnimationFrame(()=>launch(true)));
  });
}
setupDiagnostic();
if(animationSupported&&!reduced?.matches)attachClickCounter();
})();

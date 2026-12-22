// Slot order is independent of the operator selected on the title screen.
const roster=['重岳','艾雅法拉','塞雷娅'],tones=['#ffcf69','#9be9ff','#8ff2cc']
let squad,slot,relay,touchControls=false
const exitDuration=.18,entryDuration=.15
function initRelay(){
 slot=saria?2:sheep?1:0
 squad=[2635,1743,3400].map((h,i)=>({h,max:h,charge:i===1?[7,2,10]:[0,9,0],uses:0,turn:0,ready:0,buff:0}))
 relay={motion:0,next:1,eliteAt:.8,sequence:0,grunts:0,contact:0,swap:0,dodge:2,recover:0,points:2,refund:0,windowFx:null,freeze:0,shield:0,expiry:0,link:0,chain:0,trail:[],stack:0}
 if(!saria){let {h,max}=p;guardStart();Object.assign(p,{h,max})}
}
function adjacent(dir){
 for(let j=1;j<=2;j++){let i=(slot+dir*j+3)%3;if(squad[i].h>0)return i}
 return slot
}
function swapTo(i){
 Object.assign(squad[slot],{h:p.h,max:p.max,charge,uses,turn,ready:time+cd,awake:p.awakenedAt})
 relay.pick=null;relay.pending=null;slot=i;saria=i===2;sheep=i===1
 names=saria?guardNames:sheep?fireSkills:fists
 let u=squad[i];charge=u.charge;uses=u.uses;turn=u.turn;cd=Math.max(0,u.ready-time);atk=sheep?1.14:1
 Object.assign(p,{h:u.h,max:u.max,action:null,awakenedAt:u.awake})
 guard.strike=null;guard.gait.x=p.x;guard.gait.y=p.y
 relay.swap=time+2;relay.link=0;relay.entry=true;inv=.1
}
function warning(){return raid?raid.cast:relay.cast}
function remain(c){return c.start+c.duration-time}
function hint(text,color=gold){relay.note={text,color,end:time+1.05}}
function impulse(d,duration,away){
 let x=joy?joy.dx:+!!(keys.d||keys.arrowright)-!!(keys.a||keys.arrowleft)
 let y=joy?joy.dy:+!!(keys.s||keys.arrowdown)-!!(keys.w||keys.arrowup)
 let angle=x||y?Math.atan2(y/tilt,x):away
 relay.dash={start:time,duration,d,x:Math.cos(angle),y:Math.sin(angle),done:0}
}
function relayInput(key){
 if(mode!=='run')return
 const r=relay,c=warning(),left=c?remain(c):Infinity,valid=c&&!c.lock&&!c.evaded&&insideCast(c)&&left>0
 if(key==='r'){
  if(saria)return calcify()
  if(uses>=5&&!sheep)return hint('我无 · 自动循环')
  if(charge[2]<(sheep?19:8))return hint('技力不足')
  let e=inReach(sheep?510:232)
  if(!e)return hint('目标不在范围内')
  if(raid?.stun>time||r.dash||r.pose)return hint('动作中')
  if(sheep){volcano=time+4.5;charge[2]=0;saySkill(2);sound('eruption',.39);fx(p,'火山',gold);cd=0}
  else if(!p.action||p.action.beat)beginAttack(e,true)
  else r.ultimate=time+.45
  return
 }
 if(r.dash||time<r.evade||r.pose&&!r.pose.done)return
 if(key==='dodge'){
  r.pending=null
  if(!r.dodge)return hint('闪避恢复中')
  if(r.dodge--===2)r.recover=time+4
  let e=c?.e||E[0],away=e?Math.atan2(p.y-e.y,p.x-e.x):p.face>0?0:pi
  r.arrival=null
  impulse([96,128,84][slot],.18,away);r.evade=time+.30
  sound('wind',.23,1.42)
  if(valid){c.dodgeAt=time;c.leftByDash=false}
  if(valid&&left<=.20001){
   c.evaded=true;evadeWindow(false);squad[slot].buff=time+4
   if(saria&&!guard.field)guard.sp=Math.min(24,guard.sp+1)
   else if(!saria)charge[2]=Math.min(sheep?19:8,charge[2]+1)
   if(r.points<3&&time>=r.refund){r.points++;r.refund=time+5}
   sound('evadeOK',.54);hint('极限闪避  ·  '+Math.round(left*1000)+' ms',ice)
  }
  return
 }
 const support=key===' '
 if(!support&&key!=='swap'&&!['1','2','3'].includes(key))return
 const i=support||key==='swap'?selected():Number(key)-1
 if(!squad[i]||i===slot||squad[i].h<=0)return
 if(support){
  if(!valid||!counterable(c)||!canAssist())return
  if(left>.35001){
   if(left<=.43001)r.pending=c
   return
  }
 }else if(time<r.swap&&time>=r.link)return hint('轮换冷却中')
 r.departure={i:slot,x:p.x,y:p.y,face:p.face,start:r.motion}
 r.arrival=support?null:{start:r.motion,face:p.face}
 swapTo(i);r.ultimate=0;r.pose=null;sound('wind',.19,.94)
 if(!support){hint(roster[i]+'  ·  入场',tones[i]);return}
 r.points--;let a=Math.atan2(c.e.y-p.y,c.e.x-p.x)
 p.face=Math.cos(a)<0?-1:1
 r.pose=c.lock={i,a,x:p.x,y:p.y,start:time,impact:time+left,ms:Math.round(left*1000)}
 cd=Math.max(cd,left+.32)
 if(i===1){
  r.pose.jumpAt=r.motion
  r.entryRipple={age:0,x:p.x,y:p.y}
  r.dash={start:time,duration:leapTime,d:96,x:-Math.cos(a),y:-Math.sin(a),done:0,leap:true}
 }
 hint(['沉肩架拳','后跃留印','举盾迎击'][i],tones[i])
}
function impact(c){
 let l=c.lock;if(!l||l.done)return
 l.done=true
 const {x,y,a,i}=l,r=relay
 if(i!==slot)return
 l.impact=time;r.pose=l;r.burst=l
 l.source=c.e
 if(i===1)l.cast=Math.max(r.motion,l.jumpAt+leapTime)
 l.strike=i===1?l.cast+igniteTime:time+counterBeat
 l.targets=i===1?[]:E.filter(e=>{
  const dx=e.x-x,dy=e.y-y,d=Math.hypot(dx,dy)
  return e.h>0&&d<=(i===0?145:130)+e.r&&
   dx*Math.cos(a)+dy*Math.sin(a)>=d*Math.cos((i?75:60)*pi/180)
 })
 if(i===1){
  evadeWindow(true);evadeChime();hint('回避成功 · 火印已布下',ice)
 }else{
  r.freeze=i===2?.052:.04;shake=i===2?.36:.28;clang()
  hint('招架成功  ·  '+l.ms+' ms',gold)
  if(i===2){r.shield=Math.round(p.max*.1);r.expiry=time+3}
 }
}
// Keep the original contact cone even when the player moves during the lift.
function burstAge(b){return (b.i===1?relay.motion:time)-b.strike}
function counterHit(l){
 if(l.resolved)return
 l.resolved=true
 const {i}=l,r=relay
 if(i!==slot)return
 if(i===1){
  l.targets=E.filter(e=>e.h>0&&Math.hypot(e.x-l.x,e.y-l.y)<=165+e.r)
  sound('eruption',.24,1.14)
 }else sound('slam',.23,i===2?.8:1.14)
 let n=0
 for(const e of l.targets){
  if(e.h<=0||!E.includes(e))continue
  n++;hit(e,[3.2,2.6,2.4*.8*(1+.04*guard.stack)][i],false)
  if(!i&&e===l.source)e.mark=time+2.5
  if((e.i===2||e.elite)&&!(e.broken>time)){
   e.balance=(e.balance||0)+[32,20,28][i]
   if(e.balance>=100){
    e.balance=0;e.broken=time+4;r.link=time+1.2;fx(e,'失衡',ice)
    let fist=slot===0?charge:squad[0].charge,fire=slot===1?charge:squad[1].charge
    fist[2]=Math.min(8,fist[2]+1);fire[2]=Math.min(19,fire[2]+1)
    if(!guard.field)guard.sp=Math.min(24,guard.sp+1)
   }
  }
 }
 hint(['招架反击','回避支援','盾反 +'+r.shield][i]+'  ·  '+l.ms+' ms  ·  '+(n?'命中 '+n:i===1?'火印落空':'格挡成功，反击落空'),tones[i])
}
function relayStep(dt,motionDt=dt){
 let r=relay
 // Advances only during active play, independently of world slowdown.
 r.motion+=motionDt
 if(r.departure&&r.motion-r.departure.start>=exitDuration)r.departure=null
 if(r.arrival&&(r.motion-r.arrival.start>=entryDuration||p.h<=0))r.arrival=null
 if(saria)r.stack+=dt
 if(r.expiry<=time)r.shield=0
 if(r.dodge<2&&time>=r.recover){r.dodge++;r.recover=time+4}
 if(Math.floor(time/7)>Math.floor((time-dt)/7))r.points=Math.min(3,r.points+1)
 if(!sheep){
  const u=squad[1];u.charge=u.charge.map((v,i)=>Math.min([12,6,19][i],v+dt*.5))
  if(shots.length){let base=atk;atk=1.14;relay.projectile=true;resolveShots();relay.projectile=false;atk=base}
 }
 if(!saria){
  if(guard.field){
   if(time>=guard.field.tick){if(inField(p))recover(.02);guard.field.tick++}
   if(time>=guard.field.end)guard.field=null
  }else guard.sp=Math.min(24,guard.sp+.5*dt)
 }
 if(r.dash){
  const m=r.dash
  m.phase=Math.min(1,(m.phase||0)+motionDt/m.duration+1e-12)
  const u=m.phase,v=m.leap?ease(u):1-(1-u)**2
  r.trail.push({x:p.x,y:p.y,t:r.motion,i:slot,face:p.face,leap:m.leap?u:null})
  p.x+=m.x*m.d*(v-m.done);p.y+=m.y*m.d*(v-m.done);m.done=v
  if(u>=1){
   r.dash=null
  }
 }
 r.trail=r.trail.filter(f=>r.motion-f.t<.17).slice(-9)
 if(r.pose&&!r.pose.done&&warning()?.lock!==r.pose){
  r.points=Math.min(3,r.points+1);r.pose=null;hint('敌招中断 · 返还支援点')
 }
 const b=r.burst
 if(b?.i===1&&!b.release&&r.motion>=b.cast+.15){
  b.release={x:p.x,y:p.y*tilt}
  sound('flint',.16)
 }
 if(b&&!b.resolved&&burstAge(b)>=-1e-9)counterHit(b)
 if(r.pose&&r.pose.done&&(r.pose.i===1?r.motion>=r.pose.cast+castTime:time>r.pose.impact+.34+braceTime))r.pose=null
 if(b&&burstAge(b)>.5)r.burst=null
 if(r.pending){
  const queued=r.pending
  if(queued!==warning()||remain(queued)<=.35001){
   r.pending=null
   if(queued===warning()&&queued.e.h>0)relayInput(' ')
  }
 }
 enemyTurn()

}
// Real time controls the visual envelope and steering. The whole encounter,
// including projectiles, cooldowns and wave clocks, shares one simulation clock.
function evadeWindow(assist){
 relay.windowFx={age:0,duration:assist?.32:.36,assist,x:p.x,y:p.y}
}
function relayFrame(dt){
 const r=relay,w=r.windowFx
 if(r.freeze>0){r.freeze-=dt;return}
 if(r.entryRipple&&(r.entryRipple.age+=dt)>=rippleDuration)r.entryRipple=null
 let world=dt
 if(w){
  const part=Math.min(dt,w.duration-w.age)
  const u=(w.age+part*.5)/w.duration
  world-=part*.88*(1-ease((u-.48)/.52))
  w.age+=part
  if(w.age>=w.duration)r.windowFx=null
 }
 step(world,dt)
}
// Support ripples start at entry, independently of the later slow-motion clock.
const rippleDuration=.32
function evadeRing(x,y,u,reach,color,k){
  g.save();g.translate(x,y)
  const radius=56+reach*(1-(1-u)**2)
  g.globalAlpha=k*.16;dot(0,0,radius,color,16)
  g.globalAlpha=k*.68;dot(0,0,radius,color,2)
  for(let i=0;i<30;i++){
   g.rotate(T/30)
   const a=radius-9-i%3*5
   path([[a,0],[a+10,0]],color,2)
  }
  g.restore()
}
function entryRing(x,y,u,reach){
 if(!calmMotion.matches&&u<1)evadeRing(x,y,u,reach,'#ffc67d',1-ease((u-.48)/.52))
}
function evadeScene(){
 const w=relay.windowFx,r=relay.entryRipple
 if(r)entryRing(r.x,r.y*tilt-36,r.age/rippleDuration,Math.hypot(W,H)*.55)
 if(!w)return
 const u=w.age/w.duration,k=(1-ease((u-.48)/.52))*(.65+.35*ease(u*10))
 const reduced=calmMotion.matches
 const color=w.assist?'#ffc67d':'#86faff'
 g.save();g.translate(p.x,p.y*tilt-36)
 const reach=Math.hypot(W,H)*.55
 const shade=g.createRadialGradient(0,0,25,0,0,reach)
 shade.addColorStop(0,'#0f325122');shade.addColorStop(.5,'#10295880');shade.addColorStop(1,'#020925da')
 g.globalAlpha=k*(reduced?.46:1)
 box(-W,-H,2*W,2*H,shade)
 if(!reduced){
  if(!w.assist)evadeRing(w.x-p.x,(w.y-p.y)*tilt,u,reach,color,k)
  // Suspended shards sit outside the player's immediate threat zone.
  for(let i=0;i<54;i++){
   const a=i*2.4,dist=.43+(i*37%57)/100
   g.save();g.translate(Math.cos(a)*W*.54*dist,Math.sin(a)*H*.57*dist)
   g.rotate(a+.21*u);g.globalAlpha=k*(.32+(i%5)*.12)
   facet(0,0,4+(i%7)*2,1+i%3,color)
   if(i%3===0)path([[16,0],[18+76*u,0]],color,1.5)
   g.restore()
  }
 }
 g.restore()
}
const calmMotion=matchMedia('(prefers-reduced-motion: reduce)')
// Wind-up follows the remaining attack time. Recoil uses a fixed recovery clock.
function entryBody(i,face,u,slide,clock=time){
 g.save()
 const pulse=Math.sin(pi*u),snap=Math.sin(pi*Math.min(1,u*2))
 if(i===2){
  let pose=slide?[-6,8,-.18,30,52,-.36,.86]:[-6+19*snap,7-5*pulse,-.14+.42*snap,36+30*snap,52+6*snap,-.28+.45*snap,1.1]
  if(!slide)pose=pose.map((v,j)=>v+(shieldNeutral[j]-v)*ease(Math.max(0,(u-.55)/.45)))
  shieldPose(0,0,108,clock,pose,face,null,snap,0)
 }else if(i===1){
  // Keep the boots planted as the upper body tucks and the staff sweeps low.
  g.scale(face,1)
  for(let j=0;j<3;j++)facet((j*22-18)*pulse,-4-j*6,33*pulse,1.8,'#b1ecf7')
  const frame=Math.round(u*15)
  g.drawImage(I[7],frame*96,960,96,96,-88,-174,192,192)
  g.rotate(.18*pulse)
  g.drawImage(I[7],frame*96,768,96,96,-88,-174,192,192)
 }else{
  g.translate(face*(slide?-12*pulse:21*snap),slide?8*pulse:0)
  g.rotate(face*(slide?-.3:.12)*pulse)
  drawAttack(slide?6:5,slide?u*15:5+10*u,face)
 }
 g.restore()
}
// The departing sprite stays in world space. Only the new operator owns p.
function switchBody(i,face,u,out){
 const t=ease(u),drive=out?1-(1-u)**3:1-t,arc=Math.sin(pi*u)
 const reach=(out?[112,94,92]:[42,36,30])[i],x=-face*reach*drive
 const y=(out?-46:22)*drive,lift=arc*(out?[12,31,3]:[5,23,2])[i]
 const color=tones[i]
 g.save()
 g.globalAlpha*=out?1-ease((u-.14)/.86):.55+.45*ease(u*4)
 g.translate(x,y)
 oval(0,0,32,7,'#06101aa6')
 g.save();g.scale(face,1)
 // Small trails follow the feet, below the enemy flash.
 for(let n=0;n<5;n++){
  const d=(out?1:-1)*(14+n*7)*arc
  const h=-lift-(n%3)*7-3
  if(i===1)facet(d,h-26*arc*(n%2),3*arc,6*arc,n%2?'#ff863e':'#ffdb8c')
  else if(i===0)path([[d,h],[d+30*arc*(out?1:-1),h-3],[d,h+3*arc]],color)
  else box(d,h,5*arc,5*arc,color)
 }
 g.restore()
 g.translate(0,-lift)
 if(i===0){
  g.rotate(face*(out?-.19:.23)*arc)
  sprite(17,Math.floor((out?1-u:u)*8),0,6*arc,192,face)
 }else if(i===1){
  g.rotate(face*(out?-.19:.15)*arc)
  ram(5,15*u,0,0,192,face,15*(out?1-u:u))
 }else{
  const brace=[-6,6,-.14,31,51,-.32,.87],weight=out?arc:1-ease((u-.48)/.52)
  const pose=shieldNeutral.map((v,j)=>v+(brace[j]-v)*weight)
  shieldPose(0,0,108,u*exitDuration,pose,face,{weight:arc,phase:out?1-u:u})
 }
 g.restore()
}
function drawDeparture(){
 const f=relay.departure
 if(!f)return
 g.save();g.translate(f.x,f.y*tilt)
 switchBody(f.i,f.face,(relay.motion-f.start)/exitDuration,true)
 g.restore()
}
// Frame 8 catches the blow. Frame 15 joins the existing counter pose.
const braceTime=.14, counterBeat=braceTime+.068
function braceBody(i,face,f){
 if(!i)return drawAttack(7,Math.round(f),face)
 const frames=[[0,shieldNeutral],[8,[1,4,.08,46,49,.03,1.18]],
  [10,[-12,13,-.29,29,56,-.31,1.23]],[13,[5,-2,.22,37,26,.56,1.05]],
  [15,[-6,7,-.14,36,52,-.28,1.1]]]
 const j=frames.findIndex(([at],n)=>n&&at>=f)
 const [a,from]=frames[j-1],[b,to]=frames[j]
 shieldPose(0,0,108,0,from.map((v,k)=>v+(to[k]-v)*ease((f-a)/(b-a))),face)
}
// Match the previous peak level without changing the selected take’s pitch.
function evadeChime(){sound('evadeAssist',1.95)}
function clang(){sound('parryOK',2.2)}
function deflection(face,u){
 if(u<0||u>=1)return
 g.save();g.scale(face,1);g.translate(48,-65)
 g.globalAlpha*=1-u*u
 glow(0,0,70,'#ffb430a0')
 const k=1-ease(u*1.7)
 for(const a of [-.74,.74]){
  g.save();g.rotate(a)
  facet(0,0,66+24*u,7*k,gold);facet(0,0,55+18*u,3*k,white);g.restore()
 }
 for(let j=0;j<2;j++)dot(-73,-39,82+8*j,j?gold:white,3-j,-1.35*u,.87-.77*u)
 for(let j=0;j<16;j++){
  g.save();g.rotate(j*2.4-u*.6)
  facet(11+(66+j*4)*u,0,12*(1-u),2,j%3?gold:white);g.restore()
 }
 dot(0,0,11*(1-u),white);g.restore()
}
function parryRecoil(e){
 const b=relay.burst
 if(!b||b.i===1||b.source!==e)return
 const t=time-b.impact
 if(t<0||t>.38)return
 const lift=ease((t-.035)/.12)*(1-ease((t-.16)/.22))
 const face=Math.cos(b.a)<0?-1:1
 g.translate(face*(20*lift-7*Math.sin(pi*Math.min(1,t/.1))),-30*lift)
 g.rotate(face*.19*lift)
}
function supportReady(i,face,u){
 const k=1-ease(u)
 g.save()
 g.translate(-face*k*(i===2?32:48),k*10)
 if(i===1)entryBody(1,face,0,false)
 else braceBody(i,face,8*u)
 g.restore()
}
// The rune stays where the swap happened, even on a last-frame dodge.
const leapTime=.18, igniteTime=.22, castTime=.34
function leapBody(face,u){
 const arc=4*u*(1-u)
 g.save();g.translate(0,-66*arc)
 for(let j=0;j<12;j++){
  const a=j*T/12+u*2
  facet(78*Math.cos(a),-56+70*Math.sin(a),3*arc,(j%3+2)*3*arc,j%2?'#ff9846':'#fff0af')
 }
 g.rotate(-face*.29*arc)
 ram(9,Math.round(15*u),0,0,192,face,15*u)
 g.restore()
}
function brandCircle(x,y,age){
 g.save();g.translate(x,y);g.scale(1,tilt);g.rotate(age*4)
 const r=65*ease(age/.12)
 for(let j=0;j<6;j++){
  g.rotate(pi/3);dot(0,0,r,'#ffae54',3,.02,.88)
  facet(r,0,4,8,white);path([[r,0],[-r*.5,r*.866]],'#ff6938',2)
 }
 g.restore()
}
function brandBolt(x,y,tx,ty,u,clock){
 const [sx,sy]=staffTips[2][7]
 fireFlight(x+(tx<x?-sx:sx),y+sy,tx,ty-9,19,u,false,true,clock)
}
function brandArt(){
 const b=relay.pose?.i===1?relay.pose:relay.burst
 if(!b||b.i!==1||b.resolved)return
 brandCircle(b.x,b.y*tilt,relay.motion-b.jumpAt)
 if(b.release)brandBolt(b.release.x,b.release.y,b.x,b.y*tilt,
  Math.min(1,(relay.motion-b.cast-.15)/(igniteTime-.15)),relay.motion)
}
function previewBrand(frame){
 const u=Math.min(1,frame/6),x=48-96*ease(u),age=(frame-6)*.044
 g.save();g.scale(.72,.72)
 entryRing(48,-36,frame*.03/rippleDuration,132)
 if(frame<11)brandCircle(48,0,frame*.03)
 g.save();g.translate(x,0)
 if(frame<6)leapBody(1,u)
 else magicPose(2,Math.min(15,Math.round(age/castTime*15)),1,age)
 g.restore()
 if(frame>=10&&frame<11)brandBolt(x,0,48,0,.5,age)
 if(frame>=11)fireImpact(48,0,165,(frame-11)/5,2)
 g.restore()
}
function entryDraw(){
 const f=relay.arrival
 if(f){
  const u=(relay.motion-f.start)/entryDuration
  if(u<1){
   switchBody(slot,f.face,u,false)
   return true
  }
 }

 const r=relay,m=r.pose,d=r.dash
 if(!m&&!d)return false
 if(d?.leap){leapBody(p.face,d.phase||0);return true}
 if(m?.i===1&&!d){
  if(!m.done)magicPose(4,(r.motion*9)%16,p.face,r.motion)
  else magicPose(2,Math.min(15,Math.round(Math.max(0,r.motion-m.cast)/castTime*15)),Math.cos(m.a)<0?-1:1,r.motion)
  return true
 }
 if(m&&!d&&!m.done){
  supportReady(slot,Math.cos(m.a)<0?-1:1,Math.min(1,(time-m.start)/Math.max(.001,m.impact-m.start)))
  return true
 }
 const elapsed=m?time-m.impact-(m.i===1?0:braceTime):0
 if(m&&!d&&elapsed<0){
  braceBody(m.i,Math.cos(m.a)<0?-1:1,8+7*(1+elapsed/braceTime))
  return true
 }
 const u=d?(d.phase||0):Math.max(0,Math.min(1,elapsed/.34))
 entryBody(slot,m?Math.cos(m.a)<0?-1:1:p.face,u,!!d)
 return true
}
function relayArt(){
 const r=relay,c=warning(),b=r.burst
 if(c&&c.kind===1){
  g.save();g.scale(1,tilt);g.translate(c.x,c.y);g.rotate(c.a)
  let k=remain(c)<=.35001&&r.points&&time>=r.swap?gold:'#ff9c68'
  for(let y of [-54,54])box(0,y,c.len,3,k)
  g.restore()
 }
 for(let j=0;j<r.trail.length;j+=3){
  let f=r.trail[j];g.save();g.translate(f.x,f.y*tilt);g.globalAlpha=.29*(1-(r.motion-f.t)/.17)
  if(f.i===1){
   g.globalAlpha*=2
   if(f.leap!=null)spark(0,-38-52*Math.sin(pi*f.leap),7,time)
   else facet(0,-6,24,2,ice)
  }else entryBody(f.i,f.face,.42,true)
  g.restore()
 }
 if(saria&&r.shield){glow(p.x,p.y*tilt-48,90,'#64efd850');dot(p.x,p.y*tilt-48,63,ice,2)}
 if(b&&b.i!==1&&time-b.impact<.21){
  g.save();g.translate(b.x,b.y*tilt)
  deflection(Math.cos(b.a)<0?-1:1,(time-b.impact)/.21);g.restore()
 }
 if(b&&b.resolved)entryBurst(b,Math.max(0,burstAge(b))/.5)
}
function entryBurst(b,u){
 let k=tones[b.i],s=1-(1-u)**3
 g.save();g.translate(b.x,b.y*tilt);g.globalAlpha=1-u
 if(b.i===1){
  fireImpact(0,0,165,u,2)
 }else{
  g.translate(0,-52);g.rotate(Math.atan2(Math.sin(b.a)*tilt,Math.cos(b.a)))
  glow(58,0,110,k+'99')
  for(let j=0;j<3;j++)dot(0,0,45+90*s+j*9,j===1?white:k,6-j,-1.05,1.05)
  g.translate(56,0)
  for(let j=0;j<18;j++){g.rotate(2.4);let d=(50+j*6)*s;path([[d,0],[d+32,2],[d,4]],j%2?white:k)}
 }
 g.restore()
}
// 04 · the star follows the attacker, the two faint arcs follow the player.
function starCue(c,ready){
 const red=!ready
 if(c.cued!==(red?2:1)){
  c.cued=red?2:1
  sound(red?'redCue':'goldCue',red?.46:.53)
 }
 const u=Math.max(0,1-remain(c)/.35),q=Math.sin(pi*Math.min(1,u*2.7)),fade=1-u*u*.6
 const color=red?'#ff2346':'#ffb30a',core=red?'#ffe5d9':'#fffde2'
 g.save()
 g.translate(W/2,H/2+25)
 g.lineCap='round';g.globalAlpha=(.36+.12*q)*fade
 for(const a of [.22,pi-.22])dot(0,-46,85-20*u,red?'#ff6670':'#ffe078',2.7,a-.36,a+.36)
 const e=c.e,dx=e.x-p.x,dy=(e.y-p.y)*tilt
 let x=dx-Math.sign(dx)*(e.elite?12:e.echo?20:30)
 let y=dy-(e.elite?foes[e.i].size*.83:e.echo?91:137)
 if(Math.hypot(x,y+46)<77)y=-128
 g.translate(x,y);g.globalAlpha=fade
 glow(0,0,58+20*q,color+'c9')
 g.shadowColor=color;g.shadowBlur=10
 if(red)g.rotate(pi/4)
 const scale=1+.28*q-.38*u
 g.scale(scale,scale)
 for(let j=0;j<4;j++){
  g.rotate(pi/2)
  path([[-15,0],[-9,-9],[0,-45],[9,-9],[15,0]],color)
  path([[-8,0],[-5,-6],[0,-28],[5,-6],[8,0]],core)
 }
 dot(0,0,7,'white');g.restore()
}

function previewEntry(i,frame,dodge){
 if(i===1&&!dodge)return previewBrand(frame)
 if(!dodge){
  g.save();g.scale(.84,.84)
  if(frame<5)supportReady(i,1,frame/5)
  else if(frame<9)braceBody(i,1,8+(frame-5)*7/4)
  else entryBody(i,1,(frame-9)/6,false,frame/12)
  deflection(1,(frame-5)/5)
  if(frame>=10)entryBurst({x:0,y:0,i,a:0},(frame-10)/6)
  g.restore();return
 }
 const u=Math.min(1,frame/12),offset=[96,128,84][i]
 const from=offset/2
 const x=from-offset*(1-(1-u)**2)
 g.save();g.scale(.84,.84)
 if(offset&&frame>0&&frame<14){
  for(let j=1;j<=3;j++){
   g.save();g.globalAlpha=.22/j;g.translate(x+(from-x)*j/4,0)
   entryBody(i,1,Math.max(0,u-j*.11),true,frame/12);g.restore()
  }
 }
 g.save();g.translate(x,0)
 entryBody(i,1,u,true,frame/12)
 g.restore()
 g.restore()
}

// Damage is shown only after mitigation. The incoming direction is captured on hit.
function damageFeedback(x,y,width){
 const h=relay.damage
 if(!h)return
 const age=time-h.at,u=Math.min(1,age/.58)
 if(u>=1)return
 g.save()
 const alpha=1-ease(u)
 if(h.slot===slot){
  const start=Math.max(0,p.h)/p.max,end=Math.max(start,h.before/p.max)
  box(x+width*start,y,width*(end-start)*(1-ease((u-.23)/.77)),9,'#ffb093')
 }
 g.globalAlpha=alpha
 const edge=g.createRadialGradient(W/2,H*.5,Math.min(W,H)*.26,W/2,H*.5,Math.hypot(W,H)*.5)
 edge.addColorStop(0,'#a8142000');edge.addColorStop(.68,'#a8142018');edge.addColorStop(1,'#eb352695')
 box(0,0,W,H,edge)
 g.translate(W/2,H/2-25)
 g.save();g.rotate(h.dir)
 const radius=81+12*u
 dot(0,0,radius,'#661318',9,-.39,.39)
 dot(0,0,radius,'#ff664f',5,-.39,.39)
 path([[radius+13,0],[radius-1,-8],[radius-1,8]],'#ffebe0')
 g.restore()
 const label=roster[h.slot]+'  −'+h.amount
 const y0=-100-24*u
 box(-74,y0-15,148,30,'#320f18eb');box(-74,y0-15,4,30,'#ff664f')
 txt(label,0,y0,18,'#ffd3bb','center')
 g.restore()
}

// Manual aim changes target priority, never attack speed or movement.
function aimCenter(e){
 const height=e.i===2?(e.echo?82:116):foes[e.i].size*.43
 return [W/2+e.x-p.x,H/2+25+(e.y-p.y)*tilt-height]
}
function pointAim(x,y){
 let best=null,score=Infinity
 for(const e of E){
  if(e.h<=0)continue
  const [cx,cy]=aimCenter(e),r=e.i===2?(e.echo?91:133):Math.max(36,e.r*1.52)
  const d=Math.hypot(x-cx,(y-cy)*.85)
  if(d<=r&&d<score){best=e;score=d}
 }
 relay.focus=best
}
function priority(list){
 const target=relay.focus
 return target&&target.h>0&&list.includes(target)?[target,...list.filter(e=>e!==target)]:list
}
function inReach(range){
 return priority(E).find(e=>e.h>0&&dist(e)<range+e.r)
}
function drawAim(){
 const e=relay.focus
 if(!e||!E.includes(e)||e.h<=0)return
 const [x,y]=aimCenter(e),radius=e.i===2?51:26
 const range=saria?(guard.combo===2?135:110):sheep?(volcano>time?510:356):uses>=5?232:174
 const near=dist(e)<range+e.r
 g.save();g.translate(x,y)
 for(let i=0;i<4;i++){
  g.rotate(pi/2)
  const r=radius+2*Math.sin(time*6)
  const corner=[[r-12,r],[r,r],[r,r-12]]
  path(corner,'#071b26',6);path(corner,near?'#6bfaff':'#c4cdd3',3)
 }
 box(-42,-radius-28,84,21,'#071b26dc')
 txt(near?'锁定':'超出射程',0,-radius-17,14,near?'#6bfaff':white,'center')
 g.restore()
}
function selected(){
 const i=relay.pick
 return squad[i]?.h>0&&i!==slot?i:adjacent(1)
}
function cycleReserve(){
 if(mode!=='run')return
 const other=adjacent(-1)
 relay.pick=selected()===other?adjacent(1):other
}
function canAssist(){
 const r=relay
 return selected()!==slot&&r.points>0&&time>=r.swap&&!r.dash&&!(time<r.evade)
}
function mouseControls(){
 c.oncontextmenu=e=>e.preventDefault()
 c.onauxclick=e=>e.preventDefault()
 c.onwheel=e=>{
  if(mode!=='run'||!e.deltaY||e.ctrlKey)return
  e.preventDefault()
  if(e.timeStamp<(relay.wheelUntil||0))return
  relay.wheelUntil=e.timeStamp+135;cycleReserve()
 }
 c.onpointerdown=e=>{
  unlockAudio()
  const x=e.clientX/S,y=e.clientY/S,mouse=e.pointerType==='mouse'
  touchControls=!mouse
  if(mouse&&e.button!==0){
   e.preventDefault()
   if(mode==='run')relayInput(e.button===2?'dodge':e.button===1?'swap':'')
   return
  }
  const b=buttons.find(b=>x>=b.x&&x<b.x+b.w&&y>=b.y&&y<b.y+b.h)
  if(b){b.fn();return}
  if(mode!=='run')return
  if(mouse){relay.pointer={id:e.pointerId,x,y};pointAim(x,y)}
  else joy={x,y,dx:0,dy:0,id:e.pointerId}
  c.setPointerCapture(e.pointerId)
 }
 c.onpointermove=e=>{
  if(joy?.id===e.pointerId){joy.dx=e.clientX/S-joy.x;joy.dy=e.clientY/S-joy.y}
  if(mode==='run'&&relay.pointer?.id===e.pointerId){
   if(!(e.buttons&1)){relay.pointer=null;return}
   relay.pointer.x=e.clientX/S;relay.pointer.y=e.clientY/S
   pointAim(relay.pointer.x,relay.pointer.y)
  }
 }
 c.onpointerup=c.onpointercancel=c.onlostpointercapture=e=>{
  if(joy?.id===e.pointerId)joy=null
  if(relay?.pointer?.id===e.pointerId)relay.pointer=null
 }
 c.onmouseup=e=>{if(e.button===0&&relay)relay.pointer=null}
 // Mouse chords do not generate another pointerdown while aiming.
 c.onmousedown=e=>{
  if(mode!=='run'||!(e.buttons&1)||e.button===0)return
  if(e.button===2||e.button===1){e.preventDefault();relayInput(e.button===2?'dodge':'swap')}
 }
}

// One active telegraph across the wave, the boss and surviving elites.
const moveNames=['痛吼','黑流突袭','落击','裂地横扫','十字黑潮','震荡重踏']
const counterable=c=>[1,3,5].includes(c.kind)
const eliteStats={
 1:{hp:8200,damage:265,pattern:[1,4],title:'穿刺 · 十字伏击'},
 4:{hp:10400,damage:295,pattern:[3,1],title:'横扫 · 冲撞'},
 6:{hp:12400,damage:320,pattern:[5,2],title:'重踏 · 落击'}
}
function waveStep(){
 const r=relay
 if(time>=r.eliteAt&&E.filter(q=>q.elite).length<4){
  const i=[4,1,6,4,1,4,6][r.sequence++%7],e=add(i)
  Object.assign(e,{elite:true,h:eliteStats[i].hp,max:eliteStats[i].hp,turns:r.sequence%4===0?1:0,ready:time+.35,order:r.sequence})
  r.eliteAt=time+Math.max(1.45,2.25-time*.014)
  if(r.sequence<=3)announce('精英  ·  '+foes[i].name+'  /  '+eliteStats[i].title)
 }
 if(spawn<=0){
  spawn=1.65-time*.008
  if(E.filter(q=>!q.elite).length<7)add([0,3,5,0,3][r.grunts++%5])
 }
}
function advanceElite(e,dt){
 if(warning()?.e===e||e.broken>time||e.windDown>time)return
 const d=dist(e),angle=Math.atan2(e.y-p.y,e.x-p.x)
 // Spread around the player. Only the next attacker closes to striking range.
 const first=nextElite(false)===e,range=first?116:168+e.order%3*14
 const target=e.order*2.4+time*.28
 const heading=angle+Math.sin(target-angle)*dt*(d>290?.22:1.05)
 const step=dt*(inField(e)?.75:1)*(d>265?246:146)
 const radius=Math.max(0,d+Math.max(-step,Math.min(step,range-d)))
 e.x=p.x+radius*Math.cos(heading);e.y=p.y+radius*Math.sin(heading)
}
function nextElite(inReach=true){
 return E.filter(e=>e.elite&&e.h>0&&e.ready<=time&&!(e.broken>time||e.lift>time)&&(!inReach||dist(e)<(e.i===1?225:193)))
 .sort((a,b)=>a.ready-b.ready||a.order-b.order)[0]
}
function prepare(e,kind,forced=false){
 const targeted=kind===2||kind===4
 const duration=(e.elite?[1.35,.74,.9,.79,.98,.84]:[1.38,.9,.88,.94,1.12,1.02])[kind]
 sound('wind',.085,.85)
 return {e,kind,forced,start:time,duration,x:targeted?p.x:e.x,y:targeted?p.y:e.y,
  a:Math.atan2(p.y-e.y,p.x-e.x),len:dist(e)+148}
}
function enemyTurn(){
 const r=raid||relay
 if(r.cast&&((r.cast.e.h<=0&&!r.cast.lock)||r.cast.e.broken>time)){
  r.cast=null;r.next=time+.42
 }
 if(!r.cast&&time>=r.next){
  const elite=nextElite(),leaders=E.filter(e=>e.i===2&&e.h>0&&!(e.broken>time))
  if(elite&&(!leaders.length||r.eliteTurn&&!r.forced)){
   const pattern=eliteStats[elite.i].pattern
   r.cast=prepare(elite,pattern[elite.turns++%pattern.length]);r.eliteTurn=false
  }else if(leaders.length){
   const e=leaders[r.index%leaders.length],forced=r.forced>0
   const kind=forced||dist(e)>235?1:[3,4,1,0,5,2,1,3][r.index%8]
   r.cast=prepare(e,kind,forced);r.index++;r.eliteTurn=true
   if(forced)r.forced--
  }
 }
 const c=r.cast
 if(c?.dodgeAt!=null&&time-c.dodgeAt<=.21&&!insideCast(c))c.leftByDash=true
 if(!c||remain(c)>0)return
 const k=c.kind,elite=c.e.elite,red=!counterable(c)
 if(c.lock)impact(c)
 else if(!c.evaded&&c.dodgeAt!=null&&(time<relay.evade||c.leftByDash&&!insideCast(c))){
  sound('evadeOK',.36,.88);hint('闪避成功',ice)
 }
 else if(!c.evaded&&insideCast(c)&&!(time<relay.evade)&&(inv<=0||red&&relay.entry)){
  hurt(elite?eliteStats[c.e.i].damage:Math.round([505,520,416,480,490,538][k]*(1+.12*r.rage)*(r.end-time<=24?1.25:1)),red,c.e)
  if(!elite&&k===1)r.slow=time+1.8
  if(k===0&&dist(c.e)>245)r.stun=time+.36
 }
 if(k===1&&!c.lock&&!elite){
  c.e.x=c.x+Math.cos(c.a)*c.len;c.e.y=c.y+Math.sin(c.a)*c.len
 }
 if(elite){c.e.windDown=time+.52;c.e.ready=time+1.06}
 if(!c.lock||c.lock.i===1)sound(k===0?'boss':k===1?'wind':'slam',c.lock||c.evaded?.09:.23,k===1?.67:1.23)
 r.trace={...c,start:time};r.cast=null
 r.next=time+(elite?.91:Math.max(.82,1.14-.13*r.rage))
}
function specialShape(c,t,flash){
 const tint=counterable(c)?'#ffd576':'#ff5265'
 g.save();g.translate(c.x,c.y)
 g.globalAlpha=flash?Math.max(0,1-t):1
 if(c.kind===4){
  for(let j=0;j<2;j++){
   box(-245,-39,490,78,tint+'33')
   for(let s of [-1,1])box(-245,39*s-1,490,3,tint)
   box(-245,-39,490*t,4,white);g.rotate(pi/2)
  }
 }else{
  const arc=c.kind===3?pi/3:pi,r=c.kind===3?232:222
  g.rotate(c.a);g.beginPath();g.moveTo(0,0);g.arc(0,0,r,-arc,arc);g.closePath()
  g.fillStyle=tint+'33';g.fill();g.strokeStyle=tint;g.lineWidth=3;g.stroke()
  dot(0,0,Math.max(1,r*t),white,3,-arc,arc)
 }
 g.restore()
}

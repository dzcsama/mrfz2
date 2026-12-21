// CDJ / AVP — all timings use the simulation clock, including the enrage timer.
let raid,practice=false
function rehearsal(){
 start(true);practice=true;time=60;level=3;uses=5;p.awakenedAt=58
 speed=1.4;regen=1;owned=[0,1,2];charge=[3,4,4]
 if(saria){uses=0;p.h=p.max=4000;guard.sp=24}
 if(sheep){charge=[9,4,15];uses=2;p.h=p.max=2343}
 openRaid()
}
function openRaid(){
 E=[];shots=[];p.action=null
 boss=add(2);boss.x=p.x+236;boss.y=p.y+35
 raid={phase:0,end:time+72,next:time+.65,index:0,echoes:[],rage:0,
  cast:null,trace:null,stun:0,slow:0,forced:0,expired:false}
 saySkill(3)
 sound('boss',.31);sound('warning',.24)
}
function raidStage(){
 const r=raid
 if(r.phase===0&&boss.h<=0){
  r.phase=1;r.cast=null;r.trace=null
  for(let i=0;i<12;i++){
   const e=add(0),a=T*i/12,d=310+i%3*67
   e.x=p.x+Math.cos(a)*d;e.y=p.y+Math.sin(a)*d
  }
  sound('warning',.2)
 }else if(r.phase===1&&!E.length){
  r.phase=2;r.next=time+.45;r.index=0;r.summon=time
 }
 if(r.phase===2){
  if(r.echoes.length<3&&time>=r.summon){
   const e=add(2),a=.3+r.echoes.length*T/3
   e.echo=true;e.r=37;e.max=e.h=48000
   e.x=p.x+Math.cos(a)*260;e.y=p.y+Math.sin(a)*260
   r.echoes.push(e);r.summon=time+.85
   sound('seal',.16,1.1)
  }
  for(const e of r.echoes)if(e.h<=0&&!e.gone){
   e.gone=true;r.rage++
   if(r.cast?.e===e)r.cast=null
   for(const q of E)q.h=Math.min(q.max,q.h+3600)
   r.forced++;r.next=time+.35
  }
  if(r.echoes.length===3&&!E.length){mode='win';return}
 }
 if(time>=r.end){r.expired=true;mode='lose'}
}
function insideCast(c){
 const dx=p.x-c.x,dy=p.y-c.y
 if(c.kind===0)return Math.hypot(dx,dy)<94||Math.hypot(dx,dy)>245
 if(c.kind===1)return Math.abs(dx*Math.sin(c.a)-dy*Math.cos(c.a))<=54&&
  Math.abs(dx*Math.cos(c.a)+dy*Math.sin(c.a)-c.len/2)<=c.len/2
 return Math.hypot(dx,dy)<=76
}
function raidStep(dt){
 const r=raid
 if(r.phase===1||!E.length)return
 for(const e of E){
  if(e===r.cast?.e)continue
  if(e.echo)for(const q of E){
   const gap=Math.hypot(e.x-q.x,e.y-q.y)
   if(gap>0&&gap<116){
    const push=Math.min(120*dt,116-gap)/gap
    e.x+=(e.x-q.x)*push;e.y+=(e.y-q.y)*push
   }
  }
  const d=dist(e)||1,v=Math.min(210*dt*(saria&&inField(e)?.9:1),Math.max(0,d-139))
  e.x+=(p.x-e.x)*v/d;e.y+=(p.y-e.y)*v/d
 }
 if(!r.cast&&time>=r.next){
  const e=E[r.index%E.length],d=dist(e)
  const forced=r.forced>0
  const kind=forced||d>285?1:[0,1,2,1,0,2][r.index%6]
  if(forced)r.forced--
  r.index++
  const duration=[1.55,1.08,.86][kind]
  r.cast={e,kind,forced,start:time,duration,x:kind===2?p.x:e.x,y:kind===2?p.y:e.y,
   a:Math.atan2(p.y-e.y,p.x-e.x),len:d+148}
  sound('warning',.16,kind===1?1.23:.92)
 }
 const c=r.cast
 if(!c||time<c.start+c.duration)return
 const hit=insideCast(c),k=c.kind
 if(hit&&inv<=0){
  hurt(Math.round([345,365,265][k]*(1+.18*r.rage)))
  if(k===1)r.slow=time+3
  if(k===0&&dist(c.e)>245)r.stun=time+.46
 }
 if(k===1){
  c.e.x=c.x+Math.cos(c.a)*c.len;c.e.y=c.y+Math.sin(c.a)*c.len
 }
 sound(k===0?'boss':k===1?'wind':'slam',.28,k===1?.67:1.23)
 r.trace={...c,start:time};r.cast=null;r.next=time+(r.forced?.35:1.10-.14*r.rage)
}
function raidFloor(){
 const c=raid.cast||raid.trace
 if(!c)return
 const flash=!raid.cast,t=(time-c.start)/(flash?.38:c.duration)
 if(t>=1)return
 const hot=flash?'#fff3c2':'#ff815d',cool='#8cffd4'
 g.save();g.translate(c.x,c.y)
 g.globalAlpha=flash?1-t:.85+.12*Math.sin(17*time)
 if(c.kind===1){
  g.rotate(c.a)
  box(0,-54,c.len,108,flash?'#140e22ec':'#ff453744')
  box(0,-54,c.len*t,108,flash?'#fff2bb88':'#991f3255')
  for(const s of [-1,1]){
   box(0,54*s-2,c.len,4,hot)
   for(let j=0;j<18;j++){
    const x=(j/18+t*.9)%1*c.len
    box(x,s*(14+(j*17)%32),flash?34:9,4,j%3?hot:'#ffe2ae')
   }
  }
  for(let x=40;x<c.len-24;x+=56)path([[x,-15],[x+14,0],[x,15]],hot,5)
  dot(c.len,0,38,hot,4)
 }else{
  const howl=c.kind===0,r=howl?94:76
  if(howl){
   dot(0,0,169.5,'#52ffb633',151);dot(0,0,245,cool,4)
   for(let j=0;j<24;j++)dot(0,0,231,cool,6,j*T/24,j*T/24+.12)
   dot(0,0,flash?245*t:245-151*t,'#fff9c2',4)
  }
  dot(0,0,r,'#ee443c60');dot(0,0,r,hot,5)
  dot(0,0,r*t,flash?'#fffab9aa':'#ff916c66')
  for(let j=0;j<8;j++){
   g.rotate(pi/4);path([[r+10,-10],[r,0],[r+10,10]],hot,4)
  }
 }
 g.restore()
}
function raidHud(pane){
 const r=raid,c=r.cast,x=W/2,left=Math.max(0,Math.ceil(r.end-time))
 let name='卡德霍，黑流之源',ratio=boss.h/boss.max
 if(r.phase===1){name='猎犬群   ·   剩余 '+E.length;ratio=E.length/12}
 if(r.phase===2){name='痛楚化身   ·   击破 '+r.rage+' / 3';ratio=(E.reduce((v,e)=>v+e.h,0)/48000+3-r.echoes.length)/3}
 const col=left<=12?'#ff7156':'#ffc17d'
 pane(x-202,91,404,46,col)
 txt(name,x-183,112,17,white);txt('湮灭  '+left+' s',x+183,112,16,col,'right')
 box(x-202,132,404*ratio,5,'#ff805e')
 if(c){
  const t=(time-c.start)/c.duration,danger=insideCast(c)
  const hint=['痛吼   /   进入绿色环带',c.forced?'感官共生   /   横移避开黑流':'行于荒原   /   横移避开黑流','黑流落击   /   离开红圈'][c.kind]
  const tint=danger?'#ff896b':'#92f9ce'
  pane(x-168,145,336,37,tint);txt(hint,x-156,163,16,tint)
  txt(danger?'危险':'安全',x+150,163,15,tint,'right')
  box(x-168,180,336*t,3,tint)
 }
 if(r.slow>time||r.stun>time){
  box(16,H-141,158,32,'#201622e6')
  txt(r.stun>time?'震晕':'攻速降低  '+(r.slow-time).toFixed(1)+'s',28,H-125,16,'#ffaf85')
 }

}
function raidBurst(){
 const c=raid.trace
 if(!c)return
 const u=(time-c.start)/.42
 if(u>=1)return
 g.save();g.globalAlpha=1-u;g.translate(c.x,c.y*tilt)
 for(let i=0;i<44;i++){
  const a=i*2.4,d=(c.kind===0?250:83)*Math.sqrt(u)*(.75+.25*Math.sin(i*31))
  const along=c.len*i/44
  const x=c.kind===1?along*Math.cos(c.a)+Math.sin(i)*35:Math.cos(a)*d
  const y=c.kind===1?along*Math.sin(c.a):Math.sin(a)*d
  const lift=(c.kind===0?48:105)*Math.sin(u*pi)*(.5+.45*Math.cos(i*41))
  box(x,y*tilt-lift,6,5+lift*.24,i%3?'#251626':'#ffaa73')
  box(x,y*tilt-lift,6,3,i%2?'#ffe8b4':'#ff7555')
 }
 g.restore()
}

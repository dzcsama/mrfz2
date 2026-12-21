let sheep=false,shots=[],flares=[],chant=0,volcano=0
const fireSkills=['二重咏唱','点燃','火山'],fists=['冲盈','拂尘','我无']
const spells=[['火球','挥杖射出追踪火球'],['二重咏唱','攻速提升 60%，第二次起同时提高攻击力'],['点燃','爆炸溅射，削弱目标 6 秒，最多储存 3 层'],['火山','扩大范围，连续向至多 6 个目标喷发熔岩']].map(([name,desc],i)=>({name,desc,beats:[7]}))
function selectOp(){
 silence();sheep=!sheep;names=sheep?fireSkills:fists
}
function ram(row,frame,x,y,size,dir){
 g.save();g.translate(x,y);g.scale(dir,1)
 g.drawImage(I[7],Math.floor(frame%16)*96,row*96,96,96,-size*44/96,-size*87/96,size,size)
 g.restore()
}
function spark(x,y,r,t){
 glow(x,y,r*3,'#ff501599')
 for(let i=0;i<5;i++){
  const a=i*2.4+t*4
  box(x+Math.cos(a)*r*1.4,y+Math.sin(a)*r*1.3,3,3,'#ffca69')
 }
 for(const [k,col] of [[1,'#c63726'],[.76,'#ff7930'],[.48,'#fff7ac']]){
  const w=k*r
  path([[x-w,y],[x-w*.6,y-w*.8],[x+w*.23,y-1.7*w],[x+w*.36,y-w*.72],[x+w,y],[x+w*.55,y+w*.86],[x-w*.61,y+w*.86]],col)
 }
}
function magicPose(row,frame,dir,t,scale=1){
 g.save();g.scale(dir*scale,scale)
 const z=Math.sin(pi*Math.min(frame,14)/14)**2
 const dx=Math.round(z*[9,0,10,-4,0,0][row])+4
 const x=2*(25+Math.round(z*[5,2,6,8,0,0][row])+dx)
 const y=2*(-66+Math.round(dx*dx/70)-Math.round(z*[5,10,3,11,1,0][row]))
 if(row===1||row===3){
  g.save();g.scale(1,tilt)
  for(let j=0;j<2;j++){
   const r=48+j*13
   dot(0,0,r,'#ffab6080',2)
   for(let k=0;k<6;k++){
    const a=k*T/6+t*(j?1:-1)
    dot(0,0,r,j?'#ff8060':'#ffef9e',4,a,a+.42)
   }
  }
  g.restore()
 }
 ram(row,frame,0,0,192,1)
 spark(x,y,4+(row<4?z*8:0),t)
 g.restore()
 return [x*dir,y]
}
function flameStep(dt){
 for(let i=0;i<3;i++)charge[i]=Math.min([12,6,19][i],charge[i]+dt*(1+regen*.35))
 if(p.action&&time>=p.action.end)p.action=null
 const targets=E.filter(e=>e.h>0&&dist(e)<(volcano>time?510:356)+e.r)
 if(cd<=0&&targets.length&&!(raid?.stun>time)){
  let row=0
  if(charge[2]>=19){volcano=time+4.5;charge[2]=0;row=3}
  else if(charge[0]>=12){chant=time+7;uses++;charge[0]=0;row=1}
  else if(charge[1]>=2){charge[1]-=2;row=2}
  const hot=volcano>time
  if(row){
   fx(p,names[row-1],gold);saySkill(row===3&&R()<.5?3:row-1)
   if(row===3)sound('boss',.23,1.38)
  }
  p.face=targets[0].x>p.x?1:-1
  cd=(hot?.28:.79)/speed/(chant>time?1.6:1)/(raid?.slow>time?.62:1)
  const duration=Math.min(cd,.46),pose=row|| (hot?3:0)
  p.action={row:pose,start:time,end:time+duration,duration,launch:time+duration*7/16,
    targets:hot?[targets[0],...targets.slice(1).map(e=>[R(),e]).sort((a,b)=>a[0]-b[0]).slice(0,5).map(pair=>pair[1])]:targets.slice(0,1),hot,blast:row===2}
 }
 const m=p.action
 if(m&&!m.sent&&time>=m.launch){
  m.sent=true
  const [ox,oy]=[[86,-138],[62,-152],[90,-132],[66,-154]][m.row]
  const power=2.72*(chant>time&&uses>1?1.6:1)*(m.hot?2.3:1)
  m.targets.forEach((e,i)=>shots.push({e,x:p.x+ox*p.face,y:p.y*tilt+oy,start:time,d:.17+dist(e)/1900,hot:m.hot,blast:m.blast&&!i,k:power,arc:m.hot?90+16*(i%3):26}))
  sound(m.blast?'lift':'wind',m.blast?.22:.16,m.hot?1.65:1.26)
 }
 for(const b of shots){
  if(time<b.start+b.d)continue
  let e=b.e
  if(e.h<=0&&!b.blast)continue
  const before=kills
  if(b.blast){
   for(const q of E)if(Math.hypot(q.x-e.x,q.y-e.y)<=144){
    hit(q,b.k*(q===e?3.7:1.85),true);q.mark=time+6
   }
   sound('slam',.24,1.45)
  }else hit(e,b.k,b.hot)
  if(kills>before)defeatCue(kills-before,{row:0,duration:.3})
  flares.push({x:e.x,y:e.y*tilt,t:time,r:b.blast?144:b.hot?56:31})
 }
 shots=shots.filter(b=>time<b.start+b.d)
 flares=flares.filter(b=>time-b.t<.46)
}
function fireArt(){
 if(volcano>time||chant>time){
  g.save();g.translate(p.x,p.y*tilt)
  const hot=volcano>time
  for(let i=0;i<(hot?34:12);i++){
   const q=(time*1.2+i*.618)%1,a=i*2.4+time*.9,r=(hot?106:56)*(1-.56*q)
   g.globalAlpha=Math.sin(pi*q)*.85
   box(Math.cos(a)*r,Math.sin(a)*r*tilt-q*(hot?147:82),4,hot?10:5,i%3?gold:'#ff5333')
  }
  g.restore()
 }
 for(const b of shots){
  const k=(time-b.start)/b.d
  for(let i=7;i>=0;i--){
   const u=Math.max(0,k-i*.032),x=b.x+(b.e.x-b.x)*u,y=b.y+(b.e.y*tilt-32-b.y)*u-b.arc*Math.sin(u*pi)
   if(i)box(x-i*.5,y-i*.5,10-i,10-i,i>4?'#ff442a8c':'#ffb34b')
   else spark(x,y,b.blast?15:b.hot?10:8,time)
  }
 }
 for(const f of flares){
  const u=(time-f.t)/.46
  g.save();g.translate(f.x,f.y);g.globalAlpha=1-u
  g.save();g.scale(1,tilt);dot(0,0,f.r*(1-(1-u)**4),'#ff762d',4)
  glow(0,0,f.r,'#fc4527d9');g.restore()
  for(let j=0;j<(f.r>100?22:7);j++){
   const a=2.4*j,r=f.r*Math.sqrt(u)*(.5+.44*Math.sin(74*j))
   const x=r*Math.cos(a),y=r*tilt*Math.sin(a)-Math.sin(pi*u)*(.5+.4*Math.sin(12*j))*f.r-12
   if(j%3)box(x,y,4,8,j%2?gold:'#ff673f')
   else spark(x,y,(1-u)*11,time)
  }
  g.restore()
 }
}
function casterHUD(y,small,pane){
 const w=small?120:156
 names.forEach((s,i)=>{
  const x=W-12-(3-i)*(w+6),v=charge[i],max=[12,6,19][i],rem=[chant,0,volcano][i]-time
  pane(x,y,w,86,accents[i])
  g.save();g.translate(x+25,y+35);g.scale(.74,.74);icon(0,0,i);g.restore()
  skillText(i,x+48,y+15,small?.78:1,i+1)
  txt(i===1?'蓄能 '+Math.floor(v/2)+'/3':rem>0?'持续 '+Math.ceil(rem)+'s':Math.floor(v)+' / '+max,x+48,y+50,14,white)
  box(x+8,y+70,w-22,5,'#455151');box(x+8,y+70,(w-22)*v/max,5,accents[i])
 })
}

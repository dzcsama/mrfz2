let sheep=false,shots=[],flares=[],chant=0,volcano=0
let nextBurn=0
const fireSkills=['二重咏唱','点燃','火山'],fists=['冲盈','拂尘','我无']
const spells=[['火球','挥杖射出追踪火球'],['二重咏唱','攻速提升 60%，第二次起同时提高攻击力'],['点燃','爆炸溅射，削弱目标 6 秒，最多储存 3 层'],['火山','扩大范围，连续向至多 6 个目标喷发熔岩']].map(([name,desc],i)=>({name,desc,beats:[7,12]}))
function selectOp(){
 silence();const was=saria;saria=sheep;sheep=!was&&!saria;names=saria?guardNames:sheep?fireSkills:fists
}
function ram(row,frame,x,y,size,dir,stride=null){
 g.save();g.translate(x,y);g.scale(dir,1)
 const draw=(r,i)=>g.drawImage(I[7],Math.floor(i%16)*96,r*96,96,96,-size*44/96,-size*87/96,size,size)
 if(stride==null)draw(6,0)
 else draw(7,stride)
 draw(row,frame)
 g.restore()
}
function facet(x,y,w,h,color){
 path([[x-w,y],[x,y-h],[x+w,y],[x,y+h]],color)
}
function spark(x,y,r,t){
 g.save();g.translate(x,y);g.scale(r,r)
 const sway=.24*Math.sin(t*19)
 path([[-1,0],[-.87,-.86],[-.57,-.42],[sway,-1.64],[.36,-.49],[.87,-.85],[1,.15],[.59,.88],[-.39,1],[-.87,.56]],'#99243b')
 path([[-.84,.04],[-.38,-.46],[sway,-1.3],[.17,-.2],[.74,-.54],[.82,.26],[.28,.83],[-.47,.73]],'#ff6224')
 path([[-.58,.25],[-.07,-.75],[.16,-.13],[.53,-.36],[.54,.34],[0,.77]],'#ffbd39')
 facet(0,.14,.32,.58,'#fffcdc')
 g.restore()
}
// Match the idle crown height above the foot anchor across all three rigs.
const operatorScale=Math.round(136*.85)/136, fighterSize=192*operatorScale, bodyHeight=fighterSize*68/96
const casterSize=bodyHeight*96/82, guardSize=Math.round(bodyHeight*100/99)
const staffTips=(@staffTips).map(row=>row.map(point=>point.map(v=>v*casterSize/192)))
function chantRings(x,y,t,r){
 g.save();g.translate(x,y)
 for(const sign of [-1,1]){
  g.save();g.rotate(sign*.65);g.scale(1,.5)
  const color=sign>0?'#fff3ab':'#ff9585'
  dot(0,0,r,'#9e3744',3)
  dot(0,0,r,color,1.4)
  g.rotate(t*sign*4)
  for(let j=0;j<8;j++){
   g.rotate(pi/4)
   dot(0,0,r*.84,color,2,.08,.65)
   facet(r,0,j%2?3:5,j%2?3:8,color)
   if(!(j%2))facet(r,0,2,4,'#bf3734')
  }
  g.restore()
 }
 g.restore()
}
function magicPose(row,frame,dir,t,stride=null){
 g.save();g.scale(dir,1)
 const i=Math.floor(frame)%16,[x,y]=staffTips[row][i]
 const z=row<4?Math.max(0,1-Math.abs(i-7)/7):0
 if(row===3&&z){
  g.save();g.scale(1,tilt);g.globalAlpha=z
  for(let j=0;j<6;j++){
   g.rotate(T/6)
   path([[28,0],[78,-10],[112,0],[78,10]],'#f64a2866')
   path([[56,0],[84,-5],[103,0],[84,5]],'#ffce76')
  }
  dot(0,0,78,'#ff803d',3);g.restore()
 }
 ram(row,i,0,0,casterSize,1,stride)
 if(row<4&&i>=5&&i<=10){
  const trail=staffTips[row].slice(i-3,i+1)
  for(let j=1;j<trail.length;j++){
   const segment=trail.slice(j-1,j+1)
   path(segment,'#de452c',2*j);path(segment,'#ffe291',j)
  }
 }
 if(row===1&&z)chantRings(x,y,t,12+24*z)
 spark(x,y,4+z*(row===2?13:7),t)
 if(row<4&&i===7){
  path([[x-26,y],[x-4,y-4],[x,y-23],[x+4,y-4],[x+26,y],[x+4,y+4],[x,y+23],[x-4,y+4]],'#fffdd8')
 }
 g.restore()
}
// A tapered ribbon along the actual trajectory keeps the leading edge sharp.
function fireFlight(x,y,ex,ey,arc,k,blast,hot,t){
 const r=blast?15:hot?10:8
 const point=u=>[x+(ex-x)*u,y+(ey-y)*u-arc*Math.sin(pi*u)]
 const [px,py]=point(k)
 for(const [width,color] of [[1,'#b92d42'],[.72,'#ff7023'],[.31,'#ffdf63']]){
  const ribbon=[]
  for(const side of [1,-1])for(let i=0;i<=8;i++){
   const q=side===1?i/8:1-i/8,u=k-Math.min(k,.37)*(1-q)
   const [cx,cy]=point(u),a=Math.atan2(ey-y-arc*pi*Math.cos(pi*u),ex-x)
   const d=r*q*width*side
   ribbon.push([cx-d*Math.sin(a),cy+d*Math.cos(a)])
  }
  path(ribbon,color)
 }
 for(let i=1;i<=5;i++){
  const [cx,cy]=point(Math.max(0,k-.065*i))
  facet(cx+Math.sin(i*8+t*5)*r,cy+(i%2?1:-1)*r,2,4,i%2?'#ffae37':'#fff0a3')
 }
 spark(px,py,r,t)
 if(blast)for(let j=0;j<4;j++)dot(px,py,20,'#ffce57',2,t*6+j*pi/2,t*6+j*pi/2+1.1)
}
function plume(x,y,w,h,bend){
 // Split tongues with a dark outer edge and a white-hot core.
 g.save();g.translate(x,y);g.transform(w,0,-bend,h,0,0)
 path([[-1,0],[-.82,-.42],[-.52,-.27],[-.61,-.76],[-.2,-.55],[.15,-1],[.38,-.48],[.82,-.7],[.66,-.33],[1,-.21],[.71,0]],'#97243c')
 path([[-.86,0],[-.76,-.32],[-.33,-.2],[-.51,-.62],[-.12,-.47],[.12,-.91],[.27,-.34],[.7,-.58],[.51,-.21],[.86,-.24],[.59,0]],'#ff5122')
 path([[-.63,0],[-.24,-.15],[-.31,-.45],[-.04,-.33],[.1,-.7],[.17,-.19],[.5,-.32],[.36,0]],'#ffbd32')
 path([[-.35,0],[.04,-.45],[.08,-.1],[.33,-.2],[.23,0]],'#fffbd1')
 g.restore()
}
function fireImpact(x,y,r,u,seed=0){
 const blast=r>100,hot=r===56,reach=1-(1-u)**5
 g.save();g.translate(x,y);g.globalAlpha=Math.min(1,(1-u)*2)
 g.save();g.scale(1,tilt)
 const edge=r*(.38+.62*reach)
 dot(0,0,edge,'#91243945')
 dot(0,0,edge,'#fd6826',3)
 if(blast){
  for(let j=0;j<12;j++){
   g.rotate(pi/6)
   const d=edge*(.73+.27*Math.cos(11*j)**2)
   const split=[[0,0],[d*.34,8],[d*.6,-5],[d*.76,2],[d,0]]
   path(split,'#601e30',7);path(split,'#ff8020',4);path(split,'#fff89b',1.5)
   path([[d*.6,-5],[d*.65,-14],[d*.84,-19]],'#ffbd39',2)
   dot(0,0,r,'#ffd572',2,.04,.45)
   facet(r,0,5,8,'#fff3b4')
  }
 }
 for(let j=0;j<6;j++)dot(0,0,edge*.82,'#fff1a1',2,j*pi/3+u,j*pi/3+u+.78)
 g.restore()
 const count=blast?7:hot?3:1
 for(let j=0;j<count;j++){
  const side=j-(count-1)/2,q=Math.max(0,u-.045*Math.abs(side))
  const height=(blast?128:hot?88+16*Math.sin(seed*4+j):49)*(1-.21*Math.abs(side))*(.36+.72*Math.sin(pi*Math.sqrt(q)))
  const dx=side*r*1.43/count
  if(side===0)continue
  plume(dx,-(j%2)*7,(blast?24:hot?16:12)*(1-.32*u),height,dx*.26+Math.sin(seed+j*4+u*9)*9)
 }
 pixelFx("blast",u,0,0,blast?1.55:hot?.94:.63,blast?.94:.8)
 for(let j=0;j<(blast?26:9);j++){
  const a=seed+j*2.4,d=r*(.25+.75*Math.sqrt(u))
  const px=d*Math.cos(a),py=d*tilt*Math.sin(a)-Math.sin(pi*u)*(30+r*(j%5)/5)-12
  if(j%3===0){
   path([[px-6,py],[px-2,py-8],[px+5,py-3],[px+3,py+4]],'#3a2032')
   path([[px-6,py],[px-2,py-8],[px+5,py-3]],'#ff6d2c',2)
  }else facet(px,py,2,4+j%4,j%2?'#fff2ae':'#ff9423')
 }
 g.restore()
}
function flameStep(dt){
 for(let i=0;i<3;i++)charge[i]=Math.min([12,6,19][i],charge[i]+dt*(1+regen*.35))
 if(p.action&&relay.motion>=p.action.end)p.action=null
 const targets=priority(E).filter(e=>e.h>0&&dist(e)<(volcano>time?510:356)+e.r)
 if(!relay.pose&&!relay.dash&&cd<=0&&targets.length&&!(raid?.stun>time)){
  let row=0
  if(charge[0]>=12){chant=time+7;uses++;charge[0]=0;row=1}
  else if(charge[1]>=2){charge[1]-=2;row=2}
  const hot=volcano>time
  if(row){
   fx(p,names[row-1],gold);saySkill(row-1)
   if(row===3)sound('eruption',.39)
  }
  p.face=targets[0].x>p.x?1:-1
  cd=(hot?.28:.79)/speed/(chant>time?1.6:1)/(raid?.slow>time?.62:1)
  const duration=Math.min(cd,.46),pose=row|| (hot?3:0)
  p.action={row:pose,start:relay.motion,end:relay.motion+duration,duration,launch:relay.motion+duration*7/16,
    targets:hot?[targets[0],...targets.slice(1).map(e=>[R(),e]).sort((a,b)=>a[0]-b[0]).slice(0,5).map(pair=>pair[1])]:targets.slice(0,1),hot,blast:row===2}
 }
 const m=p.action
 if(m&&!m.sent&&relay.motion>=m.launch){
  m.sent=true;if(m.row===1||m.row===2)team.stats[1].casts++;if(!m.blast)volley()
  const [ox,oy]=staffTips[m.row][7]
  const power=2.32*(chant>time&&uses>1?1.6:1)*(m.hot?1.85:1)
  m.targets.forEach((e,i)=>shots.push({e,x:p.x+ox*p.face,y:p.y*tilt+oy,start:time,d:.17+dist(e)/1900,hot:m.hot,blast:m.blast&&!i,k:power,arc:m.hot?90+16*(i%3):26}))
  castSound(m.row,true)
 }
 // Crossfade short fire beds on the simulation clock so pause stops the roar.
 if(volcano>time&&time>=nextBurn){
  sound('fireBed',speaking?.15:.19,.96+Math.random()*.08,0,volcano-time+.12)
  nextBurn=time+1.03
 }
 resolveShots()
}
function resolveShots(){
 let hitCue=null
 for(const b of shots){
  if(time<b.start+b.d)continue
  let e=b.e
  if(e.h<=0&&!b.blast)continue
  const before=kills
  if(b.blast){
   for(const q of E)if(Math.hypot(q.x-e.x,q.y-e.y)<=144){
    hit(q,b.k*(q===e?3.7:1.85),true);q.mark=time+6
   }
   hitCue=2
  }else{
   hit(e,b.k,b.hot);if(squad[1].buff>time){squad[1].buff=0;for(let q of E)if(Math.hypot(q.x-e.x,q.y-e.y)<90)hit(q,1.5,false)}
   // Resolve every hit but let ignition take priority over coincident impacts.
   if(hitCue!==2)hitCue=b.hot?3:0
  }
  if(kills>before)defeatCue(kills-before,{row:0,duration:.3})
  flares.push({x:e.x,y:e.y*tilt,t:time,r:b.blast?144:b.hot?56:31})
 }
 if(hitCue!==null)impactSound(hitCue,true)
 shots=shots.filter(b=>time<b.start+b.d)
 flares=flares.filter(b=>time-b.t<.46)
}
function fireArt(){
 if(volcano>time||chant>time){
  g.save();g.translate(p.x,p.y*tilt)
  const hot=volcano>time
  if(chant>time)chantRings(0,-72,time,76)
  for(let i=0;i<(hot?34:12);i++){
   const q=(time*1.2+i*.618)%1,a=i*2.4+time*.9,r=(hot?106:56)*(1-.56*q)
   g.globalAlpha=Math.sin(pi*q)*.85
   facet(Math.cos(a)*r,Math.sin(a)*r*tilt-q*(hot?147:82),2,hot?6:3,i%3?gold:'#ff5333')
  }
  g.restore()
 }
 for(const b of shots){
  const k=(time-b.start)/b.d
  fireFlight(b.x,b.y,b.e.x,b.e.y*tilt-32,b.arc,k,b.blast,b.hot,time)
 }
 for(const f of flares)fireImpact(f.x,f.y,f.r,(time-f.t)/.46,f.x*.1)
}
function casterHUD(y,small,pane){
 const w=small?120:156
 names.forEach((s,i)=>{
  const x=W-12-(3-i)*(w+6),v=charge[i],max=[12,6,19][i],rem=[chant,0,volcano][i]-time
  pane(x,y,w,86,accents[i])
  icon(x+25,y+35,i,38)
  skillText(i,x+48,y+15,small?.78:1,i+1)
  txt(i===1?'蓄能 '+Math.floor(v/2)+'/3':rem>0?'持续 '+Math.ceil(rem)+'s':Math.floor(v)+' / '+max,x+48,y+50,14,white)
  box(x+8,y+70,w-22,5,'#455151');box(x+8,y+70,(w-22)*v/max,5,accents[i])
 })
}

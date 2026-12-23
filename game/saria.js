let saria=true,guard
const guardNames=['急救','药物配置','钙质化'],ice='#97f0df'
function guardStart(){
 p.h=p.max=3400
 guard={gait:{x:p.x,y:p.y,phase:0,weight:0,ux:0,uy:0},stack:0,aid:0,med:0,sp:12,combo:0,next:0,heal:[-2,-2],strike:null,swipe:-1,field:null}
}
function inField(e){
 const f=guard.field
 return f&&time<f.end&&Math.hypot(e.x-f.x,e.y-f.y)<=190
}
function calcify(){
 if(!saria||mode!=='run'||guard.sp<24||raid?.stun>time)return
 guard.sp=0;guard.field={x:p.x,y:p.y,end:time+8,tick:time+1}
 uses++;saySkill(2);sound('seal',.25);announce('钙质化  ·  法术易伤 +30%')
}
function recover(r,i){
 const n=Math.min(p.max-p.h,Math.round(p.max*r))
 if(n<=0)return
 p.h+=n;fx(p,'+'+n,i===0?'#8aff82':i===1?'#bdff56':gold)
 if(i!=null){guard.heal[i]=time;sound('take',.12);saySkill(i)}
}
// Travel drives the feet independently of attack cadence and target facing.
function advanceGait(foot,dt){
 const dx=p.x-foot.x,dy=p.y-foot.y,d=Math.hypot(dx,dy)
 foot.x=p.x;foot.y=p.y
 if(d>0){
  foot.phase=(foot.phase+d/76)%1
  foot.ux=dx/d;foot.uy=dy/d
  foot.weight=Math.min(1,foot.weight+dt*14)
 }else foot.weight=Math.max(0,foot.weight-dt*12)
}
function guardStep(dt,e){
 advanceGait(guard.gait,dt)
 const a=guard,f=a.field,k=dt*(1+regen)
 // Apply the demo supply milestones without interrupting movement.
 if(!raid&&time>=[15,32,49][level]){
  const item=[1,2,0][level++]
  owned.push(item)
  if(item===1)speed=Math.min(1.6,speed+.4)
  else if(item===2)regen++
  else{p.max+=600;p.h=Math.min(p.max,p.h+1200)}
  announce(["热水壶 · 生命补给","疗养体验卡 · 攻速 +40%","香草沙士汽水 · 每秒技力 +1"][item])
 }
 a.stack=Math.min(5,Math.floor(relay.stack/5))
 a.aid=Math.min(10,a.aid+dt*(1+regen*.2));a.med=Math.min(8,a.med+dt*(1+regen*.2))
 if(f){
  if(time>=f.tick){if(Math.hypot(p.x-f.x,p.y-f.y)<=190)recover(.02);f.tick++}
  if(time>=f.end)a.field=null
 }else a.sp=Math.min(24,a.sp+k)
 if(p.h<=0||raid?.stun>time){a.strike=null;return}
 if(p.h<p.max/2&&a.aid>=5&&time>=a.next){
  a.aid-=5;a.next=time+2;recover(.075,0)
 }else if(p.h<p.max&&a.med>=8&&time>=a.next-1.5){a.med=0;recover(.04,1)}
 if(relay.pose||relay.dash)return
 if(!a.strike||cd<=0){
  a.strike=null
  if(!e||dist(e)>(a.combo===2?135:110)+e.r)return
  cd=.72/speed
  a.strike={j:a.combo,start:time,duration:cd,face:e.x<p.x?-1:1,done:false}
 }
 const swing=a.strike,j=swing.j,r=j===2?135:110
 if(swing.done||time-swing.start<swing.duration/2)return
 swing.done=true
 if(e){
  a.angle=Math.atan2(e.y-p.y,e.x-p.x)
  swing.face=e.x<p.x?-1:1
 }
 a.combo=(j+1)%3;a.swipe=time
 shieldSound(j)
 let count=0,boost=squad[2].buff>time
 for(const q of priority(E)){
  const d=dist(q)||1,dx=(q.x-p.x)/d,dy=(q.y-p.y)/d
  if(d>r+q.r)continue
  if(j!==2&&(count>=5||dx*Math.cos(a.angle)+dy*Math.sin(a.angle)<.573))continue
  if(boost){squad[2].buff=0;hit(q,.8,false);if(q.i!==2){q.x+=55*dx;q.y+=55*dy}}count++;swing.connected=true
  if(j===2)shake=Math.max(shake,.1)
  // Short reach compensation against bosses.
  const scale=.8*(1+.04*a.stack)*(q.i===2?3.6:1)
  hit(q,scale*[1.1,1.3,1.8][j],j===2)
  if(j===2){
   if(inField(q))hit(q,scale*.8*1.3,true)
   if(!boost&&q.i!==2&&d<60){q.x+=35*dx;q.y+=35*dy}
  }
 }
}
function guardFloor(){
 const a=guard,f=a.field
 if(f){
  g.save();g.translate(f.x,f.y);mineralField(time-f.end+8);g.restore()
 }
 const t=(time-a.swipe)/.32
 if(t<1){
  g.save();g.globalAlpha=1-t
  if(a.combo===0){dot(p.x,p.y,60+75*t,ice,9);dot(p.x,p.y,48+75*t,white,3)}
  else dot(p.x,p.y,70+t*36,'#faffff',12,a.angle-.96,a.angle+.96)
  g.restore()
 }
}
function shieldPose(x,y,size,t,[dx,dy,lean,sx,sy,ang,wide],face=1,gait=null,push=0,cast=0,heading=face){
 g.save();g.translate(x,y);g.scale(face*size/100,size/100);g.translate(0,-100)
 const K='#171726',D='#353548',M='#6f748c',L='#aebad1',W='#f8f5ef',O='#ff7134',B='#ffbc61'
 const poly=(color,...v)=>path(Array.from({length:v.length/2},(_,i)=>v.slice(i*2,i*2+2)),color)
 const weight=gait?.weight||0,step=weight*Math.sin((gait?.phase||0)*T),sway=Math.sin(t*3)
 // Split coat and trailing hair
 g.save();g.translate(-10+dx,55+dy);g.rotate(.08*sway+.9*lean)
 poly(K,0,-29,-13,-26,-17,2,-27,15,-36,16,-25,21,-15,18,-17,32,-2,27,5,8)
 poly(M,-4,-26,-13,-21,-14,4,-24,16,-30,17,-20,17,-9,11)
 poly(L,-7,-28,-14,-14,-15,5,-21,13,-12,5,-8,-4)
 poly(D,-6,-4,-15,30,4,24,9,8)
 poly(O,-11,10,-17,31,-7,25,-13,27)
 g.restore()
 for(const s of [-1,1]){
  // The planted boot moves against travel. The other lifts and passes it.
  const phase=((gait?.phase||0)+(s>0?.5:0))%1
  const u=Math.max(0,(phase-.36)/.64)
  const reach=weight*(phase<.36?1-2*phase/.36:2*u*u*(3-2*u)-1)
  const lift=weight*Math.sin(pi*u),stride=reach*12.7
  const hip=[s*8+dx,75+dy-2*Math.abs(step)]
  const bx=s*9+dx*.38+stride*(gait?.ux||0)*heading
  const by=100+stride*(gait?.uy||0)*tilt-9*lift
  const knee=[(hip[0]+bx)/2+7*lift+Math.max(0,dy)*.42,(hip[1]+by)/2-2-3*lift]
  const ankle=[bx,by-4]
  path([hip,knee,ankle],K,10);path([hip,knee],s<0?'#ae746a':'#dfa58b',7)
  path([knee,ankle],D,8)
  box(knee[0]-5,knee[1]-2,10,5,K);box(knee[0]-4,knee[1]-1,8,2,L)
  g.save();g.translate(bx,by);g.rotate(.32*lift*(1-2*u))
  box(-5,-6,14,6,K);box(-3,-6,8,2,M);box(5,-2,4,1,O)
  g.restore()
 }
 g.save();g.translate(dx,75+dy+sway*.65-2*Math.abs(step));g.rotate(lean);g.translate(0,-75)
 poly(K,-13,44,12,42,19,78,7,84,-17,79)
 poly(M,-11,54,10,48,16,77,7,81,-14,77)
 poly(L,-9,53,-3,54,-6,77,-12,76)
 poly(W,-13,47,-7,43,10,46,13,61,2,67,-11,59)
 poly(D,-12,45,12,59,9,65,-13,50)
 poly(K,10,44,-11,61,-10,66,13,49)
 box(-13,64,26,4,K);box(-4,63,7,5,L);box(-3,64,5,3,D)
 box(-2,53,6,8,W);box(0,55,2,3,D)
 for(let i=0;i<3;i++){box(1,69+4*i,3,1,O);box(2,70+4*i,1,2,O)}
 // Sleeve, raised injector
 g.save();g.translate(-13,49);g.rotate(.18+cast*.65)
 box(-7,-2,11,20,K);box(-6,0,9,14,L);box(-5,1,5,10,W);box(-6,1,10,3,O)
 box(-9,10,11,10,D);box(-8,12,8,3,M);box(-8,16,6,2,K)
 box(-11,-9,4,29,K);box(-10,-6,1,16,W);box(-12,-7,6,2,O);box(-10,-15,1,6,L)
 g.restore()
 // Hair mass, swept horns, shaded fringe and amber eyes
 poly(K,-23,34,-22,20,-15,10,-5,6,10,7,20,14,24,26,21,39,14,46,-12,48,-24,55,-21,41,-27,43)
 poly(M,-21,27,-15,13,0,7,15,11,22,22,19,39,-11,43,-22,51,-17,35,-24,40)
 poly('#c38b80',-14,25,19,21,19,39,11,46,1,46,-13,40)
 poly('#ffe0bf',-12,28,19,27,18,39,10,45,2,45,-10,39)
 for(const u of [-7,11]){
  box(u,31,7,8,K);box(u+1,33,5,5,'#a3411d');box(u+1,36,5,2,B);box(u+1,32,2,2,W)
  box(u-2,30,10,2,K)
 }
 box(6,41,3,1,'#ad6b5a')
 poly(L,-21,26,-16,15,-6,9,7,8,18,14,22,23,22,34,14,24,7,34,6,25,-3,31,-7,26,-11,43,-17,49,-15,34,-22,39)
 poly(W,-20,27,-14,14,-5,10,7,9,17,15,21,25,11,18,8,30,5,20,-2,28,-2,20,-10,27,-14,42,-15,28,-21,35)
 poly('#d5dce8',-15,19,-7,12,1,11,-6,16,-9,23,-9,18)
 poly(M,-4,29,4,18,0,28)
 for(const s of [-1,1]){
  g.save();g.scale(s,1)
  poly(K,14,17,22,10,26,0,28,11,24,22,18,25)
  poly(D,18,18,26,6,24,17,20,22)
  poly(O,16,19,25,12,22,18,17,22)
  poly(B,17,19,24,14,20,18)
  g.restore()
 }
 box(-17,41,5,5,K);box(-16,42,3,3,O)
 // Reinforced lattice shield
 g.restore()
 const joint=[[dx+6+20*lean,54+dy],[(sx+dx)/2-5,(sy+58+dy)/2+9],[sx,sy]]
 path(joint,K,12);path(joint,M,7);path(joint,L,3)
 g.translate(sx,sy);g.rotate(ang);g.scale(wide,1)
 box(-16,-26,32,53,K);box(-14,-28,28,57,K);box(-14,-25,28,50,M)
 box(-12,-24,24,48,L);box(-11,-23,9,45,'#e6e5de')
 for(let j=-20;j<=20;j+=10){
  path([[-12,j],[0,j+8],[12,j]],D,1.2)
  path([[-12,j],[0,j-8],[12,j]],D,1.2)
  box(-2,j-2,4,4,K);box(-1,j-1,2,2,W)
 }
 for(const s of [-1,1]){
  g.save();g.scale(s,1)
  poly(K,-18,-9,-12,-16,18,9,12,16)
  poly(D,-16,-9,-12,-14,16,9,12,14)
  poly(M,-16,-9,-12,-14,3,-1,-12,-12)
  box(-16,-1,2,6,O);box(-13,-10,2,2,L)
  g.restore()
 }
 box(-3,-3,6,6,K);box(-1,-1,2,2,O)
 g.restore()
}
const shieldNeutral=[0,0,0,21,67,-.095,1]
// hip offset, drop, torso pitch, shield grip, rotation and apparent width
const shieldAttacks=[
 [[-5,4,-.12,14,62,-.42,1],[13,5,.27,61,66,.15,.9]],
 [[-6,8,-.15,14,79,-.42,1],[14,-3,.15,53,36,-.92,1]],
 [[-5,-5,-.23,6,14,1.49,1],[14,10,.54,54,82,1.51,1]]
]
const shieldCurve=q=>q*q*(3-2*q)
function shieldMotion(k,f){
 const [wind,hit]=shieldAttacks[k],a=f<5?shieldNeutral:f<9?wind:hit,b=f<5?wind:f<=11?hit:shieldNeutral
 const q=f<5?shieldCurve(f/5):f<9?((f-5)/4)**2:f<=11?1:shieldCurve(Math.min(1,(f-11)/7))
 return a.map((n,j)=>n+(b[j]-n)*q)
}

function guardian(x,y,size,face,t,gait=null,cast=0){
 shieldPose(x,y,size,t,shieldNeutral,face,gait,0,cast)
}
function shieldSound(j){sound(j===2?'seal':'take',j===2?.23:.15,[.58,.78,.65][j])}
function shieldSwing(j,f,size,face,t,cast=0,connected=true,gait=null){
 g.save();g.scale(face*size/100,size/100)
 if(f>5&&f<13){
  const trail=[]
  for(let z=5;z<=Math.min(f,9);z+=.125){
   const a=shieldMotion(j,z)
   trail.push([a[3],a[4]-100])
  }
  path(trail,'#ffad3855',18);path(trail,'#ffdf94aa',4)
 }
 shieldPose(0,0,100,t,shieldMotion(j,f),1,gait,0,cast,face)
 const h=f-9,force=j===2?1.6:1
 if(connected&&h>=0&&h<9){
  const x=j===2?67:79,y=j===2?-3:j===1?-53:-37
  g.globalAlpha*=1-h/9
  if(h<3){
   const r=force*(22-h*6)
   glow(x,y,r*2,'#ffac3980')
   path([[x-r,y],[x-2,y-2],[x,y-r*1.4],[x+2,y-2],[x+r,y],[x+2,y+2],[x,y+r*1.4],[x-2,y+2]],'#ffffef')
  }
  for(let n=0;n<13;n++){
   const a=n*2.4,r=(7+h*(3+n%5))*force
   path([[x+r*Math.cos(a),y+r*Math.sin(a)+h*h*.32],[x+r*1.26*Math.cos(a),y+r*1.26*Math.sin(a)+h*h*.32]],n%2?'#ff9d34':'#fff4be',2)
  }
  if(j===2){
   g.translate(54,0);g.scale(1,.35)
   dot(0,0,15+h*12,'#ffcf84',4);dot(0,0,10+h*9,'#fff4cc',2)
  }
 }
 g.restore()
}
function medicalFx(i,u){
 if(u<0||u>=1)return
 g.save();g.scale(operatorScale,operatorScale);g.globalAlpha=Math.min(1,(1-u)*4,u*9)
 if(i===0){
  pixelFx("heal",u,0,0,2,.85)
  const y=-104-33*u
  glow(0,y,50,'#65ff89cc')
  for(const [w,c] of [[6,'#22cd65'],[3,'#f4ffdc']]){
   box(-w,y-15,w*2,30,c);box(-15,y-w,30,w*2,c)
  }
  for(let j=0;j<8;j++)box(42*Math.cos(j*2.4),-15-(u*105+j*31)%102,3,13,'#94ff89')
 }
 g.restore()
}
function repairHelix(t,front){
 if(t<0||t>=1.9)return
 const u=Math.max(0,Math.min(1,(t-.12)/1.65)),amp=Math.sin(pi*u)
 g.save();g.scale(operatorScale,operatorScale);g.globalAlpha*=Math.max(0,Math.min(1,(t-.12)*5,(1.9-t)*3))
 const beam=(a,b,c)=>{path([a,b],c+'48',10);path([a,b],c,4);path([a,b],'#ffffff',1)}
 function flash(x,y,r,col){
  glow(x,y,r*2,col+'80')
  path([[x-r,y],[x-2,y-2],[x,y-r*1.4],[x+2,y-2],[x+r,y],[x+2,y+2],[x,y+r*1.4],[x-2,y+2]],'#ffffef')
 }
  for(let s of [-1,1]){
   let prev
   for(let n=0;n<=46;n++){
    let y=22-195*u+n*2.5,a=y*.052+t*6,x=s*Math.cos(a)*(54+amp*15)
    if(y>24||y< -160||front!==(s*Math.sin(a)>0)){prev=null;continue}
    let k=1-n/47
    g.save();g.globalAlpha*=k
    if(prev)beam(prev,[x,y],s===1?'#6bff9c':'#bdff56')
    if(n%6===0&&!front)path([[x,y],[-x,y]],'#9aff9370',2)
    if(!n)flash(x,y,12,'#80ff75')
    prev=[x,y];g.restore()
   }
  }
  if(front)for(let j=0;j<12;j++){
   let x=Math.sin(14*j)*89,y=15-((j*21+u*166)%152)
   box(x-5,y,12,3,'#b1ff84');box(x,y-5,3,13,'#b1ff84')
  }
 g.restore()
}
function mineralField(t){
 if(t<=0||t>=8)return
 const r=190*(1-(1-Math.min(1,t/.52))**3),pulse=(t*.86)%1
 const amber='#ff9228',edge='#fff3d3',line='#a98e74',tip='#fff8ce'
 g.save();g.globalAlpha*=Math.min(1,t*5,(8-t)*3)
 dot(0,0,r,'#423833bc');dot(0,0,r,edge,2)
  const count=13
  for(let j=0;j<count;j++){
   let pts=[]
   for(let n=0;n<=16;n++){
    let d=r*n/16,a=j*T/count+.09*Math.sin(j*76+n*21)+.22*n/16
    const pt=[d*Math.cos(a),d*Math.sin(a)]
    pts.push(pt)
    if(n===7||n===12)path([pt,[1.22*d*Math.cos(a+.18),1.22*d*Math.sin(a+.18)]],edge,2)
   }
   path(pts,'#100819',10);path(pts,line,5);path(pts,edge,1.5)
   const n=Math.floor(14*pulse)
   path(pts.slice(n,n+3),'#fff1da',3)
  }
  const arms=4
  for(let j=0;j<arms;j++){
   const pts=[]
   for(let k=0;k<=48;k++){
    let q=k/48,a=j*T/arms+q*1.35-t*1.65
    let d=r*(.62+.35*q)
    pts.push([d*Math.cos(a),d*Math.sin(a)])
   }
   path(pts,'#1a0b20',12);path(pts,amber,5);path(pts.slice(26),tip,2)
   const [x,y]=pts[48]
   glow(x,y,18,amber+'80')
   path([[x-9,y],[x-2,y-2],[x,y-13],[x+2,y-2],[x+9,y],[x+2,y+2],[x,y+13],[x-2,y+2]],'#ffffef')
  }
 for(let j=0;j<24;j++){
  let v=(j*.618+t*.55)%1,a=j*T/24-t*.22,d=r*(.83+.14*Math.sin(j))
  let x=d*Math.cos(a),y=d*Math.sin(a)
  let h=46*v
  g.save();g.translate(x,y-h/tilt);g.scale(1,1/tilt);g.rotate(a+t)
   const w=(j%3?5:10)
   glow(0,0,w*2,amber+'88')
   path([[-w,0],[0,-w*1.6],[w,0],[0,w]],'#110f22')
   path([[-w,0],[0,-w*1.6],[0,0]],edge)
   path([[0,-w*1.6],[w,0],[0,0]],amber)
   path([[-w,0],[0,w],[w,0]],edge,1)
  g.restore()
 }
 g.restore()
}
function guardHUD(y,small,pane){
 const a=guard,w=small?120:156
 guardNames.forEach((name,i)=>{
  const x=W-12-(3-i)*(w+6),v=[a.aid,a.med,a.sp][i],max=[10,8,24][i],col=['#8aff82','#bdff56',gold][i]
  pane(x,y,w,86,col)
  icon(x+24,y+34,i,38)
  txt((i===2?'R · ':'')+name,x+47,y+21,small?14:17,col)
  txt(i===0?'储备 '+Math.floor(v/5)+' / 2':i===2&&a.field?'持续 '+Math.ceil(a.field.end-time)+' 秒':i===2&&v>=24?'点击释放':Math.floor(v)+' / '+max,x+47,y+48,small?14:17,white)
  box(x+12,y+68,w-24,5,'#394955');box(x+12,y+68,(w-24)*v/max,5,col)
  if(i===2&&mode==='run')btn(x,y,w,86,calcify)
 })
}

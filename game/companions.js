// Indices are stable across saves. Slot numbers follow roster, never deployment order.
const allies=[
 ['桃金娘','先锋',4,'支援号令','每12秒挥旗，连续3秒各回复5%最大技力。','离场后继续回复 · 推荐搭配高耗能技能','#83d69e'],
 ['幽灵鲨','近卫',5,'肉斩骨断','致命伤时锁血5秒，攻击+30%，随后眩晕1.5秒。','每场一次 · 眩晕时可换人','#ff7578'],
 ['克洛丝','狙击',3,'二连射','每4次普攻连射两箭，每箭30＋45%攻击力。','优先锁定目标 · 适合高攻速主战','#f9be71'],
 ['雷蛇','重装',5,'战术防御','受击回4%技力，间隔1秒。招架另回6%，间隔3秒。','护盾吸收也生效 · 推荐近战招架','#87cbff'],
 ['天火','术师',5,'天坠之火','每12秒落陨石，造成150＋240%攻击力的范围伤害。','延迟0.8秒 · 眩晕1.5秒，首领改加5%失衡','#ff955a'],
 ['安赛尔','医疗',3,'治疗强化','每8秒为生命比例最低的队员回复8%最大生命。','后台可触发 · 全员满血时保留治疗','#77eed3'],
 ['梓兰','辅助',3,'迟缓','每5秒造成40＋60%攻击力伤害，范围减速40%。','持续3秒 · 首领减半，适合远程主战','#c5a2ff'],
 ['砾','特种',4,'鼠群','入场获得20%最大生命护盾，5秒内逐渐衰减。','冷却8秒 · 含首次入场、普通换人和支援','#ffafd4']
]
const plans=[[2,0,0,2,1,2,1,0],[0,0,0,2,1,2,1,2],[1,0,2,0,1,2,1,2],[2,1,1,0,1,2,0,0]]
const planKey='blackforest.squad.1',limits=[3,1,0],period=[12,0,0,1,12,8,5,8]
let plan={kind:0,map:plans[0].slice()},draft,selectedAlly=0,targetSlot=0,team,returnMode,still=-1
try{
 const a=JSON.parse(localStorage.getItem(planKey))
 if(a&&Number.isInteger(a.kind)&&limits[a.kind]!=null&&Array.isArray(a.map)&&a.map.length===8&&a.map.every(i=>[-1,0,1,2].includes(i))&&roster.every((_,i)=>a.map.filter(n=>n===i).length<=limits[a.kind]))plan=a
}catch{}
function members(a,i){return a.map.flatMap((n,j)=>n===i?[j]:[])}
function bonds(a){return a.map.map((n,j)=>+[1,3,4].includes(j)+ +(n>=0))}
function resetTeam(){
 team={map:plan.map.slice(),counts:bonds(plan),ready:[12,0,0,0,12,8,5,0].map(v=>v+time),lock:0,parry:0,arrows:0,shield:0,end:0,
 jobs:[],art:[],stats:Array.from({length:11},()=>({casts:0,damage:0,heal:0,block:0,control:0,sp:0,kills:0,active:0}))}
 allyEntry()
}
function bonded(j){return team.counts[j]>=(j===5?1:2)}
function unit(i){return i===slot?p:squad[i]}
function protectedByShark(i){return team.map[1]===i&&team.lock>time}
function stunned(){return team.map[1]===slot&&team.lock>0&&time>=team.lock&&time<team.lock+1.5}
function grant(i,f,j){
 const max=[8,19,24][i],v=i===2?guard.sp:(i===slot?charge:squad[i].charge)[2],add=Math.min(max-v,max*f)
 if(i===2)guard.sp+=add
 else (i===slot?charge:squad[i].charge)[2]+=add
 team.stats[j+3].sp+=add
}
function proc(j,target=p,d=.75){
 team.ready[j]=time+period[j];team.stats[j+3].casts++
 team.art.push({j,t:time,d,x:p.x+([0,2,4,5].includes(j)?-1:1)*p.face*73,y:p.y+48,tx:target.x,ty:target.y})
 sound(['seal','wind','wind','seal','eruption','take','wind','seal'][j],.11,.8+j*.09)
}
function allyEntry(){
 if(team.map[7]===slot&&time>=team.ready[7]){
  proc(7);team.shield=Math.round(p.max*.2);team.end=time+5;team.initial=team.shield
 }
}
function battery(parry){
 if(team.map[3]!==slot||time<(parry?team.parry:team.ready[3]))return
 const old=team.ready[3];proc(3,p,parry?.82:.4)
 if(parry){team.parry=time+3;team.ready[3]=old}
 grant(slot,parry?.06:.04,3)
}
function incoming(n){
 battery(false)
 n=Math.round(n*(bonded(3)?.95:1))
 if(team.map[7]===slot){
  const q=Math.min(team.shield,n);team.shield-=q;n-=q;team.stats[10].block+=q
 }
 return n
}
function saveLife(){
 if(p.h>0||team.map[1]!==slot)return
 if(!team.lock){proc(1);team.lock=time+5;team.ready[1]=Infinity}
 if(protectedByShark(slot))p.h=1
}
function later(delay,fn){team.jobs.push({at:time+delay,fn})}
function allyHit(j,e,base,k){
 const owner=team.map[j],a=baseAttack*(owner===1?1.14:1)*(bonded(1)?1.06:1)*(protectedByShark(owner)?1.3:1)
 hit(e,(base+k*a)/baseAttack,true,j)
}
function volley(){
 if(team.map[2]!==slot||++team.arrows<4)return
 team.arrows=0;proc(2,inReach(620)||p)
 for(const t of [.16,.28])later(t,()=>{
  const e=inReach(620)
  if(e){pathArrow(e);allyHit(2,e,30,.45)}
 })
}
function pathArrow(e){team.art.push({j:2,t:time,d:.14,x:p.x-60*p.face,y:p.y-16,tx:e.x,ty:e.y,arrow:true})}
function allyTick(dt){
 const a=team
 a.stats[slot].active+=dt
 a.shield=Math.max(0,Math.min(a.shield,Math.ceil((a.end-time)*(a.initial||0)/5)))
 a.art=a.art.filter(b=>time<b.t+b.d)
 const jobs=a.jobs;a.jobs=[]
 for(const q of jobs)if(q.at<=time)q.fn();else a.jobs.push(q)
 for(const j of [0,4,5,6]){
  const i=a.map[j]
  if(i<0||unit(i).h<=0||time<a.ready[j]||i!==slot&&j!==5)continue
  if(j===0){
   proc(j,p,3)
   for(let k=1;k<=3;k++)later(k,()=>{grant(i,.05,j);if(slot===i)fx(p,'技力 +5%',ice)})
  }else if(j===5){
   const q=squad.map((_,k)=>unit(k)).filter(u=>u.h>0&&u.h<u.max).sort((x,y)=>x.h/x.max-y.h/y.max)[0]
   if(!q)continue
   const h=Math.min(q.max-q.h,Math.round(q.max*.08*1.1))
   proc(j);q.h+=h;a.stats[8].heal+=h
   if(q===p)fx(p,'+'+h,ice);else hint(roster[squad.indexOf(q)]+'  +'+h,ice)
  }else{
   const targets=E.filter(e=>e.h>0&&dist(e)<560)
   if(!targets.length)continue
   const near=(e,q,r)=>Math.hypot(q.x-e.x,q.y-e.y)<=r
   if(j===6){
    const e=targets.sort((x,y)=>dist(x)-dist(y))[0];proc(j,e);allyHit(j,e,40,.6)
    for(const q of E)if(q.h>0&&near(e,q,90)){q.chill=time+3;a.stats[9].control++}
   }else{
    const count=e=>targets.filter(q=>near(e,q,130)).length
    const {x,y}=targets.sort((u,v)=>count(v)-count(u))[0]
    proc(j,{x,y},1.16)
    later(.8,()=>{
     for(const e of E)if(e.h>0&&near(e,{x,y},130)){
      allyHit(4,e,150,2.4)
      if(e.h<=0)continue
      if(e.i===2){
       if(!(e.broken>time)&&(e.balance=(e.balance||0)+5)>=100){e.balance=0;e.broken=time+4}
      }else{
       e.lift=time+1.5
       if(relay.cast?.e===e&&!relay.cast.lock)relay.cast=null
      }
      a.stats[7].control++
     }
    })
   }
  }
 }
}

// Six poses per chassis. All coordinates here are in local pixel units.
function chassis(j,x,y,s,f=2,face=1){
 const color=allies[j][6],dark='#101d29',steel='#496476',lit='#f3f0d9'
 g.save();g.translate(Math.round(x),Math.round(y));g.scale(s*face,s)
 const z=[0,1,3,5,3,1][f],b=(x,y,w,h,c)=>box(x,y,w,h,c)
 g.translate(0,-Math.floor(z/2))
 for(let k of [-1,1]){
  b(k*6-2,3,5,3+z,color);b(k*6-1,4,2,2+z,lit)
  b(k*6-3,-4,6,9,dark);b(k*6-2,-3,4,6,steel);b(k*6-2,-3,4,2,color)
 }
 b(-6,-8,12,14,dark);b(-4,5,8,2,dark);b(-5,-7,10,5,color)
 b(-5,-2,10,5,steel);b(-3,1,6,4,dark);b(-1,2,3,2,color)
 b(-6,-6,13,6,dark);b(-2,-5,8,2,color);b(3,-5,2,2,lit)
 b(-4,-9,7,2,lit);b(-5,-11,1,4,steel);b(-6,-12,3,2,color)
 if(j===0){b(8,-12-z,1,20,lit);b(-1,-12-z,9,5,color);b(-3,-11-z,4,5,lit)}
 if(j===1){b(6,-8+z,2,12,dark);b(8,-9+z,4,10,lit);for(let i=0;i<5;i++)b(12,-9+z+i*2,2,1,color)}
 if(j===2){b(5,0,8+z,3,dark);b(7+z,-3,2,9,color);b(8,1,7+z,1,lit)}
 if(j===3||j===7){b(5+z,-7,6,13,dark);b(6+z,-6,4,11,color);b(7+z,-4,2,7,j===3?steel:lit);b(7+z,6,2,2,color)}
 if(j===4){for(let i=-1;i<2;i++){b(i*5-1,-13-z+Math.abs(i)*2,3,4,color);b(i*5,-14-z+Math.abs(i)*2,1,3,lit)}}
 if(j===5){b(5,-5-z,7,7,dark);b(6,-3-z,5,2,color);b(8,-4-z,1,5,color)}
 if(j===6){b(9,-8,1,15,lit);dot(9,-8-z,4,color,1);b(8,-9-z,2,3,lit)}
 g.restore()
}
function signature(j,x,y,u,r){
 const col=allies[j][6]
 g.save();g.translate(x,y);g.globalAlpha*=Math.min(1,(1-u)*5)
 if(j===4){
  g.scale(1,tilt);dot(0,0,r,col,3)
  for(let k=0;k<8;k++)dot(0,0,r*(1-.4*u),col,3,k*pi/4,k*pi/4+.25)
  if(u<.69){const h=250*(1-u/.69);path([[0,-h],[18,-h-85],[28,-h]],col);dot(0,-h,15,gold)}
  else{dot(0,0,r*(u-.69)*3,'#ff803c88');dot(0,0,r*(u-.69)*3,white,5)}
 }else if(j===5||j===0){
  for(let k=-1;k<=1;k++){const h=-75*((u*3+k*.23+1)%1);box(k*21-2,h,5,15,col);box(k*21-7,h+5,15,5,col)}
 }else if(j===6){g.scale(1,tilt);dot(0,0,r*u,col,4);dot(0,0,r*u*.7,col,2)}
 else if(j===3||j===7){
  for(let k=0;k<6;k++){const a=k*pi/3;dot(0,-24,37+u*12,col,5,a,a+.88)}
 }else if(j===2){for(let k of [0,.17]){const x=140*Math.min(1,Math.max(0,(u-k)*2));box(x,-20-k*55,32,4,col)}}
 else dot(0,-25,43+20*u,col,8,u*5,u*5+3)
 g.restore()
}
function drawTeam(){
 for(const e of E)if(e.chill>time||e.lift>time)oval(e.x,e.y*tilt,e.r,6,e.chill>time?'#bb86ff99':'#ffc96799')
 let shown=0
 for(const b of team.art){
  const u=(time-b.t)/b.d,{j,x,y,tx,ty}=b
  if(b.arrow){const h=Math.min(1,u*2);path([[x+(tx-x)*h,(y+(ty-y)*h)*tilt-21],[tx,ty*tilt-21]],gold,3);continue}
  if(j!==2)signature(j,tx,ty*tilt,u,j===4?130:90)
  if(shown++>=2)continue
  g.save();g.globalAlpha=Math.max(0,Math.min(1,.35+u*4,(1-u)*5))
  chassis(j,x,y*tilt-30,3,Math.floor(u*6),tx<x?-1:1);g.restore()
 }
 if(team.map[7]===slot&&team.shield)dot(p.x,p.y*tilt-38,52,'#ffafd498',3)
 if(protectedByShark(slot))dot(p.x,p.y*tilt-38,56,'#ff526a',time>team.lock-1?6:2)
}
function teamHUD(){
 let y=H-(W<1190?320:180)
 members(team,slot).forEach((j,k)=>{
  const x=18+k*88,t=team.ready[j]-time,col=allies[j][6]
  box(x,y,84,37,'#09151eeb');box(x,y,3,37,col)
  chassis(j,x+19,y+21,1.3)
  const active=team.art.some(b=>b.j===j)
  txt(allies[j][0],x+58,y+10,12,col,'center')
  txt(j===2?team.arrows+'/4':j===1&&protectedByShark(slot)?(team.lock-time).toFixed(1):t===Infinity?'已用':active?'生效':t>0?t.toFixed(1):'待命',x+58,y+26,13,active?gold:white,'center')
  if(t>0&&period[j])box(x,y+35,84*(1-t/period[j]),2,col)
 })
 if(team.map[7]===slot&&team.shield)box(W<1190?108:119,y+109,152*team.shield/team.initial,4,'#ffafd4')
 if(stunned())txt('眩晕 · 可换人',W/2,H/2-92,19,gold,'center')
}
let pageScale=1,pageX=0,pageY=0
function tile(x,y,w,h,label,fn,on=false){
 box(x,y,w,h,on?gold:'#223945');box(x,y,3,h,on?white:'#54767b')
 txt(label,x+w/2,y+h/2,Math.min(18,(w-6)/Math.max(1,label.length)),on?ink:white,'center')
 btn(pageX+x*pageScale,pageY+y*pageScale,w*pageScale,h*pageScale,fn)
}
function closePage(){mode=mode==='report'?returnMode:mode==='allyDemo'?'studio':'home'}
function teamPage(t){
 box(0,0,W,H,'#0b161e')
 const narrow=W/H<1.22&&mode==='formation',w=narrow?640:1100,h=narrow?1050:690
 pageScale=Math.min(W/w,H/h);pageX=(W-w*pageScale)/2;pageY=(H-h*pageScale)/2
 g.save();g.translate(pageX,pageY);g.scale(pageScale,pageScale)
 box(8,12,w-16,h-24,'#12232d');box(8,12,w-16,3,gold)
 tile(24,29,90,42,'‹ 返回',closePage)
 txt({formation:'协战编队',report:'作战贡献',allyDemo:'角色动作  /  协战'}[mode],137,50,24,white,'left',true)
 if(mode==='formation')formation(w,narrow)
 else if(mode==='report')report()
 else demoTeam(t)
 g.restore();pageScale=1;pageX=pageY=0
}
function formation(w,narrow){
 tile(w-151,29,126,42,'保存编队',()=>{
  plan=draft
  try{localStorage.setItem(planKey,JSON.stringify(plan))}catch{}
  mode='home'
 },true)
 const cap=limits[draft.kind],cw=narrow?200:224
 ;['自由 · 3位','精简 · 1位','无协战'].forEach((n,i)=>tile(24+128*i,88,120,41,n,()=>{
  draft.kind=i
  for(let s=0;s<3;s++)for(const j of members(draft,s).slice(limits[i]))draft.map[j]=-1
 },draft.kind===i))
 const preset=plans.findIndex(a=>a.every((v,j)=>draft.map[j]===v))
 tile(w-202,88,177,41,(['默认','重岳核心','艾雅核心','高频轮换'][preset]||'自定义')+'  /  换预设',()=>{
  draft.kind=0;draft.map=plans[(preset+1)%plans.length].slice()
  targetSlot=0;selectedAlly=members(draft,0)[0]
 })
 roster.forEach((name,i)=>{
  const x=24+cw*i
  box(x,148,cw-9,221,'#0a1922');box(x,148,cw-9,3,tones[i])
  compassUI.portrait(x+33,180,22,i,tones[i])
  txt(name,x+69,180,21,tones[i])
  const list=members(draft,i)
  for(let k=0;k<3;k++){
   const j=list[k],y=212+k*51
   tile(x+6,y,cw-21,44,k>=cap?'—':j==null?'＋  空位':allies[j][0],()=>{
    if(k>=cap)return
    targetSlot=i*3+k
    if(j!=null)selectedAlly=j
   },k<cap&&targetSlot===i*3+k)
   if(j!=null)chassis(j,x+31,y+25,1.5)
  }
 })
 const bx=narrow?24:707,by=narrow?389:148,bw=narrow?296:179
 txt('职业羁绊  /  全队',bx,by+14,18,gold)
 bonds(draft).forEach((n,j)=>{
  const x=bx+j%2*bw,y=by+37+Math.floor(j/2)*46,need=j===5?1:2
  box(x,y,bw-6,40,n>=need?'#20504c':'#192f39')
  txt(allies[j][1]+'  '+n+'/'+need,x+10,y+20,16,n>=need?ice:white)
  txt(['','攻+6%','','减伤5%','技+10%','疗+10%','',''][j],x+bw-14,y+20,14,n>=need?ice:'#7e949e','right')
 })
 const y=narrow?629:388,col=narrow?4:8,width=(w-42)/col
 txt('干员库   /   先选上方位置，再点下方干员配置或转移',24,y+10,16,ice)
 allies.forEach(([name,role,stars,,,,color],j)=>{
  const x=24+j%col*width,b=y+32+Math.floor(j/col)*93
  tile(x,b,width-7,86,'',()=>{
   selectedAlly=j
   const i=Math.floor(targetSlot/3),k=targetSlot%3
   if(k>=cap)return
   const old=members(draft,i)[k];if(draft.map[j]===i){targetSlot=i*3+members(draft,i).indexOf(j);return}
   if(old!=null)draft.map[old]=-1
   draft.map[j]=i;targetSlot=i*3+members(draft,i).indexOf(j)
  })
  if(j===selectedAlly)box(x,b,width-7,3,gold)
  chassis(j,x+27,b+42,1.75)
  txt(name,x+55,b+23,17,color);txt(role+' '+stars+'★',x+55,b+45,13,white)
  txt(roster[draft.map[j]]||'未绑定',x+12,b+70,14,ice)
 })
 const a=allies[selectedAlly],bottom=narrow?854:526
 txt(a[0]+'   /   '+a[3],24,bottom+19,20,a[6])
 txt(a[4],24,bottom+60,narrow?16:19,white);txt(a[5],24,bottom+93,16,ice)
 tile(w-146,bottom,120,39,'卸下所选',()=>draft.map[selectedAlly]=-1)
}
function demoTeam(t){
 const f=still<0?Math.floor(t/340)%6:still,j=selectedAlly,a=allies[j],u=(f+.5)/6
 allies.forEach((q,i)=>tile(24+132*i,90,124,48,q[0],()=>{selectedAlly=i;still=-1},i===j))
 box(24,155,1048,276,'#0a1922')
 for(let k=0;k<13;k++)box(38+k*84,159,1,265,'#152634')
 oval(486,370,140,19,'#233a44')
 g.save();g.globalAlpha=[.42,.78,1,1,1,.42][f];chassis(j,486,305,8,f);g.restore()
 signature(j,668,324,u,128)
 txt(['周期回复','致命伤害','第 4 次普攻','护盾受击','敌群聚集','队友受伤','敌人接近','主战入场'][j],63,212,21,a[6])
 txt(['显现','准备','发力','释放','收势','退场'][f],63,252,18,white)
 txt(a[0]+'   /   '+a[3],36,469,24,a[6]);txt(a[4],36,511,20,white);txt(a[5],36,547,18,ice)
 for(let i=0;i<6;i++)tile(32+i*136,592,127,53,'帧  0'+(i+1),()=>still=i,f===i)
 tile(865,592,190,53,still<0?'暂停慢放':'继续慢放',()=>still=still<0?f:-1)
}
function report(){
 const sum=team.stats.reduce((n,q)=>n+q.damage,0)
 txt('战斗 '+time.toFixed(1)+' 秒   /   有效伤害 '+Math.round(sum),1056,51,18,gold,'right')
 const cols=[42,206,305,408,517,613,708,808,913,1014]
 ;['干员','触发','伤害','占比','治疗','吸收','控制','技力','击杀','在场秒'].forEach((s,i)=>txt(s,cols[i],111,17,ice))
 let y=153
 team.stats.forEach((s,i)=>{
  if(i>=3&&team.map[i-3]<0)return
  box(26,y-19,1046,39,i<3?'#26454a':'#192f3b')
  const share=s.damage/(sum||1)
  box(408,y+13,80*share,2,gold)
  ;[i<3?roster[i]:allies[i-3][0],s.casts,Math.round(s.damage),(100*share).toFixed(1)+'%',s.heal,s.block,s.control,s.sp.toFixed(1),s.kills,i<3?s.active.toFixed(1):'—'].forEach((v,k)=>txt(v,cols[k],y,17,k===0?(i<3?tones[i]:allies[i-3][6]):white))
  y+=43
 })
 txt('占比按有效伤害计算 · 控制按命中目标计 · 技力仅统计协战实际补给 · 主战触发含支援',32,641,16,ice)
}

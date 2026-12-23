// Both compass dials use the same clocks as their input handlers.
function resources(){
 const r=relay,c=warning(),pick=selected(),has=pick!==slot
 const danger=c&&!c.lock&&!c.evaded&&insideCast(c)
 const available=danger&&counterable(c)&&canAssist()
 const urgent=danger&&remain(c)<=.35001
 const swap=Math.max(0,r.swap-time),link=time<r.link
 const combatLock=r.dash||time<r.evade||r.pose&&!r.pose.done
 return {r,c,pick,has,danger,available,urgent,swap,link,
  bars:[
   {label:'支援',key:'空格',color:'#ffc755',n:r.points,max:3,left:7-time%7,period:7,
    block:!has?'无队友':swap>0?'冷却 '+seconds(swap):combatLock?'动作中':'',hot:urgent&&available,action:' '},
   {label:'闪避',key:'右键',color:'#61e6ff',n:r.dodge,max:2,left:Math.max(0,r.recover-time),period:4,
    block:combatLock?'动作中':'',hot:urgent&&!available&&r.dodge>0&&!combatLock,action:'dodge'}
  ]}
}
function seconds(n){return (Math.ceil(n*10)/10).toFixed(1)+'s'}
function resourceIcon(j,x,y,size,col){
 g.save();g.translate(x,y);g.scale(size/20,size/20)
 if(j){
  for(let i of [-5,3])path([[i,-8],[i+6,0],[i,8],[i-5,8],[i+1,0],[i-5,-8]],col)
 }else{
  path([[0,-10],[9,-7],[8,3],[0,10],[-8,3],[-9,-7]],col)
  path([[0,-6],[5,-4],[4,2],[0,6]],'#0617249c')
 }
 g.restore()
}

const compassUI=(()=>{
 const w='#fffbef',m='#98f1c3',a='#ffcb56',b='#6eeaff',ink='#09121a',grey='#a6bbbd',rust='#fa816b',bronze='#b69b66'
 const at=(x,y,f,rot=0)=>{g.save();g.translate(x,y);g.rotate(rot);f();g.restore()}
 const line=(x,y,X,Y,k,d=1)=>path([[x,y],[X,Y]],k,d)
 const text=(s,x,y,z=16,k=w,align='center',ser=false)=>{g.save();g.shadowColor='#000';g.shadowBlur=4;g.shadowOffsetY=1;txt(s,x,y,z,k,align,ser);g.restore()}
 const number=(s,x,y,z,k=w)=>{g.save();g.font='italic 900 '+z+'px Arial';g.textAlign='center';g.textBaseline='middle';g.fillStyle=k;g.fillText(s,x,y);g.restore()}
 const ring=(x,y,r,k,width=2,s=0,e=T)=>dot(x,y,r,k,width,s,e)
 const gem=(x,y,r,k)=>path([[x-r,y],[x,y-r],[x+r,y],[x,y+r]],k)
 const key=(s,x,y,k=w)=>{let l=s.length>1?44:24;box(x-l/2,y-11,l,22,k);txt(s,x,y,14,ink,'center')}
 const fade=(y,h,rev=false)=>{let z=g.createLinearGradient(0,y,0,y+h);z.addColorStop(rev?1:0,'#05121af2');z.addColorStop(rev?0:1,'#05121a00');box(0,y,W,h,z)}
 const portrait=(x,y,r,j=2,k=m)=>{
  dot(x,y,r+2,ink);ring(x,y,r,k,2)
  g.save();g.beginPath();g.arc(x,y,r-2,0,T);g.clip()
  box(x-r,y-r,2*r,2*r,'#253843')
  if(j===2)guardian(x,y+r*1.85,r*2.55,1,time||0)
  if(j===0)g.drawImage(I[0],26,25,44,43,x-r,y-r,r*2,r*2)
  if(j===1)g.drawImage(I[7],14,388,60,51,x-r*1.12,y-r,2.34*r,2*r)
  g.restore()
 }
 const bar=(x,y,L,h,n,k)=>{box(x-2,y-2,L+4,h+4,'#07121c');box(x,y,L,h,'#455160');box(x,y,L*n,h,k);box(x,y,L*n,2,'#ffffff55')}
 return {at,line,text,number,ring,gem,key,fade,portrait,bar,bronze,rust,m,grey}
})()

function compassHeader(){
 const {text,fade,gem,bar,bronze,m,rust}=compassUI
 const cx=W/2,compact=W<875
 const clock=String(Math.floor(time/60)).padStart(2,'0')+':'+String(Math.floor(time%60)).padStart(2,'0')
 fade(0,150)
 text('黑流树海',24,31,20,white,'left',true)
 text('击破  '+kills,24,57,15,m,'left')
 text(clock,W-99,30,21)
 text('Ⅱ',W-34,29,21)
 text(muted?'静音':'音量 '+levelPct+'%',W-65,65,14,m)
 btn(W-65,0,62,49,pause)
 btn(W-120,50,111,38,toggleSound)
 const span=Math.min(420,W-310)
 if(raid){
  const r=raid,left=Math.max(0,Math.ceil(r.end-time))
  let name='卡德霍，黑流之源',ratio=boss.h/boss.max
  if(r.phase===1){name='清剿残敌   ·   剩余 '+E.length;ratio=Math.min(1,E.length/7)}
  if(r.phase===2){name='痛楚化身   ·   击破 '+r.rage+' / 3';ratio=(E.reduce((v,e)=>v+e.h,0)/90000+3-r.echoes.length)/3}
  text(name,cx,30,21,white,'center',true)
  bar(cx-span/2,53,span,6,Math.max(0,ratio),rust)
  for(let side of [-1,1])gem(cx+side*(span/2+10),56,4,bronze)
  text((left<=24?'狂暴 +25%  ':'湮灭  ')+left+'s',compact?24:115,compact?82:57,14,left<=24?rust:gold,'left')
  if(r.slow>time||r.stun>time)text(r.stun>time?'震晕':'攻速降低 '+seconds(r.slow-time),24,109,15,rust,'left')
 }else{
  text('领袖抵达   '+Math.ceil(60-time)+' s',cx,31,19,m)
  bar(cx-span/2,53,span,5,Math.min(1,time/60),m)
 }
}

function compassDial(b,j,x,y){
 const {ring,text,number,key}=compassUI,k=b.color,r=38
 const empty=!b.n,accent=empty?'#ff937d':k
 if(b.hot)glow(x,y,71,k+'99')
 dot(x,y,r+5,'#08131df5')
 const start=pi*.72,step=1.56*pi/b.max
 for(let i=0;i<b.max;i++){
  const from=start+i*step,to=from+step-.09
  ring(x,y,r,'#374753',8,from,to)
  if(i<b.n)ring(x,y,r,k,8,from,to)
  else if(i===b.n){
   const progress=Math.max(0,Math.min(1,1-b.left/b.period))
   ring(x,y,r,k+'aa',4,from,from+progress*(to-from))
  }
 }
 if(b.hot)ring(x,y,r+6,'#fffbdb',1.5,start,start+step*b.max-.09)
 resourceIcon(j,x-13,y,20,k)
 number(b.n,x+11,y+2,28,empty?accent:white)
 key(touchControls?b.label:b.key,x,y+r-1,k)
 text(b.label+'  '+(b.n<b.max?seconds(b.left):'已满'),x,y-61,16,accent)
 const status=b.block||(empty?'耗尽':b.hot?'立即'+b.label:'')
 if(status)text(status,x,y-83,14,b.hot?k:'#ffb294')
 btn(x-52,y-55,104,108,()=>relayInput(b.action))
}

function compassSkill(j,x,y,r){
 const {ring,text,gem,key,grey}=compassUI,main=j===2
 const value=saria?[guard.aid,guard.med,guard.sp][j]:charge[j]
 const max=(saria?[10,8,24]:sheep?[12,6,19]:[9,20,8])[j]
 const active=saria&&main?guard.field?.end:sheep?[chant,0,volcano][j]:0
 const auto=main&&!saria&&!sheep&&uses>=5,ready=main&&!auto&&value>=max
 const k=main?gold:ice
 if(main){
  for(let i=0;i<8;i++)gem(x+60*Math.cos(i*pi/4),y+60*Math.sin(i*pi/4),i%2?3:6,ready?gold:'#96784e')
  ring(x,y,54,'#b69b66',1)
 }
 dot(x,y,r+4,'#07131c')
 ring(x,y,r,'#51616b',main?4:3)
 if(ready)glow(x,y,r+21,'#ffbd4466')
 ring(x,y,r,k,main?4:3,-pi/2,-pi/2+Math.min(1,value/max)*T)
 icon(x,y,j,r*1.3)
 const status=active>time?seconds(active-time):auto?'自动':ready?'就绪':saria&&j===0?'储备 '+Math.floor(value/5)+'/2':sheep&&j===1?'储备 '+Math.floor(value/2)+'/3':Math.floor(value)+' / '+max
 if(main){
  if(!touchControls&&!auto)key('R',x+r*.74,y+r*.68,k)
  text(names[j]+' · '+status,x,y+86,17,k,'center',true)
  btn(x-55,y-55,110,120,()=>relayInput('r'))
 }else{
  text(names[j],x,y+49,15,white)
  text(status,x,y+69,14,grey)
 }
}

function compassTeam(state,raised){
 const {r,pick,has,swap,link}=state
 const {text,portrait,bar,m,ring,grey}=compassUI
 const y=H-(raised?223:83),x=raised?54:65,l=x+54
 portrait(x,y,raised?34:39,slot,m)
 text(roster[slot],l,y-24,21,white,'left',true)
 const info=saria?'护服 '+guard.stack:sheep?volcano>time?'火山':chant>time?'咏唱':'术师':uses>=5?'觉醒':'我无 '+uses+'/5'
 text(info,l+152,y-23,14,m,'right')
 bar(l,y,152,9,Math.max(0,p.h)/p.max,p.h<p.max*.3?'#ff755f':m)
 text(Math.max(0,p.h)+' / '+p.max,l,y+30,16,white,'left')
 if(saria&&r.shield)text('盾 '+r.shield,l+153,y+30,14,ice,'right')
 if(squad[slot].buff>time)text('强化 '+seconds(squad[slot].buff-time),l,y-51,14,gold,'left')
 owned.forEach((i,j)=>relic(i,18+j*35,y-84,31))
 // The larger, gold-rimmed portrait always represents the next support.
 const reserves=[0,1,2].filter(i=>i!==slot).sort((a,b)=>(b===pick)-(a===pick))
 const left=W-(raised?193:210)
 reserves.forEach((i,j)=>{
  const z=left+98*j,size=j?25:33,hp=Math.max(0,squad[i].h/squad[i].max)
  g.save()
  if(!hp)g.globalAlpha=.4
  portrait(z,y-7,size,i,!j&&has?gold:grey)
  ring(z,y-7,size+4,m,3,-pi/2,-pi/2+hp*T)
  g.restore()
  text(hp?roster[i]+' '+Math.ceil(hp*100)+'%':'重伤',z,y+44,14,!j&&has?gold:grey)
  if(hp)btn(z-43,y-49,86,108,j?cycleReserve:()=>relayInput('swap'))
 })
 const next=!has?'无队友':link?'失衡连携':swap>0?'冷却 '+seconds(swap):['拳架','回避','盾反'][pick]
 text(has?(touchControls?'点按换人':'中键换人')+' · '+next:next,left,y-64,14,gold)
 text(touchControls?'点按预选':'滚轮预选',left+110,y-64,14,grey)
 return [l,y,152]
}

function relayHUD(){
 const state=resources(),{r,c,danger,urgent,available,bars}=state
 const {at,line,text,fade,bronze}=compassUI
 const cx=W/2,raised=W<1190,span=Math.min(279,W/2-(raised?64:302))
 const y=H-119
 fade(H-(raised?320:191),raised?320:191,true)
 const hp=compassTeam(state,raised)
 at(cx,H+209,()=>{
  g.scale(span/279,1)
  for(let radius of [350,356])dot(0,0,radius,bronze+'88',1,pi*1.214,pi*1.786)
  for(let i=-29;i<=29;i++)at(0,0,()=>line(0,-357,0,-(i%5?361:367),bronze,1.5),i*.029)
 })
 compassSkill(0,cx-span*.46,y+26,30)
 compassSkill(1,cx+span*.46,y+26,30)
 compassSkill(2,cx,y,46)
 bars.forEach((b,j)=>compassDial(b,j,cx+(j?span:-span),H-71))
 damageFeedback(...hp)
 if(mode!=='run')return
 drawAim()
 const safe=c&&!danger&&!c.lock&&!c.evaded
 const instruction=available?urgent?'金闪 · '+(touchControls?'支援':'空格支援'):'等待金闪':c?.kind===0?'进入绿色环带':!r.dodge?'闪避耗尽 · 走出范围':urgent?'红闪 · '+(touchControls?'闪避':'右键闪避'):'准备闪避'
 if(danger||safe){
  const message=moveNames[c.kind]+'   /   '+(safe?'已离开范围':instruction+'   '+Math.ceil(remain(c)*1000)+' ms')
  text(message,cx,83,16,safe?ice:available?gold:'#ff8c82')
 }else if(r.note?.end>time)text(r.note.text,cx,83,16,r.note.color)
 if(danger&&urgent)starCue(c,available)
}

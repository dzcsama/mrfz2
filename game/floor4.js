const relicNames='无 锈蚀刀片 疗养体验卡 香草沙士汽水 热水壶 异铁小圆盾 野外缝合包 接力棒 破损的秒表 潮痕磨石 护林员的绑腿 裂纹镜片 防潮披肩 迟来的掌声 潮汐蓄电池 玻璃温室标本 救生浮标 逆流刻针 合编名册'.split(' ')
const relicDesc=['','攻击 +6%','攻速 +8%','自然回复 +0.2 技力/秒','生命上限 +10%，保持比例','减伤 4%','战后最低生命者恢复 8%','切入攻击 +15% 持续4秒 / 冷却8秒','极限闪避攻速 +20% 持续4秒 / 冷却6秒','一二技能伤害 +12%','移速 +6%','对精英和首领伤害 +10%','每人首次入场获得 10% 盾 6 秒','支援追击 220% / 冷却5秒','精二首次入场三技能 +25%','每5次普攻范围伤害 140%','全队首次低于35%生命获得18%盾5秒','极限闪避标记目标5秒，增伤22% / 冷却6秒','每种羁绊攻击+4%，最多3种']
function hasRun(n){return !!trip?.items.includes(n)}
function rollRun(rare,count=3){
 let t=trip,alive=t.party.filter(i=>t.hp[i]),res=[]
 let bag=shuffleRun(relicNames.map((_,i)=>i).slice(1)).filter(i=>!hasRun(i)&&(![7,13].includes(i)||alive.length>1)&&(i!==14||alive.some(j=>t.rank[j]===2))&&(i!==18||bondList().trim())&&(i!==6||futureBattle())&&(i!==9||alive.some(j=>j!==2))&&(i!==3||alive.some(j=>j!==0)))
 while(res.length<count&&bag.length){
 let k=-1
 if(t.pending==='reward'&&t.fights.length===2&&res.length>=rare){
 let wanted=res.length===rare?[1,2,11]:[4,5,6,12]
 k=bag.findIndex(i=>wanted.includes(i))
 }
 if(k<0)k=bag.findIndex(i=>(i>=13)===(res.length<rare))
 res.push(...bag.splice(Math.max(0,k),1))
 }
 return res
}
function itemCard(i,fn,ok=true,prefix=''){return action(prefix+'<b>'+relicNames[i]+'</b>　'+(i>=13?'稀有':'普通')+'<small>'+relicDesc[i]+'</small>',fn,ok)}
function gainRun(n){
 if(!n||hasRun(n))return
 if(n===4)trip.hp=trip.hp.map((h,i)=>Math.round(h*1.1))
 trip.items.push(n);trip.log.push('获得 '+relicNames[n])
}
function inventoryRun(){screenPage('收藏品',trip.items.map(i=>itemCard(i,null,false)).join('')||'尚未获得',action('返回',backRun))}
function lowRun(){return trip.party.filter(i=>trip.hp[i]>0).sort((a,b)=>trip.hp[a]/maxRun(a)-trip.hp[b]/maxRun(b))[0]}
function healRun(i,r){trip.hp[i]=Math.min(maxRun(i),trip.hp[i]+Math.round(r*maxRun(i)))}
function entryRun(swap=false){
 const s=stageRun
 if(!swap)Object.assign(s,{seen:[],shield:[[],[],[]],hits:[0,0,0],support:0,dodge:0,relicDamage:0,blocked:0})
 if(swap&&hasRun(7)&&!(s.baton>time)){s.baton=time+8;s.buff=slot}
 if(s.seen.includes(slot))return
 s.seen.push(slot)
 if(slot===1&&trip.rank[1])charge[1]=Math.min(6,charge[1]+2)
 if(hasRun(12))shieldRun(slot,.1,6)
 if(hasRun(14)&&trip.rank[slot]===2){
 if(saria)guard.sp=Math.min(24,guard.sp+6)
 else charge[2]=Math.min(sheep?19:8,charge[2]+(sheep?4.75:2))
 }
}
function shieldRun(i,f,d){stageRun.shield[i].push({h:Math.round(unit(i).max*f),end:time+d})}
function absorbRun(n){
 if(hasRun(5))n=Math.round(n*.96)
 for(let a of stageRun.shield[slot].sort((a,b)=>a.end-b.end))if(a.end>time){let v=Math.min(n,a.h);a.h-=v;n-=v;stageRun.blocked+=v}
 return n
}
function floatRun(e,n){
 let s=stageRun
 s.lastHit=(warning()?.e===e?moveNames[warning().kind]:foes[e?.i]?.name||'受击')+' −'+n
 if(hasRun(16)&&!s.used&&p.h>0&&p.h<p.max*.35&&!protectedByShark(slot)){s.used=true;shieldRun(slot,.18,5)}
}
function perksRun(dt){
 let s=stageRun
 speed=1+(hasRun(2)?.08:0)+(s.quick===slot&&s.watch>time+2?.2:0)
 if(hasRun(3)){
 if(sheep)charge=charge.map((v,i)=>Math.min([12,6,19][i],v+.2*dt))
 if(saria){guard.aid+=dt*.2;guard.med+=dt*.2;if(!guard.field)guard.sp+=dt*.2}
 }
 for(let i=0;i<3;i++){
 if(trip.rank[i]<2){if(i===2)guard.sp=0;else (i===slot?charge:squad[i].charge)[2]=0}
 if(unit(i).h<=0)team.map=team.map.map(k=>k===i?-1:k)
 }
 team.counts=team.map.map((n,j)=>+([1,4,3].some((k,i)=>j===k&&unit(i).h>0))+ +(n>=0))
 if(s.refund&&volcano<=time){let a=sheep?charge:squad[1].charge;a[2]=Math.min(19,a[2]+2);s.refund=false}
}
function boostRun(i,e,j){
 let s=stageRun
 return (1+(hasRun(1)?.06:0)+(hasRun(18)?.04*Math.min(3,team.counts.filter((v,k)=>bonded(k)).length):0)+(s.buff===i&&s.baton>time+4?.15:0))*(j>=0?1:1+(hasRun(11)&&(e.elite||e.i===2)?.1:0)+(e.reversed>time?.22:0))
}
function relicHit(e,k,i){
 if(!e||e.h<=0)return
 let n=Math.min(e.h,Math.round(baseAttack*k*(i===1?1.14:1)*boostRun(i,e,-1)))
 stageRun.relicDamage+=n;e.h-=n;fx(e,n,gold);if(!e.h)kills++
}
function comboRun(){
 if(!hasRun(15)||!E.length||++stageRun.hits[slot]%5)return
 let q=priority(E)[0];for(let e of E)if(Math.hypot(e.x-q.x,e.y-q.y)<140)relicHit(e,1.4,slot)
}
function weakestRun(){
 return trip.party.filter(i=>i!==slot&&unit(i).h>0).sort((a,b)=>unit(a).h/unit(a).max-unit(b).h/unit(b).max)[0]
}
function extraHeal(){
 let i=weakestRun()
 if(i==null||stageRun.med>time)return
 let u=unit(i),h=Math.min(u.max-u.h,Math.round(.02*u.max))
 u.h+=h;team.stats[2].heal+=h;stageRun.med=time+8
}
function talentRun(){
 if(trip.rank[slot]!==2)return
 if(!slot)relay.sweep=time+8
 if(sheep)stageRun.refund=true
 if(saria)shieldRun(weakestRun()??slot,.08,6)
}
function supportRun(c){
 let s=stageRun;s.support++;if(saria)talentRun()
 if(hasRun(13)&&!(s.clap>time)){s.clap=time+5;relicHit(c.e,2.2,s.previous??slot)}
}
function dodgeRun(c){
 let s=stageRun;s.dodge++
 if(adjacent(1)===slot&&!(s.solo>time)){s.solo=time+8;talentRun()}
 if(hasRun(8)&&!(s.watch>time)){s.watch=time+6;s.quick=slot}
 if(hasRun(17)&&!(s.needle>time)){c.e.reversed=time+5;s.needle=time+6}
 if(!(s.balance>time)&&(c.e.elite||c.e.i===2)){
 s.balance=time+3;let e=c.e;e.balance=(e.balance||0)+8;if(e.balance>=100){e.broken=time+4;e.balance=0}
 }
}
function futureBattle(){
 const seen=new Set([trip.at]),todo=[[trip.at,trip.ap]]
 for(let [i,left] of todo){
 if(i===14||left<=0)continue
 for(let n of neighbors(i))if(!seen.has(n)){
 if(payRun[n]&&!trip.done.includes(n))return true
 seen.add(n);todo.push([n,left-1+(n===6&&!trip.done.includes(6)?2:0)])
 }
 }
 return false
}

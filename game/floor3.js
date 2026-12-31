const skillRun=(i,j)=>trip?.skills[i][j]||0,awakeRun=()=>[5,4,4,3][skillRun(0,2)]
const shuffleRun=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function partyRun(){
 const t=trip
 return '<small>'+t.party.map(i=>roster[i]+' 精'+t.rank[i]+' · '+(t.hp[i]?t.hp[i]+'/'+maxRun(i):'重伤')).join('　')+'</small>'+action('队伍与招募 · '+t.tickets.length+' 券',()=>manageRun())+action('收藏品 '+t.items.length,inventoryRun)
}
function backRun(){
 let t=trip
 saveRun()
 if(t.pending==='service')serviceRun()
 else if(t.pending==='reward')lootRun()
 else goMap()
}
function ticketRun(type){trip.tickets.push({type})}
function manageRun(){
 let t=trip
 saveRun()
 let body='<small>专精券 '+t.training+'　第三位要求 Lv.5 且一人精二　 /　点击协战改绑</small><div class="cards">'
 for(let i of t.party){
 let r=t.rank[i],cost=r+2
 body+='<aside><b>'+roster[i]+'　精'+r+'</b>　'+t.hp[i]+'/'+maxRun(i)+'<br>'+action('设为首发',()=>{t.party.splice(t.party.indexOf(i),1);t.party.unshift(i);manageRun()},!!t.hp[i]&&i!==t.party[0])
 if(r<2)body+=action('精'+(r+1)+' · Lv.'+cost+' / '+cost+'希望'+(r?' 解锁三技能':'')+'<small>'+upgradeNotes[i][r]+'</small>',()=>{t.hope-=cost;t.rank[i]++;t.log.push(roster[i]+' 精'+(r+1));manageRun()},levelRun()>=cost&&t.hope>=cost)
 body+='<small>消耗一张专精券提升一级</small>'+[fists,fireSkills,guardNames][i].map((n,j)=>action(n+' '+t.skills[i][j]+'/3'+(j===2&&r<2?' · 待精二':'')+'<small>'+(trainingNotes[i][j][t.skills[i][j]]||'已满')+'</small>',()=>{t.skills[i][j]++;t.training--;t.log.push(n+'专精');manageRun()},t.training&&t.skills[i][j]<3)).join('')+'<small>协战 '+t.bind.filter(x=>x===i).length+'/'+(1+r)+'</small>'+boundCards(i)+'</aside>'
 }
 screenPage('队伍整编',body+'</div>候补 '+boundCards(-1)+'<aside>羁绊　'+bondList()+'</aside>'+t.tickets.map((v,j)=>action(v.type+'招募券',()=>recruitRun(j))).join(''),action('返回',backRun))
}
function boundCards(i){
 let t=trip
 return t.bind.map((k,j)=>k!==i?'':action(allies[j][0],()=>screenPage(allies[j][0],allies[j][4]+'<br>'+[...t.party,-1].map(n=>action(roster[n]||'候补',()=>{t.bind[j]=n;manageRun()},t.bind.filter(x=>x===n).length<(n<0?4:t.rank[n]+1))).join(''),action('返回',manageRun)))).join('')
}
const bondCounts=()=>trip.bind.map((n,j)=>+([1,4,3].some((k,i)=>j===k&&trip.hp[i]>0)?1:0)+ +(n>=0&&trip.hp[n]>0))
function bondList(){return bondCounts().map((n,j)=>n>=(j===5?1:2)?['','近卫 攻击+6%','','重装 减伤5%','术师 技伤+10%','医疗 治疗+10%','',''][j]:'').join(' ')||'无'}
function recruitRun(j){
 const t=trip,v=j<0?{type:'主战'}:t.tickets[j],free=j<0
 let body='',available=false
 function take(i,c,main){
 t.hope-=c
 if(main){t.hp[i]=maxRun(i);t.party.push(i)}
 else t.bind[i]=t.party.find(k=>t.bind.filter(x=>x===k).length<=t.rank[k])??-1
 t.log.push('招募 '+(main?roster[i]:allies[i][0]))
 if(free){t.first=false;backRun()}else{t.tickets.splice(j,1);manageRun()}
 }
 if(v.type!=='协战')roster.forEach((n,i)=>{
 if(!t.party.includes(i)){available=true;body+=action(n+' · 6希望',()=>take(i,6,true),t.hope>=6&&(t.party.length<2||levelRun()>=5&&t.rank.includes(2)))}})
 if(v.type!=='主战'){
 let pool=shuffleRun(allies.map((_,i)=>i).filter(i=>t.bind[i]===-2))
 v.pool=(v.pool||[]).filter(i=>pool.includes(i))
 for(let i of [...pool.filter(i=>allies[i][2]===3).slice(0,1),...pool.filter(i=>bondCounts()[i]),...pool])if(v.pool.length<3&&!v.pool.includes(i))v.pool.push(i)
 saveRun()
 for(let i of v.pool){
 available=true
 let a=allies[i],cost=a[2]===3?0:a[2]-2
 body+=action(a[0]+' · '+a[1]+' / '+cost+'希望<small>'+a[4]+'</small>',()=>take(i,cost,false),t.hope>=cost&&(t.bind.filter(x=>x===-1).length<4||t.party.some(k=>t.bind.filter(x=>x===k).length<=t.rank[k])))
 }}
 if(!available)body=action('招募池已空 · 换 2 锭',()=>{t.money+=2;t.tickets.splice(j,1);manageRun()})
 screenPage(free?'首战告捷 · 遇见同行者':v.type+'招募',body,free?action('放弃本次机会，保留希望',()=>{t.first=false;backRun()}):action('稍后招募',manageRun))
}
function finishFight(){
 let t=trip,i=t.fight,win=mode==='win'
 recordRun(win)
 if(!win||i===15)return resultRun(win?'调查完成':'调查失败')
 if(i===16){t.ap=1;return visitRun(14)}
 t.done.push(i)
 let [xp,m,h=0]=payRun[i],lv=levelRun()
 t.xp+=xp;t.money+=m
 for(let n=lv+1;n<=levelRun();n++){
 h+=[0,0,2,3,3,3,2][n]
 if(n===4)ticketRun('通用')
 if(n===5)ticketRun('主战')
 if(n===6)t.training++
 }
 t.hope+=h;t.first=i===1
 if([3,9,13].includes(i)||i===7&&t.fights.length===2)ticketRun('协战')
 if([5,11].includes(i))ticketRun('通用')
 if([7,11].includes(i))t.training++
 if(t.items.includes(6))healRun(lowRun(),.08)
 t.message=nodeNames[i]+'　经验 +'+xp+'　源石锭 +'+m+'　希望 +'+h
 t.log.push(t.message);t.pending='reward';t.offer=null;backRun()
}
function lootRun(){
 let t=trip
 if(t.first)return recruitRun(-1)
 if(t.at===1)return goMap()
 if(!t.offer)t.offer=rollRun(t.at===11?2:[5,7].includes(t.at)?1:0)
 saveRun()
 screenPage('作战胜利',t.message+'<br>选择一件收藏品<div class="cards">'+t.offer.map(i=>itemCard(i,()=>{gainRun(i);goMap()})).join('')+'</div>'+action('放弃收藏品 · +2 锭',()=>{t.money+=2;goMap()}),partyRun())
}
const upgradeNotes=[
 ['标记概率 32%，持续 3.5 秒','招架命中强化下一次拂尘'],
 ['每场首次上场获得一层点燃','回避支援命中返还 2 技力'],
 ['首次上场一层护服','招架给低生命队友 8% 护盾']]
const trainingNotes=[
 [['倍率 1350%','消耗降至 8','对精英与首领 1600%'],['目标增至 5','标记追加 750%','半径 315，目标 6'],['第 4 次觉醒','半径 190','第 3 次觉醒']],
 [['持续 8 秒','首次攻击加成 20%','攻速加成 75%'],['半径 160','标记 8 秒','溅射系数 2.2'],['目标 7','持续 5 秒','持续 5.5 秒，目标 8']],
 [['治疗 8.5%','储量 3 次','低于 60% 触发'],['治疗 5%','消耗降至 7','额外治疗搭档 2%'],['半径 215','持续 9 秒','易伤 35%']]]

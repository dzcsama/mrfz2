const skillRun=(i,j)=>trip?.skills[i][j]||0,awakeRun=()=>[5,4,4,3][skillRun(0,2)]
const shuffleRun=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){let j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function partyRun(){
 const t=trip
 return '<small>'+t.party.map(i=>roster[i]+' 精'+t.rank[i]+' · '+(t.hp[i]?t.hp[i]+'/'+maxRun(i):'重伤')).join('　')+'</small>'+action('队伍整编',()=>manageRun())+action('收藏品 '+t.items.length,inventoryRun)
}
function backRun(){
 let t=trip
 saveRun()
 if(t.invite&&t.pending!=='reward')return recruitRun()
 if(t.pending==='service')serviceRun()
 else if(t.pending==='reward')lootRun()
 else goMap()
}
function manageRun(){
 let t=trip
 saveRun()
 let body='<small>专精券 '+t.training+'　第三位要求 Lv.5 且一人精二　 /　点击协战改绑</small><div class="cards">'
 for(let i of t.party){
 let r=t.rank[i],cost=r+2
 body+='<aside><b>'+roster[i]+'　精'+r+'</b>　'+t.hp[i]+'/'+maxRun(i)+'<br>'+action('设为首发',()=>{t.party.splice(t.party.indexOf(i),1);t.party.unshift(i);manageRun()},!!t.hp[i]&&i!==t.party[0])
 body+='<small>'+upgradeNotes[i][0]+'<br>'+(r===1?'精二需要'+mainClasses[i]+'招募机会与 3 希望':upgradeNotes[i][1])+'</small>'
 body+='<small>消耗一张专精券提升一级</small>'+[fists,fireSkills,guardNames][i].map((n,j)=>action(n+' '+t.skills[i][j]+'/3'+(j===2&&r<2?' · 待精二':'')+'<small>'+(trainingNotes[i][j][t.skills[i][j]]||'已满')+'</small>',()=>{t.skills[i][j]++;t.training--;t.log.push(n+'专精');manageRun()},t.training&&t.skills[i][j]<3)).join('')+'<small>协战 '+t.bind.filter(x=>x===i).length+'/'+(1+r)+'</small>'+boundCards(i)+'</aside>'
 }
 screenPage('队伍整编',body+'</div>候补 '+boundCards(-1)+'<aside>羁绊　'+bondList()+'</aside>',action('返回',backRun))
}
function boundCards(i){
 let t=trip
 return t.bind.map((k,j)=>k!==i?'':action(allies[j][0],()=>screenPage(allies[j][0],allies[j][4]+'<br>'+[...t.party,-1].map(n=>action(roster[n]||'候补',()=>{t.bind[j]=n;manageRun()},t.bind.filter(x=>x===n).length<(n<0?4:t.rank[n]+1))).join(''),action('返回',manageRun)))).join('')
}
const bondCounts=()=>trip.bind.map((n,j)=>+([1,4,3].some((k,i)=>j===k&&trip.hp[i]>0)?1:0)+ +(n>=0&&trip.hp[n]>0))
function bondList(){return bondCounts().map((n,j)=>n>=(j===5?1:2)?['','近卫 攻击+6%','','重装 减伤5%','术师 技伤+10%','医疗 治疗+10%','',''][j]:'').join(' ')||'无'}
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
 if(n===6)t.training++
 }
 t.hope+=h;t.looted=false
 battleInvitation(i)
 if([7,11].includes(i))t.training++
 if(t.items.includes(6))healRun(lowRun(),.08)
 t.message=nodeNames[i]+'　经验 +'+xp+'　源石锭 +'+m+'　希望 +'+h
 t.log.push(t.message);t.pending='reward';t.offer=null;backRun()
}
function lootRun(){
 const t=trip
 if(t.at===1||t.looted){
  if(t.invite)return recruitRun()
  return goMap()
 }
 if(!t.offer)t.offer=rollRun(t.at===11?2:[5,7].includes(t.at)?1:0)
 saveRun()
 function choose(i){
  if(t.looted)return
  if(i)gainRun(i);else t.money+=2
  t.looted=true;backRun()
 }
 const invite=t.invite?action('招募 · '+t.invite.groups.map(inviteTitle).join(' 或 '),()=>recruitRun(),true,'pick'):''
 screenPage('作战胜利',t.message+'<br>'+invite+'<small>藏品与招募可任选处理顺序。取完两项后返回地图。</small><div class="cards">'+t.offer.map(i=>itemCard(i,()=>choose(i))).join('')+'</div>'+action('放弃收藏品 · +2 锭',()=>choose(0)),partyRun())
}
const upgradeNotes=[
 ['标记概率 32%，持续 3.5 秒','招架命中强化下一次拂尘'],
 ['每场首次上场获得一层点燃','回避支援命中返还 2 技力'],
 ['首次上场一层护服','招架给低生命队友 8% 护盾']]
const trainingNotes=[
 [['倍率 1350%','消耗降至 8','对精英与首领 1600%'],['目标增至 5','标记追加 750%','半径 315，目标 6'],['第 4 次觉醒','半径 190','第 3 次觉醒']],
 [['持续 8 秒','首次攻击加成 20%','攻速加成 75%'],['半径 160','标记 8 秒','溅射系数 2.2'],['目标 7','持续 5 秒','持续 5.5 秒，目标 8']],
 [['治疗 8.5%','储量 3 次','低于 60% 触发'],['治疗 5%','消耗降至 7','额外治疗搭档 2%'],['半径 215','持续 9 秒','易伤 35%']]]

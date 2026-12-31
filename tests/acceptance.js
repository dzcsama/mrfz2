// Standalone review build only. Reloading returns to the batch selector.
function reviewBatch(){
 const rows=[
 ['01　完整开局','清空验收队伍，从主页选择分队。',()=>{homeRun();storeRun(saveKey,null)}],
 ['02　节点与战斗','双人队，重岳精二。选择任意战斗或追猎。',()=>reviewNodes([1,3,5,7,9,11,13,16])],
 ['03　培养与编队','指挥 6 级、30 希望、18 专精券，任选干员成长。',()=>{reviewTeam();manageRun()}],
 ['04　物资与救援','一名重伤、50 锭，可直达行商、事件和休整。',()=>reviewNodes([2,4,8,10,12,14])],
 ['05　首领与结算','三人队根冠前哨，整备后挑战首领。',()=>{reviewTeam();visitRun(14)}],
 ['06　记录与复盘','查看验收版历史，或从主页开始完整一局。',historyRun]]
 screenPage('分批验收 · 独立数据','<small>刷新返回此页。跳转会替换验收版当前队伍。正常试玩存档不受影响。</small><div class="cards">'+rows.map(([a,b,f])=>action('<b>'+a+'</b><small>'+b+'</small>',f)).join('')+'</div>',action('进入主页',homeRun))
}
function reviewTeam(){
 newRun(0);Object.assign(trip,{party:[0,1,2],hp:[1550,850,2200],rank:[2,1,0],money:50,xp:34,hope:30,training:18,items:[1,2],tickets:Array.from({length:8},()=>({type:'通用'}))})
 saveRun()
}
function reviewNodes(ids){
 screenPage('指定节点',ids.map(i=>action(i+' · '+nodeNames[i]+'<small>'+objectives[i]+'</small>',()=>{
 reviewTeam()
 if(payRun[i]||i===16){
 trip.hp[2]=0;trip.party.pop()
 if(i===1){newRun(0)}
 if(i===16){trip.ap=0;return fightRun(16)}
 }else trip.hp=[900,0,1250]
 visitRun(i)
 })).join(''),action('返回',reviewBatch))
}
reviewBatch()

function bossRun(){
 openRaid()
 Object.assign(boss,{x:0,y:-154,h:210000,max:210000})
 p.y=70;raid.next=1.5;raid.end=1e8;raid.order=[];raid.cursor=0
}
function leaderRun(list){
 let r=raid
 if(!r.phase||r.forced)return list[0]
 for(let i=0;i<3;i++){
 let e=r.echoes[[1,2,0][r.cursor++%3]]
 if(list.includes(e))return e
 }
 return list[0]
}
function moveRun(e,forced){
 if(forced)return 1
 if(e.echo)return [[0,2],[3,5],[4,1]][e.index][e.turn++%2]
 let i=raid.index,k=i<2?[3,4][i]:[1,0,5,2,1,3][(i-2)%6]
 return i>1&&dist(e)>235&&[3,5].includes(k)?1:k
}
function echoHud(){
 txt(time>=150?'狂暴 +15%':time>=135?'黑流上涨':'根冠 · '+(raid.phase+1),18,84,15,gold)
 raid.echoes.forEach((e,j)=>{
 let x=W/2+(j-1)*104
 txt(e.tag+' '+Math.ceil(Math.max(0,e.h)/650)+'%',x,80,16,raid.cast?.e===e?'#ff9063':relay.focus===e?gold:white,'center')
 box(x-39,96,78*(e.balance||0)/100,3,ice)
 btn(x-48,62,96,42,()=>{if(e.h>0)relay.focus=e})
 })
}
function bossPhase(){
 let r=raid
 if(time>=135&&!r.alert){announce('黑流上涨');r.alert=true}
 if(!r.phase&&boss.h<=0){
 r.phase=1;r.cast=null;r.dead=time;r.trace=null;announce('潮声回返 · 清除猎犬')
 }
 if(r.phase===1){
 if(!r.pack&&time-r.dead>=.8){r.pack=1;for(let i=0;i<4;i++)spawnRun(0)}
 if(r.pack===1&&time-r.dead>=3.3){r.pack=2;for(let i=0;i<3;i++)spawnRun(0)}
 if(r.pack===2&&!E.length){
 r.phase=2;r.final=time;r.next=time+1.2;announce('痛楚化身 · 击破后准备横移')
 r.echoes=['喉','爪','眼'].map((tag,index)=>Object.assign(add(2),{x:[0,-330,330][index],y:index?165:-220,echo:true,tag,index,turn:0,h:65000,max:65000,r:37}))
 }
 }
 if(r.phase===2){
 for(let e of r.echoes)if(e.h<=0&&!e.gone){
 e.gone=true;r.rage++;r.order.push(e.tag);if(r.cast?.e===e)r.cast=null
 r.forced=1;r.next=Math.max(r.next,time+.8)
 }
 if(r.rage===3)mode='win'
 }
}
const saveKey='forest30',recordsKey=saveKey+'.records'
let memoryRun={},saveWarning=false,clockRun=performance.now()
setInterval(()=>{
 let now=performance.now()
 if(trip&&!document.hidden&&mode!=='pause'&&mode!=='report')trip.elapsed=(trip.elapsed||0)+Math.min(1000,now-clockRun)
 clockRun=now
},250)
function storeRun(k,v){
 memoryRun[k]=v?JSON.stringify(v):''
 try{localStorage.setItem(k,memoryRun[k])}catch{saveWarning=true}
}
function readRun(k){
 try{return JSON.parse((memoryRun[k]??localStorage.getItem(k))||'null')}catch{return null}
}
function saveRun(){storeRun(saveKey,trip)}
function resumeRun(){
 let old=readRun(saveKey)
 if(!old)return false
 screenPage('未完成的调查',nodeNames[old.at]+'　·　'+old.party.map(i=>roster[i]).join(' / ')+(old.pending==='fight'?'　重新进入本场作战':''),action('继续探索',()=>{trip=old;if(old.pending==='fight')launchRun();else backRun()})+action('放弃探索',()=>{trip=old;abandon()})+action('调查记录',historyRun)+action('返回主页',homeRun))
 return true
}
function abandon(){
 let paused=mode==='pause'
 screenPage('结束本次探索？','队伍与藏品将写入调查记录，无法继续本局。',action('取消',()=>{if(paused){panel.style.display='none';mode='pause'}else{trip=null;expedition()}})+action('确认撤离',()=>{if(paused)recordRun(false);resultRun('主动撤离')}))
}
function recordRun(win){
 let t=trip,s=stageRun,i=s.id
 t.party.forEach(k=>t.hp[k]=Math.max(0,unit(k).h))
 t.fights.push({i,win,time,kills,stats:team.stats,entry:t.entry,hp:t.hp.slice(),detail:raid?'阶段 '+(raid.phase+1)+(raid.phase===0?' 本体 '+Math.ceil(boss.h/2100)+'%':raid.phase===1?' 猎犬 '+kills+'/7':raid.echoes.map(e=>e.tag+' '+Math.ceil(Math.max(0,e.h)/650)+'%').join(' ')):goalRun(),support:s.support,dodge:s.dodge,last:s.lastHit,damage:s.relicDamage,block:s.blocked,boss:raid&&[raid.dead,raid.final,raid.order]})
}
function resultRun(result){
 let t=trip;t.result=result;t.duration=Math.round((t.elapsed||0)/1000)
 let h=readRun(recordsKey)||[]
 let totals=readRun(saveKey+'.totals')||{win:0,loss:0,quit:0}
 if(!h.some(x=>x.id===t.id)){
 if(result==='调查完成'){totals.win++;totals.best=Math.min(totals.best??Infinity,t.duration)}
 else if(result==='调查失败')totals.loss++;else totals.quit++
 storeRun(saveKey+'.totals',totals)
 }
 storeRun(recordsKey,[t,...h.filter(x=>x.id!==t.id)].slice(0,20));storeRun(saveKey,null)
 trip=null;reportRun(t)
}
function historyRun(){
 let h=readRun(recordsKey)||[]
 let totals=readRun(saveKey+'.totals')||{win:0,loss:0,quit:0}
 screenPage('调查记录 · 最近 20 局','<aside>完成 '+totals.win+'　失败 '+totals.loss+'　撤离 '+totals.quit+'　最快 '+(totals.best??'—')+' 秒</aside>'+ (h.map(t=>action(t.result+' · '+nodeNames[t.at]+' · '+new Date(t.id).toLocaleDateString(),()=>reportRun(t))).join('')||'尚无调查记录'),action('返回主页',homeRun))
}
function reportRun(t,page=0){
 let f=t.fights,last=f.at(-1),won=t.result==='调查完成'
 let body='<aside>'+nodeNames[t.at]+'　·　'+Math.floor(t.duration/60)+'分'+t.duration%60+'秒　战斗 '+f.filter(a=>a.win).length+' / '+f.length+'　指挥 Lv.'+(1+[4,10,16,23,32].filter(v=>v<=t.xp).length)+'　希望 '+t.hope+'　锭 '+t.money+'<br>'+(won?'最后一条根脉暗了下去。你在潮湿的纸页上标出归途。':last?.detail||'')+(!won&&last?.last?'　最后受击 '+last.last:'')+'</aside>'
 body+=['队伍','调查路线','贡献','收藏品','战斗记录'].map((n,i)=>action(n,()=>reportRun(t,i),true,page===i?'pick':'')).join('')
 let parts=[
 ()=>t.party.map(i=>roster[i]+'　精'+t.rank[i]+'　生命 '+(t.hp[i]||'重伤')+'　专精 '+t.skills[i].join('/')+'　'+allies.filter((a,j)=>t.bind[j]===i).map(a=>a[0]).join(' ')),
 ()=>[t.path.map(i=>nodeNames[i]).join(' → '),...t.log],
 ()=>[...roster,...allies.map(a=>a[0])].map((n,i)=>{let sum=k=>Math.round(f.reduce((s,a)=>s+a.stats[i][k],0));return n+'　伤害 '+sum('damage')+'　治疗 '+sum('heal')+'　护盾 '+sum('block')+'　技力 '+sum('sp')+'　击破 '+sum('kills')}),
 ()=>[...t.items.map(i=>relicNames[i]+'　'+relicDesc[i]),'藏品独立伤害 '+f.reduce((s,a)=>s+a.damage,0)+'　额外护盾吸收 '+f.reduce((s,a)=>s+a.block,0)],
 ()=>f.map(a=>nodeNames[a.i]+'　'+a.time.toFixed(1)+'秒　'+a.detail+'　支援 '+a.support+'　极限闪避 '+a.dodge+(a.boss?'　化身击破 '+a.boss[2].join(' → '):'')+'<small>'+t.party.filter(i=>a.entry[i]).map(i=>roster[i]+' '+a.entry[i]+'→'+a.hp[i]).join('　')+'</small>')]
 screenPage(t.result+(won?' · 潮退之后':''),body+'<aside>'+parts[page]().join('<br>')+'</aside>',action('调查记录',historyRun)+action('返回主页',homeRun)+action('再次探索',expedition)+(saveWarning?' 本次记录仅在当前页面保留':''))
}

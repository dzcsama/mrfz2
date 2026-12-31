// A single invitation belongs to a node, never to the player's inventory.
const classPairs=['近卫·先锋','重装·医疗','术师·辅助','狙击·特种']
const mainClasses=['近卫','术师','重装']
const allClasses=classPairs.flatMap(pair=>pair.split('·'))
const classOfGroup=g=>g==='首战'?mainClasses:g==='自由'?allClasses:classPairs[g].split('·')
function candidates(g){
 const t=trip,list=[],classes=classOfGroup(g)
 roster.forEach((name,i)=>{
  const owned=t.party.includes(i),job=mainClasses[i]
  if(!classes.includes(job)||owned&&(g==='首战'||t.rank[i]===2))return
  const locked=!owned&&t.party.length>=2&&!(levelRun()>=5&&t.rank.some(r=>r===2))
  list.push({name,job,i,cost:owned?3:6,type:owned?'精二':'精一招募',
   note:owned?'解锁'+[fists,fireSkills,guardNames][i][2]+' · '+upgradeNotes[i][1]:upgradeNotes[i][0],
   reason:locked?'第三位需要指挥 Lv.5 和一名精二主战':''})
 })
 if(g!=='首战')allies.forEach(([name,job,stars,skill,desc],i)=>{
  if(!classes.includes(job)||t.bind[i]!==-2)return
  const space=t.bind.filter(n=>n===-1).length<4||t.party.some(k=>t.bind.filter(n=>n===k).length<t.rank[k]+1)
  list.push({name,job,i,cost:stars<=3?0:stars-2,type:'协战',note:skill+' · '+desc,reason:space?'':'先腾出协战位或候补位'})
 })
 return list
}
function drawGroups(count){
 const t=trip,out=[],weights=classPairs.map((_,g)=>{
  const options=candidates(g)
  if(!options.length)return 0
  // Affordability never changes the draw.
  return (t.lastGroup===g?.3:1)*(options.some(o=>o.type==='精二')?1+Math.min(t.misses,3):1)
 })
 while(out.length<count){
  const total=weights.reduce((a,b)=>a+b,0)
  if(!total)break
  let x=Math.random()*total
  const g=weights.findIndex(w=>(x-=w)<0)
  if(g<0)break
  weights[g]=0;out.push(g)
 }
 return out
}
function inviteRun(groups){
 const t=trip
 groups=groups.filter(g=>candidates(g).length)
 if(!groups.length)return
 if(groups.length===1)t.lastGroup=groups[0]
 t.misses=groups.some(g=>candidates(g).some(o=>o.type==='精二'))?0:t.misses+1
 t.invite={at:t.at,groups}
}
function inviteTitle(g){return (classPairs[g]??g)+'招募券'}
function recruitRun(g=trip.invite.groups[0],job=null){
 const t=trip,v=t.invite
 if(v.at!==t.at||!v.groups.includes(g))throw Error('招募节点错误')
 const list=candidates(g)
 const tabs=v.groups.length>1?v.groups.map(n=>action(inviteTitle(n),()=>recruitRun(n),true,g===n?'pick':'')).join('')+'<small>两券任选一张。可切换预览，招募或精二一次后结束。</small>':''
 const filter=g==='自由'?allClasses.map(k=>action(k,()=>recruitRun(g,k),list.some(o=>o.job===k),job===k?'pick':'')).join(''):''
 function resolve(o){
  if(t.invite!==v)return
  if(o){
   if(o.reason||t.hope<o.cost)return
   t.hope-=o.cost
   const i=o.i
   if(o.type==='精二')t.rank[i]=2
   else if(o.type==='精一招募'){t.party.push(i);t.rank[i]=1;t.hp[i]=maxRun(i)}
   else t.bind[i]=t.party.find(k=>t.bind.filter(n=>n===k).length<=t.rank[k])??-1
   t.log.push(inviteTitle(g)+' · '+o.name+' '+o.type+' −'+o.cost+' 希望')
   t.lastGroup=g
  }else t.log.push('放弃 '+v.groups.map(inviteTitle).join(' / '))
  t.invite=null;backRun()
 }
 let cards=list.filter(o=>!job||o.job===job).map(o=>{
  const why=o.reason||(t.hope<o.cost?'还差 '+(o.cost-t.hope)+' 希望':'确认后剩余 '+(t.hope-o.cost)+' 希望')
  return action('<b>'+o.name+' · '+o.type+'</b>　'+o.cost+' 希望<small>'+o.job+' / '+o.note+'</small>'+why,()=>resolve(o),!o.reason&&t.hope>=o.cost)
 }).join('')
 const title=g==='首战'?'首战告捷 · 遇见同行者':inviteTitle(g)
 screenPage(title,tabs+filter+'<aside>仅限本节点 · 选择一人立即生效，放弃不补偿。</aside><div class="cards">'+cards+'</div>',partyRun()+action('放弃本次招募',()=>screenPage('放弃本次机会？','未使用的招募券将立即失效，希望保留。',action('返回',()=>recruitRun(g,job))+action('确认放弃',()=>resolve(null)))))
}
function battleInvitation(i){
 inviteRun(i===1?['首战']:i===11?['自由']:drawGroups(i===5?2:1))
}

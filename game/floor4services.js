const stories={
 2:[['潮下的行李箱','退潮露出一只嵌在礁缝中的行李箱。','取出藏品','拆下铜件 +3 锭',-.12,3],['失联的勘测员','电台只够发送最后一条消息。','请求职业招募','上报路线 +1 希望',0,-1],['盐风避难棚','棚里留着一份干净的敷料。','包扎','整理物资 +3 锭',.2,3]],
 8:[['漂流担架','树根间卡着一副担架。','运送伤员 −1 行动','拆作夹板，治疗 15%',.3,0,1],['临时诊台','医师还缺少一些补给。','救援 −4 锭','失去 10% 生命换 2 希望',.2,0,4],['林间短波','通讯器传来一阵杂音。','救援 −1 行动','请求职业招募',.25,0,1]],
 10:[['残缺的训练记录','战术笔记和药箱压在走道两侧。','获得专精券','全体可战者恢复 12%',0,0],['花粉样本','细小的颗粒从破裂的瓶口溢出。','取回稀有样本','上报 +4 锭',-.18,4],['旧营地的灯火','守夜人点燃了最后一盏灯。','救援 −1 行动','获得 2 希望',.35,-2,1]]
}
function serviceRun(){
 let t=trip,i=t.at
 if(stories[i])return eventRun()
 let camp=i===14,v=t.stores[i]??={goods:rollRun(camp?0:1),sold:[]}
 v.groups??=drawGroups(camp?1:2)
 saveRun()
 let body='',leave=action(t.ap?'继续探索':'离开并追猎',goMap)
 function buy(k,n,c,fn,ok=true){
 return action(n+(c?'　'+c+' 锭':'')+(v.sold.includes(k)?' · 已用':''),()=>{t.money-=c;v.sold.push(k);fn();t.log.push(n.replace(/<[^>]*>/g,' ')+' −'+c+' 锭');backRun()},ok&&t.money>=c&&!v.sold.includes(k))
 }
 if(camp){
 body='<b>营地休整 · 免费一次</b><br>'+buy('rest','治疗全队 30%',0,()=>t.party.forEach(j=>{if(t.hp[j])healRun(j,.3)}),t.party.some(j=>t.hp[j]&&t.hp[j]<maxRun(j)))+buy('rest','战术训练 · 专精券',0,()=>t.training++)
 leave=action('首领情报 · 挑战卡德霍',()=>screenPage('颅庭 · 根冠','本体 → 七只猎犬 → 三具痛楚化身<br>痛吼进入环带，击碎化身后准备横移。<aside>'+partyRun()+'专精券 '+t.training+'　'+(v.sold.includes('rest')?'已休整':'尚未休整')+'<br>'+t.party.map(j=>roster[j]+(t.rank[j]<2?' 三技能锁定':' 三技能开放')).join('　')+'</aside>',action('返回',serviceRun)+action('确认出战',()=>visitRun(15))))
 }
 body+='<div class="cards">'+v.goods.map(j=>buy(camp?'rest':j,relicNames[j]+'<small>'+relicDesc[j]+'</small>',camp?0:j>=13?10:i===4&&!v.discount?5:6,()=>{gainRun(j);if(j<13)v.discount=true},!hasRun(j))).join('')+'</div>'
 let key=camp?'supply':'ticket'
 body+=camp?'<b>随队补给 · 限购一次，先救援再治疗可达 60%</b><br>':''
 for(const g of v.groups){
  const id=camp?key:'group'+g,price=camp?8:6,list=candidates(g)
  const sold=v.sold.includes(id)
  const label=inviteTitle(g)+' · '+price+' 锭'
  body+=action(label+'<small>'+(sold?'已售出':list.map(o=>o.name+' '+o.type+' '+o.cost).join(' / ')||'无人可招募')+'</small>',()=>{
   screenPage(label,'购买后须当场使用。放弃不会退还源石锭。<aside>'+list.map(o=>o.name+' '+o.type+' · '+o.cost+' 希望 '+o.reason).join('<br>')+'</aside>',action('返回行商',serviceRun)+action('购买并招募',()=>{
    if(v.sold.includes(id)||t.money<price)return
    t.money-=price;v.sold.push(id);t.log.push(label);inviteRun([g]);backRun()
   },list.some(o=>!o.reason&&t.hope>=o.cost)))
  },!sold&&list.length&&t.money>=price)
 }
 body+=buy(camp?key:'master','专精券',camp?10:8,()=>t.training++)
 for(let j of t.party)if(!t.hp[j])body+=buy(camp?key:'rescue','救援 '+roster[j]+' 至30%',camp?12:10,()=>healRun(j,.3))
 else if(!camp&&t.hp[j]<maxRun(j))body+=buy('heal','包扎 '+roster[j]+' +25%',4,()=>healRun(j,.25))
 screenPage(nodeNames[i],body,partyRun()+leave)
}
function eventRun(){
 let t=trip,i=t.at,o=t.events[i]??={j:Math.floor(Math.random()*3),item:rollRun(i===10?1:0,1)[0]}
 saveRun()
 let [name,line,a,b,r,v,c]=stories[i][o.j]
 function end(label,fn){
  fn();t.log.push(name+' · '+label)
  if(t.invite){t.pending='eventInvite';backRun()}else goMap()
 }
 function target(label,f,cost=0,reward=()=>{}){
 return t.party.filter(j=>cost?!t.hp[j]:t.hp[j]>0).map(j=>{
 let next=Math.min(maxRun(j),t.hp[j]+(f<0?-Math.ceil(-f*maxRun(j)):Math.round(f*maxRun(j))))
 return action(label+' · '+roster[j]+' '+t.hp[j]+' → '+next,()=>end(label,()=>{t.hp[j]=next;if(cost===1)t.ap--;if(cost===4)t.money-=4;reward()}),next>0&&next!==t.hp[j]&&(cost===1?t.ap>=1:!cost||t.money>=cost))
 }).join('')
 }
 let body='<aside>'+line+'</aside>'
 if(r<0&&o.item)body+=relicNames[o.item]+' · '+relicDesc[o.item]+'<br>'+target(a,r,0,()=>gainRun(o.item))
 else if(r>0)body+=target(a,r,c)
 else if(!r)body+=action(a,()=>end(a,()=>i===2?inviteRun(drawGroups(1)):t.training++))
 body+=v?action(b,()=>end(b,()=>{if(v>0)t.money+=v;else t.hope-=v})):i===10?action(b,()=>end(b,()=>t.party.forEach(j=>{if(t.hp[j])healRun(j,.12)}))):o.j===2?action(b,()=>end(b,()=>inviteRun(drawGroups(1)))):o.j===1?target(b,-.1,0,()=>t.hope+=2):target(b,.15)
 screenPage(name,body,partyRun()+action('离开并结束事件',()=>end('离开',()=>{})))
}

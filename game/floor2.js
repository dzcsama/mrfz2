const nodeNames='出发 潮线初现 潮间遗物 四角来客 浅滩货摊 赤潮倒灌 羽瞰点 岩下回声 林间求援 逆向生长 废弃营地 寄生花期 林缘行商 清场时分 根冠前哨 卡德霍 追猎'.split(' ')
const links=[[1],[2,3,4],[5],[6,7],[7,8],[9],[9,10],[10,11],[11],[12],[13],[13],[14],[14],[15],[]]
const neighbors=i=>links[i].concat(i===14?[]:links.flatMap((a,k)=>k&&a.includes(i)?[k]:[]))
const spots=[[5,17],[16,17],[30,5],[30,17],[30,29],[45,5],[45,13],[45,22],[45,31],[60,5],[60,16],[60,28],[73,8],[73,24],[85,16],[96,16]]
const objectives=['','单人生存 30 秒','不期而遇','温室歼灭 18 敌','行商','紧急 · 生存 40 秒','恢复 2 行动力并揭示周边','击败坚岩冠兽','不期而遇','温室生存 35 秒','不期而遇','紧急 · 击败聆风猎手','行商','歼灭 30 敌','最终整备 · 无法折返','击破本体、猎犬与三具化身','坚持 35 秒']
const payRun={1:[4,5],3:[6,5],5:[9,8],7:[7,6,1],9:[6,5],11:[10,9,1],13:[7,6]}
function goMap(){
 if(trip.invite)return recruitRun()
 let t=trip
 t.pending='map';saveRun()
 if(!t.ap&&t.at!==14)return pursuit()
 let near=neighbors(t.at),visible=new Set(t.done.flatMap(neighbors)),known=new Set([...visible,...[...visible].flatMap(neighbors),15])
 if(t.done.includes(6))neighbors(6).flatMap(neighbors).forEach(i=>visible.add(i))
 let svg='<svg viewBox="0 0 100 35">'+links.map((a,i)=>a.map(j=>'<line x1="'+spots[i][0]+'" y1="'+spots[i][1]+'" x2="'+spots[j][0]+'" y2="'+spots[j][1]+'" stroke="'+(near.includes(i)&&j===t.at||near.includes(j)&&i===t.at?'#ffd389':'#597468')+'" stroke-width=".23"/>').join('')).join('')
 svg+=spots.map(([x,y],i)=>'<g transform="translate('+x+' '+y+')" '+(near.includes(i)?'style="cursor:pointer" data-id="'+(acts.push(()=>previewRun(i))-1)+'"':'')+'><circle r="2" fill="'+(t.at===i?'#f6d78a':t.done.includes(i)?'#527d6c':[5,11,15].includes(i)&&known.has(i)?'#883d36':'#152d27')+'" stroke="'+(near.includes(i)?'#f8d694':'#708878')+'" stroke-width=".24"/><text text-anchor="middle" y=".7" fill="'+(i===t.at?'#182a23':'white')+'" font-size="2">'+(known.has(i)||!i?i:'?')+'</text><text text-anchor="middle" y="3.9" fill="#f3e2bf" font-size="1.45">'+(visible.has(i)||i===15||t.done.includes(i)?nodeNames[i]:known.has(i)?payRun[i]?'作战':objectives[i].slice(0,3):'')+'</text></g>').join('')+'</svg>'
 screenPage('潮痕林缘　·　'+nodeNames[t.at],svg+near.map(i=>action((t.done.includes(i)?'折返 ':'')+i+' '+nodeNames[i]+'<small>'+objectives[i]+'</small>',()=>previewRun(i))).join(''),partyRun()+action('暂离',homeRun)+action('撤离',abandon))
}
function previewRun(i){
 let t=trip,a=t.ap-(i===15?0:1),d=0,k=i
 while(k<14){k=links[k][0];d++}
 let r=payRun[i]
 let stock=t.stores[i]?.groups?.filter(g=>!t.stores[i].sold.includes('group'+g)&&candidates(g).length).map(inviteTitle).join(' / ')

 screenPage(nodeNames[i],'<aside>'+objectives[i]+(stock?' · '+stock:'')+'<br>行动力 '+t.ap+' → '+a+'　距前哨 '+d+' 步'+(a<d?'　<b>注意追猎风险</b>':'')+'<br>'+(t.done.includes(i)?'已访问 · 不重复发放奖励':r?'经验 +'+r[0]+'　源石锭 +'+r[1]:'')+'</aside>',action('返回',goMap)+action('确认前往',()=>visitRun(i),'yes','pick'))
}
function visitRun(i){
 if(trip.invite)return recruitRun()
 let t=trip
 t.at=i;t.path.push(i);t.log.push('▸ '+nodeNames[i]);if(i!==15)t.ap--
 if(t.done.includes(i)&&![4,12].includes(i))return goMap()
 if(i===15||payRun[i])return fightRun(i)
 if(!t.done.includes(i))t.done.push(i)
 if(i===6){t.ap+=2;return goMap()}
 if(i===14){t.hope+=t.ap;t.log.push('结转希望 +'+t.ap);t.ap=0}
 t.pending='service';saveRun();serviceRun()
}
function pursuit(){screenPage('追猎','行动力已耗尽。坚持 35 秒可直接抵达前哨。',partyRun()+action('迎战',()=>fightRun(16)))}
function fightRun(i){trip.fight=i;trip.pending='fight';saveRun();launchRun()}
let stageRun
const terrains=Object.values(grounds).map(src=>{let a=new Image();a.src=src;return a})
const groupsRun={3:['00003','005553','4003355'],13:['000033','0005553','40005533','160005533']}
function setupNode(){
 const id=trip.fight,glass=[3,9].includes(id)
 stageRun={id,glass,walls:glass||id===15,art:terrains[glass?0:({5:1,11:2,15:3})[id]],next:0,wave:0,seq:0,queue:[],limit:({1:30,5:40,9:35,16:35})[id],events:[],total:groupsRun[id]?.join('').length}
 let s=stageRun
 if(id===15)bossRun()
 else if(id===7||id===11){
  let q=s.target=spawnRun(id===7?6:1);q.x=0;q.y=-200;q.max=q.h=id===7?52000:68000
  if(id===7)s.events=[[0,'00']];else s.events=[5,15,25,35].map(n=>[n,'05'])
 }else if(s.limit){
  const sets=id===1?[[0,6,2,'00'],[6,15,3,'30','50'],[15,24,3,'305'],[24,30,2,'005']]:id===5?[[0,10,2,'003'],[10,22,2,'05','33'],[22,34,3,'0053'],[34,40,2,'005']]:[[0,9,3,'300'],[9,21,3,'550'],[21,30,3,'335'],[30,35,2.5,'005']]
  for(let [a,b,g,v,w] of sets)for(let j=0;a<b;a+=g,j++)s.events.push([a,w&&j%2?w:v])
  if(id!==1)s.events.push(...(id===5?[[6,'1'],[23,'4']]:[[8,'4'],[22,'1']]))
 }
 entryRun();announce(nodeNames[id]+' · '+objectives[id])
}
function spawnRun(i){
 let s=stageRun,e=add(i),a=s.seq++*2.4
 if(s.glass){e.x=s.seq%2?560:-560;e.y=(s.seq%4<2?-260:260);if(dist(e)<180)e.x*=-1}
 else for(let n=0;n<8;n++,a+=.9){e.x=p.x+330*Math.cos(a);e.y=p.y+330*Math.sin(a);onBank(e);if(dist(e)>175)break}
 if(s.id===1)e.damageScale=.82; if(eliteStats[i])Object.assign(e,{elite:true,h:eliteStats[i].hp,max:eliteStats[i].hp,turns:0,ready:time+.8,order:s.seq})
 return e
}
function tickRun(dt){
 const s=stageRun,id=s.id
 perksRun(dt)
 if(raid)return
 if(s.target&&id===7)for(let k of [.7,.35])if(!s[k]&&s.target.h<=s.target.max*k){s[k]=1;s.events.push([time,'55'])}
 if(s.total&&!s.queue.length&&s.wave<groupsRun[id].length&&(!s.wave||time-s.last>=10||E.length<=1&&time-s.last>=1.8)){
  let v=groupsRun[id][s.wave++];s.last=time
  s.queue=[...v].map((i,j)=>[time+(j>=Math.ceil(v.length/2)?1:0),+i])
 }
 function room(i){let elite=!!eliteStats[i];return E.filter(e=>!!e.elite===elite&&e.h>0).length<(elite?(id===9?1:2):s.target?4:id===1?7:id===9?8:10)}
 s.queue=s.queue.filter(([at,i])=>{if(time<at||!room(i))return true;spawnRun(i);return false})
 s.events=s.events.filter(([at,v])=>{if(time<at)return true;for(let i of v)if(room(+i))spawnRun(+i);return false})
}
function goalRun(){
 let s=stageRun
 return s.limit?'坚守　'+Math.max(0,Math.ceil(s.limit-time))+' 秒':s.target?foes[s.target.i].name+'　'+Math.max(0,Math.ceil(s.target.h/s.target.max*100))+'%':'第 '+s.wave+' 波　'+kills+' / '+s.total
}
function endNode(){
 let s=stageRun
 if(raid)return bossPhase()
 if(time>=s.limit||s.target?.h<=0||s.total&&kills>=s.total)mode='win'
}
function drawGround(){
 let [x,y]=viewOrigin()
 screen.fillStyle='#101e19';screen.fillRect(0,0,W,H)
 if(stageRun.art.naturalWidth)screen.drawImage(stageRun.art,x-836,y-470,1672,941)
}
const beds=[[-745,-135,-178,-95],[90,747,85,180]]
function boundRun(u){
 let x=u.x,y=u.y*tilt
 u.y=Math.max(-285,Math.min(305,y))/tilt
 let edge=stageRun.glass?680:720-Math.max(0,Math.abs(y)-140)*1.2
 u.x=Math.max(-edge,Math.min(edge,x))
 if(stageRun.glass)for(let [l,r,a,b] of beds)if(u.x>l&&u.x<r&&y>a&&y<b){
 if(Math.min(u.x-l,r-u.x)<Math.min(y-a,b-y))u.x=u.x-l<r-u.x?l:r
 else u.y=(y-a<b-y?a:b)/tilt
 }
 return u.x!==x||u.y*tilt!==y
}
function walkRun(e){
 if(trip&&stageRun.glass)for(let [l,r,a,b] of beds){
 let y=e.y*tilt,z=p.y*tilt
 if((y<=a&&z>a||y>=b&&z<b)&&e.x>=l&&e.x<=r)return Math.atan2(0,l<0?1:-1)
 }
 return Math.atan2(p.y-e.y,p.x-e.x)
}

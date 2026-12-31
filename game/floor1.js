function dispatchRun(fn){if(fn)fn()}
let trip=null
const panel=document.createElement('section')
document.body.append(panel)
panel.id='journal'
const style=document.createElement('style')
style.textContent=`
#journal,#journal *{touch-action:pan-y;box-sizing:border-box}
#journal{display:none;position:fixed;inset:0;overflow:auto;color:#ede9d7;background:linear-gradient(115deg,#071914fa,#112923da 60%,#0b1819e8),center/cover;font:16px/1.7 system-ui}
#journal article{width:min(1080px,94%);margin:auto;padding:4vh 0 10vh}
#journal h1{font:600 clamp(25px,4vw,44px) serif;letter-spacing:.1em;margin:12px 0 24px}
#journal header{border-bottom:1px solid #b99c6555;padding:10px 0;color:#f2cf89;letter-spacing:.08em}
#journal button,#journal aside{background:#152e29e6;border:1px solid #718d7977;color:inherit;padding:12px 18px;margin:5px 4px;font:inherit;text-align:left;border-radius:3px}
#journal button{cursor:pointer}
#journal button:hover,#journal .pick{border-color:#f5cf84;background:#394539;color:#ffdfa3}
#journal button:disabled{opacity:.48;cursor:default}
#journal small{color:#a8cbb8;display:block;font-size:14px}
#journal b{color:#f7d79c}
#journal .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(250px,100%),1fr))}
#journal .cards button{min-height:112px}
#journal footer{margin-top:18px;border-top:1px solid #b59d6755;padding:12px 0}
#journal svg{width:100%;display:block}
@media(max-width:640px){#journal{font-size:14px}#journal button,#journal aside{padding:9px;margin:3px}#journal article{padding-top:10px}}
`
document.head.append(style)
let acts=[]
function action(label,fn,ok=true,cls=''){
 return '<button class="'+cls+'" '+(ok?'':'disabled')+' data-id="'+(acts.push(fn)-1)+'">'+label+'</button>'
}
panel.onclick=e=>{let b=e.target.closest('[data-id]');if(b&&!b.disabled)dispatchRun(acts[b.dataset.id])}
function screenPage(title,body,foot=''){
 mode='camp';buttons=[];joy=null;keys={};panel.style.display='block'
 panel.style.backgroundImage||='linear-gradient(115deg,#071914fa,#112923db 60%,#0b1819e8),url('+grounds[3]+')'
 panel.innerHTML='<article><header>✧　黑流树海　 /　潮痕林缘　 ·　 0.31　'+(trip?' LV.'+levelRun()+'　行动 '+trip.ap+'　希望 '+trip.hope+'　源石锭 '+trip.money:'')+'</header><h1>'+title+'</h1>'+body+'<footer>'+foot+'</footer></article>'
 const live=[];for(const element of panel.querySelectorAll("[data-id]")){live.push(acts[element.dataset.id]);element.dataset.id=live.length-1}acts=live
 panel.scrollTop=0
}
function homeRun(){if(trip&&trip.pending==='map')saveRun();trip=null;panel.style.display='none';mode='home';saria=false;sheep=false;names=fists}
function expedition(){
 acts=[]
 if(resumeRun())return
 screenPage('选择调查分队',action('<b>01　先遣调查分队</b><br>免费招募一位主战　 /　希望 6　 /　行动力 8<small>轻装进入树海。战后保留伤势，普通治疗不能救援重伤成员。</small>',()=>chooseRun(),'yes','pick'),action('返回主页',homeRun)+action('调查记录',()=>historyRun()))
}
function chooseRun(i=-1){
 screenPage('先遣调查分队 · 初始招募','<div class="cards">'+roster.map((n,j)=>action('<b>0'+(j+1)+'　'+n+'</b><br>'+['近卫 · 标记连击','术师 · 范围爆发','重装 · 护服治疗'][j]+'<small>生命 '+[1550,850,2200][j]+'　'+[fists,fireSkills,guardNames][j].join(' / ')+'</small>',()=>chooseRun(j),true,i===j?'pick':'')).join('')+'</div><aside>招募即精一，开放两格协战。精二需对应职业券和 3 希望。首战单人出击，招募搭档后可以换人与支援。第三技能由每位干员各自精二解锁。</aside>',action('返回',expedition)+action('确认出发 · 免费',()=>newRun(i),i>=0,'pick'))
}
function newRun(i){
 trip={elapsed:0,id:Date.now(),start:i,party:[i],hp:[0,0,0],rank:[1,1,1],skills:Array.from({length:3},()=>[0,0,0]),bind:Array(8).fill(-2),xp:0,hope:6,money:0,ap:8,path:[0],done:[0],at:0,items:[],log:[],fights:[],invite:null,misses:0,lastGroup:null,training:0,stores:{},events:{},spent:0}
 trip.hp[i]=maxRun(i);goMap()
}
const maxRun=i=>Math.round([1550,850,2200][i]*(trip.items.includes(4)?1.1:1))
const levelRun=()=>1+[4,10,16,23,32].filter(n=>trip.xp>=n).length
function launchRun(){
 let t=trip,i=t.party.find(j=>t.hp[j]>0)
 panel.style.display='none';sheep=i===1;saria=i===2;names=[fists,fireSkills,guardNames][i]
 const prev=plan;plan={map:t.bind.map(n=>n>=0&&t.hp[n]>0?n:-1)}
 start();plan=prev;speed=1;regen=0;owned=[];relay.points=3
 squad.forEach((u,j)=>{u.h=t.hp[j];u.max=maxRun(j)})
 p.h=t.hp[i];p.max=maxRun(i);t.entry=t.hp.slice()
 setupNode()
}

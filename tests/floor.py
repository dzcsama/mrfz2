from playwright.sync_api import sync_playwright
from pathlib import Path
w=sync_playwright().start()
b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
p=b.new_page(viewport={'width':1280,'height':720})
errors=[]
p.on('pageerror',lambda e:errors.append(str(e)+str(e.stack)[:250]))
p.route('http://localhost/game',lambda r:r.fulfill(path='黑流树海.html',content_type='text/html; charset=utf-8'))
p.goto('http://localhost/game')
ev=p.evaluate
def click(s):p.locator('button').filter(has_text=s).first.click(timeout=6000)
def check():
 print(errors[:2],ev('[mode,trip?.at,time]'));assert not errors
p.wait_for_timeout(500)
assert not errors,errors
p.keyboard.press('Enter')
click('先遣');click('重岳');click('确认出发');click('潮线初现');click('确认前往')
check()
print(ev("""()=>{
const ok=(x,m)=>{if(!x)throw Error(m)}
function run(clear=false){
 for(let j=0;j<6000&&mode==='run';j++){
  inv=100
  step(.04)
  if(j%30===0){battle();relayInput('r')}
  if(clear&&j%40===0)for(let e of E)hit(e,10000,true)
 }
 ok(mode==='win','timeout '+trip.at+' '+time+' '+kills)
 finishFight()
}
run();ok(trip.hope===8&&trip.invite.groups[0]==='首战','first')
function tap(n){let b=[...panel.querySelectorAll('button')].find(b=>b.textContent.includes(n)&&!b.disabled);ok(b,n+' '+panel.innerText);b.click()}
tap('艾雅法拉');ok(trip.hope===2&&trip.rank[1]===1,'rank')
for(let i of [3,7,11,13]){
 visitRun(i);run(true);tap('队伍整编')
 ok(!panel.innerText.includes('稍后招募'),'no stockpile')
 tap('返回');panel.querySelector('.cards button').click();tap('放弃本次');tap('确认放弃');ok(!trip.invite,'spent')
}
visitRun(14);tap('战术训练');visitRun(15);run(true)
ok(readRun(recordsKey)[0].fights.length===6,'record')
for(let i of [1,5,9,16,7,11,13,3,15]){
 newRun(i%3);trip.at=i===16?8:i;trip.items=Array.from({length:18},(_,k)=>k+1);trip.rank.fill(2);trip.skills.forEach(a=>a.fill(3));fightRun(i);run(true)
}
for(let i of [2,8,10])for(let j=0;j<3;j++){
 newRun(1);trip.events[i]={j,item:1};visitRun(i);tap('离开并结束')
}
newRun(0);trip.money=60;visitRun(4);tap('继续探索');visitRun(12);tap('专精券')
newRun(2);visitRun(1);p.h=0;step(.04);finishFight();ok(!trip,'loss')
return 'ok'
}"""))
check()
p.set_viewport_size({'width':390,'height':844})
ev("newRun(1);trip.money=5;trip.at=1;trip.done.push(1);goMap()")
assert ev("panel.scrollWidth<=innerWidth")
click("浅滩货摊");click("确认前往")
ev("panel.querySelector('.cards button:not(:disabled)').click()")
assert ev("trip.money===0&&trip.items.length===1")
ev('homeRun();expedition()')
click('继续探索')
assert ev("trip.money===0&&trip.items.length===1&&trip.at===4")
ev('newRun(1);visitRun(1);pause();abandon()')
click('确认撤离')
assert ev("readRun(recordsKey)[0].result==='主动撤离'")
check()
b.close()
w.stop()

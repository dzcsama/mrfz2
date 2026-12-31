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
ev("""()=>{
 function ok(x,msg){if(!x)throw Error(msg)}
 function tap(n){const b=[...panel.querySelectorAll('button')].find(a=>!a.disabled&&a.textContent.includes(n));ok(b,n+' '+panel.innerText);b.click()}
 for(let i=0;i<3;i++){
  newRun(i);ok(trip.rank[i]===1,'initial')
  trip.hope=3;trip.pending='eventInvite';inviteRun([[0,2,1][i]]);backRun()
  tap(roster[i]+' · 精二');ok(trip.rank[i]===2&&trip.hope===0&&!trip.invite,'early promotion')
 }
 newRun(0);trip.hope=8;trip.at=5;trip.pending='reward';trip.looted=false;battleInvitation(5);backRun()
 let choice=trip.invite.groups.join()
 ok(new Set(trip.invite.groups).size===2,'distinct pairs')
 tap('招募 ·');tap('队伍整编');tap('返回');ok(trip.invite.groups.join()===choice,'preview')
 homeRun();expedition();tap('继续探索');ok(trip.invite.groups.join()===choice,'reload')
 tap('招募 ·');tap('放弃本次');tap('确认放弃')
 ok(trip.hope===8&&trip.money===0&&!trip.invite,'no compensation')
 tap('放弃收藏品');ok(trip.money===2&&trip.pending==='map','relic fallback')
 newRun(0);trip.money=20;trip.at=1;trip.done.push(1);visitRun(4)
 let g=trip.stores[4].groups[0];tap('继续探索');visitRun(1);visitRun(4)
 ok(g===trip.stores[4].groups[0],'fixed stock')
 tap(inviteTitle(g));tap('购买并招募');ok(trip.money===14,'shop')
 homeRun();expedition();tap('继续探索');ok(trip.invite.groups[0]===g,'purchase persisted')
 tap('放弃本次');tap('确认放弃');ok(trip.money===14&&trip.stores[4].sold.includes('group'+g),'no refund')
 newRun(1);trip.events[2]={j:1};visitRun(2);tap('请求职业招募');ok(trip.pending==='eventInvite','event')
 tap('放弃本次');tap('确认放弃');ok(trip.pending==='map','event finished')
 newRun(2);trip.at=11;trip.pending='reward';trip.looted=true;battleInvitation(11);backRun();tap('重装');tap('塞雷娅 · 精二')
 ok(trip.rank[2]===2&&trip.hope===3,'free selection still costs hope')
 trip.bind.fill(-1);trip.party=[0,1,2];trip.rank.fill(2)
 ok(!drawGroups(2).length,'empty pool')
}""")
check()
b.close()
w.stop()

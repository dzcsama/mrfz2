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
print(ev("""()=>{
let rows=[]
for(let i=0;i<3;i++){
newRun(i)
for(let id of [1,3,9,15]){
let t=trip
t.at=id;fightRun(id)
for(let k=0;k<6500&&mode==='run';k++){
 let c=warning()
 keys={}
 if(stageRun.limit||!raid&&slot===1){
 keys.d=Math.cos(time)>0;keys.a=!keys.d;keys.s=Math.sin(time)>0;keys.w=!keys.s
 }
 if(c&&insideCast(c)&&remain(c)<.17&&!c.lock&&!c.evaded){
 if(counterable(c)&&relay.points&&time>=relay.swap&&adjacent(1)!==slot)relayInput('space')
 else relayInput('dodge')
 }else if(!c&&E.some(e=>!e.elite&&e.i!==2&&dist(e)<55))relayInput('dodge')
 if(k%5===0)relayInput('r')
 step(.04)
}
rows.push([i,id,mode,Math.round(time),kills,p.h,raid?.phase,boss?.h])
if(mode!=='win'||id===15)break
finishFight()
let tap=n=>[...panel.querySelectorAll('button')].find(b=>b.textContent.includes(n)&&!b.disabled).click()
if(id===1){tap(roster[(i+1)%3])}
if(id===3){t.invite.groups=[[0,2,1][i]];tap('招募 ·');tap(roster[i]+' · 精二');gainRun(1);goMap()}
if(id===9){gainRun(2);t.invite=null;goMap();t.party.forEach(j=>{if(t.hp[j])healRun(j,.3)})}
}
}
return rows}"""))
check()
b.close()
w.stop()

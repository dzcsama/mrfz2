"""Offline integration checks for formation, combat and action previews."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import shutil

with sync_playwright() as w:
    browser = w.chromium.launch(executable_path=shutil.which("chromium"), args=["--no-sandbox"])
    page = browser.new_page(viewport={"width":1280, "height":720})
    errors = []
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.route("http://localhost/game", lambda route: route.fulfill(path="黑流树海.html",content_type="text/html; charset=utf-8"))
    page.goto("http://localhost/game")
    ev = page.evaluate
    page.wait_for_function("buttons.length>=6")
    page.mouse.click(1190,206)
    page.wait_for_function("mode==='formation' && buttons.length>10")
    page.mouse.click(277,108)
    page.wait_for_timeout(150)
    page.mouse.click(1120,52)
    page.wait_for_function("mode==='home'")
    page.reload()
    page.wait_for_function("buttons.length>=6")
    assert ev("plan.kind===1 && plan.map.filter(i=>i>=0).length===3")
    for width,height in [(390,844),(900,600),(1280,720)]:
        page.set_viewport_size({"width":width,"height":height})
        ev("""()=>{draft=structuredClone(plan);mode='formation';buttons=[];teamPage(0);
        for(let b of buttons)if(b.x<0||b.y<0||b.x+b.w>W||b.y+b.h>H)throw Error('layout')
        mode='allyDemo';for(let i=0;i<8;i++){selectedAlly=i;for(let f=0;f<6;f++){still=f;buttons=[];teamPage(0)}}}""")
    ev("""()=>{
      const check=(ok,msg)=>{if(!ok)throw Error(msg)}
      for(let i=0;i<3;i++){
       saria=i===2;sheep=i===1
       for(const run of [start,rehearsal]){
        run()
        check(owned.join()==='0,1,2'&&speed===1.4&&regen===1,'starting relics')
        check(p.max===deployHP[i]&&squad.every((u,j)=>u.h===deployHP[j]),'deployment hp')
        if(run===start)for(const t of [15,32,49]){
         time=t-.01;step(.02)
         check(mode==='run'&&owned.length===3&&p.max===deployHP[i],'no mid-wave supply')
        }
       }
      }
      plan={kind:0,map:plans[1].slice()};sheep=saria=false;start()
      check([1,3,4,5].every(bonded)&&!bonded(0),'bonds')
      const e=Object.assign(add(0),{x:100,y:0,h:10000})
      for(let k=0;k<4;k++)volley()
      swapTo(1);time=.4;allyTick(.4)
      check(team.stats[5].damage>0&&team.stats[5].casts===1&&team.arrows===0,'follow up')
      time=8;allyTick(.02);check(team.stats[8].casts===0,'hold heal')
      squad[0].h-=900;allyTick(.02);check(team.stats[8].heal===189,'reserve heal')
      time=12;allyTick(.02);swapTo(0);time=13;allyTick(.02);time=14.1;allyTick(.02)
      check(team.stats[7].damage>0&&team.stats[9].control>0,'meteor and slow')
      inv=0;hurt(99999);check(p.h===1,'lock');time=19.2;check(stunned(),'stun')
      inv=0;hurt(99999);check(p.h<=0,'single use')
      swapTo(2);check(team.shield===560,'entry shield')
      inv=0;hurt(100);check(team.stats[10].block===95&&team.stats[6].sp>0,'absorb and battery')
      allyTick(.01);swapTo(1);time=20.3;allyTick(.01);check(team.stats[3].sp>0,'delayed SP')
      mode='report';teamPage(0)
      rehearsal();check(team.ready[4]===72,'rehearsal clock')
    }""")
    assert not errors,errors
    browser.close()
    print("Formation persistence, layouts, 48 poses, eight companions and rehearsal passed")

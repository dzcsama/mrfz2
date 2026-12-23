# Run from repository root with Python Playwright and Chromium installed.
import shutil,sys
from playwright.sync_api import sync_playwright
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=shutil.which('chromium'),args=['--no-sandbox'])
 page=b.new_page(viewport={'width':1280,'height':720})
 errors=[];page.on('pageerror',lambda e:errors.append(e))
 page.set_content('<script>let seed=7;Math.random=()=>((seed=Math.imul(1664525,seed)+1013904223)>>>0)/4294967296</script>'+open('黑流树海.html').read())
 page.wait_for_timeout(500)
 ev=page.evaluate
 if "--solo" in sys.argv: ev("plan={kind:2,map:Array(8).fill(-1)}")
 ev('window.requestAnimationFrame=()=>{}')
 page.wait_for_timeout(100)
 print(ev("""()=>{let n=0;mode='studio';for(let j=0;j<3;j++){let l=saria||sheep?4:5;for(let i=0;i<l+2;i++){chooseMove(i);for(let f=0;f<16;f++){buttons=[];freeze=f;studio(1);n++}}selectOp()}return n}"""))
 print(ev("""()=>{start();let q=add(0),m=add(4);openRaid();if(!E.includes(q)||!E.includes(m))throw Error('lost'); for(let k=0;k<6;k++){raid.cast=prepare(boss,k);buttons=[];battle()}return E.length}"""))
 import statistics as st
 print('group, win, seconds, gold windows, red windows, support inputs, raid windows, elites, grunts, remaining, gold ready, elite peak, grunt peak')
 for use in [0,1,2]:
  data=ev("""use=>{let out=[];for(let j=0;j<12;j++){seed=100+j;
  saria=j%3===2;sheep=j%3===1;names=saria?guardNames:sheep?fireSkills:fists;start()
  let lit=0,golds=0,reds=0,support=0,lead=0,foesAt60=0,peak=0,peak2=0
  for(let f=0;f<8200;f++){
   if(mode==='pick')throw Error('unexpected relic choice')
   if(mode!=='run')break
   if(!raid)foesAt60=E.length
   let c=warning()
   if(c&&!c.seen&&remain(c)<=.35&&insideCast(c)){
    c.seen=true;if(!raid&&counterable(c)&&relay.points&&time>=relay.swap)lit++;if(raid)lead++;else if(counterable(c))golds++;else reds++
   }
   if(c&&!c.test&&remain(c)<=.16&&insideCast(c)){
    c.test=true
    if(use===2||use===1&&f%3!==0){relayInput(counterable(c)&&canAssist()?' ':'dodge');if(c.lock)support++}
   }
   if(f%15===0)relayInput('r')
   relayFrame(.02)
   peak=Math.max(peak,E.filter(e=>e.elite).length)
   if(!raid)peak2=Math.max(peak2,E.filter(e=>!e.elite).length)
  }
  out.push([mode==='win'?1:0,time,golds,reds,support,lead,relay.sequence,relay.grunts,foesAt60,lit,peak,peak2])
 }return out}""",use)
  print(use,[round(st.mean(x),2) for x in zip(*data)], max(x[-2] for x in data),max(x[-1] for x in data))
  assert not errors and all(x[-2]<=4 and x[-1]<=7 for x in data)

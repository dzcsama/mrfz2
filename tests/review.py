from playwright.sync_api import sync_playwright
from pathlib import Path
w=sync_playwright().start()
b=w.chromium.launch(executable_path='/usr/bin/chromium',args=['--no-sandbox'])
p=b.new_page(viewport={'width':1280,'height':720})
errors=[]
p.on('pageerror',lambda e:errors.append(str(e)+str(e.stack)[:250]))
p.route('http://localhost/game',lambda r:r.fulfill(path="../黑流树海-分批验收.html",content_type='text/html; charset=utf-8'))
p.goto('http://localhost/game')
ev=p.evaluate
def click(s):p.locator('button').filter(has_text=s).first.click(timeout=6000)
def check():
 print(errors[:2],ev('[mode,trip?.at,time]'));assert not errors
p.wait_for_timeout(500)
assert not errors,errors
click('节点与战斗');click('四角来客')
p.wait_for_timeout(500)
check()
ev('reviewBatch()')
click('培养与编队');click('精1 ·')
assert ev('trip.rank[2]===1')
ev('reviewBatch()')
click('物资与救援');click('根冠前哨');click('救援 艾雅');click('治疗全队')
assert ev('trip.hp[1]===510')
click('首领情报');click('确认出战')
p.wait_for_timeout(800)
check()
ev('reviewBatch()')
click('完整开局')
p.wait_for_function('buttons.length>=6')
p.mouse.click(1086,620)
click('先遣')
check()
b.close()
w.stop()

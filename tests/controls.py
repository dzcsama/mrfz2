"""Run from the repository root with Playwright and Chromium installed."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import shutil

with sync_playwright() as w:
    browser = w.chromium.launch(executable_path=shutil.which('chromium'), args=['--no-sandbox'])
    page = browser.new_page(viewport={'width':1280, 'height':720}, has_touch=True)
    errors = []
    page.on('pageerror', lambda e: errors.append(str(e)))
    page.set_content(Path('黑流树海.html').read_text())
    ev = page.evaluate
    ev('async()=>{await Promise.all(I.map(i=>i.decode()));window.requestAnimationFrame=()=>{}}')
    page.wait_for_timeout(80)
    ev("""()=>{
      window.setupTest=()=>{
       sheep=false;saria=false;names=fists;start();spawn=10
       window.first=Object.assign(add(0),{x:-88,y:0})
       window.second=Object.assign(add(4),{x:141,y:0})
       buttons=[];battle()
      }
      setupTest()
    }""")
    mouse = page.mouse
    key = page.keyboard.press
    key('q');key('e');key('Space')
    assert ev('slot===1&&relay.dodge===2&&relay.points===2&&relay.arrival&&!relay.pose')
    key('Space')
    assert ev('slot===1')
    ev('setupTest()')
    mouse.click(*ev('aimCenter(second)'))
    assert ev('relay.focus===second&&!joy')
    ev('step(.01);buttons=[];battle()')
    assert ev('p.action.target===second')
    mouse.click(255,260)
    assert ev('relay.focus===null')
    mouse.move(*ev('aimCenter(first)'))
    mouse.down()
    assert ev('relay.focus===first')
    mouse.move(*ev('aimCenter(second)'))
    assert ev('relay.focus===second')
    mouse.click(*ev('aimCenter(second)'),button='right')
    assert ev('relay.dodge===1&&!!relay.dash')
    mouse.up()
    ev('setupTest()')
    mouse.wheel(0,120)
    page.wait_for_function('selected()===2',polling=40,timeout=1200)
    ev('relay.cast=prepare(second,3);relay.cast.duration=.41')
    key('Space')
    assert ev('slot===0&&relay.pending===relay.cast')
    ev('for(let i=0;i<8;i++)step(.01)')
    assert ev('slot===2&&relay.points===1&&!!relay.cast.lock')
    ev('setupTest()')
    mouse.click(365,235,button='middle')
    assert ev('slot===1&&relay.points===2')
    ev('setupTest();relay.points=0;relay.cast=prepare(second,3);relay.cast.duration=.16;buttons=[];battle()')
    key('Space')
    assert ev('slot===0&&relay.cast.cued===2')
    mouse.click(253,230,button='right')
    assert ev('relay.cast.evaded&&relay.dodge===1')
    ev('setupTest();second.x=650;relay.focus=second;step(.01)')
    assert ev('p.action.target===first')
    ev('setupTest();charge[2]=8')
    mouse.click(*ev('aimCenter(second)'))
    key('r')
    assert ev('p.action.target===second&&p.action.skill===2')
    ev('setupTest();swapTo(1);cd=0;relay.focus=second;step(.01)')
    assert ev('p.action.targets[0]===second')
    ev('setupTest();swapTo(2);cd=0;relay.focus=second;step(.01)')
    assert ev('guard.strike.face===1')
    ev('setupTest();relay.cast=prepare(second,3);relay.cast.duration=.2;buttons=[];battle()')
    page.touchscreen.tap(1168,630)
    page.touchscreen.tap(361,649)
    assert ev('slot===2&&relay.points===1')
    assert not errors, errors
    print('Mouse, keyboard, support buffer and three target priorities passed')
    ev('setupTest();time=5;relay.points=0;relay.dodge=0;relay.recover=6.25')
    assert ev('resources().bars.map(b=>[b.n,b.max,b.left])')==[[0,3,2],[0,2,1.25]]
    ev('time=6.26;relayStep(.02)')
    assert ev('relay.dodge===1&&relay.points===0')
    ev('time=7.01;relayStep(.02);relay.swap=time+1')
    assert ev("relay.points===1&&resources().bars[0].block.includes('冷却')")
    ev('time=10.3;relayStep(.02)')
    assert ev('relay.dodge===2&&resources().bars[1].block===""')
    for width,height in [(640,720),(800,720),(1040,720),(1280,720),(390,844)]:
        page.set_viewport_size({'width':width,'height':height})
        page.wait_for_timeout(70)
        ev('setupTest();relay.points=0;relay.dodge=0;relay.recover=time+2;buttons=[];battle()')
        assert ev('buttons.every(b=>b.x>=0&&b.y>=0&&b.x+b.w<=W+1&&b.y+b.h<=H)')
        x,y=ev('[(buttons.at(-1).x+30)*S,(buttons.at(-1).y+40)*S]')
        ev('relay.dodge=2')
        page.touchscreen.tap(x,y)
        assert ev('relay.dodge===1')
    page.set_viewport_size({'width':1280,'height':720})
    # Observe actual support audio scheduling, including during a valid warning.
    ev("""()=>{
        unlockAudio(); muted=false; voiceEnabled=true
        window.supportLines=[]
        const original=AudioBufferSourceNode.prototype.start
        AudioBufferSourceNode.prototype.start=function(...args){
            const id=[samples.line7,samples.ram7,samples.guard7].indexOf(this.buffer)
            if(id>=0)supportLines.push(id)
            return original.apply(this,args)
        }
        setupTest();relayInput(' ')
        if(slot!==0||supportLines.length)throw Error('No warning')
        relayInput('swap')
        if(slot===0||supportLines.length)throw Error('Normal swap')
        setupTest();relay.cast=prepare(second,3);relay.cast.duration=.4
        relayInput(' ');relayInput('3')
        for(let i=0;i<45;i++)step(.01)
        if(slot!==2||relay.burst||supportLines.length)throw Error('Cancelled assist')
    }""")
    ev('setupTest();relay.pick=2;relay.points=0')
    key('Space')
    assert ev('slot===2&&relay.points===0&&relay.arrival&&!relay.pose&&!supportLines.length')
    for src in range(3):
        for dst in range(3):
            if src == dst:
                continue
            for support in (False,True):
                ev("""([src,dst])=>{
                    setupTest()
                    if(src)swapTo(src)
                    supportLines.length=0
                    relay.swap=0;relay.pick=dst
                    relay.cast=prepare(second,3);relay.cast.duration=.24
                }""",[src,dst])
                key('Space' if support else str(dst+1))
                assert ev('slot')==dst
                assert ev('supportLines.length')==0
                assert ev('relay.departure.i')==src
                assert ev('!!relay.arrival')!=support
                assert ev('!!relay.pose')==support
                assert ev('relay.points')==2-int(support)
                if not support:
                    departure=ev('relay.departure')
                else:
                    assert ev('relay.departure')==departure
                ev('for(let i=0;i<31;i++){step(.01);buttons=[];battle()}')
                assert ev('supportLines.slice()')==([dst] if support else [])
                assert ev('!relay.departure&&!relay.arrival')
                if support:
                    assert ev('relay.burst.i')==dst
                    assert ev('!relay.burst.resolved')
                    assert ev('relay.shield>0')==(dst==2)
                    ev('for(let n=0;n<21;n++){step(.01);buttons=[];battle()}')
                    assert ev('relay.burst.resolved')
                    assert ev('second.h<second.max')
                    assert ev('()=>{let hp=second.h;counterHit(relay.burst);return hp===second.h}')
                ev("""()=>{
                    for(let j=0;j<4;j++){
                        demoRow=(slot===0?5:4)+j
                        for(freeze=0;freeze<16;freeze+=3){buttons=[];studio(1)}
                    }
                }""")
    ev("setupTest();relayInput('2');relayInput('dodge');battle()")
    assert ev('!relay.arrival&&relay.dash&&relay.dodge===1')
    ev("setupTest();relayInput('2');step(.05);step(.05);step(.049)")
    assert ev('!!relay.arrival&&!!relay.departure')
    ev('step(.002)')
    assert ev('!relay.arrival&&!!relay.departure')
    ev('step(.03)')
    assert ev('!relay.departure')
    ev("""()=>{
       setupTest();keys.d=1;relay.pick=1
       relay.cast=prepare(second,3);relay.cast.duration=.04
       relayInput(' ');keys.d=0
       for(let j=0;j<19;j++){step(.01);if(relay.burst&&j===3)window.lockedX=second.x}
    }""")
    assert ev('Math.abs(p.x+96)<.01 && !relay.dash && !relay.burst.resolved && relay.burst.x===0')
    ev("""()=>{
       const b=relay.burst
       if(!Number.isFinite(window.lockedX)||Math.abs(b.landing.x-window.lockedX)>1)throw Error('Incorrect landing position')
       second.x=500;first.x=b.landing.x+120
       for(let j=0;j<22;j++)step(.01)
    }""")
    assert ev('relay.burst.resolved && second.h===second.max && first.h<first.max')
    ev('setupTest();relayInput("dodge");relayFrame(.04)')
    assert ev('!relay.windowFx&&time===.04')
    for src in range(3):
        ev('''src=>{
            setupTest();if(src)swapTo(src)
            relay.cast=prepare(second,3);relay.cast.duration=.19
            relayInput('dodge')
            for(let k=0;k<9;k++)relayFrame(.02)
            battle()
        }''',src)
        assert ev('!!relay.windowFx&&!relay.windowFx.assist&&time<.03')
        assert ev('Math.abs(p.x+[96,128,84][slot])<.001')
        ev("keys.s=1;for(let j=0;j<10;j++)relayFrame(.02);keys.s=0")
        assert ev('!relay.windowFx&&time<.17&&p.y>38')
    ev('''()=>{
        setupTest();relay.pick=1;relay.cast=prepare(second,3);relay.cast.duration=.04
        relayInput(' ');for(let i=0;i<10;i++)relayFrame(.02)
    }''')
    assert ev('relay.windowFx.assist&&!relay.dash&&Math.abs(p.x+96)<.01&&!relay.burst.resolved')
    ev('for(let i=0;i<15;i++)relayFrame(.02)')
    assert ev('!relay.windowFx&&relay.burst.resolved')
    ev("""()=>{
        setupTest();relay.pick=1;relay.cast=prepare(second,3);relay.cast.duration=.24
        relayInput(' ');buttons=[];battle()
    }""")
    assert ev('relay.entryRipple.age===0 && !relay.windowFx && relay.dash.leap')
    ev('for(let j=0;j<13;j++)relayFrame(.02);battle()')
    assert ev('relay.entryRipple.age>.25 && relay.entryRipple.x===0 && relay.windowFx.assist')
    ev('for(let j=0;j<4;j++)relayFrame(.02);battle()')
    assert ev('!relay.entryRipple && relay.windowFx.assist')
    # The world is still slowed as the staff reaches frame 7 and the lamb lands.
    ev('for(let j=0;j<4;j++)relayFrame(.02);battle()')
    assert ev('relay.windowFx && relay.burst.release && !relay.burst.resolved')
    ev('for(let j=0;j<3;j++)relayFrame(.02);battle()')
    assert ev('relay.windowFx && relay.burst.resolved && time-relay.burst.impact<.06')
    ev('for(let j=0;j<7;j++)relayFrame(.02);battle()')
    assert ev('!relay.pose && !relay.windowFx')
    ev("""()=>{
      for(const sign of [-1,1]){
        setupTest();swapTo(2)
        first.x=90*sign;second.x=120*sign
        const b={i:2,targets:[first,second],strike:time,source:second}
        counterHit(b)
        if(b.shards.length!==2||b.shards.some(h=>Math.sign(Math.cos(h.angle))!==sign||h.x*sign<60))throw Error('Crystal direction')
        entryBurst(b,.1)
        const miss={i:2,targets:[],strike:time}
        counterHit(miss);entryBurst(miss,.1)
        if(miss.shards?.length)throw Error('Shards on miss')
      }
    }""")
    print('Normal, perfect and assist timing passed')
    print('Late support, slide direction and locked lava impact passed')
    print('Six pairs, both entry modes, studio frames and immediate dodge passed')
    assert not errors,errors
    print('HUD charges, recovery clocks and five viewport sizes passed')

import asyncio,os
from playwright.async_api import async_playwright
exec(open('test24.py').read().split("async def main")[0].split("import asyncio")[1].replace("from playwright.async_api import async_playwright",""))
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        ctx=await b.new_context(viewport={'width':int(os.environ.get('VW','390')),'height':int(os.environ.get('VH','844'))},has_touch=True,is_mobile=True,device_scale_factor=2)
        pg=await ctx.new_page();errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)));pg.on('console',lambda m: errs.append(m.text[:200]) if m.type=='error' else None)
        async def r(route):
            u=route.request.url
            if 'GLTFLoader' in u: await route.fulfill(path='node_modules/three/examples/js/loaders/GLTFLoader.js',content_type='application/javascript')
            elif 'SkeletonUtils' in u: await route.fulfill(path='node_modules/three/examples/js/utils/SkeletonUtils.js',content_type='application/javascript')
            elif 'three' in u and 'cdnjs' in u: await route.fulfill(path='node_modules/three/build/three.min.js',content_type='application/javascript')
            elif 'fonts' in u: await route.fulfill(body='',content_type='text/css')
            elif u.endswith('/index.html') or u.endswith('/editor.html'): await route.fulfill(path=u.split('/')[-1],content_type='text/html',headers={'content-security-policy':CSP})
            else: await route.continue_()
        await pg.route('**/*',r)
        await pg.goto(U+'index.html');await pg.wait_for_timeout(3000)
        await pg.tap('#tNew');await pg.wait_for_timeout(300);await pg.tap('#storyList button');await pg.wait_for_timeout(300);await pg.tap('#teamNew');await pg.wait_for_timeout(400)
        await pg.evaluate("()=>{const c=__game.CREATE;for(const s of [1,2,3,4])c.ACT.step(s);c.ACT.join();c.draw();c.ACT.go();}")   # a captain on their own
        for i in range(60):
            await pg.wait_for_timeout(300)
            if not await pg.evaluate("()=>document.getElementById('story').hidden"): break
        await pg.wait_for_timeout(600);await pg.evaluate("()=>document.querySelector('#stBtns button').click()");await pg.wait_for_timeout(1500)
        print('start: chip',repr(await pg.inner_text('#infoD')),'bank',await pg.evaluate("()=>__game.bank"),'credits',await pg.evaluate("()=>__game.credits"),'inbox',await pg.evaluate("()=>__game.inbox.map(m=>m.id+':'+m.read)"))
        terms=await pg.evaluate("()=>{const m=__game.map,o=[];m.props.forEach((p,k)=>{if(p.type==='wallterm')o.push({x:k%m.W,z:(k/m.W|0),name:p.name,letter:p.letter,screens:p.screens.length});});return o}")
        print('terminals',terms)
        # stand in the start bay facing the dock terminal (south) and look at it
        await pg.evaluate("()=>{Object.assign(__game.pos,{x:2,z:2,dir:2,px:8,pz:8,yaw:-Math.PI});}");await pg.wait_for_timeout(900);await pg.screenshot(path='tm_wall.png')
        await pg.evaluate("()=>{Object.assign(__game.pos,{x:2,z:3,dir:2,px:8,pz:12,yaw:-Math.PI});}");await pg.wait_for_timeout(500)
        bx=await pg.locator('#bF').bounding_box();await pg.touchscreen.tap(bx['x']+bx['width']/2,bx['y']+bx['height']/2);await pg.wait_for_timeout(900)
        async def scr():return await pg.evaluate("()=>[!document.getElementById('term').hidden,document.getElementById('tmTitle').textContent,[...document.querySelectorAll('#tmText p')].map(p=>p.textContent.slice(0,60)),[...document.querySelectorAll('#tmBtns button')].map(b=>b.textContent+(b.disabled?' (off)':''))]")
        async def tap(label):
            b0=pg.locator('#tmBtns button',has_text=label).first;bb=await b0.bounding_box();await pg.touchscreen.tap(bb['x']+bb['width']/2,bb['y']+bb['height']/2);await pg.wait_for_timeout(700)
        print('home',await scr());await pg.screenshot(path='tm_home.png')
        await tap('Messages');print('inbox',await scr());await tap('Berth');print('message',await scr());await pg.screenshot(path='tm_msg.png');await tap('Back');await tap('Back')
        await tap('Bank');print('bank',await scr());await pg.screenshot(path='tm_bank.png');await tap('Withdraw 50');print('after withdraw',(await scr())[2][:2]);await tap('Deposit all');print('after deposit all',(await scr())[2][:2]);await tap('Withdraw all');await tap('Back')
        await tap('Send a message');print('send',await scr());await tap('Back');print('home again',(await scr())[3]);await tap('Log off')
        print('closed',await pg.evaluate("()=>[document.getElementById('term').hidden,__game.state,__game.bank,__game.credits]"),'chip',repr(await pg.evaluate("()=>document.getElementById('infoD').hidden")))
        # the concourse terminal with its own action
        V=[t for t in terms if t['letter']=='V'][0]
        await pg.evaluate("(V)=>{Object.assign(__game.pos,{x:V.x,z:V.z+1,dir:0,px:V.x*4,pz:(V.z+1)*4,yaw:0});}",V);await pg.wait_for_timeout(600)
        await pg.touchscreen.tap(bx['x']+bx['width']/2,bx['y']+bx['height']/2);await pg.wait_for_timeout(900)
        print('V home',(await scr())[3]);p0=await pg.evaluate("()=>__game.potions")
        await tap('Open the customs locker');await pg.wait_for_timeout(600)
        print('after action: potions',p0,'->',await pg.evaluate("()=>__game.potions"),'terminal closed',await pg.evaluate("()=>document.getElementById('term').hidden"))
        await pg.touchscreen.tap(bx['x']+bx['width']/2,bx['y']+bx['height']/2);await pg.wait_for_timeout(900);print('V home second time',(await scr())[3]);await tap('Log off')
        # save and reload keeps the inbox and the account
        await pg.evaluate("()=>__game.DB.put('saves',__game.snapshot('t-term','term test'))");await pg.wait_for_timeout(500)
        print('saved run',await pg.evaluate("async()=>{const g=(await __game.DB.all('saves')).find(s=>s.id==='t-term');return [g.bank,g.credits,g.run.inbox.map(m=>m.id+':'+m.read)]}"))
        print('errs',errs[:5])
        await b.close()
asyncio.run(main())

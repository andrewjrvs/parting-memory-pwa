import asyncio,sys,json,base64,os
from playwright.async_api import async_playwright
CSP="default-src 'self'; script-src 'self' 'unsafe-inline' https://cdnjs.cloudflare.com https://cdn.jsdelivr.net; connect-src 'self'; img-src 'self' data: blob:; style-src 'self' 'unsafe-inline'; worker-src blob:; font-src 'self' data:"
G='/tmp/game/'
JS=open('/tmp/tools/gt.js').read()
async def main():
    jobs=json.loads(sys.stdin.read())
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        pg=await b.new_page(viewport={'width':390,'height':844});errs=[]
        pg.on('pageerror',lambda e: errs.append(str(e)));pg.on('console',lambda m: errs.append(m.text[:200]) if m.type=='error' else None)
        async def r(route):
            u=route.request.url
            if 'GLTFLoader' in u: await route.fulfill(path=G+'node_modules/three/examples/js/loaders/GLTFLoader.js',content_type='application/javascript')
            elif 'SkeletonUtils' in u: await route.fulfill(path=G+'node_modules/three/examples/js/utils/SkeletonUtils.js',content_type='application/javascript')
            elif 'three' in u and 'cdnjs' in u: await route.fulfill(path=G+'node_modules/three/build/three.min.js',content_type='application/javascript')
            elif 'fonts' in u: await route.fulfill(body='',content_type='text/css')
            elif u.endswith('/game/frame.js'): await route.fulfill(body=open(G+'game/frame.js').read().replace('window.__game={','window.__t={buildHero,mixers,ensurePack,get renderer(){return renderer},WEAPON_MODEL,needChar,THREE};window.__game={',1),content_type='text/javascript',headers={'content-security-policy':CSP})
            else: await route.continue_()
        await pg.route('**/*',r)
        await pg.goto('http://localhost:8767/index.html');await pg.wait_for_timeout(2500)
        await pg.evaluate(JS)
        for j in jobs:
            d=await pg.evaluate('(j)=>shoot(j)',j)
            if isinstance(d,str) and d.startswith('data:'):open(j['o'],'wb').write(base64.b64decode(d.split(',')[1]));print('ok',j['o'])
            else:print(d)
        print('errs',errs[:6])
        await b.close()
asyncio.run(main())

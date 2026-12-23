import asyncio,sys
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--no-sandbox'])
        pg=await b.new_page(viewport={'width':900,'height':420})
        for v in sys.argv[3:]:
            await pg.goto(f'http://localhost:8766/view.html?f={sys.argv[1]}&v={v}');await pg.wait_for_function('window.done===1',timeout=20000);await pg.screenshot(path=f'{sys.argv[2]}_{v}.png')
        await b.close()
asyncio.run(main())

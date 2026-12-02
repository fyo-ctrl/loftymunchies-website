import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel="chrome",headless=True)
        pg=await b.new_page(viewport={"width":1280,"height":800})
        await pg.goto("https://betterylife.com/",wait_until="domcontentloaded",timeout=45000)
        await pg.wait_for_timeout(5000)
        r=await pg.evaluate("""()=>{const o=[];document.querySelectorAll('header img, header svg, .header__heading img, .header__heading-logo, a[href="/"] img, a[href="/"] svg').forEach(e=>{const rc=e.getBoundingClientRect();o.push([e.tagName,e.currentSrc||'',e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className,Math.round(rc.x),Math.round(rc.y),Math.round(rc.width),Math.round(rc.height)])});return o}""")
        for x in r: print(x)
        await pg.screenshot(path="/tmp/bt_top.png",clip={"x":0,"y":0,"width":1280,"height":200})
        await b.close()
asyncio.run(main())

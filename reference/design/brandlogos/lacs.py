import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel="chrome",headless=True)
        pg=await b.new_page(viewport={"width":1280,"height":800})
        await pg.goto("https://lacs.pt/",wait_until="networkidle",timeout=45000)
        await pg.wait_for_timeout(3000)
        r=await pg.evaluate("""()=>{const o=[];document.querySelectorAll('img,svg,[style*=background]').forEach(e=>{const rc=e.getBoundingClientRect();if(rc.top<150&&rc.width>30)o.push([e.tagName,e.currentSrc||e.src||e.getAttribute('style')||'',e.alt||'',Math.round(rc.x),Math.round(rc.y),Math.round(rc.width),Math.round(rc.height)])});return o}""")
        for x in r: print(x)
        await pg.screenshot(path="/tmp/lacs_top.png",clip={"x":0,"y":0,"width":1280,"height":160})
        svgs=await pg.evaluate("()=>[...document.querySelectorAll('svg')].filter(s=>s.getBoundingClientRect().top<150&&s.getBoundingClientRect().width>60).map(s=>s.outerHTML)")
        open('lacs_svgs.txt','w').write('\n\n'.join(svgs));print(len(svgs))
        await b.close()
asyncio.run(main())

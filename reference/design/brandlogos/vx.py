import asyncio,json
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel="chrome",headless=True)
        pg=await b.new_page(user_agent="Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36")
        await pg.goto("https://venturex.pt/en/",wait_until="domcontentloaded")
        await pg.wait_for_timeout(8000)
        try:
            await pg.reload(wait_until="domcontentloaded")
        except Exception as e: print(e)
        await pg.wait_for_timeout(15000)
        print(await pg.title())
        r=await pg.evaluate("""()=>{const o=[];document.querySelectorAll('header img, header svg, img').forEach(e=>{const s=e.currentSrc||e.src||'';if(/logo/i.test(s+e.className+e.alt+(e.closest('a')?.className||''))||e.closest('header'))o.push([e.tagName,s,e.alt,e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className, e.getBoundingClientRect().width])});return o.slice(0,15)}""")
        for x in r: print(x)
        svg=await pg.evaluate("()=>{const s=document.querySelector('header svg');return s?s.outerHTML.slice(0,300):null}")
        print(svg)
        await pg.screenshot(path="/tmp/vx_top.png",clip={"x":0,"y":0,"width":1280,"height":200})
        await b.close()
asyncio.run(main())

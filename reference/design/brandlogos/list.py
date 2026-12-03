import asyncio, json
from playwright.async_api import async_playwright
SITES=json.load(open("sites.json"))
JS="""() => { const out=[]; document.querySelectorAll('img,svg,[style*=background-image]').forEach(e=>{const r=e.getBoundingClientRect(); if(r.top<220 && r.width>30 && r.height>10) out.push([e.tagName, Math.round(r.x),Math.round(r.y),Math.round(r.width),Math.round(r.height), e.currentSrc||e.getAttribute('src')||(e.style&&e.style.backgroundImage)||'', (e.className&&e.className.baseVal!==undefined?e.className.baseVal:e.className)||'']);}); return out.slice(0,8);}"""
async def one(br,n,u):
    pg=await br.new_page(viewport={"width":1440,"height":900})
    try:
        try: await pg.goto(u,timeout=45000,wait_until="load")
        except Exception as e: pass
        await pg.wait_for_timeout(9000)
        try: await pg.wait_for_load_state("load",timeout=15000)
        except Exception: pass
        await pg.wait_for_timeout(3000)
        r=await pg.evaluate(JS)
        print("==",n); [print("  ",x) for x in r]
        await pg.screenshot(path=f"page_{n}.png")
    except Exception as e: print(n,"ERR",str(e)[:100])
    await pg.close()
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(channel="chrome",args=["--no-sandbox"])
        await asyncio.gather(*[one(br,n,u) for n,u in SITES.items()])
asyncio.run(main())

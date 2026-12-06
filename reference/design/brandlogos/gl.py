import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(channel="chrome",args=["--no-sandbox"])
        ctx=await br.new_context(user_agent="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36",device_scale_factor=6,viewport={"width":1440,"height":900})
        pg=await ctx.new_page()
        try: await pg.goto("https://gluoff.pt/",timeout=40000)
        except Exception: pass
        await pg.wait_for_timeout(15000)
        info=await pg.evaluate("""()=>[...document.querySelectorAll('img')].filter(i=>/logo/i.test(i.src)).map(i=>[i.src,i.naturalWidth,i.getBoundingClientRect().width])""")
        print(info)
        el=await pg.query_selector("img[src*='gluoff-logo']")
        if el:
            await el.evaluate("e=>{e.style.width='600px';e.style.height='auto';e.style.background='transparent'}")
            await pg.wait_for_timeout(500)
            await el.screenshot(path="gluoff_hi.png",omit_background=True)
        await br.close()
asyncio.run(main())

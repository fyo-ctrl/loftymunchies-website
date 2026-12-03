import asyncio
from playwright.async_api import async_playwright
JOBS=[("gluoff.svg","https://gluoff.pt/","https://gluoff.pt/wp-content/uploads/gluoff-logo-black.svg"),
("spalls.png","https://www.spalls.pt/","https://www.spalls.pt/wp-content/themes/spalls/assets/brand/spalls-logo-turquesa.png"),
("spalls.svg","https://www.spalls.pt/","https://www.spalls.pt/wp-content/uploads/2021/07/spalls-logo.svg")]
async def one(br,out,home,img):
    ctx=await br.new_context(user_agent="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36")
    pg=await ctx.new_page()
    try:
        try: await pg.goto(home,timeout=40000)
        except Exception: pass
        await pg.wait_for_timeout(15000)
        r=await pg.goto(img,timeout=30000); await pg.wait_for_timeout(8000)
        r2=await pg.goto(img,timeout=30000)
        b=await r2.body(); ct=r2.headers.get("content-type","")
        print(out,r2.status,ct,len(b))
        if "html" not in ct: open(out,"wb").write(b)
    except Exception as e: print(out,"ERR",str(e)[:120])
    await ctx.close()
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(channel="chrome",args=["--no-sandbox"])
        await asyncio.gather(*[one(br,*j) for j in JOBS])
asyncio.run(main())

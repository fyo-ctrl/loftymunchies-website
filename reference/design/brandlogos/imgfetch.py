import asyncio, sys
from playwright.async_api import async_playwright
JOBS=[("gluoff.svg","https://gluoff.pt/","https://gluoff.pt/wp-content/uploads/gluoff-logo-black.svg"),
("naudocacau.png","https://naudocacau.pt/","https://naudocacau.pt/wp-content/uploads/2021/11/Logo-Nau-do-Cacau-com-Registada_250.png"),
("fruut.png","https://fruut.pt/en/","https://fruut.pt/wp-content/uploads/2024/12/Logo-FRUUT_BEGE-SEM-FUNDO-1024x245.png"),
("fruut_img.webp","https://fruut.pt/en/","https://fruut.pt/wp-content/uploads/2024/08/image.webp"),
("spalls_home.html","https://spalls.pt/",None)]
async def one(br,out,home,img):
    ctx=await br.new_context(user_agent="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36")
    pg=await ctx.new_page()
    try:
        try: await pg.goto(home,timeout=40000)
        except Exception as e: print(out,"home warn",str(e)[:60])
        for _ in range(4):
            await pg.wait_for_timeout(5000)
            try:
                t=await pg.title()
                if "moment" not in t.lower() and "verif" not in (await pg.content()).lower()[:3000]: break
            except Exception: pass
        print(out,"title",await pg.title())
        if img:
            r=await ctx.request.get(img, headers={"Referer":home})
            b=await r.body(); print(out,r.status,r.headers.get("content-type"),len(b))
            if r.ok and not r.headers.get("content-type","").startswith("text/html"): open(out,"wb").write(b)
        else:
            open(out,"w").write(await pg.content())
    except Exception as e: print(out,"ERR",str(e)[:100])
    await ctx.close()
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(channel="chrome",args=["--no-sandbox"])
        await asyncio.gather(*[one(br,*j) for j in JOBS])
asyncio.run(main())

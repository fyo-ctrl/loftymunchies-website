import asyncio, base64
from playwright.async_api import async_playwright
JOBS=[("gluoff.svg","https://gluoff.pt/","/wp-content/uploads/gluoff-logo-black.svg"),
("spalls.png","https://www.spalls.pt/","/wp-content/themes/spalls/assets/brand/spalls-logo-turquesa.png"),
("spalls.svg","https://www.spalls.pt/","/wp-content/uploads/2021/07/spalls-logo.svg")]
JS="""async (u)=>{const r=await fetch(u,{credentials:'include'});const b=new Uint8Array(await r.arrayBuffer());let s='';for(const x of b)s+=String.fromCharCode(x);return [r.status,r.headers.get('content-type'),btoa(s)];}"""
async def one(br,out,home,img):
    ctx=await br.new_context(user_agent="Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0 Safari/537.36")
    pg=await ctx.new_page()
    try:
        try: await pg.goto(home,timeout=40000)
        except Exception: pass
        await pg.wait_for_timeout(15000)
        st,ct,b=await pg.evaluate(JS,img); b=base64.b64decode(b)
        print(out,st,ct,len(b))
        if "html" not in (ct or ""): open(out,"wb").write(b)
        else:
            el=await pg.query_selector("img[src*='logo'], header svg, .logo img, a.custom-logo-link img")
            if el: await el.screenshot(path="shot_"+out.split('.')[0]+".png",omit_background=True); print(out,"element shot")
    except Exception as e: print(out,"ERR",str(e)[:120])
    await ctx.close()
async def main():
    async with async_playwright() as p:
        br=await p.chromium.launch(channel="chrome",args=["--no-sandbox"])
        await asyncio.gather(*[one(br,*j) for j in JOBS])
asyncio.run(main())

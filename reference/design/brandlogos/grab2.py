import asyncio, sys, json
from playwright.async_api import async_playwright
SITES = json.loads(open("sites.json").read())
SEL = ["[class*=brand i] img","[class*=custom-logo] ","img[class*=logo i]","[class*=logo i] img","img[src*=logo i]","img[alt*=logo i]","header a img","[class*=logo i] svg","header svg","a[href='/'] img","a[href='/'] svg","nav img"]
async def one(br, name, url):
    pg = await br.new_page(viewport={"width":1440,"height":900}, device_scale_factor=2)
    try:
        try:
            await pg.goto(url, timeout=45000, wait_until="load")
        except Exception as e: print(name,"goto warn",str(e)[:60])
        await pg.wait_for_timeout(6000)
        for s in SEL:
            els = await pg.query_selector_all(s)
            for el in els:
                bb = await el.bounding_box()
                if not bb or bb["width"]<40 or bb["height"]<12 or bb["y"]>400: continue
                await el.screenshot(path=f"shot_{name}.png", omit_background=True, timeout=8000)
                src = await el.get_attribute("src")
                print(name, "OK", s, bb, src); return
        print(name, "NOLOGO")
    except Exception as e:
        print(name, "ERR", str(e)[:120])
    finally:
        await pg.close()
async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        await asyncio.gather(*[one(br,n,u) for n,u in SITES.items()])
        await br.close()
asyncio.run(main())

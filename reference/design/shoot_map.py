import asyncio
from playwright.async_api import async_playwright
async def main():
    async with async_playwright() as p:
        b=await p.chromium.launch(channel="chrome")
        for w,dpr,out in [(1440,1,'shots/c-map-desktop.png'),(390,2,'/tmp/c-map-mobile.png')]:
            pg=await b.new_page(viewport={"width":w,"height":900},device_scale_factor=dpr)
            await pg.goto("http://localhost:8765/c.html",wait_until="networkidle")
            await pg.wait_for_timeout(800)
            bb=await pg.locator("section.map").bounding_box()
            await pg.screenshot(path=out,full_page=True,clip={"x":0,"y":bb["y"]-60,"width":w,"height":bb["height"]+60})
        await b.close()
asyncio.run(main())

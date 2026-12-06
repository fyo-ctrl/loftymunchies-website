import asyncio, sys
from playwright.async_api import async_playwright
async def main(names, mobile):
    async with async_playwright() as p:
        br = await p.chromium.launch(channel="chrome", args=["--no-sandbox"])
        for n in names:
            pg = await br.new_page(viewport={"width":1440,"height":900})
            await pg.goto(f"http://localhost:8765/{n}.html"); await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(800)
            await pg.screenshot(path=f"shots/{n}-hero-1440x900.png")
            await pg.screenshot(path=f"shots/{n}-desktop-1440-full.png", full_page=True)
            h = await pg.evaluate("document.documentElement.scrollHeight"); print(n, "height", h)
            await pg.close()
        for n in mobile:
            pg = await br.new_page(viewport={"width":390,"height":844}, device_scale_factor=2)
            await pg.goto(f"http://localhost:8765/{n}.html"); await pg.evaluate("document.fonts.ready"); await pg.wait_for_timeout(800)
            await pg.screenshot(path=f"shots/{n}-mobile-390-full.png", full_page=True)
            await pg.screenshot(path=f"shots/{n}-mobile-390-hero.png")
            await pg.close()
        await br.close()
args=sys.argv[1:]; mob=[a[2:] for a in args if a.startswith("m:")]; names=[a for a in args if not a.startswith("m:")]
asyncio.run(main(names, mob))

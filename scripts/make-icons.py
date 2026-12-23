#!/usr/bin/env python3
"""Génère les PNG (icônes + splash) depuis assets/branding/*.svg avec Chrome headless (Playwright).
Usage : python3 scripts/make-icons.py   — puis : npx capacitor-assets generate --android"""
import asyncio, pathlib
from playwright.async_api import async_playwright
R = pathlib.Path(__file__).resolve().parent.parent
B = R / 'assets' / 'branding'
JOBS = [  # svg, sortie, taille, fond transparent ?
 ('icon-only.svg',       R/'assets/icon-only.png',        1024, False),
 ('icon-foreground.svg', R/'assets/icon-foreground.png',  1024, True),
 ('icon-background.svg', R/'assets/icon-background.png',  1024, False),
 ('splash.svg',          R/'assets/splash.png',           2732, False),
 ('splash.svg',          R/'assets/splash-dark.png',      2732, False),
 ('icon-rounded.svg',    R/'app/icons/icon-512.png',      512,  True),
 ('icon-rounded.svg',    R/'app/icons/icon-192.png',      192,  True),
 ('icon-only.svg',       R/'app/icons/icon-maskable-512.png', 512, False),
 ('icon-only.svg',       R/'app/icons/apple-touch-icon.png',  180, False),
 ('icon-rounded.svg',    R/'app/icons/favicon-32.png',    32,   True),
 ('icon-rounded.svg',    R/'icons-site-512.png',          512,  True),
]
async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch(executable_path='/usr/bin/google-chrome', args=['--no-sandbox'])
        for svg, out, size, transp in JOBS:
            pg = await b.new_page(viewport={'width': size, 'height': size})
            src = (B/svg).read_text()
            await pg.set_content('<style>html,body{margin:0;background:transparent}svg{display:block;width:%dpx;height:%dpx}</style>%s' % (size, size, src))
            out.parent.mkdir(parents=True, exist_ok=True)
            await pg.screenshot(path=str(out), omit_background=transp)
            await pg.close()
        await b.close()
asyncio.run(main())
print('icônes générées')

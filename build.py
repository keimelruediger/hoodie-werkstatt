"""Setzt style.css, qrcode.js, engine.js und app.js zu einer einzigen index.html zusammen."""
from pathlib import Path
h=Path(__file__).parent; r=lambda n:(h/n).read_text(encoding='utf-8')
(h/'index.html').write_text(f'''<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Hoodie-Werkstatt</title>
<style>
{r('style.css')}</style></head><body><div id="app"></div><div id="meld" role="status"></div>
<script>
{r('qrcode.js')}</script>
<script>
{r('engine.js')}
{r('app.js')}</script></body></html>
''',encoding='utf-8')

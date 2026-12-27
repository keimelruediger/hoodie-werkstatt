"""Setzt style.css, qrcode.js, jsqr.js, engine.js und app.js zu einer einzigen index.html zusammen."""
import base64
from pathlib import Path
h=Path(__file__).parent; r=lambda n:(h/n).read_text(encoding='utf-8')
(h/'index.html').write_text(f'''<!DOCTYPE html>
<html lang="de"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>Hoodie-Werkstatt</title><link rel="apple-touch-icon" href="icon.png"><link rel="icon" href="icon.png"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-title" content="Hoodies">
<style>
{r('style.css')}</style></head><body><div id="app"></div><div id="meld" role="status"></div>
<script>
{r('qrcode.js')}</script>
<script>
{r('jsqr.js')}</script>
<script>
const LOGO='data:image/png;base64,{base64.b64encode((h/'logo.png').read_bytes()).decode()}';
{r('engine.js')}
{r('app.js')}</script></body></html>
''',encoding='utf-8')

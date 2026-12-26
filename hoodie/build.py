"""Setzt seite.html, three.js und modell.json zu ../hoodie.html zusammen. Vorher: node modell.js"""
import base64
from pathlib import Path
h=Path(__file__).parent; s=(h/'seite.html').read_text(encoding='utf-8')
s=s.replace('/*THREE*/',(h/'three-paket.js').read_text(encoding='utf-8').replace('</script','<\\/script')).replace('/*MODELL*/',(h/'modell.json').read_text())
s=s.replace('/*LOGO*/',base64.b64encode((h/'logo.png').read_bytes()).decode())
(h.parent/'hoodie.html').write_text(s,encoding='utf-8')

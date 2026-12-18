"""Bundle local HTML, assets, JavaScript and licenses. No external build tools."""
import base64
import re
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED

root = Path(__file__).resolve().parent
target = root.parent / "dist"
target.mkdir(exist_ok=True)
def read(name):
    return (root/name).read_text(encoding="utf-8")

html=read("index.html").replace('<link rel="stylesheet" href="esa.css">','<style>'+read("esa.css")+'</style>')
html=html.replace('<link rel="stylesheet" href="portal.css">','<style>'+read("portal.css")+'</style>')
def embed(match):
    js=read(match.group(1))
    # The standalone edition never initializes the optional hosted runtime.
    js=js.replace('window.claude?.use?.(', 'undefined?.(')
    return '<script>\n'+js+'\n</script>'
html=re.sub(r'<script src="([^"]+)"></script>',embed,html)
for name,mime in [('sprint.webp','image/webp'),('logo-ueu.png','image/png'),('jakarta.woff2','font/woff2')]:
    data=base64.b64encode((root/name).read_bytes()).decode()
    html=html.replace(name,'data:'+mime+';base64,'+data)
for name in ['LICENSE-Jakarta.txt','LICENSE-Lucide.txt']:
    html+='\n<!--\n'+read(name)+'\n-->'
(target/'ESA-JUARA.html').write_text(html,encoding='utf-8')
with ZipFile(target/'ESA-JUARA-Sumber.zip','w',ZIP_DEFLATED) as archive:
    for f in sorted(root.iterdir()):
        if f.is_file() and f.suffix in {'.js','.css','.html','.png','.woff2','.webp','.txt','.md','.py'}:
            archive.write(f,'ESA-JUARA/'+f.name)

    for f in sorted((root / 'tests').glob('contrast.*')):
        if f.suffix in {'.js','.py'}:
            archive.write(f,'ESA-JUARA/tests/'+f.name)

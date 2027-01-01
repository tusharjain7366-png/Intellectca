from pathlib import Path
import base64
base=Path(__file__).resolve().parent
src=base/'website'
def read(name):
    return (src/name).read_text(encoding='utf-8')
svg=base64.b64encode((src/'desk.svg').read_bytes()).decode()
css=read('style.css').replace('url(desk.svg)','url(data:image/svg+xml;base64,'+svg+')')
page=read('index.html').replace('<link rel=stylesheet href="style.css">','<style>'+css+'</style>')
for name in ['icons.js','data.js','india.js','community.js','desk.js','class.js','study.js']:
    js=read(name)
    assert '</script' not in js.lower()
    page=page.replace('<script src='+name+'></script>','<script>\n'+js+'\n</script>')
page=page.replace('</head>','<!--'+read('LICENSE.txt').replace('--','- -')+'-->\n</head>')
assert 'sb_secret_' not in page and '<script src=' not in page
(base.parent/'index.html').write_text(page,encoding='utf-8')

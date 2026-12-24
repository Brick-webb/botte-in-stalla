# Unisce tutto in un solo file: python3 build.py  ->  index.html
import base64,glob,os
os.chdir(os.path.dirname(os.path.abspath(__file__)))
b=lambda p:base64.b64encode(open('font/'+p,'rb').read()).decode()
js='const SPRITES='+open('dati/sprites.json').read()+';\nconst OBJS='+open('dati/objs.json').read()+';\n'+'\n'.join(open(f).read() for f in sorted(glob.glob('src/*.js')))
h=f'''<!DOCTYPE html>
<html lang="it"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Botte in Stalla</title>
<style>@font-face{{font-family:PixTitle;src:url(data:font/woff2;base64,{b('jersey-25-latin-400-normal.woff2')})}}
@font-face{{font-family:"PixText";font-weight:700;src:url(data:font/woff2;base64,{b('jersey-10-latin-400-normal.woff2')})}}
html,body{{margin:0;height:100%;background:#120a0c;overflow:hidden}}body{{display:grid;place-items:center}}canvas{{display:block;touch-action:none}}</style></head>
<body><canvas id="c" aria-label="Botte in Stalla, picchiaduro da 1 a 4 giocatori"></canvas><script>
{open('librerie/peerjs.min.js').read()}
</script><script>
{js}
</script></body></html>'''
open('index.html','w').write(h);print(len(h))

from pathlib import Path
import base64,json
root=Path(__file__).parent
def read(name):return (root/name).read_text(encoding='utf-8')
def blob(name,fmt='image/webp'):
    return 'data:'+fmt+';base64,'+base64.b64encode((root/name).read_bytes()).decode('ascii')
css=read('theme.css').replace('@@FONT@@',blob('grotesk.ttf','font/ttf')).replace('@@SKY@@',blob('sky.webp'))
assets='const textures='+json.dumps([blob('sphere%d.webp'%i) for i in range(6)])+'.map(s=>{let v=new Image();v.src=s;return v;});'
html=read('app.html').replace('/*STYLE*/',css).replace('/*ASSETS*/',assets)
for tag,f in [('AUDIO','audio.js'),('SCORES','scores.js'),('LOGIC','ui.js'),('SCENE','scene.js')]:
    html=html.replace('/*'+tag+'*/',read(f))
html=html.replace('</html>','<!--\n'+read('OFL.txt')+'\n-->\n</html>')
(root.parent/'outputs'/'ORBITA.html').write_text(html,encoding='utf-8')
print('built',len(html))

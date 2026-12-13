from PIL import Image, ImageDraw, ImageFont, ImageEnhance
import numpy as np
from pathlib import Path
from math import pi, sin
w=Path('work')
canvas=Image.new('RGB',(1080,1920))
sky=Image.open(w/'sky.webp').convert('RGB').resize((3072,1920),Image.Resampling.LANCZOS).crop((1020,0,2100,1920))
sky=ImageEnhance.Brightness(sky).enhance(.84)
fr=Image.open(w/'frames/0715.jpg').convert('RGB')
part=fr.crop((0,353,1080,1475))
cut=np.arange(part.height)
bottom=1016-43*np.minimum(1,np.abs(np.arange(1080)-410)/184)
mask=Image.fromarray((255*np.minimum(np.clip(cut[:,None]/54,0,1),np.clip((bottom[None,:]-cut[:,None])/17,0,1))).astype('uint8'))
canvas.paste(sky,(0,0))
g=ImageDraw.Draw(canvas)
rng=np.random.default_rng(867)
for _ in range(1888):
 x,y=rng.integers(0,1080),rng.integers(0,1920)
 a=float(rng.random())
 r=a**5*2.25
 c=int(37+a*149)
 g.ellipse((x-r,y-r,x+r,y+r),fill=(c-18,c-10,c))
canvas.paste(part,(0,617),mask)
g=ImageDraw.Draw(canvas)
bold='C:/Windows/Fonts/HarmonyOS_Sans_SC_Bold.ttf'
def text(x,y,s,fs,color,face=bold,stroke=1,anchor='mm'):
 g.text((x,y),s,fill=color,font=ImageFont.truetype(str(face),fs),anchor=anchor,stroke_width=stroke)
def spark(x,y,r,c):
 g.polygon([(x,y-r),(x+r*.16,y-r*.17),(x+r,y),(x+r*.16,y+r*.17),(x,y+r),(x-r*.16,y+r*.17),(x-r,y),(x-r*.16,y-r*.17)],fill=c)
text(540,298,'O  R  B  I  T  A',41,'#cab9ff',w/'grotesk.ttf',0)
text(540,411,'让 Codex',121,'#fbfbff',stroke=3)
text(540,568,'随便发挥',176,'#c4abff',stroke=5)
spark(150,439,48,'#80f1da')
spark(198,383,18,'#f3f1ff')
spark(914,375,35,'#c8b6ff')
spark(863,421,11,'#f3f1ff')
text(540,1695,'它做了一个能演奏的宇宙',57,'#f1f2ff',stroke=1)
canvas.save('outputs/ORBITA-Cover.jpg',quality=96,subsampling=0)
canvas.resize((432,768),Image.Resampling.LANCZOS).save(w/'cover.png')

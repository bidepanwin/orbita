from pathlib import Path
from PIL import Image,ImageDraw
import sys
folder=Path('work')/sys.argv[1]
ls=sorted(folder.glob('*.jpg'))
if len(ls)>50:ls=ls[::22]
if len(sys.argv)>2:ls=[folder/('%04d.jpg'%int(i)) for i in sys.argv[2:]]
r=6
w=234
h=w*16//9
s=Image.new('RGB',(r*w,(h+18)*((len(ls)+r-1)//r)))
d=ImageDraw.Draw(s)
for i,f in enumerate(ls):
    x=(i%r)*w
    y=(i//r)*(h+18)
    s.paste(Image.open(f).resize((w,h),Image.Resampling.LANCZOS),(x,y))
    d.text((x+4,y+h),f.stem+'   %.2f s'%(int(f.stem)/30),fill='#ceffcc')
s.save('work/sheet.jpg',quality=94)

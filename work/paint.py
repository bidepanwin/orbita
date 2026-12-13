# Bespoke small spherical textures and a wide, warped dust cloud.
import numpy as np, cv2, sys
from PIL import Image
import math
cv2.setNumThreads(6)
f=np.float32
def rand(h,w):
    return rng.standard_normal((h,w),dtype=f)
def smooth(x):
    x=np.clip(x,0,1)
    return x*x*(3-2*x)
def samp(u,v,a,b=None):
    if b==None: b=a
    return cv2.remap(rand(512,512),u*a+123,v*b+178,cv2.INTER_CUBIC,borderMode=cv2.BORDER_WRAP)
def fbm(u,v,k,l,g=.52,stretch=1):
    q=0
    for i in range(l):
        q=q+samp(u,v,k,k*stretch)*g**i
        k*=2.09
    return q
def vec(*p):return np.array(p,dtype=f)
def colors(z, ramp):
    x=z.clip(0,1)*(len(ramp)-1.00001)
    a=np.floor(x).astype(np.int32)
    c=np.array(ramp,dtype=f)
    return c[a]+(c[a+1]-c[a])*(x-a.astype(f))[:,:,None]
def write(im,name,size,quality=93):
    out=Image.fromarray(im.clip(0,255).astype('uint8'))
    if size:
        out=out.resize(size,Image.Resampling.LANCZOS)
    out.save('work/'+name+'.webp',quality=quality,method=6)
    return out

def planet(i,ramp,tilt,seed):
    global rng
    rng=np.random.default_rng(seed)
    main=i==0
    n=1100 if main else 490
    y,x=(np.mgrid[0:n,0:n].astype(f)+.5-n/2)/(n/2-1.7)
    r=(x*x+y*y)**.5
    z=(1-r*r).clip(0,1)**.5
    c,s=math.cos(tilt),math.sin(tilt)
    xr=x*c-y*s
    yr=(x*s+y*c)
    pole=.34*yr*0+.34 if main else .24
    lat=np.arcsin((yr*np.sqrt(1-pole**2)-pole*z).clip(-1,1)).astype(f)
    lng=np.arctan2(xr,z*np.sqrt(1-pole**2)+pole*yr).astype(f)
    u=lng*.72
    v=lat
    # Layered distorted latitude streaks, broad vortices and thin filaments
    rng1=fbm(u,v,2.2,6,.54,1.6)
    rng2=fbm(u,v,2.5,6,.54,1.5)
    p=u+.053*rng1
    q=v+.035*rng2
    vort=samp(p,q,4,7)
    amp=smooth(.55+.42*samp(p,q,2.7,4.7))
    u1=p+.037*vort
    q1=q+.028*fbm(p,q,6,6,.48,1.55)
    wave=fbm(u1,q1,11,5,.47,1.75)
    v1=v+.024*rng2+.024*wave
    w=v+(.017*rng2+.034*vort+.014*wave)*(.28+amp)+.008*samp(u1,v1,16,16)+.002*fbm(u1,v1,36,4,.6,2)
    grain=fbm(u1,q1,23,5,.68,1.4)
    base=(.52+.105*rng1+.1*vort+.054*grain+.085*wave)
    stripes=.18*samp(u,w,1.1,6)+.104*samp(u,w,1.6,21)+.073*samp(u,w,3,61)+.068*samp(u,w,1,170)+.05*samp(u,w,6,290)
    if i in [2,4]:
        h=base+.08*grain+.16*rng2
    elif i==0:
        h=.54+(base-.52)*.84+stripes*.84+.048*grain
    else: h=base+stripes
    h+=.027*rand(n,n)
    m=colors(h,ramp)
    nx,ny,nz=(-.68,-.64,.35) if main else (-.65,-.64,.405)
    light=x*nx+y*ny+z*nz
    lit=(np.maximum(light,0)**.65*.58+smooth((light+.42)*.76)*.5).clip(0,1.2)
    fresnel=(1-z).clip(0,1)
    if main:
        col=vec(14,10,42)+h[:,:,None]*vec(12,10,26)
        shade=smooth((light+.88)*1.85)
        col+=vec(17,11,37)*shade[:,:,None]
        col+=lit[:,:,None]*(m-vec(11,15,40))
        col+=vec(53,30,25)*(smooth((light-.15)*1.3)**2)[:,:,None]
        col+=vec(76,47,36)*(fresnel**.72*smooth((light+.04)*1.55))[:,:,None]
        col+=vec(38,26,67)*((1-smooth((light+.57)*1.7))*fresnel**1.6)[:,:,None]
        col+=vec(83,55,63)*(fresnel**6)[:,:,None]
        col+=vec(25,17,57)*np.exp(-((light-.07)*3.7)**2)[:,:,None]
        col+=vec(7,4,11)*(h-.5)[:,:,None]
    else:
        col=(m*(.165+.88*lit[:,:,None])+vec(5,7,25)*(1-lit[:,:,None]))
        col+=vec(50,47,51)*(fresnel**2)[:,:,None]
        col+=vec(136,123,152)*((fresnel**3.1+.23)*smooth((light-.17)*1.6))[:,:,None]
        col+=vec(*ramp[-2])*(.32*fresnel**3.5)[:,:,None]
    col+=rand(n,n)[:,:,None]*1.9
    img=np.dstack((col,255*smooth((1-r)*n/2+.55)))
    return write(img,'sphere'+str(i),((800,800) if main else (192,192)),95)
pal=[
[(49,30,112),(91,62,161),(134,106,198),(182,158,219),(245,207,209),(255,247,230)],
[(48,20,108),(93,48,201),(166,123,255),(208,191,255),(248,234,255)],
[(8,59,111),(12,117,163),(36,199,231),(126,231,255),(220,251,255)],
[(136,40,79),(212,85,81),(255,146,74),(255,182,104),(255,240,189)],
[(97,14,96),(166,34,111),(251,97,160),(253,150,198),(255,202,219)],
[(6,60,94),(13,137,144),(40,228,185),(122,244,213),(199,255,227)],
]
def sky():
    global rng
    rng=np.random.default_rng(5519)
    W,H=2400,1500
    y,x=np.mgrid[0:H,0:W].astype(f)
    x=x/W; y=y/H
    u=(x-.55)*1.6
    v=(y-.45)
    d=np.hypot(u,v)
    uv=u*.95-v*.28
    vv=v*.95+u*.28
    s=fbm(uv,vv,2.35,7,.53)
    s1=fbm(uv,vv,3.6,8,.57)
    p=uv+.044*s
    q=vv+.045*s1
    a=fbm(p,q,5.4,8,.58,1.3)
    b=fbm(uv+.025*a,vv+.017*s,7,8,.62,1.4)
    c=fbm(p+.012*b,q+.015*a,17,7,.64)
    w=vv+.014*a+.018*b
    cloud=.38*s+.26*a+.3*b+.185*c+.3*s1
    haze=np.exp(-((w-.008)/.208)**2)
    edge=np.exp(-(d**2)*2.9)
    fall=np.exp(-(u**2*1.9+v**2*5.7))
    tint=smooth((uv+.45)*1.32+.13*b)
    color=vec(52,75,167)+vec(95,-9,20)*tint[:,:,None]
    sky=np.zeros((H,W,3),dtype=f)+vec(3,4,12)
    def add(co,factor):
        nonlocal sky
        sky+=co*factor[:,:,None]
    add(vec(8,10,23),fall)
    add(vec(18,15,43),edge*fall)
    add(color, (.125+.06*cloud)*fall)
    add(color, (haze*.3*(.5+.29*cloud).clip(0,1.5)**1.6)*(.38+.62*fall))
    add(color, (haze*.42*(.43+.28*c+.31*b).clip(0,1.65)**1.6)*np.exp(-((w+.02)/.072)**2)*(.23+.8*fall))
    add(vec(42,8,46),np.exp(-((u-.57)**2*10+(v+.23)**2*23))*(.59+.36*b+.12*c).clip(0,1.5))
    add(vec(4,25,65),np.exp(-((u+.54)**2*14+(v-.24)**2*32))*(.58+.29*cloud+.15*c).clip(0,1.5))
    sky*= (.57+.43*smooth(x*4))[:,:,None]* (.6+.4*smooth(y*5)*smooth((1-y)*4))[:,:,None]
    sky+=rand(H,W)[:,:,None]*1.3
    # fine stellar dust densest near the ecliptic
    for count,dim in [(4000,True),(12000,False)]:
        xx=rng.integers(0,W,count)
        yy=rng.integers(0,H,count) if dim else ((.45-(xx/W-.55)*.48+rng.standard_normal(count)*.078)*H).astype(int)%H
        weights=(10+rng.random(count)**3*132) *(.55 if dim else .19+.67*haze[yy,xx])
        sky[yy,xx]+=weights[:,None]*vec(.92,.93,1)
    out=write(sky,'sky',None,91)
    out.resize((1200,750),Image.Resampling.LANCZOS).save('work/sky.png')
if 'sphere' in sys.argv:
    comp=Image.new('RGB',(900,590),(12,10,32))
    for i,ramp in enumerate(pal):
        sphere=planet(i,ramp,[.28,.37,-.16,.35,-.37,.1][i],374+i*39)
        size=540 if i==0 else 120
        im=sphere.resize((size,size),Image.Resampling.LANCZOS)
        comp.paste(im,((20,25) if i==0 else (580+(i-1)%2*146,55+(i-1)//2*161)),im)
    comp.save('work/planets.png')
if 'sky' in sys.argv: sky()

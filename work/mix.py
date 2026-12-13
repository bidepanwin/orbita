import numpy as np
from scipy.io import wavfile
from scipy.signal import resample_poly
from pathlib import Path
import json
r=Path('work')
f=48000
def wav(n):
    sr,a=wavfile.read(r/(n+'.wav'))
    y=a.astype(np.float64)/32768
    if sr!=f:y=resample_poly(y,f//300,sr//300,axis=0)
    return y
fx=wav('foley')
music=wav('music')[:len(fx)]
beats=np.arange(len(music))*86/60/f
def envelope(p):
    x,y=np.array(p).T
    return np.interp(beats,x,y)[:,None]
mix=fx*.79+music*envelope([(0,.72),(5.8,.66),(6,.87),(9,.97),(11.1,.95),(11.8,.52),(12,1.03),(29,.99),(30,.88),(31.9,1.04),(32,1.1),(37,1.1),(38.6,1.09),(39.7,.35),(39.98,0)])
mixed=np.tanh(mix*1.72)*.938
wavfile.write(r/'mix.wav',f,(mixed*32767).astype(np.int16))
print('peak',max(abs(mixed.reshape(-1))),'rms',np.mean(mixed**2)**.5,len(mixed)/48000)
# Envelope of the recorded sound, displayed for the closing shot
a=np.hypot(*music.T);window=800
x=np.sqrt(np.mean(a[:len(a)//window*window].reshape(-1,window)**2,axis=1))
(r/'wave.json').write_text(json.dumps([round(float(z),3) for z in (x/.24).clip(0,1.2)]))

"""Orbita UI/atmosphere effects stem, 40 beats at 86 BPM. Run from any directory."""
from pathlib import Path
import numpy as np
from scipy import signal
from scipy.io import wavfile

sr = 48000
beat = 60 / 86
rng = np.random.default_rng(93071)
mix = np.zeros((round(sr*40*beat), 2))
send = np.zeros_like(mix)
tau = np.pi * 2

def clock(d):
    return np.arange(round(sr*d))/sr

def noise(t, lo, hi):
    taps = signal.butter(3, [lo, hi], btype='bandpass', fs=sr, output='sos')
    x = signal.sosfilt(taps, rng.standard_normal(len(t)))
    return x / np.std(x)

def put(start, dry, level, pan=0, air=.12):
    i = round(sr*start)
    n = min(len(dry), len(mix)-i)
    mono = dry[:n].copy()
    mono /= np.max(np.abs(mono)) + 1e-12
    fade = min(n//8, round(.009*sr))
    mono[-fade:] *= np.linspace(1,0,fade)**2
    p = np.clip(np.broadcast_to(pan, dry.shape)[:n], -1, 1)
    out = np.stack([np.sqrt(1-p),np.sqrt(1+p)],axis=1) * mono[:,None] * level
    mix[i:i+n] += out
    send[i:i+n] += out * air

def env(t, a, decay):
    return -np.expm1(-t/a)*np.exp(-t/decay)

def key(at, level=.12, pan=0, deep=1):
    """Three parts of a key press: fingertip, plastic stem, spring return."""
    t=clock(.072)
    q = rng.uniform(.89,1.12) / deep
    body = np.sin(tau*440*q*t) + .65*np.sin(tau*733*q*t+.72)
    bite = noise(t, 1400,4800) + .34*noise(t,6900,9900)
    x = .46*env(t,.0005,.008)*body + .49*env(t,.00011,.0027)*bite
    x += .36*env(t,.0009,.0055)*noise(t,300,2100)
    put(at, x, level, pan, .05)
    y = env(t,.00036,.004) * (noise(t,1700,4050) + .52*np.sin(tau*2215*q*t))
    put(at+rng.uniform(.023,.042), y, level*.42,pan,.043)

def tick(at, level=.135, pan=0):
    t=clock(.082)
    metal = np.sin(tau*1100*t)*.7 + .31*np.sin(tau*2350*t)
    hit = env(t,.00022,.009)*metal + env(t,.00012,.0026)*noise(t,1700,5700)*.52
    hit += env(t,.001,.014)*.81*np.sin(tau*(323*t+.49*-np.expm1(-t/.0021)))
    put(at, hit,level,pan,.08)

def ping(at, hz, gain, pan, dur=.105, bright=.25):
    t=clock(dur*7)
    attack=-np.expm1(-t/.003)
    f=tau*hz
    x=np.sin(f*t + bright*np.sin(2.004*f*t)*np.exp(-t/.032))
    x+=.24*np.sin(f*t*1.003) + .15*np.sin(f*t*2.001)*np.exp(-t/.035)
    x+=.09*np.sin(f*t*3.07)*np.exp(-t/.017)
    x+=.03*noise(t,3300,6000)*np.exp(-t/.02)
    put(at,x*attack*np.exp(-t/dur),gain,pan,.37)

def pop(at):
    t=clock(.21)
    phase = tau*(880*t - 582*.014*(-np.expm1(-t/.014)))
    put(at,env(t,.0016,.023)*(np.sin(phase)+.18*np.sin(2.*phase)),.193,.13,.21)
    put(at,env(t,.003,.04)*noise(t,1700,5100),.049,.35,.29)

def wind(center,pre,post,level,dir=1,shimmer=1.):
    t=clock(pre+post)
    dt=t-pre
    sweep=np.exp(-.5*(dt/np.where(dt<0,pre*.34,post*.32))**2)
    across=dir*np.tanh(dt/(.36*pre))*.79
    blurred=np.zeros_like(t)
    traverse=np.where(dt<0,dt/pre,-dt/post)
    for i,low in enumerate([116,220,400,760,1340,2450,4200]):
        shade=np.exp(-.5*((traverse+.73-i*.12)/.25)**2)
        blurred+=noise(t,low,low*2.19) * shade * (.94-i*.11)
    breath=noise(t,2700,8900)*shimmer
    air=blurred + .152*breath*sweep
    put(center-pre,air*sweep,level,across,.25)
    put(center-pre,noise(t,149,520)*sweep,level*.43,-across,.24)
    put(center-pre,noise(t,2000,5700)*sweep**2,level*.17,-across,.4)

def sparkle(center):
    t=clock(1.16)
    # Reverse a cloud of bright resonances into the downbeat.
    for i,hz in enumerate((587.33,880,1174.66,1760,2349.32)):
        tail = env(t,.044,.21)*np.sin(tau*hz*t+np.sin(tau*.45*t)*.87)
        put(center-len(t)/sr-.021*(4-i),tail[::-1],.027*(.83**i),.52*(-1)**i,.44)
    for i in range(11):
        hz = rng.choice([1174.66,1760.,2349.32,3520.])*rng.uniform(.994,1.006)
        ping(center+rng.uniform(-.22,.39),hz,.012,rng.uniform(-.88,.88),.054,.10)

# Prompt and response
ping(.002,1174.66,.103,-.25,.077)
ping(.037,1760,.045,.36,.091)
times=np.cumsum(np.r_[0,np.linspace(.121,.046,16)*rng.uniform(.81,1.19,16)])
for i,x in enumerate(times):
    key(.15+x/times[-1]*1.4,rng.uniform(.078,.125),rng.uniform(-.34,.33),1.4 if i in (5,13) else 1.)
key(beat*2.5-.055,.128,.13,1.45)
pop(beat*2.5)
ping(beat*4,880,.123,-.17)
ping(beat*4+.081,1174.66,.078,.2,.127)

# Source and reveal
wind(beat*6,.414,.355,.204,1)
for start,num in ((6.04,6),(6.9,6),(7.81,7),(8.93,4),(9.6,3)):
    at = start*beat
    for k in range(num):
        key(at,rng.uniform(.071,.119),rng.uniform(-.5,.5))
        at+=rng.uniform(.042,.081)
wind(beat*12-.024,1.139,.535,.216,-1,1.44)
sparkle(beat*12)
t=clock(.57)
put(beat*12,env(t,.003,.082)*np.sin(tau*(73*t+1.12*(-np.expm1(-t/.014)))),.141,0,.18)

# Interaction, export and final expansion
for mark,pan in ((16,-.13),(24,.09),(29,.25)):
    tick(beat*mark,.159,pan)
ping(beat*30,880,.111,-.12,.094)
ping(beat*30+.082,1174.66,.115,.24,.154)
ping(beat*30+.093,2349.32,.017,.61,.087,.06)
wind(beat*32,.748,1.065,.211,1,.94)
wind(beat*39,.592,.684,.076,-1,1.2)

# Delicate stereo room with decaying high frequencies, no source samples.
t=clock(1.036)
for c in range(2):
    ir=(noise(t,220,3100)*np.exp(-t/.157)+noise(t,2700,9900)*.65*np.exp(-t/.073))
    ir*=np.clip((t-.016)/.014,0,1)
    ir/=np.linalg.norm(ir)
    mix[:,c]+=signal.oaconvolve(send[:,c]*.66+send[:,1-c]*.34,ir)[:len(mix)]
mix=signal.sosfilt(signal.butter(2,48,'highpass',fs=sr,output='sos'),mix,axis=0)
mix[-round(.12*sr):] *= np.linspace(1,0,round(.12*sr))[:,None]**2
mix*=10**(-8.5/20)/np.max(np.abs(mix))
file=Path(__file__).with_name('foley.wav')
wavfile.write(file,sr,np.rint(32767*mix).astype(np.int16))
rate, x=wavfile.read(file)
assert rate == sr and x.shape==(round(sr*beat*40),2) and not np.any(x[-1])
print(file, x.shape, 'seconds', len(x)/rate)
db=lambda n:20*np.log10(max(n,1e-10))
for lo,hi in [(0,6),(6,11),(11,13),(16,17),(24,25),(29,31),(31,34),(38,40),(0,40)]:
    region=x[round(sr*beat*lo):round(sr*beat*hi)].astype(float)/32768
    print(f'{lo:2}-{hi:2} beats, peak {db(abs(region).max()):.2f} dBFS, RMS {db(np.mean(region**2)**.5):.2f} dBFS')

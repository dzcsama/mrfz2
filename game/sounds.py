"""Bake mono combat samples from the supplied battle recordings."""
import subprocess, pathlib, base64, json
import numpy as np
from scipy import signal, ndimage

rate=32000
rng=np.random.default_rng(25)
bank={}
def clip(skill,start,length):
    src=next(pathlib.Path('../6星干员资料').glob('重岳*'+skill+'技能.mp4'))
    raw=subprocess.check_output(['ffmpeg','-loglevel','error','-ss',str(start-.25),'-i',str(src),'-t',str(length+.5),'-ac','1','-ar',str(rate),'-f','f32le','-'])
    f,t,z=signal.stft(np.frombuffer(raw,'<f4'),rate,nperseg=512,noverlap=448)
    # Reject sustained notes and harmonics, keep broadband transients.
    a=abs(z)
    h=ndimage.median_filter(a,(1,25))
    p=ndimage.median_filter(a,(13,1))
    z*=p**2/(p**2+2*h**2+1e-12)*np.clip((f[:,None]-350)/1500,0,1)
    x=signal.istft(z,rate,nperseg=512,noverlap=448)[1][rate//4:][:int(rate*length)]
    x*=np.minimum(1,np.arange(len(x))/90)*np.linspace(1,0,len(x))**1.3
    return x/max(abs(x))

def make(name,src,dur,lo,hi,decay,band,ring=0):
    t=np.arange(int(rate*dur))/rate
    env=np.minimum(1,t/.004)*np.minimum(1,(dur-t)/.04)
    body=np.sin(2*np.pi*(lo*t+(hi-lo)*.026*(1-np.exp(-t/.026))))
    air=signal.sosfilt(signal.butter(2,band,fs=rate,btype='bandpass',output='sos'),rng.normal(size=len(t)))
    x=.59*body*np.exp(-t/decay)+.10*air/air.std()*np.exp(-t/(decay*1.4))
    if name=='wind':
        x=.32*air/air.std()*np.sin(np.pi*t/dur)**2
    if name=='lift':
        x+=.055*air/air.std()*np.sin(np.pi*t/dur)**3
    if name in ('jab','combo','fist'):
        # A short wooden tap keeps the attack readable on small speakers.
        x+=.21*np.sin(2*np.pi*lo*4.1*t)*np.exp(-t/.014)
    if src:
        a=clip(*src)
        x[:len(a)]+=.62*a
    if ring:
        x+=sum(.045*np.sin(2*np.pi*ring*r*t)*np.exp(-t/(dur*.25)) for r in [1,1.5,2.006,3.02])
    if name=='seal':
        x*=np.minimum(1,t/.085)
    # Round off the bright attacks, especially the repeated fist sounds.
    cutoff={'combo':3200,'fist':3300,'jab':2900,'lift':4200}.get(name,3600)
    x=signal.sosfilt(signal.butter(3,cutoff,fs=rate,output='sos'),np.tanh(x))*env
    bank[name]=base64.b64encode((x/max(abs(x))*30000).astype('<i2')).decode()

make('jab',('一',61.885,.105),.115,97,248,.026,[380,2100])
make('combo',('一',62.885,.15),.155,86,252,.031,[420,2050])
make('lift',('二',159.93,.26),.37,108,320,.068,[550,2950],440)
make('slam',('三',61.93,.24),.46,63,208,.096,[170,1500],196)
make('fist',('三',63.435,.15),.16,98,242,.033,[460,2300],370)
make('seal',None,1.1,132,70,.21,[900,4300],392)
make('wind',None,.16,160,90,.035,[350,1650])
make('hurt',None,.19,61,144,.05,[250,780])
make('boss',None,.83,44,118,.28,[150,430],78)

# D pentatonic, with a soft mallet attack and short, inharmonic overtones.
def motif(name,notes,spacing,tail):
    x=np.zeros(int(rate*((len(notes)-1)*spacing+tail))+1)
    t=np.arange(int(rate*tail))/rate
    for i,n in enumerate(notes):
        f=293.665*2**(n/12)
        phase=2*np.pi*f*(t+.0013*(1-np.exp(-t/.009)))
        y=sum(g*np.sin(phase*r)*np.exp(-t*k/tail)
              for r,g,k in [(1,.72,5),(2.01,.25,9),(3.98,.08,18)])
        j=int(i*spacing*rate)
        x[j:j+len(t)]+=y*np.minimum(1,t/.005)*np.minimum(1,(tail-t)/.015)
    bank[name]=base64.b64encode((x/max(abs(x))*28000).astype('<i2')).decode()
motif('pop',[0],0,.135)
motif('pick',[2,7,12],.085,.31)
motif('take',[12,16],.057,.17)
motif('win',[0,4,7,12,19],.102,.47)
motif('lose',[2,-3,-5,-12],.145,.44)
motif('warning',[-12,-17],.195,.39)
pathlib.Path('sounds.json').write_text(json.dumps(bank))

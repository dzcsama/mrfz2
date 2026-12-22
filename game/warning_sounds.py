"""32 kHz synthesized cues and the selected 48 kHz support cues."""
from math import exp, sin, tau, tanh
import struct, wave
from pathlib import Path

def chime(t):
    # Bright, slightly inharmonic bell with a short upward pick.
    return sum(a * exp(-t/d)*sin(tau*(f*t-.85*(1-exp(-t/.003))))
               for f,a,d in [(1175,.65,.080),(1760,.4,.105),(2795,.29,.042),(4120,.12,.022)])

def alarm(t):
    # Two descending brass pulses, with upper harmonics for phone speakers.
    def pulse(u):
        if u<0: return 0
        ph=tau*(228*u+6.8*(1-exp(-u/.032)))
        return (1-exp(-u/.002))*exp(-u/.055)*tanh(1.8*sin(ph)+.6*sin(2*ph)+.25*sin(3*ph))
    return pulse(t)+.82*pulse(t-.106)

def evade(t):
    # Rising glissando resolving to a softer upper fifth.
    def note(u,f):
        if u<0: return 0
        phase=tau*f*(u-.01*(1-exp(-u/.021)))
        return (1-exp(-u/.006))*exp(-u/.069)*(sin(phase)+.17*sin(phase*2))
    return note(t,784)+.72*note(t-.065,1175)

def cues():
    data={}
    for name,fn in [('goldCue',chime),('redCue',alarm),('evadeOK',evade)]:
        length,attack=10240,48
        a=[fn(i/32000)*min(1,i/attack,(length-1-i)/960) for i in range(length)]
        scale=28400/max(map(abs,a))
        data[name]=struct.pack(f'<{length}h',*(round(v*scale) for v in a))
    for name,filename in [('parryOK','parry15.wav'),('evadeAssist','evade04.wav')]:
        with wave.open(str(Path(__file__).with_name(filename)), 'rb') as src:
            if src.getparams()[:3] != (1, 2, 48000):
                raise ValueError(f"Expected 48 kHz mono PCM16 for {filename}")
            data[name] = src.readframes(src.getnframes())
    return data

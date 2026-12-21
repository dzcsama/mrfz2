"""Render the caster's mono effects at the game's 32 kHz sample rate."""
import base64
import json
from pathlib import Path

import numpy as np
from scipy.signal import butter, sosfilt

rate = 32000
rng = np.random.default_rng(731)
bank = {}


def clock(seconds):
    return np.arange(round(rate * seconds)) / rate


def noise(t, low, high):
    filt = butter(2, (low, high), 'bandpass', fs=rate, output='sos')
    x = sosfilt(filt, rng.standard_normal(len(t)))
    return x / x.std()


def sweep(t, start, end, decay):
    phase = end*t + (start-end)*decay*(1-np.exp(-t/decay))
    return np.sin(2*np.pi*phase)


def fire(t, density, depth):
    # Turbulent air, flickering upper hiss and irregular clusters of ember snaps.
    knots = np.arange(0, t[-1]+.05, .04)
    pulse = np.interp(t, knots, rng.uniform(.3, 1, len(knots)))
    x = pulse*(depth*noise(t, 85, 420) + .11*noise(t, 850, 3600))
    for _ in range(round(t[-1]*density)):
        pos = rng.integers(len(t))
        for j in range(rng.choice([1, 1, 2, 3])):
            pos += rng.integers(40, 680)
            if pos >= len(t):
                break
            u = t[:min(1400, len(t)-pos)]
            tick = sweep(u, rng.uniform(900, 3800), 290, .002)
            snap = (.65*tick + .4*noise(t[:1400], 1700, 7800)[:len(u)])
            x[pos:pos+len(u)] += snap*rng.uniform(.2, .95)*np.exp(-u/rng.uniform(.002, .009))
    return x


def save(name, x, fade=.04):
    t = np.arange(len(x))/rate
    x = np.tanh(x) * np.minimum(1, t/.002) * np.minimum(1, t[::-1]/fade)
    pcm = (x * (28500/np.max(abs(x)))).astype('<i2')
    bank[name] = base64.b64encode(pcm).decode()


# A quick tongue of flame and a dry contact for basic shots.
t = clock(.23)
save('cinder', (.4*noise(t, 450, 2100)+.42*sweep(t, 760, 190, .06))
     * np.sin(np.pi*t/.23)**1.6)
t = clock(.16)
save('sparkHit', (noise(t, 600, 6400)*.32+sweep(t, 590, 165, .017)) * np.exp(-t/.039))

# Paired crystal strikes a fifth apart with a soft, detuned overtone.
t = clock(.94)
x = .05*noise(t, 1600, 5400)*np.exp(-t/.21)
for start, freq in [(0, 659.25), (.145, 987.77)]:
    u = np.maximum(t-start, 0)
    for ratio, gain, tail in [(1, .46, .25), (1.005, .22, .29), (2.01, .19, .13), (3.96, .08, .08)]:
        x += gain*np.sin(2*np.pi*freq*ratio*u)*np.exp(-u/tail)*np.minimum(1, u/.006)
save('twinBell', x, .12)

# A flint strike, then a pressure front and a short crackling tail.
t = clock(.24)
save('flint', noise(t, 2800, 8200)*np.exp(-t/.019)
     + (.28*noise(t, 650, 3200)+.24*sweep(t, 210, 930, .1))*np.sin(np.pi*t/.24))
t = clock(1.13)
blast = ((1.4*sweep(t, 260, 73, .03)+.66*noise(t, 120, 1750))*np.exp(-t/.099)
     + fire(t, 42, .29)*np.exp(-t/.72))
# Trim after synthesis to preserve the attack and downstream random sequence.
save("ignite", blast[:round(rate*.46)], .16)

# Low rock fracture, separate sustained fire and short jets for each salvo.
t = clock(.9)
save('eruption', (1.3*sweep(t, 154, 49, .09)+.74*noise(t, 48, 200))*np.exp(-t/.31)
     + .42*noise(t, 220, 1100)*np.exp(-abs(t-.13)/.11), .18)
t = clock(1.26)
save('fireBed', fire(t, 25, .41)*np.minimum(1, t/.15), .28)
t = clock(.31)
save('lavaJet', (.62*noise(t, 145, 750)+.13*noise(t, 1200, 2700))
     * np.minimum(1,t/.033)*np.exp(-t/.12))
t = clock(.25)
save('lavaHit', (sweep(t, 330, 92, .026)+.48*noise(t, 320, 1800))*np.exp(-t/.058))
Path('fire_sounds.json').write_text(json.dumps(bank))

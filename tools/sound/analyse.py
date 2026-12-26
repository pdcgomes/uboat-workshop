#!/usr/bin/env python3
"""Numbers and pictures for rendered sound, since nobody at the desk can hear it.
   python tools/sound/analyse.py a.wav [b.wav ...] [--png] [--rate HZ]
Per file: loudness (LUFS, by ffmpeg's ebur128) and peak; level per octave band and what a phone speaker keeps (above 350 Hz);
how much the level swells slowly (dead noise swells by nothing); events a minute and how unevenly they come; depth of the beat at --rate (firing or blade rate);
repetition: the strongest likeness of any 0.4 s of the wave with any other place (1 = the same samples again), and of the envelope with itself at lags over 2 s.
--png writes a spectrogram with the level below it beside the file."""
import sys, re, subprocess, numpy as np
from scipy import signal as S
SR = 44100
def load(p):
    raw = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-f', 'f32le', '-ac', '2', '-ar', str(SR), '-'], capture_output=True, check=True).stdout
    return np.frombuffer(raw, np.float32).reshape(-1, 2).astype(float)
def lufs(p):
    t = subprocess.run(['ffmpeg', '-hide_banner', '-nostats', '-i', p, '-af', 'ebur128=peak=true', '-f', 'null', '-'], capture_output=True).stderr.decode(); t = t[t.rfind('Summary'):]
    g = lambda k: float((re.search(k + r':\s+(-?[\d.]+|-inf)', t) or [0, 'nan'])[1]); return g('I'), g('LRA'), g('Peak')
def bp(x, lo, hi): return S.sosfiltfilt(S.butter(4, [lo, min(hi, SR * .49)], 'band', fs=SR, output='sos'), x, axis=0)
def env(x, hop): n = int(hop * SR); m = len(x) // n; return np.sqrt((x[:m * n].reshape(m, n) ** 2).mean(1) + 1e-14)
db = lambda v: 20 * np.log10(np.maximum(v, 1e-7))
def main():
    a = sys.argv[1:]; png = '--png' in a; rate = float(a[a.index('--rate') + 1]) if '--rate' in a else 0; files = [f for i, f in enumerate(a) if not f.startswith('--') and (i == 0 or a[i - 1] != '--rate')]
    for p in files:
        x = load(p); m = x.mean(1); I, lra, pk = lufs(p); print(f'== {p}  {len(m) / SR:.1f} s   {I:.1f} LUFS  range {lra:.1f} LU  true peak {pk:.1f} dBFS')
        oc = [31.5, 63, 125, 250, 500, 1000, 2000, 4000, 8000]; lv = [db(np.sqrt((bp(m, f / 1.414, f * 1.414) ** 2).mean())) for f in oc]; print('   octaves dBFS  ' + '  '.join(f'{f:g}:{v:.0f}' for f, v in zip(oc, lv)))
        ph = S.sosfilt(S.butter(4, 350, 'high', fs=SR, output='sos'), m); print(f'   phone speaker (above 350 Hz) keeps {db(np.sqrt((ph ** 2).mean()) / np.sqrt((m ** 2).mean())):.1f} dB of the level')
        for lo, hi in [(300, 1000), (1000, 3000), (3000, 9000)]:
            e = db(env(bp(m, lo, hi), .25)); print(f'   {lo}-{hi} Hz: slow swell sd {e.std():.2f} dB, span {e.max() - e.min():.1f} dB', end=''); print()
        e = env(bp(m, 250, 5000), .01); d = db(e); sm = S.sosfiltfilt(S.butter(2, .8, fs=100, output='sos'), d); on, _ = S.find_peaks(d - sm, height=5, distance=8); g = np.diff(on) / 100
        print(f'   events {len(on) / (len(m) / SR) * 60:.0f} a minute' + (f', gaps median {np.median(g):.2f} s, sd/mean {g.std() / g.mean():.2f}' if len(g) > 2 else ''))
        if rate: ee = env(bp(m, 250, 1200), .002); f, P = S.welch(ee - ee.mean(), 500, nperseg=4096); k = np.argmin(abs(f - rate)); w = (f > rate * .97) & (f < rate * 1.03); print(f'   beat at {rate} Hz in 250-1200 Hz: depth m = {np.sqrt(2 * P[w].sum() * (f[1] - f[0])) / ee.mean():.2f}; strongest line {f[5:][P[5:].argmax()]:.1f} Hz')
        y = S.decimate(bp(m, 250, 5000), 4); fs = SR / 4; w = int(.4 * fs); best = (0, 0, 0); c2 = np.concatenate([[0], np.cumsum(y ** 2)]); en = np.sqrt(np.maximum(c2[w:] - c2[:-w], 1e-12)); fl = np.median(en) * .05 + 1e-9; nf = 1 << int(np.ceil(np.log2(len(y) + w))); Y = np.fft.rfft(y, nf)
        for s0 in np.linspace(0, len(y) - w - 1, min(50, len(y) // w)).astype(int):
            c = np.abs(np.fft.irfft(Y * np.conj(np.fft.rfft(y[s0:s0 + w], nf)), nf)[:len(y) - w + 1]) / (np.maximum(en, fl) * max(en[s0], fl)); c[max(0, s0 - int(.15 * fs)):s0 + int(.15 * fs)] = 0; i = int(c.argmax())
            if c[i] > best[0]: best = (float(c[i]), s0 / fs, i / fs)
        e2 = S.detrend(db(env(bp(m, 250, 5000), .05))); ac = S.correlate(e2, e2, 'full')[len(e2) - 1:] / (np.arange(len(e2), 0, -1) * e2.var() + 1e-9); lo = 40; hi = max(lo + 1, len(e2) // 2); j = lo + int(ac[lo:hi].argmax()) if hi > lo + 1 else 0
        print(f'   repetition: wave {best[0]:.2f} ({best[1]:.1f} s like {best[2]:.1f} s); envelope with itself {ac[j]:.2f} at {j * .05:.1f} s')
        if png:
            import matplotlib; matplotlib.use('Agg'); import matplotlib.pyplot as plt
            f, t, Z = S.stft(m, SR, nperseg=2048, noverlap=1536); fig, ax = plt.subplots(2, 1, figsize=(11, 6), gridspec_kw={'height_ratios': [3, 1]}, sharex=True); ax[0].pcolormesh(t, f[1:], db(np.abs(Z[1:])), vmin=-110, vmax=-40, cmap='magma', shading='auto'); ax[0].set_yscale('log'); ax[0].set_ylim(40, 16000); ax[0].set_ylabel('Hz'); ax[0].set_title(p)
            ax[1].plot(np.arange(len(env(m, .02))) * .02, db(env(m, .02)), lw=.7); ax[1].set_ylabel('dBFS'); ax[1].set_xlabel('s'); fig.tight_layout(); fig.savefig(re.sub(r'\.\w+$', '.png', p), dpi=90); plt.close(fig)
main()

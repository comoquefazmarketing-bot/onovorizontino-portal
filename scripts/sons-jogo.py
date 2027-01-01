# Gera chute.mp3, luva.mp3 e trave.mp3 (síntese por modelo físico). Rodar na raiz do repositório.
import subprocess, numpy as np
SR = 44100
rng = np.random.default_rng(7)

def ruido(n, baixo, alto):
    f = np.fft.rfftfreq(n, 1 / SR); s = np.fft.rfft(rng.standard_normal(n))
    s *= (f / (f + baixo)) ** 4 / (1 + (f / alto) ** 4)
    y = np.fft.irfft(s, n); return y / np.abs(y).max()

def salvar(nome, y):
    y = np.tanh(1.4 * y / np.abs(y).max()); y = .9 * y / np.abs(y).max()
    y[-400:] *= np.linspace(1, 0, 400)
    subprocess.run(['ffmpeg', '-v', 'error', '-y', '-f', 'f32le', '-ar', str(SR), '-ac', '1', '-i', '-',
                    '-b:a', '128k', f'public/sounds/{nome}.mp3'], input=y.astype('<f4').tobytes(), check=True)

def t(d): return np.arange(int(SR * d)) / SR

# Chute: pancada grave da bola (frequência caindo) + estalo curto do couro na chuteira
x = t(.3); fase = 2 * np.pi * np.cumsum(70 + 130 * np.exp(-x / .018)) / SR
salvar('chute', np.sin(fase) * np.exp(-x / .055) + .7 * ruido(len(x), 900, 5000) * np.exp(-x / .007) + .25 * ruido(len(x), 150, 900) * np.exp(-x / .04))
# Luva: tapa abafado do látex
x = t(.25)
salvar('luva', ruido(len(x), 250, 2600) * np.exp(-x / .022) + .6 * np.sin(2 * np.pi * 120 * x) * np.exp(-x / .04))
# Trave: modos de flexão de um tubo de metal (razões 1, 2,76, 5,4, 8,93)
x = t(1.3)
y = sum(a * np.sin(2 * np.pi * 410 * r * x) * np.exp(-x / d) for r, a, d in [(1, 1, .42), (2.76, .55, .22), (5.4, .3, .11), (8.93, .15, .06)])
salvar('trave', y + .8 * ruido(len(x), 1500, 7000) * np.exp(-x / .004))

"""声の長さから、行の始まりとカットの切り替わりを決める（声に映像を合わせるので、ずれない）"""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); FPS = 24; END = 65.0; TALK = 61.35
LEN = [3.729, 3.029, 4.830, 4.019, 2.477, 2.681, 1.826, 3.891, 1.843, 3.514, 3.023, 2.676, 3.696, 6.001, 4.087, 2.900]
SHOT = ['drop', 'family', 'give', 'law', 'wall', 'slide', 'stamp', 'split', 'split', 'remain', 'three', 'free', 'years', 'result', 'garden', 'secret']
T0 = .12; gap = (TALK - T0 - sum(LEN)) / len(LEN)
st = []; t = T0
for l in LEN: st.append(round(t, 3)); t += l + gap
cuts = [0] + [round((st[i] - min(.16, gap / 2)) * FPS) for i in range(1, len(st))] + [round(END * FPS)]
shots = []
for i, s in enumerate(SHOT):
    if shots and shots[-1]['n'] == s: shots[-1]['b'] = cuts[i + 1]; shots[-1]['mark'].append(cuts[i] - shots[-1]['a'])
    else: shots.append(dict(n=s, a=cuts[i], b=cuts[i + 1], mark=[]))
if __name__ == '__main__':
    print('間', round(gap, 3)); [print(s['n'], s['a'], s['b'], round((s['b'] - s['a']) / FPS, 2), s['mark']) for s in shots]

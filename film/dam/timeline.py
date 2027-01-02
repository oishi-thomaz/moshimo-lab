"""声の長さからカットの切り替わりを決める"""
import json, os
H = os.path.dirname(os.path.abspath(__file__)); FPS = 24; SHOT_ = ['open', 'wall', 'wall', 'siren', 'gate', 'flow', 'cars', 'above', 'umb', 'bone', 'calm', 'mist', 'why', 'carve', 'wind', 'blown', 'result', 'bow', 'last']; END = 65.0; TALK = 61.30
p = H + '/len.json'; LEN = json.load(open(p)) if os.path.exists(p) else [2.6] * len(SHOT_)
SHOT = ['open', 'wall', 'wall', 'siren', 'gate', 'flow', 'cars', 'above', 'umb', 'bone', 'calm', 'mist', 'why', 'carve', 'wind', 'blown', 'result', 'bow', 'last']
T0 = .10; gap = (TALK - T0 - sum(LEN)) / len(LEN); st = []; t = T0
for l in LEN: st.append(round(t, 3)); t += l + gap
cuts = [0] + [round((st[i] - min(.16, max(0, gap / 2))) * FPS) for i in range(1, len(st))] + [round(END * FPS)]
shots = []
for i, s in enumerate(SHOT):
    if shots and shots[-1]['n'] == s: shots[-1]['b'] = cuts[i + 1]; shots[-1]['mark'].append(cuts[i] - shots[-1]['a'])
    else: shots.append(dict(n=s, a=cuts[i], b=cuts[i + 1], mark=[]))
if __name__ == '__main__': print('すき間', round(gap, 3)); [print(s, round(s['a'] / FPS, 2)) for s in shots]

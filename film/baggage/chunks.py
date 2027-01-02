import json, sys, timeline
n = int(sys.argv[1]) if len(sys.argv) > 1 else 45; only = [q for q in (sys.argv[2] if len(sys.argv) > 2 else '').split(',') if q]; o = []
for s in timeline.shots:
    if only and s['n'] not in only: continue
    L = s['b'] - s['a']; k = max(1, round(L / n)); e = [round(L * i / k) for i in range(k + 1)]; o += [dict(shot=s['n'], f=e[i], t=e[i + 1], a=s['a'] + e[i]) for i in range(k)]
print(json.dumps(o))

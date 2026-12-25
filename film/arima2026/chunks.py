import sys, json, shots as S
c = int(sys.argv[1]); only = [q for q in (sys.argv[2] if len(sys.argv) > 2 else '').split(',') if q]; L = []
for s, n, a in zip(S.SHOTS, S.N, S.START):
    if only and s[0] not in only: continue
    k = max(1, round(n / c)); e = [round(n * i / k) for i in range(k + 1)]; L += [dict(shot=s[0], f=e[i], t=e[i + 1], a=int(a + e[i])) for i in range(k)]
print(json.dumps(L))

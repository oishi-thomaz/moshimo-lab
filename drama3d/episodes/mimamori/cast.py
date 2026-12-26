# 見守りカメラ の人物（クレイ風3D）。色は sRGB の 0〜255
CAST = {
    'akari': dict(kind='woman', hair='pony', colors=dict(top=(204, 158, 72), bottom=(62, 64, 74), hair=(54, 36, 28), tie=(180, 96, 60), shoe=(220, 214, 204))),
    'takumi': dict(kind='man', hair='short', colors=dict(top=(44, 56, 84), bottom=(52, 52, 58), hair=(26, 22, 20), shoe=(40, 36, 34), skin=(214, 160, 126), lip=(140, 70, 62))),
    'hinata': dict(kind='child', hair='pigtails', colors=dict(top=(244, 176, 188), bottom=(244, 176, 188), hair=(56, 36, 28), tie=(250, 208, 80), shoe=(232, 180, 150), skin=(232, 180, 150), lip=(200, 90, 90))),
    'sakura': dict(kind='woman', hair='long', colors=dict(top=(222, 220, 212), bottom=(88, 88, 100), hair=(30, 24, 22), shoe=(200, 200, 200))),
    'ryo': dict(kind='man', hair='short', colors=dict(top=(70, 72, 78), bottom=(30, 30, 34), hair=(18, 16, 16), shoe=(30, 30, 30), skin=(206, 160, 130), lip=(130, 70, 64))),
}
# 声の記号 → 人物（口パク）。N（心の声）と X（アプリ）は口を動かさない
SPEAK = {'akari': 'CH', 'takumi': 'TA', 'hinata': 'HI', 'sakura': ('SA', 'S2'), 'ryo': 'RY'}

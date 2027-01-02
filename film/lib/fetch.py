"""実写寄りの作り（film/）の素材を落とす。どれも Poly Haven の CC0（著作権フリー・商用OK）。
usage: fetch.py <保存先>"""
import json, os, sys, urllib.request, concurrent.futures as cf
OUT = sys.argv[1]
UA = {'User-Agent': 'moshimo-lab'}
TEX = {'tatami_mat': '4k', 'oak_veneer_02': '2k', 'clay_plaster': '2k', 'rough_linen': '2k', 'quatrefoil_jacquard_fabric': '2k',
       'floral_jacquard': '2k', 'wool_boucle': '2k', 'kitchen_wood': '2k', 'white_plaster_02': '2k', 'knitted_fleece': '2k', 'silver_oak_veneer_01': '2k', 'wood_table_001': '2k'}
MOD = {'wicker_basket_01': '2k', 'round_spectacles': '2k', 'modern_wooden_cabinet': '2k', 'television_02': '2k', 'ceramic_vase_01': '2k', 'wall_clock': '2k', 'stationery_supplies': '2k', 'vintage_wooden_drawer_01': '2k'}
HDR = {'ninomaru_teien': '2k', 'courtyard_night': '2k'}

if len(sys.argv) > 2 and os.path.exists(sys.argv[2] + '/assets.json'):      # その回だけの素材
    q = json.load(open(sys.argv[2] + '/assets.json')); TEX, MOD, HDR = q['tex'], q['mod'], q['hdr']


def get(url):
    return urllib.request.urlopen(urllib.request.Request(url, headers=UA), timeout=90).read()


def save(url, path):
    if os.path.exists(path) and os.path.getsize(path) > 0:
        return
    os.makedirs(os.path.dirname(path), exist_ok=True)
    for k in range(4):
        try:
            d = get(url); open(path + '.part', 'wb').write(d); os.replace(path + '.part', path); return
        except Exception as e:
            err = e
    raise err


def files(k):
    p = f'{OUT}/api/{k}.json'
    save(f'https://api.polyhaven.com/files/{k}', p)
    return json.load(open(p))


jobs = []
for k, r in TEX.items():
    f = files(k)
    for name, out in (('Diffuse', 'diff'), ('nor_gl', 'nor'), ('Rough', 'rough'), ('Displacement', 'disp')):
        key = name if name in f else next((q for q in f if name == 'Diffuse' and q.lower().startswith(('col', 'diff'))), None)
        if key is None or r not in f[key] or 'jpg' not in f[key][r]:
            print('なし', k, name, [q for q in f][:12]); continue
        jobs.append((f[key][r]['jpg']['url'], f'{OUT}/tex/{k}_{out}.jpg'))
for k, r in MOD.items():
    b = files(k)['blend'][r]['blend']
    jobs.append((b['url'], f'{OUT}/mod/{k}/{k}.blend'))
    for rel, v in b.get('include', {}).items():
        jobs.append((v['url'], f'{OUT}/mod/{k}/{rel}'))
for k, r in HDR.items():
    jobs.append((files(k)['hdri'][r]['hdr']['url'], f'{OUT}/hdr/{k}.hdr'))
with cf.ThreadPoolExecutor(8) as ex:
    list(ex.map(lambda j: save(*j), jobs))
print('素材', len(jobs))

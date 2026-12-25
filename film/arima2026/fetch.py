import json,urllib.request,os,sys
O=sys.argv[1];os.makedirs(O,exist_ok=True);UA={'User-Agent':'moshimo-lab'}
def get(u):return urllib.request.urlopen(urllib.request.Request(u,headers=UA),timeout=120).read()
def save(u,p):
    if os.path.exists(p) and os.path.getsize(p):return
    os.makedirs(os.path.dirname(p),exist_ok=True)
    for k in range(4):
        try:
            d=get(u);open(p+'.part','wb').write(d);os.replace(p+'.part',p);return
        except Exception as e:err=e
    raise err
F=lambda k:json.loads(get('https://api.polyhaven.com/files/'+k))
save(F('syferfontein_18d_clear_puresky')['hdri']['4k']['hdr']['url'],O+'/sky.hdr')
for k in('withered_grass','sparse_grass'):
    f=F(k);save(f['Diffuse']['2k']['jpg']['url'],f'{O}/{k}.jpg');save(f['nor_gl']['2k']['jpg']['url'],f'{O}/{k}_n.jpg')
for k in('island_tree_02','tree_small_02'):
    pass
print(sorted(os.listdir(O)))

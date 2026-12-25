"""有馬記念2026（第71回・2026/12/27 中山芝2500m）の出走馬。枠順・毛色・勝負服・ブリンカーは JRA 出馬表、白斑とメンコの色は写真で確認"""
CAP = {1: (.90, .90, .90), 2: (.012, .012, .014), 3: (.72, .012, .012), 4: (.012, .07, .52), 5: (.90, .62, .01), 6: (.008, .30, .07), 7: (.88, .22, .012), 8: (.90, .26, .42)}
# coat: 栗=chestnut 鹿=bay 黒鹿=dark 青鹿=black 芦=grey / sock: 白い脚（m, 蹄からの高さ）/ face: star snip strip blaze white / hood: メンコの色 cup=ブリンカー
# gait: stride=完歩(m) neck=首の角度 head=顎の出し方 amp=脚の振り gal=上下動 nod=首の振り
H = [
 dict(n=1, w=1, name='クロワデュノール', jk='C.デムーロ', coat='black', sock=dict(hR=.16), face='', rein=(.75, .20, .02), gait=dict(stride=7.05, neck=-31, head=8, amp=1.0, gal=.92, nod=1.0)),
 dict(n=2, w=1, name='ダノンデサイル', jk='戸崎圭太', coat='chestnut', sock=dict(hL=.18), face='star', cup=(.02, .02, .02), rein=(.02, .015, .01), gait=dict(stride=7.45, neck=-33, head=6, amp=1.12, gal=1.05, nod=1.1)),
 dict(n=3, w=2, name='エコロディノス', jk='田口貫太', coat='dark', sock=dict(hL=.12), band=dict(fL=1, fR=1), face='', cheek=(.85, .85, .85), rein=(.8, .8, .8), gait=dict(stride=6.85, neck=-29, head=10, amp=.98, gal=1.0, nod=.9)),
 dict(n=4, w=2, name='アドマイヤテラ', jk='岩田康誠', coat='grey', sock=dict(fL=.30, hL=.42, hR=.30), face='white', rein=(.02, .015, .01), gait=dict(stride=7.0, neck=-28, head=6, amp=.98, gal=1.0, nod=1.0)),
 dict(n=5, w=3, name='ファミリータイム', jk='菅原明良', coat='bay2', sock=dict(fL=.14, fR=.12), face='', rein=(.02, .015, .01), gait=dict(stride=6.75, neck=-30, head=5, amp=.96, gal=.95, nod=1.0)),
 dict(n=6, w=3, name='ヴェルテンベルク', jk='横山典弘', coat='bay3', sock={}, face='', hood=(.86, .62, .01), ear=(.72, .02, .02), rein=(.75, .5, .02), gait=dict(stride=6.9, neck=-27, head=4, amp=1.0, gal=1.05, nod=1.1)),
 dict(n=7, w=4, name='コスモキュランダ', jk='丹内祐次', coat='dark', sock={}, face='', hood=(.02, .02, .024), ear=(.02, .02, .024), cup=(.015, .015, .015), rein=(.02, .015, .01), gait=dict(stride=6.8, neck=-26, head=8, amp=.98, gal=1.0, nod=.9)),
 dict(n=8, w=4, name='メイショウタバル', jk='武豊', coat='bay3', sock={}, face='', hood=(.80, .80, .78), ear=(.10, .06, .04), rein=(.02, .015, .01), gait=dict(stride=7.15, neck=-15, head=17, amp=1.05, gal=1.12, nod=.8)),
 dict(n=9, w=5, name='スティンガーグラス', jk='T.マーカンド', coat='bay', sock=dict(hL=.26, hR=.24), face='', rein=(.02, .015, .01), gait=dict(stride=6.95, neck=-29, head=6, amp=1.0, gal=1.0, nod=1.0)),
 dict(n=10, w=5, name='マスカレードボール', jk='C.ルメール', coat='black2', sock=dict(hR=.26), face='snip', cheekL=(.75, .75, .75), noseband=(.02, .10, .55), rein=(.02, .015, .01), gait=dict(stride=7.2, neck=-30, head=9, amp=1.08, gal=.98, nod=1.05)),
 dict(n=11, w=6, name='レガレイラ', jk='岩田望来', coat='bay4', sock=dict(hL=.12), face='', rein=(.02, .015, .01), gait=dict(stride=7.05, neck=-34, head=6, amp=1.08, gal=.9, nod=1.0)),
 dict(n=12, w=6, name='ヘデントール', jk='A.プーシャン', coat='dark', sock={}, face='', rein=(.02, .015, .01), gait=dict(stride=6.95, neck=-28, head=6, amp=1.0, gal=1.0, nod=1.0)),
 dict(n=13, w=7, name='ロブチェン', jk='松山弘平', coat='dark2', sock=dict(hL=.10), face='star', rein=(.02, .015, .01), gait=dict(stride=7.5, neck=-31, head=8, amp=1.14, gal=1.0, nod=1.0)),
 dict(n=14, w=7, name='ジュウリョクピエロ', jk='今村聖奈', coat='chestnut2', sock=dict(fL=.22, hL=.30, hR=.34), face='blaze', hood=(.86, .86, .88), ear=(.05, .25, .65), rein=(.8, .8, .8), gait=dict(stride=6.7, neck=-29, head=5, amp=1.0, gal=1.05, nod=1.05)),
 dict(n=15, w=8, name='バステール', jk='川田将雅', coat='dark3', sock={}, face='', rein=(.75, .20, .02), gait=dict(stride=6.75, neck=-33, head=9, amp=1.02, gal=.95, nod=1.0)),
 dict(n=16, w=8, name='ゴリアット', jk='C.スミヨン', coat='bay', sock={}, face='', hood=(.80, .015, .02), ear=(.80, .015, .02), rein=(.02, .015, .01), gait=dict(stride=7.05, neck=-29, head=6, amp=1.0, gal=1.0, nod=1.0)),
]

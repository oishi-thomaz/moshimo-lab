"""0692r の看板・マークの画像（Pillow）。出力先は環境変数 REAL_TEX"""
from PIL import Image, ImageDraw, ImageFont
import math
FB='/usr/share/fonts/opentype/noto/NotoSansCJK-Black.ttc'
import os
OUT=os.environ.get('REAL_TEX','tex')+'/'
os.makedirs(OUT,exist_ok=True)
if not os.path.exists(FB):
    FB=[os.path.join(dp,f) for dp,dn,fn in os.walk('/usr/share/fonts') for f in fn if 'NotoSansCJK' in f and ('Black' in f or 'Bold' in f)][0]
def sign(path, text, bg, fg=(255,255,255), w=1600, h=300, size=170):
    im=Image.new('RGB',(w,h),bg); d=ImageDraw.Draw(im); f=ImageFont.truetype(FB,size)
    tw=d.textlength(text,font=f); d.text(((w-tw)/2,(h-size)/2-size*0.12),text,font=f,fill=fg); im.save(path)
sign(OUT+'sign_mart.png','もしもマート',(122,90,176))
sign(OUT+'sign_super.png','もしもスーパー',(220,120,40))
sign(OUT+'sign_kippu.png','きっぷ 窓口',(40,110,180))
sign(OUT+'sign_open.png','OPEN 24h',(250,250,250),(122,90,176),800,240,120)
# 出禁マーク
W=512; im=Image.new('RGBA',(W,W),(0,0,0,0)); d=ImageDraw.Draw(im)
d.ellipse((14,14,W-14,W-14),fill=(255,255,255,230)); c=(224,38,47,255)
d.ellipse((30,30,W-30,W-30),outline=c,width=30); d.ellipse((62,62,W-62,W-62),outline=c,width=8)
f=ImageFont.truetype(FB,190); tw=d.textlength('出禁',font=f); d.text(((W-tw)/2,W/2-120),'出禁',font=f,fill=c)
im=im.rotate(10, resample=Image.BICUBIC); im.save(OUT+'mark.png')
# 商品の箱（色つきの面に小さなロゴ）
import random
random.seed(3)
cols=[(220,60,60),(240,180,40),(60,150,220),(70,170,90),(230,120,40),(150,90,180),(240,240,235),(40,60,110),(250,210,80),(200,60,120)]
im=Image.new('RGB',(1024,1024),(240,240,235)); d=ImageDraw.Draw(im)
for i in range(8):
    for j in range(8):
        c=random.choice(cols); x,y=j*128,i*128
        d.rectangle((x+2,y+2,x+126,y+126),fill=c)
        c2=tuple(min(255,v+60) for v in c); d.rectangle((x+20,y+30,x+108,y+70),fill=c2)
        d.ellipse((x+44,y+80,x+84,y+112),fill=(255,255,255))
im.save(OUT+'products.png')
print('ok')

#!/usr/bin/env bash
# 仕上がった話を投稿サーバーへ送る（drama-out ブランチに置いて、drama-publish を動かす）
#   bash drama/publish/send.sh kakusan 2
#   NO_DISPATCH=1 で置くだけ（あとで drama-publish に 1001,1002 のようにまとめて渡す）
#   前編・後編に分けて送るとき：PART=1 CUT=72.4 bash drama/publish/send.sh okihai 1（前編＝0〜CUT秒、PART=2 で後編＝CUT秒〜最後）
#     番号は ID_BASE＋10×話数＋PART（置き配 第1話 前編＝4011・後編＝4012）。どちらも61秒以上でないと止まる。表紙は1話の表紙に 前編／後編 を足す
#   2026/12/10〜 3つに分けるとき：PARTS=3 CUT=58.2,117.6 PART=1|2|3（前編＝0〜58.2・中編＝58.2〜117.6・後編＝117.6〜最後）。どれも45秒以上。番号は ID_BASE＋10×話数＋PART（後編は＋3）
#   表紙だけ差し替えるとき：NO_DISPATCH=1 で置いてから drama-publish を cover_only=true で動かす（承認の状態は変えない）
set -euo pipefail
S="${1:?series}"; N="${2:?no}"; NN=$(printf %02d "$N")
cd "$(dirname "$0")/../.."
MP4="out/drama/${S}_ep${NN}.mp4"; COV="out/drama/${S}_ep${NN}_cover.jpg"
[ -f "$MP4" ] && [ -f "$COV" ] || { echo "動画か表紙がない：$MP4"; exit 1; }
PART="${PART:-}"
if [ -n "$PART" ]; then
  PARTS="${PARTS:-2}"
  [ "$PART" -ge 1 ] && [ "$PART" -le "$PARTS" ] || { echo "PART は 1〜$PARTS"; exit 1; }
  CUT="${CUT:?切れ目の秒（2つなら CUT=72.4、3つなら CUT=58.2,117.6）}"
  SRC="$MP4"; MP4="out/drama/${S}_ep${NN}_p${PART}.mp4"; PCOV="out/drama/${S}_ep${NN}_p${PART}_cover.jpg"
  TOT=$(ffprobe -v error -show_entries format=duration -of csv=p=0 "$SRC")
  IFS=, read -r C1 C2 <<< "$CUT"
  if [ "$PARTS" = 3 ]; then [ -n "${C2:-}" ] || { echo "3つに分けるときは CUT=前編の終わり,中編の終わり"; exit 1; }; A=$([ "$PART" = 1 ] && echo 0 || ([ "$PART" = 2 ] && echo "$C1" || echo "$C2")); B=$([ "$PART" = 1 ] && echo "$C1" || ([ "$PART" = 2 ] && echo "$C2" || echo "$TOT")); MINLEN=45
  else A=$([ "$PART" = 1 ] && echo 0 || echo "$C1"); B=$([ "$PART" = 1 ] && echo "$C1" || echo "$TOT"); MINLEN=61; fi
  LEN=$(python3 -c "print($B-$A)")
  RANGE=(-ss "$A" -t "$LEN")
  AF=$(python3 -c "a,b,t=$A,$B,$TOT;f=[];(a>0) and f.append('afade=t=in:st=0:d=0.08');(b<t-0.01) and f.append('afade=t=out:st=%.3f:d=0.12'%max(0,b-a-0.12));print(','.join(f) or 'anull')")
  python3 -c "import sys;sys.exit(0 if $LEN>=$MINLEN else 1)" || { echo "${MINLEN}秒より短い（${LEN}秒）。CUT を見直す"; exit 1; }
  # -ss は -i の前（入力側で切る）。後ろに置くと音のフィルターが元の時刻のまま動き、中編の音が途中から全部消えていた（2026/12/11）
  # -maxrate：赤外線の画面のノイズで1本141MBになり、GitHub の1ファイル100MBの上限で置けなかった（2027/01/01）。60秒で約75MBまでに収める
  ffmpeg -v error -y "${RANGE[@]}" -i "$SRC" -c:v libx264 -preset medium -crf 18 -maxrate 10M -bufsize 20M -pix_fmt yuv420p -af "$AF" -c:a aac -b:a 192k -ar 48000 -movflags +faststart "$MP4"
  # 表紙：1話の表紙に 前編／後編 の札（2026/11/13〜 上の真ん中・題名の上。インスタのプロフィールの一覧は縦3:4で上下240pxずつ切れるので、それより内側に置く）
  python3 - "$COV" "$PCOV" "$PART" "$PARTS" <<'PY'
import sys, glob
from PIL import Image, ImageDraw, ImageFont
src, dst, part, parts = sys.argv[1], sys.argv[2], sys.argv[3], sys.argv[4]
im = Image.open(src).convert('RGB'); d = ImageDraw.Draw(im)
fs = [f for k in ('NotoSansCJK-Black', 'NotoSansCJK-Bold', 'SansCJK', 'CJK') for f in sorted(glob.glob('/usr/share/fonts/**/*' + k + '*', recursive=True))]
if not fs: sys.exit('日本語の太字フォントがない（NotoSansCJK-Black）。apt-get install fonts-noto-cjk fonts-noto-cjk-extra してからやり直す')
font = ImageFont.truetype(fs[0], 118, index=0)
t = {'1': '前編', '2': '中編' if parts == '3' else '後編', '3': '後編'}[part]
l, tp, r, b = d.textbbox((0, 0), t, font=font)
w, h = r - l, b - tp
x, y = (im.width - w) // 2, 300
d.rounded_rectangle((x - 48, y - 30, x + w + 48, y + h + 30), 22, fill=(200, 30, 40), outline=(255, 255, 255), width=6)
d.text((x - l, y - tp), t, font=font, fill=(255, 255, 255))
im.save(dst, quality=95)
PY
  COV="$PCOV"
fi
# 表紙に印を付ける（投稿サーバーは印のある表紙だけを インスタの cover_url・YouTube のサムネイルに使う。中身の絵はそのまま）
python3 -c 'import sys;from PIL import Image;p=sys.argv[1];im=Image.open(p);im.load();assert im.size==(1080,1920),im.size;(b"moshimo-cover" in open(p,"rb").read(4096)) or im.convert("RGB").save(p,quality=95,comment=b"moshimo-cover")' "$COV"
META=$(PART="$PART" PARTS="${PARTS:-2}" node drama/publish/meta.mjs "$S" "$N" "$MP4")
ID=$(printf '%s' "$META" | node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>console.log(JSON.parse(s).id))')
# 出し直し用：ID_AS=1114 のように別の番号で送る（投稿済みの番号はもう使えないため。2026/12/10 クラスLINE 前編の出し直し）
if [ -n "${ID_AS:-}" ]; then META=$(printf '%s' "$META" | ID_AS="$ID_AS" node -e 'let s="";process.stdin.on("data",d=>s+=d).on("end",()=>{const m=JSON.parse(s);m.id=process.env.ID_AS;process.stdout.write(JSON.stringify(m))})'); ID="$ID_AS"; fi
W=$(mktemp -d)
if git ls-remote --exit-code origin drama-out >/dev/null; then
  git fetch -q origin drama-out && git worktree add -q -f "$W" FETCH_HEAD && git -C "$W" checkout -q -B drama-out
else
  git worktree add -q --detach "$W" && git -C "$W" checkout -q --orphan drama-out && git -C "$W" rm -rfq . >/dev/null 2>&1 || true
fi
mkdir -p "$W/posts/$ID"
cp "$MP4" "$W/posts/$ID/$ID.mp4"; cp "$COV" "$W/posts/$ID/${ID}_cover.jpg"; printf '%s' "$META" > "$W/posts/$ID/$ID.json"
git -C "$W" add -A "posts/$ID"
git -C "$W" -c user.name="drama-bot" -c user.email="41898282+github-actions[bot]@users.noreply.github.com" commit -qm "post $ID ${S} ep${NN}${PART:+ part$PART}" || true
git -C "$W" push -q origin drama-out
git worktree remove --force "$W"
if [ -z "${NO_DISPATCH:-}" ]; then
  gh api -X POST repos/oishi-thomaz/moshimo-lab/actions/workflows/drama-publish.yml/dispatches -f ref=main -f "inputs[id]=$ID"
  echo "送った：$ID（${S} 第${N}話${PART:+ PART$PART}）"
else echo "置いた：$ID（${S} 第${N}話${PART:+ PART$PART}）"; fi

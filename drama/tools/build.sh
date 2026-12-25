#!/usr/bin/env bash
# いつわ劇場：1話を仕上げる（声は先に drama-tts で作って tts/<name>/ に置いておく）
#   クレイ風3Dの作品は、Blender のコマのフォルダを D3=<リポジトリからの相対パス> で渡し、FPS=24 にする（.github/workflows/d3-episode.yml）
#   bash drama/tools/build.sh tower/ep01 tts/tower_ep01 out/drama/tower_ep01
set -euo pipefail
EP="${1:?ep}"; TTS="${2:?tts dir}"; OUT="${3:?out prefix}"
cd "$(dirname "$0")/../.."
# 表紙の 第N話 は Noto Sans CJK JP の Black（900）で描く。ない環境で書き出すと別の字体になる（2026/12/01 第2話で起きた）
fc-list | grep "NotoSansCJK-Black" >/dev/null || { echo "Noto Sans CJK の Black がない。sudo apt-get install -y fonts-noto-cjk fonts-noto-cjk-extra してからやり直す"; exit 1; }
mkdir -p "$(dirname "$OUT")"
# 前の話の声をそのまま使う行があればコピーする
node drama/tools/reuse.mjs --script "drama/episodes/${EP}.script.js" --tts "$TTS"
node drama/tools/render.mjs --ep "$EP" --tts "$TTS/index.json" --meta "${OUT}.json"
python3 drama/tools/audio.py --meta "${OUT}.json" --tts "$TTS" --out "$OUT"
node drama/tools/render.mjs --ep "$EP" --tts "$TTS/index.json" --out "${OUT}_video.mp4" --fps "${FPS:-30}"
# 声が出ている間はBGMを下げる。全体を -14 LUFS にそろえる
ffmpeg -v error -y -i "${OUT}_video.mp4" -i "${OUT}_voice.wav" -i "${OUT}_bgm.wav" -i "${OUT}_sfx.wav" \
  -filter_complex "[1:a]volume=1.0,asplit=2[v1][v2];[2:a]volume=0.32[b];[b][v1]sidechaincompress=threshold=0.02:ratio=6:attack=20:release=400[bd];[3:a]volume=0.55[sx];[v2][bd][sx]amix=inputs=3:normalize=0[m];[m]loudnorm=I=-14:TP=-1.5:LRA=11[a]" \
  -map 0:v -map "[a]" -c:v copy -c:a aac -b:a 192k -ar 48000 -shortest -movflags +faststart "${OUT}.mp4"
# 表紙は題名の場面（shots の title）の終わり近くから取る。COVER_T を指定したときだけその秒（2026/12/11 秒を決め打ちして中編の表紙がドラマの途中の絵になったため）
CT="${COVER_T:-$(node -e 'const m=require(process.argv[1]);const s=(m.shots||[]).find(x=>x[0]==="title");console.log(s?Math.max(s[1],s[2]-0.4):0.4)' "$(realpath "${OUT}.json")")}"
ffmpeg -v error -y -ss "$CT" -i "${OUT}.mp4" -frames:v 1 -q:v 3 "${OUT}_cover.jpg"
echo "built ${OUT}.mp4 ($(ffprobe -v error -show_entries format=duration -of csv=p=0 "${OUT}.mp4")s)"

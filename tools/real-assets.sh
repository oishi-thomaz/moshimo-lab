#!/usr/bin/env bash
# リアル版（Blender の背景＋いつもの人物のスプライト）の素材を作る。2026/12/12〜 ゆうとの決定でもしもラボはこの作り。
#   bash tools/real-assets.sh NNNN            本番の画質（Actions の書き出しの前に自動で動く）
#   bash tools/real-assets.sh NNNN --preview  確認用の荒い画質（数分。台本を動画にするときの目視用）
#   bash tools/real-assets.sh NNNN --only storeC,oji_yell1   その場面・人物だけ作り直す
# 中身：engine/real/NNNN/ の tex.py（看板などの画像）→ scenes.py（real.json の scenes を1枚ずつ）→ sprites.py → spritemeta
# 出力：engine/assets/realNNNN/（背景は JPG、人物は sprites/ に透過PNG と meta.json）。git には入れない（.gitignore）
# Blender は Python 3.13 の bpy。BPY（python のパス）がなければ /home/claude/bvenv/bin/python か .venv-bpy/bin/python を探す
set -euo pipefail
ID="${1:?video id}"; shift || true
MODE=final; ONLY=""
while [ $# -gt 0 ]; do case "$1" in --preview) MODE=preview;; --only) ONLY="$2"; shift;; esac; shift; done
cd "$(dirname "$0")/.."
ROOT=$(pwd); EP="$ROOT/engine/real/$ID"
[ -d "$EP" ] || { echo "engine/real/$ID がない"; exit 2; }
BPY="${BPY:-}"
for c in "$BPY" /home/claude/bvenv/bin/python "$ROOT/.venv-bpy/bin/python"; do
  if [ -n "$c" ] && [ -x "$c" ] && "$c" -c 'import bpy' 2>/dev/null; then BPY="$c"; break; fi
done
[ -n "$BPY" ] && [ -x "$BPY" ] && BPY=$(cd "$(dirname "$BPY")" && pwd)/$(basename "$BPY")
"$BPY" -c 'import bpy' 2>/dev/null || { echo "bpy が見つからない（python3.13 -m venv /home/claude/bvenv && /home/claude/bvenv/bin/pip install bpy==5.3.1 pillow numpy）"; exit 2; }
if [ $MODE = preview ]; then BGS=8; BGSC=0.35; SPS=8; SPSC=0.4; else BGS=40; BGSC=1.1; SPS=48; SPSC=1.0; fi
WORK="$ROOT/out/real/$ID"; DST="$ROOT/engine/assets/real$ID"
export REAL_TEX="$WORK/tex" REAL_BG="$WORK/bg" REAL_SPR="$WORK/spr"
mkdir -p "$REAL_TEX" "$REAL_BG" "$REAL_SPR" "$DST/sprites"
J() { "$BPY" -c "import json;d=json.load(open('$EP/real.json'));v=d.get('$1');print(' '.join(v) if isinstance(v,list) else (v or ''))"; }
want() { [ -z "$ONLY" ] || [[ ",$ONLY," == *",$1,"* ]]; }
T0=$(date +%s)
[ -f "$EP/tex.py" ] && (cd "$WORK" && "$BPY" "$EP/tex.py" >/dev/null)
for f in $(J copy); do cp "$REAL_TEX/$f" "$DST/$f"; done
# 背景：2枚ずつ並べて（1枚あたりのスレッドを半分に）
NP=$(( $(nproc) >= 4 ? 2 : 1 ))
pids=()
for s in $(J scenes); do
  want "$s" || continue
  (cd "$WORK" && "$BPY" "$EP/scenes.py" -- "$s" $BGS $BGSC > "$WORK/bg_$s.log" 2>&1 || { echo "背景 $s が失敗"; tail -20 "$WORK/bg_$s.log"; exit 1; }
   "$BPY" -c "from PIL import Image;Image.open('$REAL_BG/$s.png').convert('RGB').save('$DST/$s.jpg',quality=92)"; echo "背景 $s") &
  pids+=($!)
  if [ ${#pids[@]} -ge $NP ]; then wait "${pids[0]}"; pids=("${pids[@]:1}"); fi
done
for p in "${pids[@]}"; do wait "$p"; done
# 人物
SPONLY=""; [ -n "$ONLY" ] && SPONLY=$(echo "$ONLY" | tr ',' ' ')
(cd "$WORK" && "$BPY" "$EP/sprites.py" -- $SPS $SPSC $SPONLY > "$WORK/spr.log" 2>&1) || { echo "人物の撮影が失敗"; grep -v Deprecation "$WORK/spr.log" | tail -20; exit 1; }
"$BPY" "$ROOT/engine/real/lib/spritemeta.py" "$REAL_SPR" "$DST/sprites" "$(J ref)"
echo "$MODE" > "$DST/.mode"
echo "real-assets $ID $MODE $(( $(date +%s) - T0 ))s → engine/assets/real$ID"

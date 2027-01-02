#!/usr/bin/env bash
# 実写寄りの素材を揃える。どれも CC0（Poly Haven・MakeHuman）。usage: prep.sh <保存先> <回のフォルダ>
set -euo pipefail
O="$1"; EP="$2"; H="$(cd "$(dirname "$0")" && pwd)"; mkdir -p "$O"
python3 "$H/fetch.py" "$O/assets" "$EP"
if [ ! -d "$O/mpfb2/src/mpfb/data" ]; then git clone -q --depth 1 https://github.com/makehumancommunity/mpfb2.git "$O/mp" && mkdir -p "$O/mpfb2/src/mpfb/data/targets" && cp -r "$O/mp/src/mpfb/data/3dobjs" "$O/mp/src/mpfb/data/rigs" "$O/mpfb2/src/mpfb/data/" && cp -r "$O/mp/src/mpfb/data/targets/macrodetails" "$O/mpfb2/src/mpfb/data/targets/" && rm -rf "$O/mp"; fi
if [ ! -d "$O/mh/clothes" ]; then curl -sSL --retry 4 -o "$O/mh.zip" https://files.makehumancommunity.org/asset_packs/makehuman_system_assets/makehuman_system_assets_cc0.zip; mkdir -p "$O/mh"; (cd "$O/mh" && unzip -q -o ../mh.zip "clothes/male_casual*" "clothes/female_casual*" "clothes/shoes0*" "clothes/male_worksuit01*" "hair/short0*" "hair/bob0*" "skins/young_asian*" "skins/middleage_asian*"); rm "$O/mh.zip"; fi
[ -f "$EP/assets.json" ] || python3 "$H/money.py" "$O/assets/gen"; python3 "$EP/cards.py" "$O/assets/gen"; touch "$O/ok"

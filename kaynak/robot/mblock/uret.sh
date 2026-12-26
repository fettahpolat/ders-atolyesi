#!/usr/bin/env bash
# Ders bloklarını gerçek mBlock'ta kurar: .mblock dosyaları, blok görüntüleri, üretilen kod (docs/MIMARI.md 6.52). İnternet ister, ~30 sn.
# mbot_data.py'de bir blok yazısı değişince çalıştır, sonra: cd kaynak/robot/deneme && BLOK=1 python3 deneme.py && BLOK=2 python3 deneme.py
cd "$(dirname "$0")/../../.." || exit 1
G=$(mktemp -d); trap 'rm -rf "$G"' EXIT
(cd kaynak && python3 mblock_cevir.py) > "$G/p.json" || exit 1
node kaynak/robot/mblock/uret.js "$G/p.json" mbot & A=$!
node kaynak/robot/mblock/uret.js "$G/p.json" mbot2 & B=$!
wait $A && wait $B || { echo "Üretim yarım kaldı, görüntüler yenilenmedi"; exit 1; }
cd kaynak && python3 mblock_gorsel.py "$G/p.json"

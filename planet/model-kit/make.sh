#!/bin/sh
# make.sh [dog..] : Blender, pack, and Kumo's brows -> work/<dog>.glb. Without names: niji kumo sunny. Needs Blender 5.3 (BLENDER=path), ImageMagick, npm ci in planet/.
set -e
cd "$(dirname "$0")"; mkdir -p work
[ $# = 0 ] && set -- niji kumo sunny
for d in "$@"; do scripts/run.sh "$d" > "work/$d.log" 2>&1 & done; wait
for d in "$@"; do grep -E "total|WARN|Error|raw glb" "work/$d.log" | cut -c1-200 || true; done
for d in "$@"; do case $d in niji|kumo) COLORS=96 KEEP=1 node pack.mjs "$d" ;; *) node pack.mjs "$d" ;; esac; done
for d in "$@"; do if [ "$d" = kumo ]; then node brow.mjs; fi; done

#!/bin/sh
# run.sh <dog> [static] : one dog -> work/<dog>-raw.glb
"${BLENDER:-/Applications/Blender.app/Contents/MacOS/Blender}" --background --factory-startup --python-exit-code 1 --python "$(dirname "$0")/build.py" -- "$@" 2>&1 | grep -v -E '^(Blender|$|.*INFO)' | tail -40

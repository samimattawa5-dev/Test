#!/bin/bash
# check.sh  syntax of all sources; no output means everything is fine
cd "$(dirname "$0")/.." && for f in src/*.js *.mjs; do node --input-type=module --check < "$f" 2>&1 | grep -E "Error" | sed "s#^#$f: #"; done; true

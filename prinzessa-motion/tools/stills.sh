#!/bin/bash
# stills.sh <cut> <bpm> <t0> <beat,beat,...> <out-dir> [width]  stills at the given beats
set -e; cd "$(dirname "$0")/.."; T=$(python3 -I -c "import sys;b,t=map(float,sys.argv[2:4]);print(','.join('%.3f'%(float(x)*60/b+t) for x in sys.argv[1].split(',')))" "$4" "$2" "$3")
node shot.mjs "$5" "${6:-560}" "$T" "&cut=$1"

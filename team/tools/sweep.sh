#!/bin/bash
# bash sweep.sh <list file> [how many at once]   every line: name|command. Logs v/sw/<name>.log, done names in v/sw/done.txt
cd "$(dirname "$0")"; L=$1; N=${2:-3}
one() { IFS='|' read -r n c <<< "$1"; AUD=1 timeout 95 bash -c "$c" > "v/sw/$n.log" 2>&1; echo "$? $n" >> v/sw/done.txt; }
export -f one
grep -v '^#' "$L" | tr '\n' '\0' | xargs -0 -P "$N" -I{} bash -c 'one "$1"' _ {}
echo "END $L" >> v/sw/done.txt

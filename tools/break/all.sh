#!/bin/bash
# tools/break/all.sh <out folder> <play|leave|thumbs>... : every game and scene of list.txt, three side by side, one JSON file each; finished ones are skipped, so it can be stopped and started again
O=$1; shift; H=$(dirname "$0"); mkdir -p $O; n=0
for m in "$@"; do for id in $(cat $H/list.txt); do n=$((n+1)); a=412x915; b=915x412; [ $((n%2)) = 0 ] && { a=915x412; b=412x915; }
 case $m in play) echo "play $id $a .9"; echo "play $id $b .3";; *) echo "$m $id $a $n";; esac; done; done |
while read -r l; do f=$O/$(echo "$l" | tr ' :' '__').json; [ -s "$f" ] || echo "$l|$f"; done |
xargs -P3 -I{} bash -c 'x="{}"; timeout -k 5 ${LIMIT:-175} node '$H'/run.cjs ${x%%|*} > "${x##*|}.tmp" 2>&1 || echo "JSON {\"job\":\"${x%%|*}\",\"exit\":$?}" >> "${x##*|}.tmp"; mv "${x##*|}.tmp" "${x##*|}"'

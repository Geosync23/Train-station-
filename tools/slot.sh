#!/bin/bash
# tools/slot.sh cmd args... : runs cmd when one of four slots is free, first come first served, so that helpers do not overload the machine
D=/tmp/station-slots; Q=$D/queue; mkdir -p $Q; T=$Q/$(date +%s%N).$$; : > $T; trap 'rm -f $T' EXIT
while :; do n=0; for f in $(ls $Q); do kill -0 ${f##*.} 2>/dev/null || { rm -f $Q/$f; continue; }; n=$((n+1)); [ "$Q/$f" = "$T" ] && break; [ $n -ge 2 ] && { n=9; break; }; done
if [ $n -le 2 ]; then for i in 1 2 3 4; do exec 9>$D/$i; if flock -n 9; then rm -f $T; "$@"; exit $?; fi; done; exec 9>&-; fi; sleep 0.$((RANDOM % 5 + 3)); done

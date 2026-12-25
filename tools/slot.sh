#!/bin/bash
# tools/slot.sh cmd args... : runs cmd when one of four slots is free, so that helpers do not overload the machine
mkdir -p /tmp/station-slots; while :; do for i in 1 2 3 4; do exec 9>/tmp/station-slots/$i; if flock -n 9; then "$@"; exit $?; fi; done; sleep 0.$((RANDOM % 8 + 1)); done

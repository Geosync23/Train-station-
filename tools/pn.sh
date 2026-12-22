# all five chapters at once-ish: tools/pn.sh <seed>
B='"me":"Robin","letter":true,"room":2,"bunk":1,"teo":0,"teoOn":true,"mika":2,"helper":"mika","tune":true,"end":0'
cd /home/user/station; s=${1:-0}
(timeout 100 node tools/play-night.cjs 0 $s > shots/p0.txt & timeout 100 node tools/play-night.cjs 1 $s "{$B}" > shots/p1.txt & wait)
(timeout 100 node tools/play-night.cjs 2 $s "{$B}" > shots/p2.txt & timeout 100 node tools/play-night.cjs 3 $s "{$B}" > shots/p3.txt & timeout 100 node tools/play-night.cjs 4 $s "{$B}" > shots/p4.txt & wait)
for i in 0 1 2 3 4; do echo "== $i"; cut -c1-${2:-1700} shots/p$i.txt; done

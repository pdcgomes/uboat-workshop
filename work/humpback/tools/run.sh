# strips/run.sh seed tag [old]: comparison strips, near
cd "$(dirname "$0")/.."; export FOLLOW=1
T=-1.95,-1.7,-1.45,-1.1,-0.1,0.25,0.75,1.15
[ -n "$3" ] && OLD=1 node wstrip.cjs $PWD strips/c0_$1 $1 side+front $T 0 8 360 480 1.1 ${L:-sea} | cut -c1-40
node wstrip.cjs $PWD strips/$2_$1 $1 side+front $T 0 8 360 480 1.1 ${L:-sea} | cut -c1-40; python3 cmp.py strips/cmp_$2_$1_side.jpg strips/c0_$1 strips/$2_$1 side; python3 cmp.py strips/cmp_$2_$1_front.jpg strips/c0_$1 strips/$2_$1 front

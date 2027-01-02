B=../proto/bv/bin/python
for m in mers loc; do
$B rend.py tri.npz $PWD/cad/tri_${m}_#.png -72 4 7.2 1000 440 12 t -.3,0,1.25 anim $m '*' &
$B rend.py rex.npz $PWD/cad/rex_${m}_#.png -74 4 13.4 1120 470 12 t -.6,0,2.35 anim $m '*' &
$B rend.py bra.npz $PWD/cad/bra_${m}_#.png -74 4 19.5 860 656 12 t -1.3,0,6.2 anim $m '*' &
wait; done

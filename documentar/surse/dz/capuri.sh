# capuri.sh script specie... : sculpteaza fin si randeaza capul de aproape
B=../proto/bv/bin/python; sc=$1; shift
for s in $*; do $B $sc $s .022 >/dev/null || echo E $s; P=$($B -c "
import numpy as np,json;d=np.load('$s.npz',allow_pickle=True);o=d['ochi'][0];print('%.2f,0,%.2f'%(o[0]+.1,o[2]-.15))"); $B rend.py $s.npz c_$s.png -62 4 2.6 560 440 12 t $P >/dev/null 2>$s.err||tail -2 $s.err; done

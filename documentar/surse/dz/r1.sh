B=../proto/bv/bin/python; $B rend.py $1.npz v_$1_#.png $2 $3 $4 800 440 8 t $5 anim ${7:-mers} $6 >/dev/null 2>$1.err||tail -3 $1.err

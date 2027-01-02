# una.sh script specie : sculptare fina + toate cadrele + foi webp
B=../proto/bv/bin/python; s=$2; mkdir -p cad2; $B $1 $s .022 >/dev/null 2>$s.err || { echo EROARE $s; tail -2 $s.err; exit; }
set -- $($B cadru.py $s); echo $s $*; [ -n "$NUMAI" ] && exit
for m in mers loc; do [ "$7" != sol ] && [ $m = loc ] && continue; $B rend.py $s.npz $PWD/cad2/${s}_${m}_#.png $1 $2 $3 $4 $5 8 t $6 anim $m '*' >/dev/null 2>$s.err || tail -2 $s.err; done
python3 - $s <<'P'
import sys,glob;from PIL import Image
s=sys.argv[1]
for m in('mers','loc'):
    F=sorted(glob.glob(f'cad2/{s}_{m}_*.png'))
    if not F:continue
    i=Image.open(F[0]);w,h=i.size;o=Image.new('RGBA',(w*4,h*-(-len(F)//4)))
    for k,x in enumerate(F):o.paste(Image.open(x).convert('RGBA'),(w*(k%4),h*(k//4)))
    o.save(f'cad2/{s}_{m}.webp',quality=78,alpha_quality=82,method=5)
P
echo gata $s

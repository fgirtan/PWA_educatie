exec(open('baza.py').read())
import glob
for f in sorted(glob.glob('scene?.py')):exec(open(f).read())
globals()['sc_'+NUME]()

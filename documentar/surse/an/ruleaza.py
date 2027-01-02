# ruleaza.py <retete> k n [proba]  : aceeasi reteta, fara ghilimele de shell
import sys,subprocess,os,glob
R,k,n=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);pr=len(sys.argv)>4;only=sys.argv[5].split(',') if len(sys.argv)>5 else None
L=[l.replace('"','').split() for l in open(R) if l.strip()]
if only:L=[l for l in L if l[0] in only]
for i,l in enumerate(L):
    if i%n!=k:continue
    a=l[0];nm=next((x[2:] for x in l if x.startswith('o=')),a)
    if not pr and os.path.exists(f'gata/{nm}.webp'):continue
    if not pr:[os.remove(q) for q in glob.glob(f'out/{nm}_[0-9][0-9].png')]
    c=['../proto/bv/bin/python','ani.py',a,l[2],'12','360','tip='+l[1]]+l[3:]+(['o=p_'+nm,'cadru=3'] if pr else [])
    r=subprocess.run(c,capture_output=True,text=True)
    if r.returncode or 'Error:' in r.stdout+r.stderr.replace('WARNING',''):print(nm,(r.stdout+r.stderr)[-600:])
    elif not pr:subprocess.run(['python3','pack.py',nm]);print(nm,flush=True)

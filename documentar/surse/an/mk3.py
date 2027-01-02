import json,os,shutil,glob
S=os.path.dirname(os.path.abspath(__file__));R='/home/user/pwa_educatie'
K=json.load(open(S+'/chei.json'));M=json.load(open(S+'/mas.json'));os.makedirs(R+'/documentar/an',exist_ok=True)
baza={'F':{'monkey':0,'ape':0,'parrot':30,'bird:owl':0},'C':{}};apa={'fish','clown','shark','dolphin','whale','turtle','jelly','squid','octopus','dumbo','angler','shrimp','anemone','tadpole','anomalo','ammonite','spawn','leafeggs','caterpillar','nest','hatch','chick','hen'}
aer={'eagle','bird','bat','butterfly','bee','dragonfly','chrysalis'}
DUR={}
for r in glob.glob(S+'/ret*.txt'):
    for l in open(r):
        p=l.replace('"','').split()
        if p:n=next((x[2:] for x in p if x.startswith('o=')),p[0]);d=next((float(x[4:]) for x in p if x.startswith('dur=')),None);DUR[n]=d or DUR.get(n)
Q={};T={'F':{},'C':{}};lips=[]
for g in'FC':
    for k,v in K[g].items():
        fs=v.split('/')
        if not os.path.exists(f'{S}/gata/{fs[0]}.json'):lips.append(k);continue
        fs=[f for f in fs if os.path.exists(f'{S}/gata/{f}.json')]
        for f in fs:
            d=json.load(open(f'{S}/gata/{f}.json'));Q[f]=[d['w'],d['h'],d['n'],d['T'] or DUR.get(f) or 4,round(d['px'],3),round(d['py'],3)];shutil.copy(f'{S}/gata/{f}.webp',R+'/documentar/an/')
        b=list(M[g][k]);n=k.split(':')[0]
        if k in baza[g]:b[3]=baza[g][k]
        sol=0 if (n in apa and k not in('turtle:land','octopus')) or n in aer and k!='bird:owl' or k in('whale:sperm',) else 1
        if k=='chrysalis':b=[-40,-98,40,29]
        if k=='turtle:land':b=[-46,-52,46,2]
        T[g][k]=[fs[0],fs[1] if len(fs)>1 else 0,*b,sol]
j=lambda d:'{ '+', '.join(json.dumps(k)+': '+json.dumps(v,separators=(', ',': ')) for k,v in d.items())+' }'
t=open(S+'/fauna3.tpl.js').read().replace('/*Q*/',j(Q)).replace('/*F*/',j(T['F'])).replace('/*C*/',j(T['C']))
open(R+'/js/core/fauna3.js','w').write(t);print(len(Q),'foi; lipsesc:',lips)

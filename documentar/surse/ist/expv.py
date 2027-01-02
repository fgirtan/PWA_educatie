import json,os,shutil,glob
V='cugnot benz jamais fordt beetle volvo dacia prius tesla taxi r_cugnot_s r_cugnot_f r_benz_s r_benz_f r_jamais r_lemn r_beetle r_volvo r_dacia r_prius r_tesla r_taxi pub_a pub_b pub_c pub_d pub_e piet0 piet1 cal0 cal1 statie stalp salon paris strada aerogara autobuz balon lilienthal vuia vlaicu coanda spirit dc3 heinkel x1 jumbo concorde a380 solar flyer2 elice_l elice_m2 elice_m3'.split();O='../ob/out/';T={};r=lambda x:[r(y) for y in x] if isinstance(x,list) else round(x,3) if isinstance(x,float) else x
for n in V:
    q=json.load(open('out/%s.json'%n))
    if not os.path.exists(O+'v_%s.png'%n) or os.path.getmtime('out/%s.png'%n)>os.path.getmtime(O+'v_%s.png'%n):shutil.copy('out/%s.png'%n,O+'v_%s.png'%n)
    json.dump(q,open(O+'v_%s.json'%n,'w'))
    if 'k' in q:
        t=[q['w'],q['h'],r(q['ox']),r(q['oy']),r(q['k']),r(q['ax'])]
        t.append([[r(a),r(b),d] for a,b,z,d in q['r']] if q.get('r') and n in 'cugnot benz jamais fordt beetle volvo dacia prius tesla taxi'.split() else 0);t.append(r(q['el']) if q.get('el') else 0);T[n]=t
json.dump(T,open('../ob/vh.json','w'),separators=(',',':'))
f=open('../ob/folosite.txt').read().split();open('../ob/folosite.txt','w').write(' '.join(dict.fromkeys(f+['v_'+n for n in V])));print(len(T))

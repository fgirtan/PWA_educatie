import struct,json,sys
for f in sys.argv[1:]:
    b=open(f,'rb').read();n=struct.unpack('<I',b[12:16])[0];j=json.loads(b[20:20+n]);print(f.split('/')[-1],[x.get('name') for x in j.get('nodes',[])][:600])

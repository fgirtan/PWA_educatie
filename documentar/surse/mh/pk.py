import gzip,json,struct,numpy as np
AS='/tmp/claude-0/s/434669723484/scratchpad/mh/ara3d-data/package/assets/'
TY=dict(Float32Array='<f4',Uint32Array='<u4',Uint16Array='<u2',Int16Array='<i2',Uint8Array='u1')
def pack(n):
    b=open(AS+n,'rb').read()
    if b[:2]==b'\x1f\x8b':b=gzip.decompress(b)
    assert struct.unpack('<I',b[:4])[0]==827344973
    r=struct.unpack('<I',b[4:8])[0];i=json.loads(b[8:8+r]);o=b[8+r:]
    return i['meta'],{a['name']:np.frombuffer(o,TY[a['type']],a['length'],a['offset']) for a in i['arrays']}
def targets():
    m,t=pack('targets.pack')
    if m.get('format')==2:
        R=[]
        for l,h in(('xlo','xhi'),('ylo','yhi'),('zlo','zhi')):
            v=(t[l].astype(np.uint16)|(t[h].astype(np.uint16)<<8));q=np.empty(len(v),np.int16)
            for a,n,*_ in m['targets'].values():q[a:a+n]=np.cumsum(v[a:a+n].astype(np.int64)).astype(np.uint16).astype(np.int16)
            R.append(q)
        ix=t['idx'].astype(np.int64).copy()
        for a,n,*_ in m['targets'].values():ix[a:a+n]=np.cumsum(ix[a:a+n])
        return m,{'idx':ix,'d':np.stack(R,1)}
    return m,{'idx':t['idx'],'d':np.stack([t['dx'],t['dy'],t['dz']],1)}

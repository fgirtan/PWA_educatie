# pielea peste craniul scanat (Smithsonian USNM, CC0): jumatatea buna oglindita, umplere de ferestre, teci de cheratina
import numpy as np,sys;from dn import *
d=np.load('../si/cran.npz');v,f,jv,jf=d['v'],d['f'],d['jv'],d['jf']
def samp(v,f):
    a,b,c=v[f[:,0]],v[f[:,1]],v[f[:,2]];o=[v]
    for w in [(1/3,1/3,1/3),(.5,.5,0),(.5,0,.5),(0,.5,.5),(.66,.17,.17),(.17,.66,.17),(.17,.17,.66)]:o.append(a*w[0]+b*w[1]+c*w[2])
    return np.concatenate(o)
P=samp(v,f);P=P[P[:,1]>-.02];P=np.r_[P,P*[1,-1,1]]
J=samp(jv,jf);J=J[J[:,1]>-.02];J=np.r_[J,J*[1,-1,1]]
c=np.array([.22,0,-.42]);J=(J-c)@rot('y',-9.5).T+c
h=.01;lo=np.array([-1.1,-.95,-.75]);n=np.array([272,191,215])
def vol(P,cl,skin):
    o=np.zeros(n,bool);i=np.round((P-lo)/h).astype(int);o[tuple(i.T)]=1
    o=nd.distance_transform_edt(~o)*h<cl;o=nd.binary_fill_holes(o);D=nd.distance_transform_edt(~o)*h-nd.distance_transform_edt(o)*h
    i=D<-(cl-.006);i=nd.binary_fill_holes(i);D=nd.distance_transform_edt(~i)*h-nd.distance_transform_edt(i)*h
    return nd.gaussian_filter(D-skin,.9).astype('f4')
hd=vol(P,.05,.014);jw=vol(J,.035,.010);print(hd.min(),jw.min())
np.savez('cap_tri.npz',hd=hd,jw=jw,lo=lo,h=h)

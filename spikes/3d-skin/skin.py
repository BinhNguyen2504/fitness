import numpy as np, json, time, sys
OUT,CL,SG=sys.argv[1],float(sys.argv[2]),float(sys.argv[3])
from scipy import ndimage as nd, sparse as sp
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
import fast_simplification as fs
T=time.time(); L=lambda k,d,n: np.fromfile(f'w/{k}.bin',d).reshape(-1,n) if n>1 else np.fromfile(f'w/{k}.bin',d)
P=L('P','f4',3);W=L('W','f4',4);J=L('J','u2',4);Sx=L('S','u2',1);I=L('I','u4',3);C=L('C','f4',3)
names=json.load(open('w/names.json'));jn=json.load(open('w/joints.json'))
MM=0.8503804*1000; h=(3.4 if SG<2 else 4)/MM                       # ô 4 mm
dom=J[np.arange(len(J)),W.argmax(1)]; grp=np.array([('hand' if n[:2] in('mc','p1','p2','p3','p4','p5','m2','m3','m4','m5','d1','d2','d3','d4','d5') or n.startswith('hand') else 'foot' if n.startswith(('foot','toes','hallux')) else 'head' if n in('head','c1') else 'body') for n in jn])[dom]
# lấy mẫu dày trên tam giác
A,B,D=P[I[:,0]],P[I[:,1]],P[I[:,2]]; area=np.linalg.norm(np.cross(B-A,D-A),axis=1)/2; k=np.maximum(1,np.ceil(area/(h*h)*3)).astype(int); t=np.repeat(np.arange(len(I)),k); r=np.random.default_rng(1).random((len(t),2)); f=r.sum(1)>1; r[f]=1-r[f]
Q=A[t]+(B-A)[t]*r[:,:1]+(D-A)[t]*r[:,1:]; Q=np.vstack([Q,P]); G=np.concatenate([grp[I[t,0]],grp])
lo=P.min(0)-14*h; N=np.ceil((P.max(0)-lo)/h).astype(int)+14; print('lưới',N,len(Q))
def solid(q,mm):                                  # đóng khe rộng tới 2*mm, lấp rỗng, trả khoảng cách có dấu
    v=np.zeros(N,bool); v[tuple(((q-lo)/h).astype(int).T)]=1; r=mm/MM/h
    o=nd.binary_fill_holes(nd.distance_transform_edt(~v)<=r); return nd.distance_transform_edt(o)-nd.distance_transform_edt(~o)-r
side=np.array([n[-1] if n[-2:] in('_L','_R') else '' for n in jn]); limb=np.array([('arm' if n.startswith(('arm','ulna','radius')) else 'leg' if n.startswith(('thigh','leg','patella')) else '') for n in jn]); part=np.array([l+s if l else '' for l,s in zip(limb,side)])[dom]; PG=np.concatenate([part[I[t,0]],part])
from concurrent.futures import ThreadPoolExecutor as X
hd=G=='head'; e0=(G=='hand')|(G=='foot'); jobs=[(~e0,3.5),(e0,3.6),((PG=='')&(G=='body'),CL),(hd,34)]+[(PG==k,CL) for k in('armL','armR','legL','legR')]
sd=None
with X(4) as ex:
    fc=ex.submit(solid,Q[~e0],11)
    for r in ex.map(lambda j: solid(Q[j[0]],j[1]),jobs): sd=r if sd is None else np.maximum(sd,r)
core=fc.result(); sd=np.clip(sd,-9,9); sd=np.where(core>3,np.maximum(sd,np.minimum(core,9)),sd); fine=nd.gaussian_filter(sd,.8); soft=nd.gaussian_filter(sd,SG)
ends=np.zeros(N,bool); e=(G=='hand')|(G=='foot'); ends[tuple(((Q[e]-lo)/h).astype(int).T)]=1; m=np.clip(1-nd.distance_transform_edt(~ends)/8,0,1); m=nd.gaussian_filter(m,2)
F=fine*m+soft*(1-m)+0.6                           # da dày thêm khoảng 2,4 mm
V,T3,_,_=marching_cubes(F,0); lab,n=nd.label(F>0); print('khối',n)
V=V.astype('f4');T3=T3.astype('i4')
V,T3=fs.simplify(V,T3,target_count=52000); V=V*h+lo+h/2; T3=T3[:,::-1] if np.einsum('ij,ij->',V[T3[:,0]],np.cross(V[T3[:,1]],V[T3[:,2]]))<0 else T3
# bỏ mảnh rời
n=len(V); E=np.vstack([T3[:,[0,1]],T3[:,[1,2]],T3[:,[2,0]]]); M=sp.coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),(n,n)).tocsr(); M=((M+M.T)>0).astype('f4')
c,l=sp.csgraph.connected_components(M); keep=l==np.bincount(l).argmax(); mp=np.cumsum(keep)-1; T3=mp[T3[keep[T3[:,0]]]]; V=V[keep]; M=M[keep][:,keep]; M=sp.diags(1/np.asarray(M.sum(1)).ravel())@M; n=len(V)
# trọng số xương: trung bình lân cận rồi làm mịn
tr=cKDTree(P); d,i=tr.query(V,12); w=1/(d+2/MM)**2; w/=w.sum(1,keepdims=True); full=np.zeros((len(P),80),'f4'); np.add.at(full,(np.repeat(np.arange(len(P)),4),J.ravel()),W.ravel()); X=np.einsum('ij,ijk->ik',w,full[i])
for _ in range(6): X=.5*X+.5*(M@X)
o=np.argsort(-X,1)[:,:4]; w4=np.take_along_axis(X,o,1); w4/=w4.sum(1,keepdims=True)
# cấu trúc cơ gần nhất (bỏ xương), để tô vùng
mus=C[:,1]<C[:,0]*.45; tm=cKDTree(P[mus]); dm,im=tm.query(V); st=Sx[mus][im].astype('u2'); st[dm*MM>22]=1199
nr=np.zeros_like(V); fn=np.cross(V[T3[:,1]]-V[T3[:,0]],V[T3[:,2]]-V[T3[:,0]]); [np.add.at(nr,T3[:,k],fn) for k in range(3)]; nr/=np.linalg.norm(nr,axis=1,keepdims=True)+1e-9
for k,a in dict(P=V.astype('f4'),N=nr.astype('f4'),J=o.astype('u2'),W=w4.astype('f4'),S=st,I=T3.astype('u4')).items(): a.tofile(f'w/{OUT}_{k}.bin')
print(n,'đỉnh',len(T3),'tam giác',round(time.time()-T,1),'giây')

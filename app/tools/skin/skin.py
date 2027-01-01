# Bước 2: phủ một lớp da quanh mô hình, rồi chép trọng số xương và tên cơ gần nhất sang từng đỉnh da.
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
    fc=ex.submit(solid,Q[~e0],11); each=list(ex.map(lambda j: solid(Q[j[0]],j[1]),jobs))
    for r in each: sd=r if sd is None else np.maximum(sd,r)
core=fc.result(); sd=np.clip(sd,-9,9); sd=np.where(core>3,np.maximum(sd,np.minimum(core,9)),sd); fine=nd.gaussian_filter(sd,.8); soft=nd.gaussian_filter(sd,SG)
ends=np.zeros(N,bool); e=(G=='hand')|(G=='foot'); ends[tuple(((Q[e]-lo)/h).astype(int).T)]=1; m=np.clip(1-nd.distance_transform_edt(~ends)/8,0,1); m=nd.gaussian_filter(m,2)
F=fine*m+soft*(1-m)+0.6                           # da dày thêm khoảng 2,4 mm
# Mô hình đứng khép tay nên da cánh tay dính vào sườn. Xẻ một khe từ nách trở xuống, không thì nâng tay là kéo thành màng.
PIT=.60; pit=lambda z: PIT-.07*np.minimum(1.6,((z+.05)/.075)**2)   # đỉnh nách ở giữa, nếp trước và sau thấp hơn
gz=(lo[2]+(np.arange(N[2])+.5)*h)[None,None,:]; gy=(lo[1]+(np.arange(N[1])+.5)*h)[None,:,None]; gx=(lo[0]+(np.arange(N[0])+.5)*h)[:,None,None]; split=nd.gaussian_filter(np.clip(np.where(gx>0,each[4],each[5])-each[2],-16,16),5)   # dương: gần cánh tay hơn thân. Mịn mạnh vì ranh giữa các cơ lởm chởm
F=np.minimum(F,nd.gaussian_filter(np.maximum(np.abs(split)-2.2,(gy-pit(gz))/h),.8)); m=nd.gaussian_filter(((np.abs(split)<7)&(gy<pit(gz)+.02)&(gy>.3)).astype('f4'),2); F=F*(1-m)+nd.gaussian_filter(F,2)*m   # bo mép khe
V,T3,_,_=marching_cubes(F,0); lab,n=nd.label(F>0); print('khối',n)
V=V.astype('f4');T3=T3.astype('i4')
V,T3=fs.simplify(V,T3,target_count=52000); V=V*h+lo+h/2; T3=T3[:,::-1] if np.einsum('ij,ij->',V[T3[:,0]],np.cross(V[T3[:,1]],V[T3[:,2]]))<0 else T3
# bỏ mảnh rời
n=len(V); E=np.vstack([T3[:,[0,1]],T3[:,[1,2]],T3[:,[2,0]]]); M=sp.coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),(n,n)).tocsr(); M=((M+M.T)>0).astype('f4')
c,l=sp.csgraph.connected_components(M); keep=l==np.bincount(l).argmax(); mp=np.cumsum(keep)-1; T3=mp[T3[keep[T3[:,0]]]]; V=V[keep]; M=M[keep][:,keep]; M=sp.diags(1/np.asarray(M.sum(1)).ravel())@M; n=len(V)
# trọng số xương: trung bình lân cận, sửa ở nách và háng, rồi làm mịn
tr=cKDTree(P); d,i=tr.query(V,12); w=1/(d+2/MM)**2; w/=w.sum(1,keepdims=True); full=np.zeros((len(P),80),'f4'); np.add.at(full,(np.repeat(np.arange(len(P)),4),J.ravel()),W.ravel()); X=np.einsum('ij,ijk->ik',w,full[i])
arm=np.array([n.startswith(('arm','ulna','radius')) for n in jn]); thigh={s:jn.index('thigh_'+s) for s in 'LR'}; ss=lambda a,b,v: (lambda u: u*u*(3-2*u))(np.clip((v-a)/(b-a),0,1))
# Dưới nách: phía cánh tay theo cánh tay, phía sườn theo thân
x,y,z=V.T; at=nd.map_coordinates(split,((V-lo)/h-.5).T,order=1); below=(y<pit(z)+.01)&(y>.3)&(np.abs(x)>.1)
for s,g in(('L',1),('R',-1)):
    q=below&(x*g>0)&(at>0); X[q]*=arm*np.array([n.endswith(s) for n in jn]); e=X[q].sum(1)<1e-6; X[np.flatnonzero(q)[e],jn.index('arm_'+s)]=1
q=below&(at<=0); X[q]*=~arm; e=X[q].sum(1)<1e-6; X[np.flatnonzero(q)[e],jn.index('t8')]=1; X/=X.sum(1,keepdims=True)
# Háng: đùi bắt đầu từ nếp bẹn, chạy chéo từ đáy chậu lên mào chậu. Trong mô hình cơ, mặt trong đùi bám theo xương chậu nên gập hông là rách.
HIP=np.array([.1165,.006]); trunk=np.array([not n.startswith(('thigh','leg','patella','foot','hallux','toes')) for n in jn]); near=(y<.2)&(y>-.3)&(X[:,[i for i,n in enumerate(jn) if n in('pelvis','l5','l4','l3','l2','l1','t12') or n.startswith('thigh')]].sum(1)>.5)   # bàn tay buông cạnh hông thì bỏ qua
for s,g in(('L',1),('R',-1)):
    q=np.flatnonzero(near&(x*g>0)); d=(x[q]*g-HIP[0])*.6-(y[q]-HIP[1])*.8; back=ss(.0,-.10,z[q]); k=ss(-.045-.03*back,.045+.05*back,d)*np.maximum(ss(0,.045,x[q]*g),ss(-.07,-.12,y[q])); legs=~trunk
    L1=X[q][:,legs].sum(1,keepdims=True); T1=X[q][:,trunk].sum(1,keepdims=True); R=np.zeros_like(X[q]); R[:,trunk]=np.where(T1>1e-4,X[q][:,trunk]/np.maximum(T1,1e-4),0); R[T1[:,0]<=1e-4,jn.index('pelvis')]=1; R*=(1-k)[:,None]
    own=np.array([l and n.endswith(s) for l,n in zip(legs,jn)]); O=X[q][:,own].sum(1,keepdims=True); U=np.zeros_like(R); U[:,own]=np.where(O>1e-4,X[q][:,own]/np.maximum(O,1e-4),0); U[O[:,0]<=1e-4,thigh[s]]=1; X[q]=R+U*k[:,None]
for _ in range(6): X=.5*X+.5*(M@X)
zone=(ss(.20,.08,np.hypot(np.abs(x)-.19,(y-PIT-.03)))+ss(.16,.06,np.hypot(np.abs(x)-HIP[0],y-HIP[1]))).clip(0,1)[:,None]*.5   # khớp vai và hông cần chuyển dần trên vài phân
for _ in range(120): X=X+zone*(M@X-X)
o=np.argsort(-X,1)[:,:4]; w4=np.take_along_axis(X,o,1); w4/=w4.sum(1,keepdims=True)
# cấu trúc cơ gần nhất (bỏ xương), để tô vùng
mus=C[:,1]<C[:,0]*.45; tm=cKDTree(P[mus]); dm,im=tm.query(V); st=Sx[mus][im].astype('u2'); # Hai bên khe nách: cánh tay không mang tên cơ của thân (gân cơ xô bám vào xương cánh tay) và ngược lại
body=np.array([names.get(str(s),'').startswith(('latissimus','teres_major','serratus','sternocostal_head','abdominal_part_of_pect','clavicular_head_of_pect','external_abdominal')) for s in Sx[mus]]); onarm=np.char.startswith(part[mus].astype(str),'arm')
for side,pts in((below&(at>0),onarm&~body),(below&(at<=0),~onarm|body)):
    u=np.flatnonzero(side); dm[u],i2=cKDTree(P[mus][pts]).query(V[u]); st[u]=Sx[mus][pts][i2]
st[dm*MM>22]=1199
st[X[:,[i for i,n in enumerate(jn) if n.startswith(('hand','mc')) or n[:2] in('p1','p2','p3','p4','p5','m2','m3','m4','m5','d1','d2','d3','d4','d5')]].sum(1)>.5]=1199   # gân cơ cẳng tay chạy tới ngón, nhưng bàn tay không phải cẳng tay
nr=np.zeros_like(V); fn=np.cross(V[T3[:,1]]-V[T3[:,0]],V[T3[:,2]]-V[T3[:,0]]); [np.add.at(nr,T3[:,k],fn) for k in range(3)]; nr/=np.linalg.norm(nr,axis=1,keepdims=True)+1e-9
for k,a in dict(P=V.astype('f4'),N=nr.astype('f4'),J=o.astype('u2'),W=w4.astype('f4'),S=st,I=T3.astype('u4')).items(): a.tofile(f'w/{OUT}_{k}.bin')
print(n,'đỉnh',len(T3),'tam giác',round(time.time()-T,1),'giây')

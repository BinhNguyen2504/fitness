# Bước 3. Cơ nằm sâu: gán cho vùng da ngay phía trên nó, để tô được khi bài nêu tên cơ đó.
import numpy as np, json, sys
from scipy.spatial import cKDTree
OUT=sys.argv[1]; L=lambda k,d,n: np.fromfile(f'w/{k}.bin',d).reshape(-1,n) if n>1 else np.fromfile(f'w/{k}.bin',d)
P=L('P','f4',3);Sx=L('S','u2',1);I=L('I','u4',3);V=L(OUT+'_P','f4',3);N=L(OUT+'_N','f4',3);names=json.load(open('w/names.json')); MM=850.3804
DEEP={'rhomboid':34,'teres_major':30,'supraspinatus':34,'infraspinatus':22,'teres_minor':22,'humero_ulnar_head_of_flexor_digitorum':20,'radial_head_of_flexor_digitorum':20,'rectus_abdominis':24,'serratus_anterior':18,'anconeus':14,'brachialis':14}
J=L(OUT+'_J','u2',4);W=L(OUT+'_W','f4',4);jn=json.load(open('w/joints.json')); arm=(W*np.array([n.startswith(('arm','ulna','radius')) for n in jn])[J]).sum(1)>.6   # cơ của lưng và sườn không tô lên cánh tay
best=np.full(len(V),9e9); out=np.full(len(V),1199,'u2'); r=np.random.default_rng(1)
ALIAS={'anterior_layer_of_rectus_sheath':'rectus_abdominis_muscle'}; byname={n:i for i,n in names.items()}   # bao cơ che kín cơ thẳng bụng, tô bao là tô cơ
for i,n in names.items():
    for a,b in ALIAS.items():
        if n.startswith(a): n=b+n[len(a):]
    lim=next((m for k,m in DEEP.items() if n.startswith(k)),0)
    if not lim: continue
    t=I[Sx[I[:,0]]==int(i)]
    if not len(t): continue
    A,B,C=P[t[:,0]],P[t[:,1]],P[t[:,2]]; m=np.maximum(40,np.ceil(np.linalg.norm(np.cross(B-A,C-A),axis=1)/2*MM*MM/4)).astype(int); e=np.repeat(np.arange(len(t)),m); u=r.random((len(e),2)); f=u.sum(1)>1; u[f]=1-u[f]; q=A[e]+(B-A)[e]*u[:,:1]+(C-A)[e]*u[:,1:]
    d,k=cKDTree(q).query(V); d=d*MM; v=q[k]-V; inward=-(v*N).sum(1)/(np.linalg.norm(v,axis=1)+1e-9)
    ok=(d<lim)&((inward>.72)|(d<7))&(d/lim<best)&~(arm&n.startswith(('teres_major','rhomboid','serratus'))); best[ok]=d[ok]/lim; out[ok]=int(byname[n]); print(n,int(ok.sum()))
# Cơ thẳng bụng nằm dưới bao cơ và cân của cơ chéo, mô hình gốc chỉ có vài chục tam giác. Lấy cả dải từ xương mu tới bờ sườn, hẹp dần về phía mu.
SO=L(OUT+'_S','u2',1); x,y,z=V.T
over=np.array([names.get(str(s),'').startswith(('external_abdominal','internal_abdominal','anterior_layer_of_rectus','linea_alba','rectus_abdominis','transversus_abdominis','pyramidalis')) or s==1199 for s in SO])
q=over&(z>0)&(N[:,2]>.25)&(y>-.03)&(y<.42)&(np.abs(x)<np.interp(y,[-.03,.14],[.035,.1]))
for s,g in(('L',1),('R',-1)): out[q&(x*g>=0)]=int(byname['rectus_abdominis_muscle_'+s])
hand=np.array([n.startswith(('hand','mc')) or (n[0] in 'pmd' and n[1:2].isdigit()) for n in jn]); out[(W*hand[J]).sum(1)>.5]=1199   # gân chạy tới ngón tay nhưng bàn tay không phải cẳng tay
print('bụng',int(q.sum())); out.tofile(f'w/{OUT}_D.bin')

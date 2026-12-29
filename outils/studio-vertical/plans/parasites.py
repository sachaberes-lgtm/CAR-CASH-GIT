#!/usr/bin/env python3
"""parasites.py <video> : passe TOUTES les images ; signale celles (1 a 4 de suite) qui n'ont rien a voir avec leurs deux voisines (camera dans un mur)."""
import sys,subprocess
W,H=9,16; T=W*H*3
p=subprocess.run(['ffmpeg','-nostdin','-v','error','-threads','4','-i',sys.argv[1],'-vf',f'scale={W}:{H}:flags=area','-pix_fmt','rgb24','-f','rawvideo','-'],stdout=subprocess.PIPE).stdout
A=[p[k:k+T] for k in range(0,len(p),T)]; n=len(A); R=[]
d=lambda a,b:sum(abs(x-y) for x,y in zip(A[a],A[b]))/T
V=[0]+[d(i-1,i) for i in range(1,n)]
for l in (1,2,3,4):
    for i in range(1,n-l):
        if min(V[i],V[i+l])>16:
            co=d(i-1,i+l)
            if min(V[i],V[i+l])>1.8*co: R.append((i,l,round(V[i]),round(V[i+l]),round(co)))
U=[]
for i,a in enumerate(A):
    m=sum(a)/T
    if (sum((x-m)**2 for x in a)/T)**.5<22: U.append(i)
print(sys.argv[1].split('/')[-1],n,'images ; parasites (image, longueur, ecarts) :',R[:60]); print('presque unies :',U[:60])

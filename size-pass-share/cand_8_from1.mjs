const U=(n,t=0)=>new[Uint8Array,Uint16Array,Uint32Array][t](n),
M=Math.min,X=Math.max,F='URFDLB',
dS=s=>[...s].map(c=>c.charCodeAt()-35),
isG1=m=>m%9<3||m%3==1,mk0=m=>m%3==1?7:1<<(m/3|0)%3,mp=(m,a)=>m-m%9+(m+9-a*3)%9,
C=(n,k)=>{let r=1,i=0;while(i<k)r=r*(n-i)/++i;return r},
iSeq=S=>S.map((_,i)=>{let m=S[S.length-1-i];return m-m%3+2-m%3}),
sv0=U(40).map((_,i)=>i<8?i:i>15&&i<28?i-16:0),sv=()=>sv0.slice(),
mulTo=(Y,Z,c)=>{for(let i=0;i<8;i++){let p=Z[i],o=Y[8+p]+Z[8+i];c[i]=Y[p];c[8+i]=o>2?o-3:o}for(let i=0;i<12;i++){let p=Z[16+i];c[16+i]=Y[16+p];c[28+i]=Y[28+p]^Z[28+i]}return c},
invTo=(c,r)=>{for(let i=0;i<8;i++){let j=c[i],o=c[8+i];r[j]=i;r[8+j]=o?3-o:0}for(let i=0;i<12;i++)r[16+c[16+i]]=i,r[28+c[16+i]]=c[28+i];return r},
gT=c=>{let t=0,i=0;for(;i<7;i++)t=t*3+c[8+i];return t},
gF=c=>{let f=0,i=0;for(;i<11;i++)f=f<<1|c[28+i];return f},
gS=c=>{let v=0,k=0,j=0;for(;j<12;j++)if(c[16+j]>7)v+=C(j,++k);return v},
rk=(a,n,o=0)=>{let r=0,i=0,j,x;for(;i<n-1;i++){for(x=0,j=i+1;j<n;j++)x+=a[o+j]<a[o+i];r=r*(n-i)+x}return r},
G1M=[],NXT=U(126),NN=U(7),
MAP=[0,1,2].map(a=>U(18).map((_,m)=>mp(m,a))),M0=MAP[1],M1=MAP[2],MKA=[0,1,2].map(a=>U(18).map((_,m)=>mk0(mp(m,3-a)))),
TW=U(39366,1),FL=U(36864,1),SL=U(8910,1),TWC=U(2187*16,1),
CP18=U(40320*18,1),EPM=U(403200,1),SPM=U(240),CPG1=U(40320),CPPK=U(40320,2),
CGT=[],CGC=U(8),CGB=U(8),
FSB=U(495*2048,2),FSM=U(495*2048),
[parse,conj,MV,P1,CPSP,EPSP]=(()=>{
  for(let m=0;m<18;m++)if(isG1(m))G1M.push(m);
  for(let l=0;l<7;l++){let d=0;for(let m=0;m<18;m++){let f=m/3|0;if(l>5||f!=l&&f!=l-3)NXT[l*18+d++]=m}NN[l]=d}
  let cfA=dS('+,7)5I#GR%P.@=2>O;DXMF4V'),efA=dS('(-*6&H$QC3?<ANEW:/8LUJS1'),
  CF=[],EF=[],CC=[],EC=[],MV=[],SY=[],
  urk=(r,n,o)=>{let d=[],v=[],i=n-1,j,x;for(;i>=0;i--)d[i]=r%(n-i),r=r/(n-i)|0;for(i=0;i<n;i++)v[i]=i;for(i=0;i<n;i++){x=d[i];o[i]=v[x];for(j=x;j<n-1-i;j++)v[j]=v[j+1]}},
  parse=s=>{
    let c=U(40),i=0;
    for(;i<8;i++){let f=CF[i],o=0;while(F.indexOf(s[f[o]])%3)o++;c[i]=CC.indexOf(s[f[o]]+s[f[(o+1)%3]]+s[f[(o+2)%3]]);c[8+i]=o}
    for(i=0;i<12;i++){let a=s[EF[i][0]],b=s[EF[i][1]],j=EC.indexOf(a+b);c[16+i]=j<0?EC.indexOf(b+a):j;c[28+i]=j<0}
    return c;
  },
  symC=(c,s,o)=>{let[cp,ep]=SY[s],g=38505>>s&1,i=0;for(;i<8;i++)o[cp[i]]=cp[c[i]],o[8+cp[i]]=g?c[8+i]:(3-c[8+i])%3;for(i=0;i<12;i++){let j=ep[i],e=c[16+i];o[16+j]=ep[e];o[28+j]=c[28+i]^(s>>3&&(i>7^e>7))}return o};

  for(let i=0;i<8;i++)CC[i]=(CF[i]=cfA.slice(i*3,i*3+3)).map(p=>F[p/9|0]).join('');
  for(let i=0;i<12;i++)EC[i]=(EF[i]=efA.slice(i*2,i*2+2)).map(p=>F[p/9|0]).join('');
  for(let s=0;s<16;s++){
    let cp=U(8),ep=U(12),i=0;
    for(;i<8;i++){let j=i^(s&1)^(s&2)*2^(s&4?3:0);cp[i]=s&8?j&4|4-j&3:j;ep[i]=i^(s>>(i&1)*2&1)*2^(s&2)*2^s>>3}
    for(i=0;i<4;i++)ep[8+i]=8|cp[i]&3;
    SY[s]=[cp,ep];
  }
  let AX1=U(40);
  dS("#&*'$%)(+#.',%-)$&*(").map((v,i)=>i<8?(AX1[i]=v,AX1[8+i]=2-((i^i>>2)&1)):(AX1[8+i]=v,AX1[20+i]=i<16));
  let AX2=invTo(AX1,U(40)),
  conj=(c,a)=>{while(a--)c=mulTo(mulTo(AX2,c,U(40)),AX1,U(40));return c},
  u0=sv();for(let i=0;i<4;i++)u0[i]=u0[16+i]=i+3&3;
  let d0=invTo(symC(u0,2,U(40)),U(40));
  for(let b of[u0,conj(u0,2),conj(u0,1),d0,conj(d0,2),conj(d0,1)]){let c=sv();for(let p=0;p<3;p++)MV.push(c=mulTo(c,b,U(40)))}

  let bs,tmp=U(40),SC=U(495*16,1),FX=U(495*16,1),FP=U(2048*16,1),
  mkT=(n,set,get,M,S,X)=>{bs=sv();for(let i=0;i<n;i++){set(i);for(let m=0;m<18;m++)M[i*18+m]=get(mulTo(bs,MV[m],tmp));for(let q=0;q<16;q++)S[i*16+q]=get(symC(bs,q,tmp)),X&&(X[i*16+q]=gF(tmp))}};
  mkT(2187,t=>{let s=0,i=6;for(;i>=0;i--)bs[8+i]=t%3,s+=t%3,t=t/3|0;bs[15]=(3-s%3)%3},gT,TW,TWC);
  mkT(2048,f=>{let s=0,i=10;for(;i>=0;i--)bs[28+i]=f&1,s^=f&1,f>>=1;bs[39]=s},gF,FL,FP);
  mkT(495,v=>{for(let j=11,k=4,s=12,o=8;j>=0;j--)bs[16+j]=k&&v>=C(j,k)?(v-=C(j,k--),--s):--o},gS,SL,SC,FX);

  let inv16=s=>s>>3?(s&10)|(s&1)<<2|(s&4)>>2:s,
  mkOrb=(N,step)=>{
    let Cl=U(N,1).fill(65535),Sy=U(N),R=[],A=[],x=0;
    for(;x<N;x++)if(Cl[x]==65535){let c=R.length,st=0;R.push(x);for(let s=0;s<16;s++){let g=step(x,s);if(g==x)st|=1<<s;if(Cl[g]==65535)Cl[g]=c,Sy[g]=inv16(s)}A.push(st)}
    return[Cl,Sy,R,A];
  },
  mkTr=(R,Cl,Sy,mv)=>{
    let n=R.length,NC=U(n*18,1),NM=U(n*18,2),c=0,m;
    for(;c<n;c++)for(m=0;m<18;m++){let r=mv(R[c],m),o=c*18+m;NC[o]=Cl[r];NM[o]=(m<<4|Sy[r])*2187}
    return[NC,NM];
  },
  FST=495*2048,[FSC,FSS,rA,sA]=mkOrb(FST,(x,s)=>SC[(x>>11)*16+s]<<11|FP[(x&2047)*16+s]^FX[(x>>11)*16+s]),
  nC=rA.length,TWS=U(18*16*2187,1),ls=U(2187,1),
  symBFS=(n,NC,NM,A,tbl,cap,d0,seed)=>{
    tbl.fill(cap);let has=U(n,1),put=(c,t,v)=>{let b=c*2187;if(tbl[b+t]==cap){tbl[b+t]=v;has[c]|=1<<v;let st=A[c];if(st>1)for(let u=1;u<16;u++)if(st>>u&1)tbl[b+TWC[(t<<4)+u]]=v}};
    seed((c,t)=>put(c,t,d0));
    for(let d=d0;d<cap-1;d++){
      let bit=1<<d,nd=d+1,nb=1<<nd;
      for(let c=0;c<n;c++)if(has[c]&bit){
        let b=c*2187,o=c*18,ln=0;
        for(let t=0;t<2187;t++)if(tbl[b+t]==d)ls[ln++]=t;
        for(let m=0;m<18;m++){
          let c2=NC[o+m],b2=c2*2187,mu=NM[o+m],st=A[c2],any=0;
          for(let i=0;i<ln;i++){
            let t2=TWS[mu+ls[i]];
            if(tbl[b2+t2]==cap){tbl[b2+t2]=nd;any=1;if(st>1)for(let u=1;u<16;u++)if(st>>u&1)tbl[b2+TWC[(t2<<4)+u]]=nd}
          }
          if(any)has[c2]|=nb;
        }
      }
    }
  };
  for(let m=0;m<18;m++)for(let u=0;u<16;u++){let o=(m<<4|u)*2187;for(let t=0;t<2187;t++)TWS[o+t]=TWC[(TW[t*18+m]<<4)+u]}
  let[pNC,pNM]=mkTr(rA,FSC,FSS,(rp,m)=>SL[(rp>>11)*18+m]<<11|FL[(rp&2047)*18+m]),NS1=nC*2187,P1=U(NS1);
  symBFS(nC,pNC,pNM,sA,P1,10,0,add=>add(FSC[494<<11],TWC[FSS[494<<11]]));
  let MC=U(nC);
  for(let cl=0;cl<nC;cl++){let mn=9,b=cl*2187;for(let t=0;t<2187;t++)mn=M(mn,P1[b+t]);MC[cl]=mn}
  for(let f=0;f<FST;f++){let cl=FSC[f];FSM[f]=MC[cl];FSB[f]=(FSS[f]<<28|cl*2187)>>>0}
  for(let i=0;i<NS1+1>>1;i++)P1[i]=P1[i*2]|P1[i*2+1]<<4;

  let mkP=(N,n,ms,ci,o0,out)=>{for(let r=0;r<N;r++){urk(r,n,bs);for(let k=0;k<(ms?10:18);k++){let p=MV[ms?ms[k]:k];for(let i=0;i<n;i++)tmp[i]=bs[p[ci+i+o0]-o0];out[r*(ms?10:18)+k]=rk(tmp,n)}}};
  mkP(40320,8,0,0,0,CP18);mkP(40320,8,G1M,16,0,EPM);mkP(24,4,G1M,16,8,SPM);
  let N2=40320*24,Q=U(N2,2),bfs2=fn=>{let dt=U(N2).fill(255),h=0,tl=1;dt[0]=Q[0]=0;for(;h<tl;){let u=Q[h++],d1=dt[u]+1,a=u/24|0,s=u-a*24;for(let k=0;k<10;k++){let v=fn(a,k)*24+SPM[s*10+k];if(dt[v]==255)dt[v]=d1,Q[tl++]=v}}return dt},
  CPSP=bfs2((a,k)=>CP18[a*18+G1M[k]]),EPSP=bfs2((a,k)=>EPM[a*10+k]);
  for(let cl=0;cl<40320;cl++){let mn=255;for(let s=0;s<24;s++)mn=M(mn,CPSP[cl*24+s]);CPG1[cl]=mn}

  bs=sv();
  let[CPC,CPSS,crA,csA]=mkOrb(40320,(r,s)=>(s||urk(r,8,bs),rk(symC(bs,s,tmp),8))),
  nCP=crA.length,NS=nCP*2187,[CPNC,CPNM]=mkTr(crA,CPC,CPSS,(r,m)=>CP18[r*18+m]),tbl=U(NS),pW=NS+15>>>4;
  for(let r=0;r<40320;r++)CPPK[r]=(CPSS[r]<<28|CPC[r]*2187)>>>0;
  [0,0,8,8,7,7,6,5].map((cap,g)=>{
    if(!cap)return;
    symBFS(nCP,CPNC,CPNM,csA,tbl,cap,1,add=>{for(let cl=0;cl<nCP;cl++)if(CPG1[crA[cl]]<=g)for(let m=0;m<18;m++)if(!isG1(m)){let o=cl*18+m;add(CPNC[o],TWS[CPNM[o]])}});
    let cb=cap-3,pk=U(pW,2);
    for(let w=0;w<pW;w++){let wd=0,i0=w<<4,lm=M(16,NS-i0);for(let j=0;j<lm;j++){let v=tbl[i0+j]-cb;if(v>0)wd|=v<<j*2}pk[w]=wd>>>0}
    CGT[g]=pk;CGC[g]=cap;CGB[g]=cb;
  });
  return[parse,conj,MV,P1,CPSP,EPSP];
})(),
ix=(P,k,t)=>{let p=P[k];return(p&268435455)+TWC[(t<<4)+(p>>>28)]},
p4=id=>P1[id>>1]>>((id&1)<<2)&15,
p1=(fs,tw)=>p4(ix(FSB,fs,tw)),
p1c=c=>p1(gS(c)<<11|gF(c),gT(c)),
cgBad=(G,c,t,T)=>{let i=ix(CPPK,c,t);return(G[i>>>4]>>>((i&15)<<1)&3)>T},
axH=(arr,o)=>{let a=p1c(arr[0]),b=p1c(arr[1]),c=p1c(arr[2]),m=X(a,b,c);if(o)o[0]=a,o[1]=b,o[2]=c;return m&&a==m&&b==m&&c==m?m+1:m},
AP=U(8),ST=U(32),DK=U(576),DM=U(576),DC=U(576,1),SK=U(18),SM=U(18),SP=U(18,2),SI=U(18,2),SF=U(18),PMV=U(32),HW=U(3),
OY=[...Array(7)].map(()=>[0,1,2].map(()=>U(40))),OW=[0,1,2].map(()=>U(40)),P2C=[U(40),U(40)],
hX=(R,t,f,s,m)=>{let fs=SL[s*18+m]<<11|FL[f*18+m];return FSM[fs]>R||p1(fs,TW[t*18+m])>R};

let gW=0,gJ=0,gG=0,gM=0,gSol=0,gRM=99,gBB=0,gAb=0,gWA=0;
function rP2(cc,ee,ss,rm,ld,dp){
  if(!rm)return!cc&&!ee&&!ss;
  for(let k=0,r1=rm-1;k<10;k++){
    let m=G1M[k],f=m/3|0;if(f==ld||f==ld-3)continue;
    let nc=CP18[cc*18+m],ne=EPM[ee*10+k],ns=SPM[ss*10+k];
    if(CPSP[nc*24+ns]<=r1&&EPSP[ne*24+ns]<=r1&&(PMV[dp]=m,rP2(nc,ne,ns,r1,f,dp+1)))return 1;
  }
}
function p2(pL,gg){
  gW+=10;P2C[0].set(gWA);let cur=0;
  for(let p=0;p<pL;p++)mulTo(P2C[cur],MV[ST[p]],P2C[cur^=1]);
  let c=P2C[cur],cc=rk(c,8),ee=rk(c,8,16),ss=rk(c,4,24);
  for(let d=X(CPSP[cc*24+ss],EPSP[ee*24+ss]);d<=gg;d++)if(rP2(cc,ee,ss,d,-1,0))return[...PMV.subarray(0,d)];
}
function dfs(dp,rm0,ld,td,fd,sd,cc,x0t,x0f,x0s,x1t,x1f,x1s,r0,r1,r2){
  let nO=ld*18,nn=NN[ld],gg=gG,c18=cc*18,t18=td*18,f18=fd*18,s18=sd*18,rm=gRM,bm=rm<99?(r0>=rm)|(r1>=rm)<<1|(r2>=rm)<<2:0,mA=gM;
  if(!rm0){
    for(let k=0;k<nn;k++){
      let m=NXT[nO+k];gW++;
      if(SL[s18+m]==494&&!FL[f18+m]&&!TW[t18+m]&&!(bm&&mA[m]&bm)&&!isG1(m)&&CPG1[CP18[c18+m]]<=gg){
        ST[dp]=m;let g2=p2(gJ,gg);if(g2)return gSol=[...ST.subarray(0,gJ),...g2],1;
      }
    }
    return 0;
  }
  let ct=0,of=dp*18,ns=0,RR=rm0+gg,CG=CGT[gg],uC=CG&&rm0<CGC[gg],cT=X(0,rm0-CGB[gg]);
  for(let k=0;k<nn;k++){
    let m=NXT[nO+k];if(bm&&mA[m]&bm)continue;
    if(rm0<10){let fs=SL[s18+m]<<11|FL[f18+m];if(FSM[fs]>rm0)continue;SP[ct]=FSB[fs]}
    SK[ct]=k;SM[ct++]=m;
  }
  if(!ct)return gW+=nn,0;
  if(rm0<10){
    for(let q=0;q<ct;q++){let p=SP[q];SI[q]=(p&268435455)+TWC[(TW[t18+SM[q]]<<4)+(p>>>28)]}
    for(let q=0;q<ct;q++)SF[q]=p4(SI[q])<=rm0;
  }
  for(let q=0;q<ct;q++){
    if(rm0<10&&!SF[q])continue;
    let m=SM[q],nc=CP18[c18+m];
    if(uC&&cgBad(CG,nc,TW[t18+m],cT)||RR<10&&(hX(RR,x0t,x0f,x0s,M0[m])||hX(RR,x1t,x1f,x1s,M1[m])))continue;
    DK[of+ns]=SK[q];DM[of+ns]=m;DC[of+ns++]=nc;
  }
  if(!ns)return gW+=nn,0;
  let pK=-1;
  for(let s=0;s<ns;s++){
    let sk=DK[of+s],m=DM[of+s],nc=DC[of+s];gW+=sk-pK;pK=sk;if(gW>gBB)return 1;
    ST[dp]=m;let m0=M0[m],m1=M1[m],mk=rm<99?mA[m]:0;
    if(dfs(dp+1,rm0-1,m/3|0,TW[t18+m],FL[f18+m],SL[s18+m],nc,TW[x0t*18+m0],FL[x0f*18+m0],SL[x0s*18+m0],TW[x1t*18+m1],FL[x1f*18+m1],SL[x1s*18+m1],mk&1?r0+1:0,mk&2?r1+1:0,mk&4?r2+1:0))return 1;
  }
  return gW+=nn-1-pK,0;
}

(()=>{
  let SEARCH=(X0,D,mg,ng,B,runs,tI,vM,ng1)=>{
    gW=gAb=0;let Xi=invTo(X0,U(40)),lA=ng1||runs,fM=0,
    out=(d,ls,v,p0,p1r,p2r,pm)=>{
      if(gW>B)return gAb=1;
      gW+=7;let r=D-d,Y=OY[d];
      if(r<11&&axH(Y)>r)return 0;
      if(r<11||d==tI){for(let a=0;a<3;a++)invTo(Y[a],OW[a]);if(axH(OW,HW)>r&&r<11)return 0}
      if(d==tI){
        let lm=d?AP[d-1]:-1;
        for(let g=mg;g>=ng;g--){
          let n=D-g,j=n-tI;if(j<0||tI>(n-v)>>1||runs&&pm>g)continue;
          let rm=runs?g:99,skG=d&&(ng1||runs||g<mg);
          for(let a=0;a<3;a++){
            if(skG&&isG1(MAP[a][lm])||HW[a]>j)continue;
            let wa=OW[a],wb=OW[(a+1)%3],wc=OW[(a+2)%3],c0=rk(wa,8),sol=0;
            gWA=wa;
            if(!j)sol=CPG1[c0]>g?0:p2(0,g);
            else{
              let CG=CGT[g],wt=gT(wa);
              if(!(CG&&j<CGC[g]&&cgBad(CG,c0,wt,X(0,j-CGB[g])))){gJ=j;gG=g;gM=MKA[a];gSol=0;gRM=rm;gBB=B;dfs(0,j-1,6,wt,gF(wa),gS(wa),c0,gT(wb),gF(wb),gS(wb),gT(wc),gF(wc),gS(wc),0,0,0);sol=gSol}
            }
            if(sol){let S=[...AP.subarray(0,d),...iSeq(sol).map(x=>mp(x,3-a))];return fM=v?iSeq(S):S,1}
            if(gW>B)return gAb=1;
          }
        }
        return 0;
      }
      let nO=ls*18,nn=NN[ls],skH=lA&&d==tI-1;
      for(let k=0;k<nn;k++){
        let m=NXT[nO+k];if(skH&&m%3==1)continue;AP[d]=m;
        for(let a=0;a<3;a++)mulTo(Y[a],MV[MAP[a][m]],OY[d+1][a]);
        let mk=mk0(m),q0=mk&1?p0+1:0,q1=mk&2?p1r+1:0,q2=mk&4?p2r+1:0;
        if(out(d+1,m/3|0,v,q0,q1,q2,X(pm,q0,q1,q2)))return 1;
      }
    };
    for(let v=0;v<2;v++){
      if(!(vM>>v&1))continue;
      let V=v?Xi:X0;
      for(let a=0;a<3;a++)OY[0][a].set(conj(V,a));
      if(out(0,6,v,0,0,0,0))return fM;
    }
  },
  simp=S=>{for(let i=0;i<S.length;i++)for(let f=S[i]/3|0,k=1;k<3&&i+k<S.length;k++)if((S[i+k]/3|0)==f&&(k<2||(S[i+1]/3|0)%3==f%3)){let q=(S[i]%3+S[i+k]%3+2)%4;S.splice(i+k,1);q?S[i]=f*3+q-1:S.splice(i,1);i=-1;break}return S},
  fs=process.getBuiltinModule('node:fs'),E=process.env,I=E.MAKEFUN_INPUT_DIR||'/input',O=E.MAKEFUN_OUTPUT_DIR||'/output',ids=fs.readdirSync(I).sort(),
  nCu=ids.length,TOT=33e7,tot=0,B=[],L=U(nCu,2),N=[U(nCu),U(nCu),U(nCu)],ord=[0,'213405','123450'],
  wO=(k,m)=>{let d=O+'/'+ids[k];fs.mkdirSync(d,{recursive:!0});fs.writeFileSync(d+'/solution.txt',m.map(x=>F[x/3|0]+['','2',"'"][x%3]).join(' ')+'\n')},
  C2=ids.map((id,k)=>{let c=parse(fs.readFileSync(I+'/'+id+'/cube.txt','utf8').trim());return''+c==''+sv0?(B[k]=[],wO(k,[]),0):c}),
  imp=(k,S)=>(B[k]=S,N.map(a=>a[k]=0),wO(k,S)),
  runCh=(k,D,md,bd)=>{
    if((bd=M(bd,TOT-tot))<=0)return 3;
    let mg=md?D-12-md:M(9,D),ng=md?mg:X(0,D-12),ch=N[md][k],o=ord[md],i=o?+o[ch>>1]:ch>>1,v=ch&1,nm=D-ng;
    if(i>5||i>nm>>1||mg==ng&&v&&i>(nm-1)>>1)return 2;
    let r=SEARCH(C2[k],D,mg,ng,bd,md==2,i,1<<v,md==2||mg==ng&&nm==13&&(!i||N[0][k]>(i-1)*2+v));
    tot+=gW;
    if(r){let S=simp(r);if(S.length<B[k].length)return imp(k,S),1}
    return tot>=TOT?3:gAb?4:0;
  },
  dP12=(k,cB,mD)=>{
    for(let cw=0,l;(l=B[k].length)>L[k]&&l>mD&&cw<cB&&tot<TOT;){
      let D=l-1,lm=D<17?6e6:2e7,lw=0,ok=0;
      for(;N[0][k]<10&&lw<lm&&cw<cB&&tot<TOT;){
        let p=tot,st=runCh(k,D,0,M(lm-lw,cB-cw));
        lw+=tot-p;cw+=tot-p;if(st==1){ok=1;break}if(st<3)N[0][k]++;else break;
      }
      if(!ok)break;
    }
  };
  C2.map((c,k)=>{
    if(!c)return;
    let b=[],cw=0;
    for(let D of[22,26,30]){let r=SEARCH(c,D,M(18,D-9),D-12,2e7,0,0,3,0);cw+=gW;tot+=gW;if(r){b=simp(r);break}}
    imp(k,b);L[k]=X(...[c,invTo(c,U(40))].map(V=>axH([0,1,2].map(a=>conj(V,a)))));dP12(k,X(0,6e7-cw),17);
  });
  let r18=U(nCu,2),WS=dS("YNZoT'GDID8-Kp:3^wJ0<IOwE';:*06#'#@o");
  for(let ri=0;ri<19&&tot<TOT;ri++){
    if(ri==3){for(let k=0;k<nCu&&tot<TOT;k++)if(B[k].length<18&&B[k].length>L[k])dP12(k,18e6,0);continue}
    let j=ri-(ri>3),v0=WS[j*2],v1=WS[j*2+1],a=16+(v0/15|0),md=(v0%15)/5|0,mc=(v0%5+2)*2,cp=(v1<=75?v1+12:(v1-66)*10)*1e6,cas=ri==2?17:ri<6?0:1,
    na=N[md],wu=ri==4||ri==5?r18:U(nCu,2),mx=a==19?99:a;
    for(let ch=0;ch<mc&&tot<TOT;ch++){
      let pd=0;
      for(let k=0;k<nCu&&tot<TOT;k++){
        let l=B[k].length;if(l<=L[k]||l<a||l>mx||wu[k]>=cp)continue;
        if(na[k]<mc)pd=1;if(na[k]!=ch)continue;
        let p=tot,st=runCh(k,l-1,md,cp-wu[k]);wu[k]+=tot-p;
        st==1?cas&&dP12(k,cas>1?2e7:12e6,cas>1?cas:0):st<3&&na[k]++;
      }
      if(!pd)break;
    }
  }
})();

import{readdirSync as R,readFileSync as F,writeFileSync as W,mkdirSync as M}from'node:fs';
const P=new Uint8Array(512),I=new Int8Array(512),Z=new Int32Array(54),A=Z.subarray(0,9),B=Z.subarray(9,18),C=Z.subarray(18,27),D=Z.subarray(27,36),E=Z.subarray(36,45),G=Z.subarray(45),v=new Int8Array(81),s=new Int8Array(81),X=[78,79,78,69,10];
for(let i=1;i<512;i++)P[i]=P[i>>1]+(i&1),i&i-1||(I[i]=31-Math.clz32(i));
let n=0,f=0,k=0;
function S(l){if(!l){++k<2&&s.set(v);return}let q=99,t=0,x=0,y=0,b=0;
e:{for(let r=0;r<n;r++){let m=E[r];const h=A[r];while(m){const o=m&-m;m^=o;const c=I[o],w=f&~(h|B[c]),p=P[w];if(p<q){if(!p)return;q=p;t=0;x=r;y=c;b=w;if(p<2)break e}}}
for(let d=0;d<n;d++){const u=D[d],z=C[d];let m=f&~z;while(m){const o=m&-m;m^=o;const r=I[o],w=E[r]&~u,p=P[w];if(p<q){if(!p)return;q=p;t=1;x=r;y=d;b=w;if(p<2)break e}}
m=f&~u;while(m){const o=m&-m;m^=o;const c=I[o],w=G[c]&~z,p=P[w];if(p<q){if(!p)return;q=p;t=2;x=c;y=d;b=w;if(p<2)break e}}}}
while(b){const o=b&-b;b^=o;let r,c,d;if(t<1){r=x;c=y;d=I[o]}else if(t<2){r=x;d=y;c=I[o]}else{c=x;d=y;r=I[o]}
const g=1<<d,i=1<<r,j=1<<c;A[r]^=g;B[c]^=g;C[d]^=i;D[d]^=j;E[r]^=j;G[c]^=i;v[r*9+c]=d;S(l-1);A[r]^=g;B[c]^=g;C[d]^=i;D[d]^=j;E[r]^=j;G[c]^=i;if(k>1)return}}
export function solveAll(){let i='/input',o='/output',L;try{L=R(i)}catch{i='C:/input';o='C:/output';L=R(i)}
let a='';for(const x of L)if(x.endsWith('.in')){a=x;break}
const u=F(i+'/'+a),z=u.length;let p=0,q=0,O=new Uint8Array(65536);
const g=c=>{if(q+c>O.length){const t=new Uint8Array((O.length+c)*2);t.set(O);O=t}};
for(;;){while(p<z&&(u[p]<48||u[p]>57))p++;if(p>=z)break;const w=u[p++]-48;while(p<z&&(u[p]<48||u[p]>57))p++;const h=u[p++]-48;
n=w;f=(1<<w)-1;let y=w===h,l=0;Z.fill(0);
for(let r=0;r<h;r++){while(p<z&&(u[p]===10||u[p]===13))p++;if(!y){p+=w;continue}const j=1<<r;
for(let c=0;c<w;c++){const e=u[p++];if(e===46){E[r]|=1<<c;G[c]|=j;l++;continue}const d=e-49,b=1<<d;
if(d<0||d>=n||(A[r]|B[c])&b){y=false;continue}A[r]|=b;B[c]|=b;C[d]|=j;D[d]|=1<<c;v[r*9+c]=d}}
if(y){k=0;S(l)}
if(!y||k!==1){g(5);O.set(X,q);q+=5;continue}
g(n*n+n);for(let r=0;r<n;r++){for(let c=0;c<n;c++)O[q++]=49+s[r*9+c];O[q++]=10}}
try{M(o,{recursive:true})}catch{}W(o+'/'+a.slice(0,-3)+'.out',O.subarray(0,q))}

// Berechnet die Hoodie-Form als Abstandsfunktion und speichert sie als Dreiecksnetz (modell.json)
const fs=require('fs');
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x, ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)}, mix=(a,b,t)=>a+(b-a)*t;
const smin=(a,b,k)=>{const h=Math.max(k-Math.abs(a-b),0)/k;return Math.min(a,b)-h*h*k*.25}, smax=(a,b,k)=>-smin(-a,-b,k), g=(x,w)=>Math.exp(-(x*x)/(w*w));
function h3(x,y,z){let n=Math.imul(x,374761393)+Math.imul(y,668265263)+Math.imul(z,1274126177)|0;n=Math.imul(n^(n>>>13),1274126177);return((n^(n>>>16))>>>0)/4294967295}
function noise(x,y,z){const a=Math.floor(x),b=Math.floor(y),c=Math.floor(z);x-=a;y-=b;z-=c;x=x*x*(3-2*x);y=y*y*(3-2*y);z=z*z*(3-2*z);
 const f=(j,k)=>mix(h3(a,b+j,c+k),h3(a+1,b+j,c+k),x);return mix(mix(f(0,0),f(1,0),y),mix(f(0,1),f(1,1),y),z)*2-1}
const HEM=-1.04, S=[.49,.60,-.03],E=[.90,-.05,-.02],W=[1.04,-.70,.15],C=[1.065,-.87,.19];
function seg(px,py,pz,a,b){const bx=b[0]-a[0],by=b[1]-a[1],bz=b[2]-a[2],l2=bx*bx+by*by+bz*bz;const t=((px-a[0])*bx+(py-a[1])*by+(pz-a[2])*bz)/l2,u=cl(t);
 return[Math.hypot(px-a[0]-bx*u,py-a[1]-by*u,pz-a[2]-bz*u),t,Math.sqrt(l2)]}
function torso(x,y,z){
 const n=noise(x*2.1+3,y*1.6,z*2.1),bl=g(y+.80,.13); // Stoff faellt ueber den Bund
 let rx=mix(.635,.665,ss(.6,-.8,y))+.035*bl, rz=mix(.33,.385,ss(.75,-.3,y))+.04*bl;
 const rib=ss(-.855,-.885,y);rx=mix(rx,.60,rib);rz=mix(rz,.345,rib);
 rx+=.014*n;rz+=.018*n;
 const k=Math.pow(Math.pow(Math.abs(x)/rx,2.5)+Math.pow(Math.abs(z)/rz,2.5),1/2.5);
 let d=(k-1)*Math.min(rx,rz)*mix(1,.9,cl(Math.abs(x)/rx));
 const top=(y-(.985-.36*Math.abs(x)-.45*z*z))*.93;
 d=smax(d,top,.26);
 if(y<-.3&&y>-.9){const a=Math.atan2(z,x);d+=.016*g(y+.68,.17)*Math.sin(a*9+3*noise(a*2,y*4,1))*ss(-.88,-.8,y)}
 // Zugfalten von der Achsel zur Mitte
 const ax=Math.abs(x),q=y-.34+(ax-.5)*-.75;d+=.013*Math.sin(q*30+2.2*noise(x*3,y*3,z*2))*g(q,.23)*ss(.16,.46,ax)*ss(.75,.55,ax);
 return d}
function arm(x,y,z){
 const s=x<0?-1:1,ax=x*s,o=s*7.3;
 const[a,ta]=seg(ax,y,z,S,E),[b,tb]=seg(ax,y,z,E,W);
 const A=a-mix(.255,.212,cl(ta)),wr=cl(tb);
 const B=b-(mix(.212,.182,wr)+.018*g(tb-.86,.17)-.045*ss(.95,1.02,tb));
 let d=smin(A,B,.10);
 const t=cl(ta,-.4,1)+cl(tb,0,1.3); // Lauf entlang des Aermels
 const ang=Math.atan2(z-.03,ax-.95),w=noise(x*3.2+o,y*3.2,z*3.2);
 d+=.020*Math.sin(t*25+ang*1.2+w*3)*g(t-1.02,.33)*(.6+.4*Math.cos(ang+.6))+.017*Math.sin(t*33+ang*.8+w*3.4+o)*g(t-1.72,.24)+.010*noise(x*5+o,y*5,z*5);
 const[c]=seg(ax,y,z,W,C);d=smin(d,c-.118,.035);
 return[d,((ax-W[0])*(C[0]-W[0])+(y-W[1])*(C[1]-W[1])+(z-W[2])*(C[2]-W[2]))/Math.hypot(C[0]-W[0],C[1]-W[1],C[2]-W[2])]}
const oeff=y=>{const t=cl((y-.90)/(1.76-.90));return .30*Math.pow(Math.sin(Math.PI*Math.pow(t,.80)),.62)};
function kapuze(x,y,z){
 const zz=z+.10+.16*(y-1.38)*ss(1.3,1.9,y), yy=y-1.37;
 const r=[.445-.035*ss(1.25,.95,y),yy>0?.50:.60,zz>0?.47:.46];
 let k=Math.pow(Math.pow(Math.abs(x)/r[0],2.2)+Math.pow(Math.abs(yy)/r[1],2.2)+Math.pow(Math.abs(zz)/r[2],2.2),1/2.2);
 let d=(k-1)*.42;
 d+=.012*Math.sin(yy*17+x*4+3*noise(x*3,y*3,z*3))*ss(.05,-.35,zz)+.012*Math.sin((y-1.03)*38+2.5*noise(x*4,y*3,z*4))*g(y-1.02,.12);
 d+=.010*g(x,.012)*ss(1.45,1.6,y+Math.max(0,-z)); // Mittelnaht
 return d}
function aussen(x,y,z){
 const T=torso(x,y,z),[A,cu]=arm(x,y,z),ax=Math.abs(x);
 let d=smin(T,A,.085);
 d+=.010*g(T-A,.014)*ss(.42,.55,ax)*ss(-.02,.12,y); // Armnaht
 const K=kapuze(x,y,z);let q=smin(d,K,.07);q+=.009*g(d-K,.014)*ss(.75,.85,y);
 // Bund am Kapuzenrand
 if(z>0&&y>.86&&y<1.9){const e=ax-oeff(y);q-=.013*ss(.115,.055,e)*ss(-.05,0,e)*ss(.93,1.0,y)*ss(0,.07,z);}
 // Bauchtasche
 if(z>0&&y<-.25){const yo=-.33,yu=-.835,sl=cl((y-(-.62))/(yo+.62)),halb=mix(.43,.255,sl);
  const p=Math.max(ax-halb,y-yo,yu-y);if(p<.03){const dick=.020+.014*ss(-.05,0,ax-halb)*ss(-.68,-.55,y);
  q-=dick*ss(.018,-.018,p);q+=.006*g(p+.045,.011)}}
 return[q,cu,A<T,K]}
function form(x,y,z){
 const[o,cu]=aussen(x,y,z);if(o>.12)return o;
 const w=.036;let innen=o+w;
 const hohl=Math.max(ss(.50,.58,y),ss(-.80,-.86,y)*(Math.abs(x)<.72?1:0),ss(.02,.06,cu));
 let d=hohl>.5?Math.max(o,-innen):o;
 d=Math.max(d,(HEM+.0)-y);
 if(Math.abs(x)>.8)d=Math.max(d,cu-.175);
 if(z>-.08&&y>.7){const e=oeff(y)-Math.abs(x)-.12*ss(.915,.85,y)-.12*ss(1.74,1.80,y);d=smax(d,Math.min(e*.8,z-.02),.032)}
 return d}
const L=[-1.42,-1.08,-.66],U=[1.42,2.0,.72],H=+process.argv[2]||.015,N=L.map((l,i)=>Math.ceil((U[i]-l)/H)+1);
const [nx,ny,nz]=N,F=new Float32Array(nx*ny*nz),id=(i,j,k)=>i+nx*(j+ny*k);
for(let k=0;k<nz;k++)for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)F[id(i,j,k)]=form(L[0]+i*H,L[1]+j*H,L[2]+k*H);
const V=new Int32Array(F.length).fill(-1),P=[],I=[];
for(let k=0;k<nz-1;k++)for(let j=0;j<ny-1;j++)for(let i=0;i<nx-1;i++){let c=0,sx=0,sy=0,sz=0;const v=[];for(let q=0;q<8;q++)v[q]=F[id(i+(q&1),j+(q>>1&1),k+(q>>2))];
 for(let a=0;a<8;a++)for(const b of[1,2,4])if(!(a&b)){const A=v[a],B=v[a|b];if(A<0!==B<0){const t=A/(A-B);c++;sx+=(a&1)+(b===1?t:0);sy+=(a>>1&1)+(b===2?t:0);sz+=(a>>2)+(b===4?t:0)}}
 if(c){V[id(i,j,k)]=P.length/3;P.push(L[0]+(i+sx/c)*H,L[1]+(j+sy/c)*H,L[2]+(k+sz/c)*H)}}
const st=[1,nx,nx*ny];
for(let k=1;k<nz-1;k++)for(let j=1;j<ny-1;j++)for(let i=1;i<nx-1;i++){const o=id(i,j,k),a=F[o]<0;for(let d=0;d<3;d++){if(a===F[o+st[d]]<0)continue;const u=st[(d+1)%3],w=st[(d+2)%3],q=[V[o],V[o-u],V[o-u-w],V[o-w]];a?I.push(...q):I.push(q[0],q[3],q[2],q[1])}}
// leichte Glaettung ohne Schrumpfen (Taubin)
{const m=P.length/3;for(let r=0;r<6;r++){const s=new Float64Array(m*3),c=new Uint8Array(m),f=r%2?-.52:.5;
 for(let i=0;i<I.length;i+=4)for(let e=0;e<4;e++){const a=I[i+e],b=I[i+(e+1)%4];for(let q=0;q<3;q++){s[3*a+q]+=P[3*b+q];s[3*b+q]+=P[3*a+q]}c[a]++;c[b]++}
 for(let i=0;i<m;i++)if(c[i])for(let q=0;q<3;q++)P[3*i+q]+=f*(s[3*i+q]/c[i]-P[3*i+q])}}
// groesstes zusammenhaengendes Stueck behalten
const n=P.length/3,par=Int32Array.from({length:n},(_,i)=>i),find=i=>{while(par[i]!==i)i=par[i]=par[par[i]];return i};
for(let i=0;i<I.length;i+=4){par[find(I[i])]=find(I[i+1]);par[find(I[i])]=find(I[i+2]);par[find(I[i])]=find(I[i+3])}
const cnt={};for(let i=0;i<n;i++)cnt[find(i)]=(cnt[find(i)]||0)+1;const gr=+Object.keys(cnt).sort((a,b)=>cnt[b]-cnt[a])[0];
const neu=new Int32Array(n).fill(-1),p=[],no=[],at=[];const grad=(f,x,y,z,e)=>{const a=f(x+e,y,z)-f(x-e,y,z),b=f(x,y+e,z)-f(x,y-e,z),c=f(x,y,z+e)-f(x,y,z-e),l=Math.hypot(a,b,c)||1;return[a/l,b/l,c/l]};
for(let i=0;i<n;i++){if(find(i)!==gr)continue;neu[i]=p.length/3;const x=P[3*i],y=P[3*i+1],z=P[3*i+2];p.push(x,y,z);const m=grad(form,x,y,z,.009);no.push(...m);
 let ao=0,wt=0;for(let s=1;s<=6;s++){const h=.028*s*s*.55+.012,f=form(x+m[0]*h,y+m[1]*h,z+m[2]*h),q=1/s;ao+=q*cl(f/h);wt+=q}
 const[o,cu]=aussen(x,y,z);const teil=o<-.034?1:Math.abs(x)>.8&&cu>.012?3:y<-.875&&Math.abs(x)<.75?2:0;at.push(Math.round(255*ao/wt),teil,Math.round(255*ss(-.022,-.034,o)))}
const idx=I.filter((_,i)=>find(I[i])===gr).map(i=>neu[i]);
// Kordeln: auf der Oberflaeche entlangfuehren
const vorn=(x,y,ab)=>{let z=.72;for(let i=0;i<200;i++){const d=form(x,y,z);if(d<ab)break;z-=Math.max(.0015,(d-ab)*.6)}return z};
const kordel=s=>{const out=[];for(let i=0;i<=26;i++){const t=i/26,y=.985-.47*t*(s>0?1:1.1),x=s*(.245-.115*Math.sin(Math.min(1,t*1.5)*Math.PI/2)+.012*Math.sin(t*7+s));out.push([x,y,vorn(x,y,i?.017:-.004)])}
 for(let k=0;k<3;k++)for(let i=2;i<26;i++)out[i][2]=Math.max(out[i][2],(out[i-1][2]+out[i+1][2])/2);return out.map(q=>q.map(v=>+v.toFixed(4)))};
const o1=[.245,.985],oz=vorn(...o1,.002);
const B=(A)=>Buffer.from(A.buffer).toString('base64');
fs.writeFileSync('modell.json',JSON.stringify({L,U,p:B(Uint16Array.from(p,(v,i)=>Math.round((v-L[i%3])/(U[i%3]-L[i%3])*65535))),n:B(Int16Array.from(no,v=>Math.round(v*32767))),a:B(Uint8Array.from(at)),i:B(Uint32Array.from(idx.filter((_,i)=>i%4===0))),j:B(Int16Array.from(idx.map((v,i)=>v-idx[i-i%4]).filter((_,i)=>i%4))),k:[kordel(-1),kordel(1)],oese:[o1[0],o1[1],oz],on:grad(form,o1[0],o1[1],oz,.03),W,C}));
if(idx.some((v,i)=>Math.abs(v-idx[i-i%4])>32767))throw Error('Abstand zu gross');
console.log('Punkte',p.length/3,'Dreiecke',idx.length/2,'MB',(fs.statSync('modell.json').size/1e6).toFixed(1));

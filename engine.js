/* Rechenkern: Markt, Kosten, GuV, Bilanz. Hier stehen alle Startwerte. */
const PERIODEN=8, DARLEHEN=50000, AFA=5000;
const START={bank:30000,ford:0,anlage:60000,ek:40000};
const SAISON=[2000,2100,2300,2000,1900,2200,2500,2300];
const STD={vol:2000,ref:48,max:95,em:1.6,ew:2.5,wm:0.1,ww:0.25,nach:30,wander:70,ruf:20,
  mat:17,lohn:8,fix:19000,ueb:25,zus:50,kap:4000,exp:15,abn:2,ziel:20,dar:2,kk:4};
const LIM={preis:[25,120],werb:[0,50000],prod:[0,8000],abs:[0,8000]};
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x));
const obergrenze=p=>p.max*0.7;
function preisBremse(P,p){const a=obergrenze(P);return p<=a?1:clamp((P.max-p)/(P.max-a),0,1)}
function kapazitaet(P,d){return Math.min(P.kap,Math.floor(d.prod*(1+P.ueb/100)+1e-9))}
/* teams: [{preis,werb,prod,abs, wstock, ruf}] -> Auftragseingang je Team */
function nachfrage(P,teams){
  const n=teams.length, WREF=8000/(1-Math.min(P.nach,90)/100);
  const pm=teams.reduce((s,t)=>s+t.preis,0)/n;
  const w=teams.map(t=>t.werb+P.nach/100*t.wstock), wm=w.reduce((a,b)=>a+b,0)/n;
  const gesamt=n*P.vol*clamp(Math.pow(pm/P.ref,-P.em),0,2)*Math.pow((wm+2000)/(WREF+2000),P.wm);
  const g=teams.map((t,i)=>Math.pow(t.preis/P.ref,-P.ew)*Math.pow((w[i]+2000)/(WREF+2000),P.ww)*t.ruf);
  const sg=g.reduce((a,b)=>a+b,0);
  const best=teams.map((t,i)=>Math.round(gesamt*g[i]/sg*preisBremse(P,t.preis)));
  /* nicht bediente Kunden wandern zum Teil zu lieferfaehigen Teams */
  const cap=teams.map(t=>kapazitaet(P,t));
  const offen=best.reduce((s,b,i)=>s+Math.max(0,b-cap[i]),0)*P.wander/100;
  const frei=best.map((b,i)=>b<cap[i]?g[i]*preisBremse(P,teams[i].preis):0), sf=frei.reduce((a,b)=>a+b,0);
  const neu=best.map((b,i)=>sf?b+Math.round(Math.min(offen*frei[i]/sf,b*0.5)):b);
  return {auftraege:neu,wstock:w};
}
/* Ergebnisrechnung eines Teams; Produktion nur auf Auftrag, daher nie ein Lager */
function rechne(P,d,auftraege,v){
  const menge=Math.min(auftraege,kapazitaet(P,d));
  const r={auftraege,menge,offen:auftraege-menge};
  r.umsatz=menge*d.preis;
  r.material=menge*P.mat;
  r.express=Math.max(0,menge-d.abs)*P.mat*P.exp/100;
  r.minder=Math.max(0,d.abs-menge)*P.abn;
  r.lohn=d.prod*P.lohn;
  r.ueber=Math.max(0,menge-d.prod)*P.lohn*(1+P.zus/100);
  r.leer=Math.max(0,d.prod-menge)*P.lohn;
  r.werbung=d.werb; r.fix=P.fix; r.afa=AFA;
  r.zins=DARLEHEN*P.dar/100+Math.max(0,-v.bank)*P.kk/100;
  r.aufwand=r.material+r.express+r.minder+r.lohn+r.ueber+r.werbung+r.fix+r.afa+r.zins;
  r.gewinn=r.umsatz-r.aufwand;
  r.einUmsatz=r.umsatz*(1-P.ziel/100); r.einFord=v.ford; r.aus=r.aufwand-r.afa;
  r.bankAlt=v.bank; r.bank=v.bank+r.einUmsatz+r.einFord-r.aus;
  r.ford=r.umsatz*P.ziel/100; r.anlage=v.anlage-AFA; r.ek=v.ek+r.gewinn;
  return r;
}
function spieleRunde(P,ents,vor){
  const t=ents.map((d,i)=>({...d,wstock:vor[i]?vor[i].wstock:8000/0.7,ruf:vor[i]?vor[i].ruf:1}));
  const m=nachfrage(P,t);
  return ents.map((d,i)=>{const r=rechne(P,d,m.auftraege[i],vor[i]||START);
    r.wstock=m.wstock[i]; r.ruf=1-(r.auftraege?r.offen/r.auftraege:0)*P.ruf/100; return r});
}
/* Abgabecode: 15 Zeichen, mit Pruefsumme gegen Tippfehler */
const ABC='0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const FELD=[['id',10],['team',3],['per',3],['p',11],['w',10],['prod',13],['abs',13]];
function pruef(b){let h=7n;for(let i=0;i<8;i++){h=(h*131n+(b&255n)+17n)%4093n;b>>=8n}return h}
function codeAus(id,team,per,d){
  const o={id,team,per:per-1,p:Math.round(d.preis*10),w:Math.round(d.werb/100),prod:d.prod,abs:d.abs};
  let b=0n;for(const[k,n]of FELD)b=(b<<BigInt(n))|BigInt(o[k]);
  b=(b<<12n)|pruef(b);let s='';for(let i=0;i<15;i++){s=ABC[Number(b&31n)]+s;b>>=5n}
  return s.match(/.{5}/g).join('-');
}
function codeEin(t){
  const s=t.toUpperCase().replace(/O/g,'0').replace(/[IL]/g,'1').replace(/[^0-9A-Z]/g,'');
  if(s.length!==15||[...s].some(c=>!ABC.includes(c)))return null;
  let b=0n;for(const c of s)b=(b<<5n)|BigInt(ABC.indexOf(c));
  const h=b&4095n;b>>=12n;if(pruef(b)!==h)return null;
  const o={};for(const[k,n]of[...FELD].reverse()){o[k]=Number(b&((1n<<BigInt(n))-1n));b>>=BigInt(n)}
  return {id:o.id,team:o.team,per:o.per+1,d:{preis:o.p/10,werb:o.w*100,prod:o.prod,abs:o.abs}};
}
/* Team-Link: nur eigene Zahlen, oeffentliche Marktdaten und Kostensaetze */
const PUB=['vol','ref','mat','lohn','fix','ueb','zus','kap','exp','abn','ziel','dar','kk'];
const z36=x=>Math.round(x).toString(36), a36=x=>parseInt(x,36), txt=s=>encodeURIComponent(s.replace(/~/g,'-'));
function linkAus(S,team){
  const n=Math.min(S.periode,PERIODEN), ps=S.params.slice(0,n);
  const basis=PUB.map(k=>z36(ps[0][k]*100)).join('.');
  const diff=ps.slice(1).map((p,i)=>PUB.map((k,j)=>p[k]!==ps[i][k]?j.toString(36)+z36(p[k]*100):'').filter(Boolean).join('.')).join('_');
  const rows=S.res.map((r,i)=>{const d=S.ents[i][team];return[d.preis*10,d.werb/100,d.prod,d.abs,r[team].auftraege].map(z36).join('.')}).join('_');
  const L=S.res.length, markt=L?S.names.map((_,i)=>[S.ents[L-1][i].preis*10,S.res[L-1][i].menge,S.res[L-1][i].ek].map(z36).join('.')+(i===0&&L>1?'.'+z36(S.res[L-2].reduce((s,r)=>s+r.menge,0)):'')).join('_'):''; // 4. Wert beim ersten Team: Gesamtabsatz der Vorperiode
  return ['1',z36(S.id)+(S.netz?'.'+S.netz.g[team]:''),team,S.periode,S.names.map(txt).join(','),basis,diff,rows,markt,txt(S.news[S.periode-1]||'')].join('~');
}
function linkEin(s){
  const a=s.split('~');if(a.length!==10||a[0]!=='1')return null;
  const T={id:a36(a[1].split('.')[0]),g:a[1].split('.')[1]||null,team:+a[2],periode:+a[3],names:a[4].split(',').map(decodeURIComponent),news:decodeURIComponent(a[9])};
  let p={};a[5].split('.').forEach((v,i)=>p[PUB[i]]=a36(v)/100);T.params=[p];
  if(T.periode>1)a[6].split('_').slice(0,Math.min(T.periode,PERIODEN)-1).forEach(x=>{p={...p};if(x)x.split('.').forEach(y=>p[PUB[a36(y[0])]]=a36(y.slice(1))/100);T.params.push(p)});
  T.ents=[];T.res=[];let v=START;
  if(a[7])a[7].split('_').forEach((x,i)=>{const[pr,w,prod,abs,auf]=x.split('.').map(a36);const d={preis:pr/10,werb:w*100,prod,abs};
    v=rechne(T.params[i],d,auf,v);T.ents.push(d);T.res.push(v)});
  T.markt=a[8]?a[8].split('_').map(x=>{const[pr,m,ek]=x.split('.').map(a36);return{preis:pr/10,menge:m,ek}}):[];
  const va=a[8]?a[8].split('_')[0].split('.')[3]:undefined;T.vorabsatz=va===undefined?null:a36(va);
  if(!T.names[T.team]||T.res.length!==T.periode-1)return null;
  return T;
}

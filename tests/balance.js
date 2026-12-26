// Simulierte Spiele: node tests/balance.js
const fs=require('fs'),path=require('path');
const E=new Function(fs.readFileSync(path.join(__dirname,'../engine.js'),'utf8')+';return{STD,SAISON,START,spieleRunde,codeAus,codeEin}')();
const strat={
 solide:{p:44,w:9000,plan:1},billig:{p:34,w:6000,plan:1},sehrbillig:{p:28,w:4000,plan:1},teuer:{p:55,w:9000,plan:1},
 premium:{p:60,w:20000,plan:1},werbung:{p:45,w:18000,plan:1},ohnewerb:{p:44,w:0,plan:1},knapp:{p:44,w:9000,plan:.7},ueppig:{p:44,w:9000,plan:1.3},troll:{p:25,w:0,plan:1}};
function spiel(names,late){let v=names.map(()=>null);
 E.SAISON.forEach((vol,k)=>{const P={...E.STD,vol};
  const e=names.map((n,i)=>{let s=strat[n];if(late&&i==0&&k<2)s=strat.sehrbillig;
   const erw=v[i]?v[i].auftraege*vol/E.SAISON[k-1]:vol;const q=Math.min(4000,Math.round(erw*s.plan));return{preis:s.p,werb:s.w,prod:q,abs:q}});
  v=E.spieleRunde(P,e,v)});return names.map((n,i)=>n+' '+Math.round(v[i].ek-40000)+' (Bank '+Math.round(v[i].bank)+', Abs '+v[i].menge+')')}
for(const f of [Array(4).fill('solide'),Array(8).fill('solide'),['solide','billig','teuer','werbung'],['solide','billig','sehrbillig','teuer','premium','werbung','ohnewerb','solide'],['solide','knapp','ueppig','solide'],['troll','solide','solide','solide'],Array(4).fill('billig'),Array(4).fill('premium')])console.log(spiel(f).join(' | '));
console.log('Schwacher Start:',spiel(['solide','solide','billig','teuer'],true).join(' | '));
// Beste Einzelantwort auf solide Gegner
for(const n of [4,8]){let b=[];for(let p=30;p<=80;p+=2)for(let w=0;w<=30000;w+=3000){let v=Array(n).fill(null);
 E.SAISON.forEach((vol,k)=>{const P={...E.STD,vol};const e=v.map((x,i)=>{const q=Math.min(4000,x?Math.round(x.auftraege*vol/E.SAISON[k-1]):vol);return{preis:i?44:p,werb:i?9000:w,prod:q,abs:q}});v=E.spieleRunde(P,e,v)});b.push([Math.round(v[0].ek-40000),p,w])}
 b.sort((a,c)=>c[0]-a[0]);console.log(n+' Teams, beste Antwort [Gewinn, Preis, Werbung]:',JSON.stringify(b.slice(0,3)))}
for(let i=0;i<20000;i++){const R=n=>Math.floor(Math.random()*n);const d={preis:25+R(951)/10,werb:R(501)*100,prod:R(8001),abs:R(8001)};const id=R(1024),t=R(8),p=1+R(8);
 const c=E.codeAus(id,t,p,d),x=E.codeEin(c);if(!x||x.id!==id||x.team!==t||x.per!==p||JSON.stringify(x.d)!==JSON.stringify({...d,preis:Math.round(d.preis*10)/10}))throw Error('Code '+c)}
let durch=0;for(let i=0;i<20000;i++){const c=[...E.codeAus(5,1,1,{preis:44,werb:9000,prod:2000,abs:2000}).replace(/-/g,'')];const j=i%15,A='0123456789ABCDEFGHJKMNPQRSTVWXYZ',o=c[j];c[j]=A[Math.floor(Math.random()*32)];if(c[j]!==o&&E.codeEin(c.join('')))durch++}
console.log('Codes ok, unerkannte Tippfehler:',durch,'von 20000');

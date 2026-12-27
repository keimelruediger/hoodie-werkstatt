// Spielt ueber die echte Oberflaeche: node tests/spiel.js [Teams]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
const N=+(process.argv[2]||8),OUT=process.argv[3];
(async()=>{const srv=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(fs.readFileSync(path.join(__dirname,q.url.startsWith('/hoodie.html')?'../hoodie.html':'../index.html')))}).listen(0);const U=`http://localhost:${srv.address().port}/`;
const b=await chromium.launch(),L=await b.newContext({viewport:{width:1280,height:800}}),K=await b.newContext({viewport:{width:820,height:1180},hasTouch:true});
const p=await L.newPage(),k=await K.newPage(),err=[];for(const x of[p,k]){x.on('pageerror',e=>err.push(e.message));x.on('dialog',d=>d.accept())}
const bild=async(x,n)=>{if(OUT)await x.screenshot({path:`${OUT}/${n}.png`,fullPage:true})};
const breit=async(x,n)=>{const o=await x.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)err.push(n+' zu breit '+o)};
await p.goto(U);await p.waitForSelector('.bild.da',{timeout:40000});await p.waitForTimeout(800);await bild(p,'start');await p.selectOption('#anz',String(N));await p.fill('#n0','Fäden & <b>Co');await p.click('#los');let maxl=0;
for(let r=1;r<=8;r++){await bild(p,'markt'+r);
 if(r===2){await p.selectOption('#sz','0')} if(r===3){await p.fill('#p-ew','4.2');await p.press('#p-ew','Tab');if(await p.evaluate(()=>S.params[2].ew)!==4.2)err.push('ew')}
 if(r===4)await p.selectOption('#sz','2');
 await p.click('nav >> text=QR-Codes');if(r===4)await bild(p,'qr');
 for(let i=0;i<N;i++){const h=await p.evaluate(i=>basis()+'#t='+linkAus(S,i),i);maxl=Math.max(maxl,h.length);await k.goto('about:blank');await k.goto(h);
  const gleich=await p.evaluate(i=>S.res.map(r=>[r[i].gewinn,r[i].bank,r[i].ek]),i),da=await k.evaluate(()=>T.res.map(r=>[r.gewinn,r.bank,r.ek]));
  gleich.flat().forEach((v,j)=>{if(Math.abs(v-da.flat()[j])>.01)err.push(`Abweichung R${r} T${i} ${v} ${da.flat()[j]}`)});
  if(await k.evaluate(()=>JSON.stringify(T).includes('"ew"')))err.push('Elastizitaet sichtbar');
  if(r>1){const soll=await p.evaluate(()=>S.res.map(R=>R.reduce((s,x)=>s+x.menge,0))),t=await k.textContent('#m'),f=x=>x.toLocaleString('de-DE');
   if(!t.includes(f(soll.at(-1))+' Stück')||!t.includes('Marktanteil'))err.push('Gesamtabsatz R'+r);
   if(await k.evaluate(()=>T.vorabsatz)!==(r>2?soll.at(-2):null)||t.includes('Veränderung zur Vorperiode')!==(r>2))err.push('Vorperiode R'+r)}
  if(r===4&&i===0){await bild(k,'team-erg');await breit(k,'erg');await k.click('nav >> text=Verlauf');await bild(k,'team-verlauf');await k.click('nav >> text=Regeln');await bild(k,'team-regeln')}
  await k.click('nav >> text=Entscheidung');const vol=1900+r*50;
  await k.fill('#e-preis',String(38+i*2.5));await k.fill('#e-werb',String(4000+i*1500));await k.fill('#e-abs',String(vol));await k.fill('#e-prod',String(vol-(i%3)*150));
  if(r===4&&i===2){await bild(k,'team-ent');await breit(k,'ent')}
  await k.fill('#pg','5.000');await k.click('#ab');await k.evaluate(()=>{geprUm=0});await k.click('text=Entscheidung festlegen');if(r===4&&i===2){await bild(k,'team-code');await breit(k,'code')}
  const c=await k.evaluate(()=>{const s=lade(`hoodie-team-${T.id}-${T.team}-${T.periode}`);return codeAus(T.id,T.team,T.periode,s.d)}),pz=await k.textContent('#pz');await p.click('nav >> text="Entscheidungen"');
  if(i%2){const q=await L.newPage();await q.goto(U+'#a='+c);await q.close();await p.waitForFunction(i=>S.ents[S.periode-1][i],i)}
  else{if(!await p.$eval('#hand',x=>x.open))await p.click('summary');const d=await k.evaluate(()=>lade(`hoodie-team-${T.id}-${T.team}-${T.periode}`).d);for(const f of['preis','werb','abs','prod']){await p.fill(`[data-z="${i}"][data-f="${f}"]`,String(d[f]));await p.press(`[data-z="${i}"][data-f="${f}"]`,'Tab')}}
  if(!/^\d{4}$/.test(pz)||await p.textContent(`#stand tr:nth-child(${i+2}) b`)!==pz)err.push('Pruefzahl R'+r+' T'+i);
 }
 if(r===4)await bild(p,'ents');await p.click('#calc');await bild(p,'erg'+r);
 if(r===3){const v=await p.evaluate(()=>JSON.stringify(S.res));await p.click('nav >> text=verwalten');await p.click('#zu');await p.click('#calc');if(v!==await p.evaluate(()=>JSON.stringify(S.res)))err.push('Zuruecknehmen')}
 // Bilanz geht auf
 const f=await p.evaluate(()=>S.res.at(-1).map(r=>r.anlage+r.ford+r.bank-DARLEHEN-r.ek));if(f.some(x=>Math.abs(x)>.01))err.push('Bilanz '+f);
 if(r<8)await p.click('#w')}
await k.goto('about:blank');await k.goto(await p.evaluate(()=>basis()+'#t='+linkAus(S,0)));await bild(k,'team-ende');if(!(await k.textContent('body')).includes('Spiel beendet'))err.push('Ende');
await k.setViewportSize({width:375,height:750});await breit(k,'handy');await bild(k,'handy');
console.log('Teams',N,'laengster Link',maxl,'Fehler:',err);await b.close();srv.close();process.exit(err.length?1:0)})().catch(e=>{console.error(e);process.exit(1)});

// Eigener Plangewinn vor der Plankalkulation
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path');
(async()=>{const O=process.argv[2],err=[],ok=(x,t)=>{console.log(x?'ok   ':'FEHLT',t);if(!x)err.push(t)};const srv=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(q.url.startsWith('/hoodie')?'':fs.readFileSync(path.join(__dirname,'../index.html')))}).listen(0),U=`http://localhost:${srv.address().port}/`,b=await chromium.launch();
const p=await b.newPage();await p.goto(U);await p.click('#los');const l=await p.evaluate(()=>basis()+'#t='+linkAus(S,1));
const k=await(await b.newContext({viewport:{width:1180,height:820},hasTouch:true,deviceScaleFactor:2})).newPage();k.on('pageerror',e=>err.push(e.message));await k.goto(l);
const T=()=>k.textContent('#plan'),B=()=>k.textContent('#ab');
for(const[f,v]of[['preis',39],['werb',5000],['abs',2500],['prod',2500]])await k.fill('#e-'+f,''+v);
ok(!(await k.textContent('#m')).includes('97.500')&&await B()==='Plangewinn prüfen','Spiel verrät vorher nichts');if(O)await k.screenshot({path:O+'/p-1.png'});
await k.click('#ab');ok((await k.textContent('#meld')).includes('Tragt zuerst'),'ohne eigenen Plangewinn keine Abgabe');
await k.fill('#pg','5.500');await k.click('#ab');ok((await T()).includes('500 € zu hoch')&&(await T()).includes('97.500')&&await B()==='Entscheidung festlegen','falscher Wert: Abweichung und Rechnung');if(O)await k.screenshot({path:O+'/p-2.png',fullPage:true});
for(const w of['5000','5.000','5000,00 €','5 000']){await k.fill('#pg','1');await k.click('#ab');await k.fill('#pg',w);await k.click('#ab');ok((await T()).includes('stimmt'),'erkannt: '+w)}if(O)await k.screenshot({path:O+'/p-3.png',fullPage:true});
await k.fill('#e-preis','36');ok(!(await T()).includes('90.000')&&(await T()).includes('neu')&&await B()==='Plangewinn prüfen','Änderung verlangt neue Planung');
await k.fill('#pg','−2.500');await k.click('#ab');ok((await T()).includes('stimmt'),'Verlust mit Minus');
await k.reload();ok((await T()).includes('stimmt')&&await k.inputValue('#pg')==='−2.500','bleibt nach Neuladen');
await k.fill('#pg','99');await k.dblclick('#ab');ok(!await k.$('#pz'),'Doppeltipp gibt nicht versehentlich ab');await k.waitForTimeout(750);await k.click('#ab');ok(/^\d{4}$/.test(await k.textContent('#pz')),'Abgabe trotz Rechenfehler möglich');
await k.click('#ae');ok(await B()==='Entscheidung festlegen','Ändern öffnet den alten Stand');
await k.setViewportSize({width:375,height:750});ok(await k.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),'passt aufs Handy');
const v=[2000,2100,2900,2000,1900,2200,2500,1750],w=await p.evaluate(v=>v.map((x,i)=>prognose({vol:x,ref:48},i?{vol:v[i-1],ref:48}:null)),v);
ok(w[0].includes('1.700 bis 2.200')&&w[0].includes('40 bis 55 €'),'Periode 1: '+w[0]);
ok(['steigt leicht','steigt deutlich','sinkt deutlich','sinkt leicht','steigt spürbar','steigt spürbar','sinkt deutlich'].every((x,i)=>w[i+1].includes(x)&&!/\d/.test(w[i+1])),'Perioden 2 bis 8 nennen nur die Richtung');
await k.goto('about:blank');await k.goto(l);if(await k.$('#ae'))await k.click('#ae');const n=await k.textContent('.news');ok(n.includes('1.700 bis 2.200')&&!n.includes('2.000'),'Team sieht die Spanne');
await p.evaluate(()=>{S.names.forEach((_,i)=>S.ents[0][i]={preis:44,werb:8000,abs:2000,prod:2000});tab='ents';leitung()});await p.click('#calc');await p.click('#w');await p.selectOption('#sz','4');ok((await p.textContent('#prog')).includes('steigt deutlich'),'Spielleitung sieht die Prognose vorab');if(O)await p.screenshot({path:O+'/m-leitung.png'});
await k.goto('about:blank');await k.goto(await p.evaluate(()=>basis()+'#t='+linkAus(S,1)));await k.click('nav >> text=Entscheidung');const n2=await k.textContent('.news');ok(n2.includes('steigt deutlich')&&!/\d{3}/.test(n2),'Team Periode 2: '+n2);if(O){await k.setViewportSize({width:1180,height:820});await k.screenshot({path:O+'/m-team.png'})}
console.log('Fehler',err);await b.close();srv.close();process.exit(err.length?1:0)})().catch(e=>{console.error(e.message);process.exit(1)});

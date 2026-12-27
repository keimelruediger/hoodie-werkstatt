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
console.log('Fehler',err);await b.close();srv.close();process.exit(err.length?1:0)})().catch(e=>{console.error(e.message);process.exit(1)});

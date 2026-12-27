// Automatische Uebertragung gegen einen lokalen ntfy-Server: node tests/netz.js /pfad/zu/ntfy [Bildordner]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),{spawn}=require('child_process');
const [,,BIN,OUT]=process.argv,P=18080,W=ms=>new Promise(r=>setTimeout(r,ms));let nt;const D=fs.mkdtempSync(path.join(os.tmpdir(),'ntfy-'));
const an=async()=>{nt=spawn(BIN,['serve','--listen-http',':'+P,'--base-url','http://localhost:'+P,'--cache-file',D+'/c.db'],{stdio:'ignore'});for(let i=0;i<40;i++){try{if((await fetch(`http://localhost:${P}/v1/health`)).ok)return}catch(e){}await W(150)}throw Error('ntfy startet nicht')};
const aus=()=>new Promise(r=>{nt.on('exit',r);nt.kill()});
(async()=>{await an();const html=fs.readFileSync(path.join(__dirname,'../index.html'),'utf8').replace("SERVER='https://ntfy.sh'",`SERVER='http://localhost:${P}'`);
const srv=http.createServer((q,r)=>{r.setHeader('content-type','text/html');if(q.url.startsWith('/hoodie.html')){r.statusCode=404;return r.end()}r.end(html)}).listen(0),U=`http://localhost:${srv.address().port}/`;
const b=await chromium.launch(),err=[],ok=(x,t)=>{console.log(x?'ok   ':'FEHLT',t);if(!x)err.push(t)};
const L=await b.newContext({viewport:{width:1180,height:820},hasTouch:true});let p=await L.newPage();const teams=[];for(let i=0;i<4;i++)teams.push(await(await b.newContext({viewport:{width:820,height:1180},hasTouch:true})).newPage());
for(const x of[p,...teams]){x.on('pageerror',e=>err.push(e.message));x.on('dialog',d=>d.accept())}
const bild=async(x,n)=>{if(OUT)await x.screenshot({path:`${OUT}/${n}.png`,fullPage:true})};
await p.goto(U);await bild(p,'n-start');await p.selectOption('#anz','4');await p.click('#los');
const links=()=>p.evaluate(()=>S.names.map((_,i)=>basis()+'#t='+linkAus(S,i)));
const auf=async(i,l)=>{await teams[i].goto('about:blank');await teams[i].goto(l)};
const gib=async(i,pr)=>{const k=teams[i];if(await k.$('nav >> text=Entscheidung'))await k.click('nav >> text=Entscheidung');for(const[f,v]of[['preis',pr],['werb',8000],['abs',2000],['prod',2000]])await k.fill('#e-'+f,String(v));await k.click('text=Entscheidung festlegen')};
const da=(i,t=20000)=>teams[i].waitForSelector('text=Eure Entscheidung ist gesendet',{timeout:t});
const hat=(i,pr,t=20000)=>p.waitForFunction(([i,pr])=>S.ents[S.periode-1][i]&&S.ents[S.periode-1][i].preis===pr,[i,pr],{timeout:t}).then(()=>true,()=>false);
let l=await links();for(let i=0;i<4;i++)await auf(i,l[i]);
await p.click('nav >> text="Entscheidungen"');await p.waitForFunction(()=>netzOk,null,{timeout:10000});
// gleichzeitig tippt die Lehrkraft
await p.click('summary');await p.fill('#c','ABC');await p.fill('[data-z="3"][data-f="preis"]','47');
await Promise.all([gib(0,41),gib(1,42.5),gib(2,43)]);await Promise.all([0,1,2].map(i=>da(i)));
ok(await hat(0,41)&&await hat(1,42.5)&&await hat(2,43),'drei Teams gleichzeitig kommen an');
ok(await p.inputValue('#c')==='ABC'&&await p.inputValue('[data-z="3"][data-f="preis"]')==='47'&&await p.evaluate(()=>document.activeElement.dataset.z==='3'),'Eingaben der Lehrkraft bleiben stehen');
await bild(teams[0],'n-gesendet');ok(!await teams[0].$('.code'),'nach dem Senden ist kein Code zu sehen');
const roh=await(await fetch(`http://localhost:${P}/${await teams[0].evaluate(()=>kanal(T.g))}/json?poll=1&since=all`)).text();ok(!roh.includes(await teams[0].evaluate(()=>codeAus(T.id,0,1,{preis:41,werb:8000,prod:2000,abs:2000}))),'Dienst sieht nur verschlüsselten Text');
await teams[0].click('#ae');await gib(0,44);ok(await hat(0,44),'Änderung ersetzt die alte Entscheidung');
// Team 2 versucht, fuer Team 1 abzugeben
await teams[1].evaluate(()=>sende(T.g,codeAus(T.id,0,1,{preis:99,werb:0,prod:0,abs:0})));await W(1200);ok(await p.evaluate(()=>S.ents[0][0].preis)===44,'fremde Abgabe wird verworfen');
await p.evaluate(()=>tEnts());await bild(p,'n-lehrer');
// Lehrkraft-Geraet zu, Team sendet, Geraet wieder auf
await p.close();await gib(3,46);await da(3);p=await L.newPage();p.on('pageerror',e=>err.push(e.message));p.on('dialog',d=>d.accept());await p.goto(U);ok(await hat(3,46),'Abgabe bei geschlossenem Spielleitungs-Gerät wird nachgeholt');
// Werte von Hand duerfen beim Neuladen nicht ueberschrieben werden
await p.evaluate(()=>{S.ents[0][1].preis=50;sichern()});await p.reload();await W(1500);ok(await p.evaluate(()=>S.ents[0][1].preis)===50,'Korrektur von Hand bleibt nach Neuladen');
await p.click('nav >> text="Entscheidungen"');await p.click('#calc');
await teams[2].click('#ae');await gib(2,60);await da(2);await W(1000);ok(await p.evaluate(()=>S.ents[0][2].preis===43&&!S.ents[1][2]),'zu späte Abgabe zählt nicht');
// Auswertung geht ohne neuen QR-Code an die Teams, auch an eines mit gesperrtem iPad
const senden=async()=>{await p.click('nav >> text="QR-Codes für Teams"');await p.click('#send');await p.waitForSelector('text=An alle Teams gesendet',{timeout:20000})};
const steht=(i,per)=>teams[i].waitForFunction(x=>T&&T.periode===x,per,{timeout:15000}).then(()=>true,()=>false);
const alt3=teams[3].url();await teams[3].goto('about:blank');await bild(p,'n-erg');await senden();await bild(p,'n-senden');
ok(await steht(0,2)&&await steht(1,2)&&await steht(2,2),'Auswertung erscheint bei den Teams von selbst');await bild(teams[1],'n-teamerg');
await teams[3].goto(alt3);ok(await steht(3,2),'Team mit geschlossener Seite holt die Auswertung nach');
await teams[3].reload();await W(800);ok(await teams[3].evaluate(()=>T.periode)===2,'Neu laden behält Periode 2');
// Marktdaten nachtraeglich geaendert: Entwurf des Teams bleibt
await teams[1].click('nav >> text=Entscheidung');await teams[1].fill('#e-preis','49');await p.evaluate(()=>{P().mat=19;sichern()});await senden();
ok(await teams[1].waitForFunction(()=>T.params[1].mat===19,null,{timeout:9000}).then(()=>true,()=>false)&&await teams[1].inputValue('#e-preis')==='49','geänderte Marktdaten kommen an, Eingabe bleibt');
// Sperrbildschirm: Verbindung tot, beim Aufwachen neu
await p.evaluate(()=>{quelle.close();netzOk=false;document.dispatchEvent(new Event('visibilitychange'))});ok(await p.waitForFunction(()=>netzOk,null,{timeout:8000}).then(()=>true,()=>false),'Spielleitung verbindet nach Sperrbildschirm neu');
await teams[2].evaluate(()=>{quelle.close();document.dispatchEvent(new Event('visibilitychange'))});
// Ausfall des Dienstes
await p.click('nav >> text="Entscheidungen"');await aus();await gib(0,45);await teams[0].waitForSelector('text=Das Senden hat nicht geklappt',{timeout:40000});ok(true,'Ausfall wird dem Team gemeldet');await bild(teams[0],'n-fehler');
const c=await teams[0].textContent('.code');await p.waitForFunction(()=>!netzOk);await p.click('summary');await p.fill('#c',c);await p.press('#c','Enter');ok(await hat(0,45,2000),'Code als Ersatz funktioniert');
await an();await gib(1,45);await da(1,30000);ok(await hat(1,45,25000),'Verbindung kommt von selbst zurück');
await teams[0].click('#noch');await da(0);await gib(2,45);await gib(3,45);ok(await hat(2,45)&&await hat(3,45),'alle Teams in Periode 2');
await p.click('#calc');ok(await p.evaluate(()=>S.res.length)===2,'Auswertung Periode 2');
await senden();ok((await Promise.all([0,1,2,3].map(i=>steht(i,3)))).every(Boolean),'alle vier in Periode 3');
await p.click('nav >> text="Spiel verwalten"');await p.click('#zu');await senden();ok((await Promise.all([0,1,2,3].map(i=>steht(i,2)))).every(Boolean),'zurückgenommene Auswertung kommt bei den Teams an');
const [dl]=await Promise.all([p.waitForEvent('download'),(async()=>{await p.click('nav >> text="Spiel verwalten"');await p.click('#si')})()]);const f=D+'/s.json';await dl.saveAs(f);await p.waitForSelector('text=Dieser Stand ist gesichert');await bild(p,'n-verwalten');
await p.evaluate(()=>localStorage.clear());await p.reload();await p.setInputFiles('input[type=file]',f);ok(await p.waitForFunction(()=>S&&S.res.length===1&&netzOk,null,{timeout:9000}).then(()=>true,()=>false),'Sicherung nach Datenverlust geladen und wieder verbunden');
console.log('Fehler',err);await b.close();srv.close();await aus();fs.rmSync(D,{recursive:true});process.exit(err.length?1:0)})().catch(e=>{console.error(e.message);if(nt)nt.kill();process.exit(1)});

// Scannt vier Team-iPads ueber eine simulierte Kamera: node tests/kamera.js [Bildordner]
const {chromium}=require('playwright'),http=require('http'),fs=require('fs'),path=require('path'),os=require('os'),{execFileSync}=require('child_process');
(async()=>{const O=process.argv[2],D=fs.mkdtempSync(path.join(os.tmpdir(),'kam-')),err=[],ok=(x,t)=>{console.log(x?'ok   ':'FEHLT',t);if(!x)err.push(t)};
const srv=http.createServer((q,r)=>{r.setHeader('content-type','text/html');r.end(q.url.startsWith('/hoodie')?'':fs.readFileSync(path.join(__dirname,'../index.html')))}).listen(0),U=`http://localhost:${srv.address().port}/`;
let b=await chromium.launch();const p=await b.newPage(),k=await(await b.newContext({viewport:{width:1180,height:820}})).newPage();await p.goto(U);await p.selectOption('#anz','4');await p.click('#los');const pz=[];
for(let i=0;i<4;i++){await k.goto('about:blank');await k.goto(await p.evaluate(i=>basis()+'#t='+linkAus(S,i),i));for(const[f,v]of[['preis',40+i],['werb',8000],['abs',2000],['prod',2000]])await k.fill('#e-'+f,''+v);await k.fill('#pg','5.000');await k.click('#ab');await k.evaluate(()=>{geprUm=0});await k.click('text=Entscheidung festlegen');pz.push(await k.textContent('#pz'));await k.waitForTimeout(200);await k.screenshot({path:`${D}/t${i}.png`})}
if(O)fs.copyFileSync(D+'/t0.png',O+'/k-team.png');const stand=await p.evaluate(()=>localStorage.getItem(KEY));await b.close();
// iPads schraeg, klein, leicht unscharf und verrauscht im Kamerabild, je 1,5 s
execFileSync('ffmpeg',['-y','-loglevel','error','-framerate','1/1.5','-i',D+'/t%d.png','-vf','scale=900:-1,rotate=0.12:ow=1280:oh=720:c=gray,gblur=0.8,noise=alls=12:allf=t,fps=10','-pix_fmt','yuv420p',D+'/k.y4m']);
b=await chromium.launch({args:['--use-fake-device-for-media-stream','--use-fake-ui-for-media-stream','--use-file-for-fake-video-capture='+D+'/k.y4m']});
const c=await b.newContext({viewport:{width:1180,height:820},hasTouch:true}),l=await c.newPage();l.on('pageerror',e=>err.push(e.message));
await l.goto(U);await l.evaluate(s=>localStorage.setItem('hoodie-spiel',s),stand);await l.reload();await l.click('nav >> text="Entscheidungen"');await l.click('#kan');
await l.waitForFunction(()=>Object.keys(S.ents[0]).length>=2,null,{timeout:20000});if(O)await l.screenshot({path:O+'/k-scan.png'});
ok(await l.waitForFunction(()=>Object.keys(S.ents[0]).length===4,null,{timeout:25000}).then(()=>true,()=>false),'alle vier Teams eingescannt');
ok(JSON.stringify(await l.$$eval('#stand b',x=>x.map(y=>y.textContent)))===JSON.stringify(pz),'Prüfzahlen stimmen überein '+pz);
ok(await l.evaluate(()=>!kamera&&document.querySelector('#kam').hidden&&!document.querySelector('#calc').disabled),'Kamera schaltet sich ab, Auswerten ist frei');if(O)await l.screenshot({path:O+'/k-fertig.png'});
await l.click('#calc');ok(await l.evaluate(()=>S.res.length)===1,'Auswertung läuft');
// Kamera verweigert
const v=await(await b.newContext()).newPage();await v.addInitScript(()=>{navigator.mediaDevices.getUserMedia=async()=>{throw new DOMException('x','NotAllowedError')}});await v.goto(U);await v.click('#los');await v.click('nav >> text="Entscheidungen"');await v.click('#kan');ok((await v.textContent('#meld')).includes('gesperrt'),'gesperrte Kamera wird erklärt');
console.log('Fehler',err);await b.close();srv.close();fs.rmSync(D,{recursive:true});process.exit(err.length?1:0)})().catch(e=>{console.error(e.message);process.exit(1)});

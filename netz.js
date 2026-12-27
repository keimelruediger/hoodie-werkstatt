/* Automatische Uebertragung der Entscheidungen: Team -> ntfy -> Spielleitung, Auswertungen auf dem Rueckweg.
   Jedes Team hat ein eigenes Geheimnis im Link. Daraus entstehen Kanalname und Schluessel (AES-GCM),
   der Dienst sieht also nur verschluesselten Text. */
// Leer = Uebertragung aus, Teams geben Codes ab. ntfy.sh selbst sperrt das Senden aus fremden Webseiten (403),
// hier gehoert deshalb ein eigener ntfy-Server oder ein anderer Dienst hin.
const SERVER='';
const NETZ=!!(SERVER&&self.crypto&&crypto.subtle&&self.EventSource);
const b64=u=>btoa(String.fromCharCode(...u)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=/g,'');
const un64=s=>Uint8Array.from(atob(s.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));
const zufall=n=>b64(crypto.getRandomValues(new Uint8Array(n)));
const sha=async t=>new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t)));
const hex=u=>[...u].map(x=>x.toString(16).padStart(2,'0')).join('');
const kanal=async(g,art='kanal')=>'hw'+hex(await sha(art+':'+g)).slice(0,40); // art 'kanal': Team an Leitung, 'post': Leitung an Team
const schluessel=async g=>crypto.subtle.importKey('raw',await sha('key:'+g),'AES-GCM',false,['encrypt','decrypt']);
async function packe(g,text){const iv=crypto.getRandomValues(new Uint8Array(12)),c=new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},await schluessel(g),new TextEncoder().encode(text)));return b64(iv)+'.'+b64(c)}
async function entpacke(g,s){const[iv,c]=s.split('.');return new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:un64(iv)},await schluessel(g),un64(c)))}
/* sendet mit drei Versuchen; bei ausgeschoepftem Kontingent (429) bringt Wiederholen nichts */
async function sende(g,text,art){
 const url=SERVER+'/'+await kanal(g,art),body=await packe(g,text);
 for(let i=0;i<3;i++){if(i)await new Promise(r=>setTimeout(r,i*2500));
  const ab=new AbortController(),t=setTimeout(()=>ab.abort(),8000);
  try{const r=await fetch(url,{method:'POST',body,signal:ab.signal});if(r.ok)return true;if(r.status===429)return false}catch(e){}finally{clearTimeout(t)}}
 return false;
}
/* hoert Kanaele in einer Verbindung ab. seit(): letzte bekannte Nachricht, nimm(i,text,id,alt), status() */
let quelle=null,netzOk=false,netzNr=0,netzHole=null,netzTimer=0;
function netzEnde(){netzNr++;clearTimeout(netzTimer);if(quelle)quelle.close();quelle=null;netzOk=false;netzHole=null}
async function hoere(g,art,seit,nimm,status){
 netzEnde();if(!NETZ)return;const nr=netzNr,k=await Promise.all(g.map(x=>kanal(x,art)));if(nr!==netzNr)return;
 let kette=Promise.resolve(),offen=0;
 const rein=m=>{kette=kette.then(async()=>{if(nr!==netzNr)return;const i=k.indexOf(m.topic);if(i<0||!m.message)return;let c=null;try{c=await entpacke(g[i],m.message)}catch(e){}if(nr===netzNr)nimm(i,c,m.id,m.time<offen)}).catch(e=>console.error(e))};
 const url=form=>`${SERVER}/${k.join(',')}/${form}${form==='json'?'?poll=1&':'?'}since=${encodeURIComponent(seit()||'all')}`;
 const neu=ms=>{clearTimeout(netzTimer);netzTimer=setTimeout(auf,ms)};
 const auf=()=>{if(nr!==netzNr)return;if(quelle)quelle.close();const q=quelle=new EventSource(url('sse'));
  // ntfy meldet sich alle 45 s. Bleibt das aus (iPad war gesperrt), neu verbinden
  const lebt=()=>{if(q!==quelle)return;neu(100000);if(!netzOk){netzOk=true;status()}};
  q.addEventListener('open',e=>{if(e.data)try{offen=JSON.parse(e.data).time}catch(x){}lebt()});q.addEventListener('keepalive',lebt);
  q.onmessage=e=>{lebt();try{rein(JSON.parse(e.data))}catch(x){}};
  q.onerror=()=>{if(q!==quelle)return;q.close();netzOk=false;status();neu(8000)}};
 auf();
 netzHole=async()=>{const r=await fetch(url('json'));if(!r.ok)throw Error(r.status);(await r.text()).split('\n').filter(Boolean).forEach(z=>{const m=JSON.parse(z);if(m.event==='message')rein(m)});await kette};
}
/* Bildschirm anlassen, solange QR-Codes oder Abgaben zu sehen sind */
let wachSperre=null,wachSoll=false;
async function wach(an){wachSoll=an;if(!an){if(wachSperre)wachSperre.release().catch(()=>{});wachSperre=null;return}
 if(wachSperre&&!wachSperre.released||!navigator.wakeLock||document.hidden)return;try{const w=await navigator.wakeLock.request('screen');if(wachSoll)wachSperre=w;else w.release()}catch(e){}}

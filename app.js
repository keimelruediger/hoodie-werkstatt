const $=s=>document.querySelector(s), app=$('#app');
const esc=s=>String(s).replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const zahl=(x,n=0)=>(Math.abs(x)<.5*10**-n?0:x).toLocaleString('de-DE',{minimumFractionDigits:n,maximumFractionDigits:n}).replace('-','\u2212');
const eur=(x,n=0)=>zahl(x,n)+' €', stk=x=>zahl(x)+' Stück';
const lade=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
const speicher=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v));return true}catch(e){return false}};
let mt;function melde(t){$('#meld').textContent=t;clearTimeout(mt);mt=setTimeout(()=>$('#meld').textContent='',4500)}
const basis=()=>location.href.split('#')[0];
function qr(text){const q=qrcode(0,'L');q.addData(text,'Byte');q.make();return q.createSvgTag({cellSize:4,margin:16,scalable:true})}
async function kopiere(t){try{await navigator.clipboard.writeText(t);melde('Kopiert')}catch(e){prompt('Zum Kopieren markieren:',t)}}
const lies=el=>{const x=parseFloat(String(el.value).replace(',','.'));return Number.isFinite(x)?x:NaN};
const HOODIE=`<svg viewBox="0 0 400 420" role="img" aria-label="Hoodie mit Aufdruck 12b, Abschluss 2027"><path fill="#fff" d="M137 78 62 118 18 318l56 16 30-112v172h192V222l30 112 56-16-44-200-75-40z"/><path fill="#d9e6ee" d="M137 80c-6-50 24-70 63-70s69 20 63 70c-14 34-40 52-63 52s-49-18-63-52z"/><path fill="#00507d" d="M157 78c-2-32 16-46 43-46s45 14 43 46c-10 22-26 32-43 32s-33-10-43-32z"/><path fill="none" stroke="#00507d" stroke-width="5" stroke-linecap="round" d="M181 128v52M219 128v44"/><path fill="none" stroke="#bfd0da" stroke-width="4" d="M136 372l18-68h92l18 68zM104 378h192M22 302l56 16M378 302l-56 16"/><text x="200" y="236" text-anchor="middle" style="font-size:54px;font-weight:800;fill:#0073a8">12b</text><text x="200" y="264" text-anchor="middle" style="font-size:19px;font-weight:700;fill:#1f1a1d">Abschluss 2027</text></svg>`;

/* ---------- gemeinsame Berichte ---------- */
const zeile=(n,v,c='')=>`<tr class="${c}"><td>${n}</td><td>${v}</td></tr>`;
function guv(r){return `<table>${zeile('Umsatzerlöse',eur(r.umsatz))}${zeile('Material (Rohlinge, Druck)',eur(-r.material))}${zeile('Expresszuschlag Material',eur(-r.express))}${zeile('Mindermengengebühr',eur(-r.minder))}${zeile('Löhne laut Produktionsplan',eur(-r.lohn))}${zeile('Überstunden',eur(-r.ueber))}${zeile('Werbung',eur(-r.werbung))}${zeile('Miete, Verwaltung, Vertrieb',eur(-r.fix))}${zeile('Abschreibungen',eur(-r.afa))}${zeile('Zinsen',eur(-r.zins))}${zeile(r.gewinn<0?'Verlust':'Gewinn vor Steuern',eur(r.gewinn),'sum')}</table>`}
function bilanz(r){const kk=Math.max(0,-r.bank),b=Math.max(0,r.bank),u=Math.max(0,-r.ek),s=r.anlage+r.ford+b+u;
 return `<div class="zwei" style="grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:20px 36px"><table><tr><th>Aktiva</th><th></th></tr>${zeile('Maschinen und Ausstattung',eur(r.anlage))}${zeile('Forderungen',eur(r.ford))}${zeile('Bank',eur(b))}${u?zeile('Nicht gedeckter Fehlbetrag',eur(u)):''}${zeile('Bilanzsumme',eur(s),'sum')}</table><table><tr><th>Passiva</th><th></th></tr>${zeile('Eigenkapital',eur(Math.max(0,r.ek)))}${zeile('Darlehen',eur(DARLEHEN))}${zeile('Kontokorrentkredit',eur(kk))}${u?zeile('&nbsp;',''):''}${zeile('Bilanzsumme',eur(DARLEHEN+kk+Math.max(0,r.ek)),'sum')}</table></div>`}
function liqui(r){return `<table>${zeile('Bankbestand zu Beginn',eur(r.bankAlt))}${zeile('Sofort bezahlte Umsätze',eur(r.einUmsatz))}${zeile('Bezahlte Forderungen der Vorperiode',eur(r.einFord))}${zeile('Auszahlungen (Aufwand ohne Abschreibung)',eur(-r.aus))}${zeile('Bankbestand am Ende',eur(r.bank),'sum')}</table>`}
function linie(werte,titel){const W=640,H=230,l=78,b=34,min=Math.min(0,...werte),max=Math.max(1,...werte),x=i=>l+(W-l-20)*i/PERIODEN,y=v=>12+(H-b-12)*(max-v)/(max-min);
 return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${titel}" style="width:100%"><line x1="${l}" x2="${W-20}" y1="${y(0)}" y2="${y(0)}" stroke="#a1a8ad"/><text x="${l-10}" y="${y(max)+5}" text-anchor="end">${zahl(max)}</text>${y(0)-y(max)>20?`<text x="${l-10}" y="${y(0)+5}" text-anchor="end">0</text>`:''}${min<0&&y(min)-y(0)>20?`<text x="${l-10}" y="${y(min)+5}" text-anchor="end">${zahl(min)}</text>`:''}${[...Array(PERIODEN+1)].map((_,i)=>`<text x="${x(i)}" y="${H-6}" text-anchor="middle">${i?i:'Start'}</text>`).join('')}<polyline fill="none" stroke="#0073a8" stroke-width="4" stroke-linejoin="round" points="${werte.map((v,i)=>x(i)+','+y(v)).join(' ')}"/>${werte.map((v,i)=>`<circle cx="${x(i)}" cy="${y(v)}" r="5" fill="#0073a8"/>`).join('')}</svg>`}
function rangliste(names,ek,ich){const o=names.map((n,i)=>({n,i,g:ek[i]-START.ek})).sort((a,b)=>b.g-a.g),m=Math.max(1,...o.map(x=>Math.abs(x.g)));
 return o.map(x=>{const platz=1+o.filter(y=>Math.round(y.g)>Math.round(x.g)).length;return `<div class="balken ${(ich===undefined?platz===1:x.i===ich)?'erst':''}"><span>${platz}</span><span>${esc(x.n)}</span><i style="width:${Math.max(0,x.g)/m*100}%"></i><span>${eur(x.g)}</span></div>`}).join('')}

/* ---------- Spielleitung ---------- */
const KEY='hoodie-spiel';let S=lade(KEY);if(S&&!NETZ)S.netz=null;let tab='markt',wahl=0;
const sichern=()=>{if(!speicher(KEY,S))melde('Speichern im Browser nicht möglich. Bitte regelmäßig eine Sicherung herunterladen.')};
const GRUPPEN=[['Nachfrage',[
 ['vol','Marktvolumen je Team','Aufträge pro Team beim üblichen Preis',"Stk.",100,100,20000],
 ['ref','Üblicher Marktpreis','Zu diesem Preisniveau gilt das Marktvolumen','€',1,20,150],
 ['max','Höchstpreis','Ab hier bestellt niemand mehr, die Nachfrage bricht schon vorher ein','€',1,30,200],
 ['em','Preiselastizität des Gesamtmarkts','1,6 heißt: Werden alle 1 % teurer, sinkt die Gesamtnachfrage um 1,6 %','',.1,0,6],
 ['ew','Preiselastizität im Wettbewerb','Wie stark Kunden wegen Preisunterschieden das Team wechseln','',.1,0,8],
 ['ww','Werbewirkung im Wettbewerb','0 = Werbung bringt keine Marktanteile, 0,5 = sehr stark','',.05,0,1],
 ['wm','Werbewirkung auf den Gesamtmarkt','Wie sehr Werbung aller Teams den Markt vergrößert','',.05,0,1],
 ['nach','Nachwirkung der Werbung','Anteil, der in der nächsten Periode noch wirkt','%',5,0,90],
 ['wander','Abwanderung bei Lieferausfall','Anteil abgewiesener Kunden, der bei anderen Teams bestellt','%',5,0,100],
 ['ruf','Rufschaden bei Lieferausfall','Nachfrageverlust der Folgeperiode, wenn gar nichts geliefert wird','%',5,0,90]]],
 ['Kosten und Kapazität',[
 ['mat','Material je Hoodie','','€',.5,1,100],['lohn','Fertigungslohn je Hoodie','Wird für die geplante Produktionsmenge bezahlt','€',.5,0,100],
 ['fix','Miete, Verwaltung, Vertrieb','Fixkosten je Periode','€',500,0,200000],
 ['kap','Maschinenkapazität','Höchste Produktionsmenge je Periode','Stk.',100,100,8000],
 ['ueb','Mögliche Überstunden','Produktion über Plan hinaus','%',5,0,100],['zus','Überstundenzuschlag','','%',5,0,200],
 ['exp','Expresszuschlag Material','Für Aufträge über der geplanten Absatzmenge','%',5,0,200],
 ['abn','Mindermengengebühr','Je Hoodie unter der geplanten Absatzmenge, geht an den Lieferanten','€',.5,0,50],
 ['ziel','Kunden mit Zahlungsziel','Zahlen erst in der Folgeperiode','%',5,0,100],
 ['dar','Darlehenszins je Periode','','%',.5,0,20],['kk','Kontokorrentzins je Periode','','%',.5,0,30]]]];
const SZEN=[
 ['Kundschaft achtet stärker auf den Preis',{ew:3.5,em:2},'Viele Klassen müssen sparen und vergleichen vor der Bestellung genau die Preise.'],
 ['Marke zählt mehr als der Preis',{ew:1.6,ww:.35},'Der Look zählt: Kundinnen und Kunden lassen sich stärker von Marke und Werbung leiten.'],
 ['Baumwolle wird teurer',{mat:21},'Schlechte Ernten: Rohlinge und Druck kosten jetzt 21 Euro je Hoodie.'],
 ['Tariferhöhung',{lohn:9.5},'Neuer Tarifvertrag: Der Fertigungslohn steigt auf 9,50 Euro je Hoodie.'],
 ['Hoodie-Trend',{volF:1.25},'Hoodies liegen im Trend, die Marktforschung rechnet mit deutlich mehr Aufträgen.'],
 ['Kaufzurückhaltung',{volF:.75},'Vereine und Klassen halten ihr Geld zusammen. Die Marktforschung rechnet mit weniger Aufträgen.'],
 ['Zurück zu den Startwerten',null,'']];
const P=()=>S.params[Math.min(S.periode,PERIODEN)-1];
const neuesNetz=n=>({g:[...Array(n)].map(()=>zufall(16)),last:null});
/* eine Entscheidung ist eingetroffen: speichern, Ansicht auffrischen, laufende Eingaben behalten */
function empfang(i,code,id){
 S.netz.last=id;const c=code&&codeEin(code);let t=null;
 if(c&&c.team===i&&c.per===S.periode){const alt=JSON.stringify(S.ents[S.periode-1][i]),r=annahme(code);if(!r[0]||alt!==JSON.stringify(S.ents[S.periode-1][i]))t=r[1]}
 else if(c&&c.team===i&&c.id===S.id&&c.per===S.periode-1&&JSON.stringify(c.d)!==JSON.stringify(S.ents[c.per-1][i]))t=`${S.names[i]} hat zu spät für Periode ${c.per} gesendet. Der Wert zählt nicht.`;
 sichern();if(!t)return;melde(t);if(tab!=='ents'||!$('#m'))return;
 const f=document.activeElement,wer=f&&f.id?'#'+f.id:f&&f.dataset&&f.dataset.z?`[data-z="${f.dataset.z}"][data-f="${f.dataset.f}"]`:null,cod=$('#c').value,auf=$('#hand')&&$('#hand').open,w=[...document.querySelectorAll('[data-z]')].filter(x=>+x.dataset.z!==i).map(x=>[x.dataset.z,x.dataset.f,x.value]);
 tEnts();$('#c').value=cod;if($('#hand'))$('#hand').open=auf;w.forEach(([z,k,v])=>$(`[data-z="${z}"][data-f="${k}"]`).value=v);if(wer&&$(wer))$(wer).focus();
}
const netzText=()=>netzOk?'Verbunden. Entscheidungen erscheinen hier von selbst.':'Keine Verbindung zum Übertragungsdienst. Ein neuer Versuch läuft, die Codes funktionieren weiterhin.';
const netzAn=()=>S.netz&&S.periode<=PERIODEN?hoere(S.netz.g,'kanal',()=>S.netz&&S.netz.last,empfang,()=>{const e=$('#netz');if(e)e.textContent=netzText()}):netzEnde();
function startseite(){
 netzEnde();wach(false);
 app.innerHTML=`<div class="start"><div class="bild" id="bild">${HOODIE}</div><div class="form"><img class="logo" src="${LOGO}" alt="Logo der KSM"><h1>Hoodie-Werkstatt</h1><p>Planspiel für 4 bis 8 Teams. Jedes Team führt acht Perioden lang einen Betrieb, der Hoodies nach Kundenwunsch bedruckt.</p>
 <h2>Neues Spiel für die Spielleitung</h2><label for="anz">Anzahl der Teams</label><select id="anz">${[4,5,6,7,8].map(n=>`<option ${n===6?'selected':''}>${n}</option>`).join('')}</select><div class="names" id="names"></div>
 ${NETZ?`<label class="hak" for="auto"><input type="checkbox" id="auto" checked><span>Automatisch übertragen<small>Entscheidungen kommen zu dir, Auswertungen gehen zurück an die Teams, beides verschlüsselt über den Internetdienst ntfy.sh. Ohne Haken gebt ihr Codes weiter.</small></span></label>`:''}
 <button class="haupt" id="los">Spiel starten</button>
 <p class="mut kl" style="margin-top:28px">Teams brauchen diese Seite nicht. Sie scannen den QR-Code, den die Spielleitung zeigt.</p>
 <p><a href="hoodie.html">Eigenen Hoodie in 3D gestalten</a></p><label class="kl" for="auf">Gesichertes Spiel laden<input type="file" id="auf" accept=".json,application/json"></label></div></div>`;
 const namen=()=>{const alt=[...document.querySelectorAll('#names input')].map(e=>e.value);$('#names').innerHTML=[...Array(+$('#anz').value)].map((_,i)=>`<label for="n${i}">Team ${i+1}<input id="n${i}" maxlength="16" value="${esc(alt[i]||'Team '+(i+1))}"></label>`).join('')};
 const fr=document.createElement('iframe');fr.src='hoodie.html#ansicht';fr.title='Drehbarer Hoodie in 3D';$('#bild').append(fr);
 namen();$('#anz').onchange=namen;$('#auf').onchange=laden;
 $('#los').onclick=()=>{const names=[...document.querySelectorAll('#names input')].map((e,i)=>e.value.trim()||'Team '+(i+1));
  if(new Set(names).size<names.length)return melde('Bitte jedem Team einen eigenen Namen geben.');
  S={v:1,id:crypto.getRandomValues(new Uint16Array(1))[0]%1024,names,periode:1,params:[{...STD,vol:SAISON[0]}],news:['Willkommen am Markt! Abschlussklassen und Vereine suchen Hoodies mit eigenem Motiv.'],ents:[{}],res:[],netz:NETZ&&$('#auto').checked?neuesNetz(names.length):null};
  tab='markt';wahl=0;sichern();netzAn();leitung();if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})};
}
async function laden(e){try{const x=JSON.parse(await e.target.files[0].text());if(x.v!==1||!Array.isArray(x.names)||x.names.length<4||x.names.length>8||!(x.periode>=1&&x.periode<=PERIODEN+1)||x.res.length!==x.periode-1||x.params.length<Math.min(x.periode,PERIODEN))throw 0;
 if(S&&!confirm('Das laufende Spiel auf diesem Gerät wird ersetzt. Fortfahren?'))return;S=x;S.names=S.names.map(n=>String(n).slice(0,16));if(!NETZ||!S.netz||!Array.isArray(S.netz.g)||S.netz.g.length!==S.names.length)S.netz=null;sichern();netzAn();leitung()}catch(err){melde('Diese Datei ist keine gültige Sicherung.')}}
const IPAD=navigator.maxTouchPoints>1&&/iPad|iPhone|Macintosh/.test(navigator.userAgent);
/* am iPad oeffnet sich das Teilen-Menue ("In Dateien sichern"), sonst normaler Download */
async function herunter(name,text,typ){
 if(IPAD&&navigator.canShare){const f=new File([text],name,{type:typ});if(navigator.canShare({files:[f]}))try{await navigator.share({files:[f]});return true}catch(e){if(e.name==='AbortError')return false}}
 const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([text],{type:typ}));a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);return true}
const gesichert=()=>S.sich===S.periode;
async function sicherung(){const spiel=S,per=S.periode;if(await herunter(`hoodie-werkstatt-${per>PERIODEN?'ende':'periode-'+per}.json`,JSON.stringify(S),'application/json')&&S===spiel){S.sich=per;sichern();leitung()}}
function leitung(){
 wach(tab==='link'||tab==='ents');
 const ende=S.periode>PERIODEN;if(ende&&(tab==='markt'||tab==='ents'))tab='erg';
 app.innerHTML=`<header class="top"><div class="in"><b class="marke"><img src="${LOGO}" alt="KSM">Hoodie-Werkstatt</b><span>${ende?'Spiel beendet':`Periode ${S.periode} von ${PERIODEN}`}</span><nav>${[['markt','Marktdaten',ende],['link','QR-Codes für Teams'],['ents','Entscheidungen',ende],['erg','Ergebnisse'],['spiel','Spiel verwalten']].filter(x=>!x[2]).map(([k,n])=>`<button data-t="${k}" aria-current="${tab===k}">${n}</button>`).join('')}</nav></div></header><main class="wrap" id="m"></main>`;
 document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{tab=b.dataset.t;leitung()});
 ({markt:tMarkt,link:tLink,ents:tEnts,erg:tErg,spiel:tSpiel})[tab]();
}
function tMarkt(){
 const p=P();
 $('#m').innerHTML=`<h1>Marktdaten für Periode ${S.periode}</h1><p>Lege die Werte fest, bevor du die QR-Codes zeigst. Kosten, Marktvolumen und Nachricht sehen die Teams. Elastizitäten und Werbewirkung bleiben verborgen.</p>
 <div class="zwei"><div>${GRUPPEN.map(([g,f])=>`<h3>${g}</h3>${f.map(([k,n,h,e,st,mi,ma])=>`<div class="feld"><label for="p-${k}">${n}${h?`<small>${h}</small>`:''}</label><div class="ein"><input id="p-${k}" data-k="${k}" type="number" inputmode="decimal" step="any" min="${mi}" max="${ma}" value="${p[k]}"><span>${e}</span></div></div>`).join('')}`).join('')}</div>
 <div><h3>Nachricht an die Teams</h3><textarea id="news" rows="4" maxlength="180" aria-label="Nachricht an die Teams">${esc(S.news[S.periode-1]||'')}</textarea>
 <h3>Fertige Ereignisse</h3><label for="sz">Ändert Werte und Nachricht<select id="sz"><option value="">Ereignis auswählen</option>${SZEN.map((s,i)=>`<option value="${i}">${s[0]}</option>`).join('')}</select></label>
 <h3>So reagiert die Kundschaft auf ein Team</h3><div id="kurve"></div>
 <p class="hint">Das Marktvolumen folgt einem Saisonverlauf. Alle anderen Werte gelten auch in den nächsten Perioden, bis du sie änderst.</p>
 <div class="reihe"><button class="haupt" id="w">Weiter zu den QR-Codes</button></div></div></div>`;
 const kurve=()=>{const n=S.names.length,f=x=>nachfrage({...p,wander:0},[...Array(n)].map((_,i)=>({preis:i?p.ref:x,werb:8000,prod:8000,abs:0,wstock:8000/(1-Math.min(p.nach,90)/100),ruf:1}))).auftraege[0];
  const a=25,b=Math.max(p.max,p.ref+10),pts=[...Array(41)].map((_,i)=>{const x=a+(b-a)*i/40;return[x,f(x)]}),mx=Math.max(1,...pts.map(q=>q[1])),X=x=>54+(x-a)/(b-a)*350,Y=v=>14+200*(1-v/mx),r=f(p.ref),d=f(p.ref*1.1);
  $('#kurve').innerHTML=`<svg viewBox="0 0 430 262" style="width:100%" role="img" aria-label="Aufträge in Abhängigkeit vom Preis"><line x1="54" x2="404" y1="214" y2="214" stroke="#a1a8ad"/><polyline fill="none" stroke="#0073a8" stroke-width="4" points="${pts.map(q=>X(q[0])+','+Y(q[1])).join(' ')}"/><circle cx="${X(p.ref)}" cy="${Y(r)}" r="6" fill="#1f1a1d"/><text x="${X(p.ref)+10}" y="${Y(r)-8}">${zahl(r)} bei ${eur(p.ref)}</text><text x="48" y="20" text-anchor="end">${zahl(mx)}</text><text x="48" y="219" text-anchor="end">0</text><text x="54" y="236">25 €</text><text x="404" y="236" text-anchor="end">${eur(b)}</text><text x="229" y="256" text-anchor="middle">Preis eines Teams, alle anderen bei ${eur(p.ref)}</text></svg><p><b>Nur dieses Team wird 10 % teurer:</b> ${r?zahl((d/r-1)*100,1):0} % Aufträge.</p>`};
 kurve();
 document.querySelectorAll('[data-k]').forEach(e=>e.onchange=()=>{const k=e.dataset.k,v=lies(e);if(isNaN(v)){e.value=p[k];return}
  let x=clamp(v,+e.min,+e.max);x=['vol','kap'].includes(k)?Math.round(x):Math.round(x*100)/100;
  if(k==='max'&&x<=p.ref)x=p.ref+5;if(k==='ref'&&x>=p.max){x=p.max-5}
  if(x!==v)melde('Wert auf den zulässigen Bereich angepasst.');p[k]=x;e.value=x;sichern();kurve()});
 $('#news').oninput=e=>{S.news[S.periode-1]=e.target.value;sichern()};
 $('#sz').onchange=e=>{const s=SZEN[e.target.value];if(!s)return;if(!s[1])Object.assign(p,STD,{vol:SAISON[S.periode-1]});else{const{volF,...r}=s[1];Object.assign(p,r);if(volF)p.vol=Math.round(SAISON[S.periode-1]*volF/50)*50}
  S.news[S.periode-1]=s[2];sichern();tMarkt();melde('Übernommen: '+s[0])};
 $('#w').onclick=()=>{tab='link';leitung()};
}
/* Auswertung und neue Periode an alle Teams schicken */
let post=null; // {fuer:Stand der Links, ok:[true|false|null]}
const links=()=>S.names.map((_,i)=>linkAus(S,i));
async function anTeams(nur){
 const l=links(),fuer=l.join(),g=S.netz.g;if(!post||post.fuer!==fuer)post={fuer,ok:[]};const p=post;p.laeuft=true;
 l.forEach((_,i)=>{if(!nur||p.ok[i]===false)p.ok[i]=null});tLink();
 await Promise.all(l.map(async(x,i)=>{if(p.ok[i]!==null)return;p.ok[i]=await sende(g[i],x,'post').catch(()=>false);if(post===p&&tab==='link'&&$('#post')&&S)$('#post').innerHTML=postText()}));
 p.laeuft=false;if(post===p&&tab==='link'&&$('#post')&&S)tLink()}
function postText(){const p=post&&post.fuer===links().join()?post:null;if(!p)return'';const da=p.ok.filter(x=>x===true).length,f=S.names.filter((_,i)=>p.ok[i]===false);
 return f.length?`<b>Nicht gesendet: ${esc(f.join(', '))}.</b> Lass diese Teams den QR-Code scannen oder versuche es noch einmal.`:da===S.names.length?'<b>An alle Teams gesendet.</b> Die Seiten der Teams aktualisieren sich von selbst.':`${da} von ${S.names.length} gesendet`}
function tLink(){
 const auto=S.netz&&NETZ&&S.periode>1,akt=auto&&post&&post.fuer===links().join()?post:null,fehl=akt&&akt.ok.includes(false);
 const ende=S.periode>PERIODEN,url=basis()+'#t='+linkAus(S,wahl);
 $('#m').innerHTML=`${auto?`<section class="post"><h1>${ende?'Abschlussberichte verteilen':'Periode '+S.periode+' an die Teams geben'}</h1><div class="reihe"><button class="haupt" id="send" ${akt&&akt.laeuft?'disabled':''}>${fehl?'Noch einmal versuchen':akt?'Erneut an alle senden':'An alle Teams senden'}</button>${ende?'':'<button id="w">Weiter zu den Entscheidungen</button>'}</div><p id="post" role="status">${postText()}</p></section>`:''}<div class="zwei qrz"><div><h${auto?2:1}>${auto?'QR-Code für ':ende?'Abschlussbericht für ':'Periode '+S.periode+' für '}${esc(S.names[wahl])}</h${auto?2:1}>${auto?'<p>Nur nötig, wenn ein Team die Seite geschlossen hat oder das Gerät wechselt.</p>':`<p>Das Team scannt den Code mit der Kamera-App des iPads. ${S.periode>1?'Er enthält nur die eigenen Ergebnisse und die Marktübersicht.':S.netz?'Das ist nur einmal nötig, danach läuft alles automatisch. Die Teams lassen die Seite geöffnet.':''}</p>`}<div class="teams">${S.names.map((n,i)=>`<button data-i="${i}" aria-pressed="${i===wahl}">${esc(n)}</button>`).join('')}</div>
 <div class="reihe"><button id="kop">Link kopieren</button>${ende||auto?'':'<button id="w">Weiter zu den Entscheidungen</button>'}</div></div><div class="qr">${location.protocol==='file:'?'<p class="warn">Die Datei ist nur lokal geöffnet. Damit iPads den Link öffnen können, muss sie auf einer Webseite liegen, siehe Anleitung.</p>':''}${qr(url)}</div></div>`;
 document.querySelectorAll('[data-i]').forEach(b=>b.onclick=()=>{wahl=+b.dataset.i;tLink()});
 if(auto)$('#send').onclick=()=>anTeams(!!fehl);$('#kop').onclick=()=>kopiere(url);if(!ende)$('#w').onclick=()=>{tab='ents';leitung()};
}
/* prueft und speichert einen Abgabecode; liefert Meldung */
function annahme(t){const c=codeEin(t);if(!c)return[false,'Der Code stimmt nicht. Bitte noch einmal vergleichen.'];
 if(!S||c.id!==S.id)return[false,'Der Code gehört zu einem anderen Spiel.'];
 if(c.per!==S.periode)return[false,`Der Code ist für Periode ${c.per}, gespielt wird ${S.periode>PERIODEN?'nicht mehr':'Periode '+S.periode}.`];
 if(!S.names[c.team])return[false,'Dieses Team gibt es nicht.'];
 const d=c.d;if(!gueltig(d,P()))return[false,'Der Code enthält Werte außerhalb des erlaubten Bereichs.'];
 const alt=S.ents[S.periode-1][c.team];S.ents[S.periode-1][c.team]=d;sichern();return[true,`${S.names[c.team]}: Entscheidung ${alt?'ersetzt':'gespeichert'}.`]}
const gueltig=(d,p)=>d.preis>=LIM.preis[0]&&d.preis<=LIM.preis[1]&&d.werb>=0&&d.werb<=LIM.werb[1]&&d.prod>=0&&d.prod<=p.kap&&d.abs>=0&&d.abs<=LIM.abs[1];
function tEnts(){
 const E=S.ents[S.periode-1],n=S.names.length,da=S.names.filter((_,i)=>E[i]).length;
 const hand=`<form id="cf" class="reihe" style="align-items:end"><label for="c" style="flex:1 1 320px;max-width:520px">Abgabecode eingeben<input id="c" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="XXXXX-XXXXX-XXXXX" style="font-size:24px"></label><button>Übernehmen</button></form>
 <p class="mut kl">Läuft die Spielleitung auf einem iPad oder Handy, kannst du stattdessen den QR-Code des Teams mit der Kamera-App scannen. Du kannst Werte auch direkt in die Tabelle eintragen.</p>
 <div class="scroll"><table style="min-width:760px"><tr><th>Team</th><th>Preis in €</th><th>Werbung in €</th><th>Produktion geplant</th><th>Absatz geplant</th><th></th></tr>${S.names.map((x,i)=>`<tr><td><b>${esc(x)}</b></td>${['preis','werb','prod','abs'].map(k=>`<td><input data-z="${i}" data-f="${k}" type="number" step="any" inputmode="decimal" aria-label="${esc(x)} ${k}" value="${E[i]?E[i][k]:''}" style="width:120px;text-align:right"></td>`).join('')}<td>${E[i]?'abgegeben':S.periode>1?`<button data-v="${i}">Vorperiode übernehmen</button>`:'fehlt'}</td></tr>`).join('')}</table></div>`;
 $('#m').innerHTML=`<h1>${da} von ${n} Teams haben abgegeben</h1>${S.netz?`<div class="reihe" style="margin-top:0"><span id="netz" role="status">${netzText()}</span><button id="hol">Jetzt abrufen</button></div><table class="stand">${S.names.map((x,i)=>`<tr><td>${esc(x)}</td><td>${E[i]?'<b>abgegeben</b>':'wartet noch'}</td></tr>`).join('')}</table>`:hand}
 <div class="reihe"><button class="haupt" id="calc" ${da<n?'disabled':''}>Periode ${S.periode} auswerten</button></div>${S.netz?`<details id="hand"><summary>Werte ansehen, Code eingeben oder von Hand eintragen</summary>${hand}</details>`:''}`;
 if($('#hol'))$('#hol').onclick=async()=>{try{await netzHole();melde('Abgerufen. Alle gesendeten Entscheidungen sind da.')}catch(e){melde('Der Übertragungsdienst ist nicht erreichbar.')}};
 $('#cf').onsubmit=e=>{e.preventDefault();const[ok,t]=annahme($('#c').value);melde(t);if(ok){const o=$('#hand')&&$('#hand').open;tEnts();if($('#hand'))$('#hand').open=o;$('#c').focus()}};
 document.querySelectorAll('[data-z]').forEach(e=>e.onchange=()=>{const i=e.dataset.z,d={};let voll=true;
  document.querySelectorAll(`[data-z="${i}"]`).forEach(x=>{const v=lies(x),k=x.dataset.f;if(isNaN(v)){voll=false;return}
   const o=k==='prod'?P().kap:LIM[k][1];d[k]=clamp(v,LIM[k][0],o);d[k]=k==='preis'?Math.round(d[k]*10)/10:k==='werb'?Math.round(d[k]/100)*100:Math.round(d[k]);if(d[k]!==v){x.value=d[k];melde('Wert auf den zulässigen Bereich angepasst.')}});
  if(voll)E[i]=d;else delete E[i];sichern();if(voll){const a=document.activeElement;const z=a&&a.dataset?[a.dataset.z,a.dataset.f]:[],o=$('#hand')&&$('#hand').open;tEnts();if($('#hand'))$('#hand').open=o;const f=z[0]&&$(`[data-z="${z[0]}"][data-f="${z[1]}"]`);if(f)f.focus()}else{$('#calc').disabled=true}});
 document.querySelectorAll('[data-v]').forEach(b=>b.onclick=()=>{const i=b.dataset.v,d={...S.ents[S.periode-2][i]};d.prod=Math.min(d.prod,P().kap);E[i]=d;sichern();tEnts()});
 $('#calc').onclick=()=>{const k=S.periode-1;S.ents[k]=S.names.map((_,i)=>S.ents[k][i]);S.res[k]=spieleRunde(P(),S.ents[k],k?S.res[k-1]:S.names.map(()=>null));S.periode++;
  if(S.periode<=PERIODEN){S.params[k+1]={...S.params[k],vol:SAISON[k+1]};S.news[k+1]='';S.ents[k+1]={}}
  sichern();if(S.periode>PERIODEN)netzEnde();tab='erg';leitung();scrollTo(0,0)};
}
function tErg(){
 const L=S.res.length;if(!L){$('#m').innerHTML='<h1>Noch keine Ergebnisse</h1><p>Sobald alle Teams abgegeben haben und du Periode 1 auswertest, steht hier die Rangliste.</p>';return}
 const k=L-1,r=S.res[k],d=S.ents[k],best=Math.max(...r.map(x=>x.ek)),sieger=S.names.filter((_,i)=>Math.round(r[i].ek)===Math.round(best));
 $('#m').innerHTML=`<h1>${esc(sieger.join(' und '))} ${sieger.length>1?(L===PERIODEN?'gewinnen':'liegen vorn'):(L===PERIODEN?'gewinnt':'liegt vorn')}</h1><p>Gesamtgewinn nach ${L} von ${PERIODEN} Perioden</p>${rangliste(S.names,r.map(x=>x.ek))}
 <div class="reihe">${L<PERIODEN?`<button class="haupt" id="w">Periode ${S.periode} vorbereiten</button>`:'<button class="haupt" id="w">Abschlussberichte zeigen</button>'}${gesichert()?'':'<button id="si">Sicherung speichern</button>'}</div>
 <details><summary>Einzelwerte für die Spielleitung</summary><label for="per" style="max-width:220px">Periode<select id="per">${S.res.map((_,i)=>`<option value="${i}" ${i===k?'selected':''}>${i+1}</option>`).join('')}</select></label><div class="scroll" id="det"></div></details>`;
 const det=j=>{const R=S.res[j],D=S.ents[j],z=(n,f)=>`<tr><td>${n}</td>${S.names.map((_,i)=>`<td>${f(R[i],D[i])}</td>`).join('')}</tr>`;
  $('#det').innerHTML=`<table><tr><th></th>${S.names.map(n=>`<th>${esc(n)}</th>`).join('')}</tr>${z('Preis',(r,d)=>eur(d.preis,2))}${z('Werbung',(r,d)=>eur(d.werb))}${z('Absatz geplant',(r,d)=>zahl(d.abs))}${z('Produktion geplant',(r,d)=>zahl(d.prod))}${z('Aufträge',r=>zahl(r.auftraege))}${z('Gefertigt und verkauft',r=>zahl(r.menge))}${z('Abgewiesene Aufträge',r=>zahl(r.offen))}${z('Umsatz',r=>eur(r.umsatz))}${z('Leerlauflöhne',r=>eur(r.leer))}${z('Überstunden',r=>eur(r.ueber))}${z('Express und Mindermenge',r=>eur(r.express+r.minder))}${z('Gewinn der Periode',r=>eur(r.gewinn))}${z('Bank',r=>eur(r.bank))}${z('Eigenkapital',r=>eur(r.ek))}</table><p class="mut kl">Marktdaten dieser Periode: Volumen ${zahl(S.params[j].vol)} je Team, Elastizität Gesamtmarkt ${zahl(S.params[j].em,1)}, Wettbewerb ${zahl(S.params[j].ew,1)}, Material ${eur(S.params[j].mat,2)}, Lohn ${eur(S.params[j].lohn,2)}.</p>`};
 if($('#si'))$('#si').onclick=sicherung;det(k);$('#per').onchange=e=>det(+e.target.value);
 $('#w').onclick=()=>{tab=L<PERIODEN?'markt':'link';leitung();scrollTo(0,0)};
}
function tSpiel(){
 $('#m').innerHTML=`<h1>Spiel verwalten</h1><p>Der Spielstand liegt nur auf diesem Gerät in diesem Browser. Speichere nach jeder Stunde eine Sicherung. ${gesichert()?'Dieser Stand ist gesichert.':'<b>Der aktuelle Stand ist noch nicht gesichert.</b>'}</p>${IPAD&&!navigator.standalone?'<p>Safari kann den Spielstand löschen, wenn du die Seite länger als eine Woche nicht öffnest. Mit der Sicherung holst du ihn zurück.</p>':''}<div class="reihe"><button class="haupt" id="si">Sicherung speichern</button><button id="csv" ${S.res.length?'':'disabled'}>Ergebnisse für Excel</button></div><label for="auf" style="max-width:420px">Sicherung laden<input type="file" id="auf" accept=".json,application/json"></label>
 <h3>Auswertung zurücknehmen</h3><p>Setzt das Spiel auf den Stand vor der letzten Auswertung. Die Entscheidungen bleiben erhalten.</p><button id="zu" ${S.res.length?'':'disabled'}>Letzte Auswertung zurücknehmen</button>${NETZ?`<h3>Übertragung</h3><label class="hak" for="auto"><input type="checkbox" id="auto" ${S.netz?'checked':''}><span>Automatisch übertragen<small>Entscheidungen kommen zu dir, Auswertungen gehen zurück an die Teams, beides verschlüsselt über den Internetdienst ntfy.sh. Ohne Haken gebt ihr Codes weiter. Nach dem Umschalten müssen alle Teams ihren QR-Code neu scannen.</small></span></label>`:''}<h3>Neues Spiel</h3><p>Löscht das laufende Spiel auf diesem Gerät.</p><button id="neu">Neues Spiel beginnen</button>`;
 $('#si').onclick=sicherung;$('#auf').onchange=laden;
 $('#csv').onclick=()=>{const f=[['Periode','Team','Preis','Werbung','Produktion geplant','Absatz geplant','Aufträge','Verkauft','Umsatz','Aufwand','Gewinn','Bank','Eigenkapital']];S.res.forEach((R,j)=>R.forEach((r,i)=>{const d=S.ents[j][i];f.push([j+1,'"'+(/^[=+\-@]/.test(S.names[i])?"'":'')+S.names[i].replace(/"/g,'""')+'"',...[d.preis,d.werb,d.prod,d.abs,r.auftraege,r.menge,r.umsatz,r.aufwand,r.gewinn,r.bank,r.ek].map(x=>String(Math.round(x*100)/100).replace('.',','))])}));herunter('hoodie-werkstatt-ergebnisse.csv','\ufeff'+f.map(z=>z.join(';')).join('\r\n'),'text/csv')};
 $('#zu').onclick=()=>{if(!confirm('Letzte Auswertung zurücknehmen? Marktdaten und Entscheidungen der danach begonnenen Periode gehen verloren.'))return;S.res.pop();S.periode=S.res.length+1;S.params.length=S.news.length=S.ents.length=S.periode;S.ents[S.periode-1]={...S.ents[S.periode-1]};sichern();netzAn();tab='ents';leitung()};
 if(NETZ)$('#auto').onchange=e=>{S.netz=e.target.checked?neuesNetz(S.names.length):null;sichern();netzAn();melde('Gespeichert. Zeige den Teams jetzt die QR-Codes neu.')};
 $('#neu').onclick=()=>{if(confirm('Laufendes Spiel wirklich löschen?')){localStorage.removeItem(KEY);S=null;startseite()}};
}

/* ---------- Team ---------- */
let T,tt,sendeNr=0;
/* Auswertungen der Spielleitung empfangen. Bekannte aeltere Nachrichten zaehlen nur, wenn sie eine spaetere Periode bringen */
function teamNetz(){if(!T.g)return netzEnde();const g=T.g,M='hoodie-post-'+g.slice(0,12),bekannt=!!lade(M);
 hoere([g],'post',()=>lade(M),(_,x,id,alt)=>{speicher(M,id);if(!x||!T||T.g!==g)return;let n=null;try{n=linkEin(x)}catch(e){}
  if(!n||n.id!==T.id||n.team!==T.team||n.g!==g||alt&&!bekannt&&n.periode<=T.periode||'#t='+x===location.hash)return;
  const weiter=n.periode!==T.periode;sendeNr++;history.replaceState(null,'',basis()+'#t='+x);T=n;if(weiter)tt=null;team();
  if(weiter)scrollTo(0,0);melde(weiter?(T.res.length?`Periode ${T.res.length} ist ausgewertet.`:'Das Spiel wurde zurückgesetzt.'):'Die Spielleitung hat die Marktdaten geändert.')},()=>{})}
function team(){
 const ende=T.periode>PERIODEN,L=T.res.length;if(!tt)tt=L?'erg':'ent';if(ende&&tt==='ent')tt='erg';
 app.innerHTML=`<header class="top"><div class="in"><b class="marke"><img src="${LOGO}" alt="KSM">${esc(T.names[T.team])}</b><span>${ende?'Spiel beendet':`Periode ${T.periode} von ${PERIODEN}`}</span><nav>${[['erg',L?`Ergebnis Periode ${L}`:'',!L],['ent','Entscheidung',ende],['verlauf','Verlauf',!L],['regeln','Spielregeln']].filter(x=>!x[2]).map(([k,n])=>`<button data-t="${k}" aria-current="${tt===k}">${n}</button>`).join('')}</nav></div></header><main class="wrap" id="m"></main>`;
 document.querySelectorAll('nav button').forEach(b=>b.onclick=()=>{tt=b.dataset.t;team();scrollTo(0,0)});
 ({erg:kErg,ent:kEnt,verlauf:kVerlauf,regeln:kRegeln})[tt]();
}
function markt(){
 const M=T.markt,ges=M.reduce((s,x)=>s+x.menge,0),mp=M.reduce((s,x)=>s+x.preis,0)/M.length,ab=M[T.team].preis-mp,v=T.vorabsatz,plus=x=>x>0?'+':'';
 const abst=Math.abs(ab)<.005?'genau im Durchschnitt':`${eur(Math.abs(ab),2)} ${ab>0?'darüber':'darunter'} (${plus(ab)}${zahl(ab/mp*100,1)} %)`;
 return `<table><tr><th>Team</th><th>Preis</th><th>Verkauft</th><th>Marktanteil</th></tr>${M.map((x,i)=>`<tr class="${i===T.team?'ich':''}"><td>${esc(T.names[i])}</td><td>${eur(x.preis,2)}</td><td>${zahl(x.menge)}</td><td>${zahl(ges?x.menge/ges*100:0,1)} %</td></tr>`).join('')}</table>
 <table style="margin-top:14px">${zeile('Durchschnittspreis aller Teams',eur(mp,2))}${zeile('Euer Preis',abst)}${zeile('Gesamtabsatz aller Teams',stk(ges))}${v===null?'':zeile('Veränderung zur Vorperiode',v?`${plus(ges-v)}${zahl(ges-v)} (${plus(ges-v)}${zahl((ges-v)/v*100,1)} %)`:plus(ges-v)+zahl(ges-v))}</table>`}
function kErg(){
 const L=T.res.length,r=T.res[L-1],d=T.ents[L-1],p=T.params[L-1],plan=rechne(p,d,Math.min(d.abs,kapazitaet(p,d)),L>1?T.res[L-2]:START),pl=(a,b)=>zahl(b-a);
 const h=[];if(r.offen>0)h.push(`${stk(r.offen)} konntet ihr nicht fertigen. Diese Kunden sind weg, und euer Ruf leidet in der nächsten Periode.`);
 if(r.leer>0)h.push(`Für ${stk(d.prod-r.menge)} war Personal eingeplant, aber kein Auftrag da: ${eur(r.leer)} Leerlauflöhne.`);
 if(r.ueber>0)h.push(`Überstunden haben ${eur(r.ueber)} gekostet.`);if(r.express>0)h.push(`Nachbestelltes Material kam per Express: ${eur(r.express)} Zuschlag.`);if(r.minder>0)h.push(`Ihr habt weniger abgenommen als mit dem Lieferanten vereinbart: ${eur(r.minder)} Gebühr.`);
 if(r.bank<0)h.push('Euer Konto ist überzogen. In der nächsten Periode kommen Kontokorrentzinsen dazu.');if(r.ek<0)h.push('Euer Eigenkapital ist aufgebraucht, der Betrieb ist überschuldet.');
 $('#m').innerHTML=`<div class="zwei"><div><p class="mut" style="margin:0">${r.gewinn<0?'Verlust':'Gewinn vor Steuern'} in Periode ${L}</p><div class="gross">${eur(r.gewinn)}</div><p style="margin-top:14px">${zahl(r.menge)} Hoodies verkauft, geplant waren ${zahl(d.abs)}.</p></div><div>${h.length?h.map(x=>`<p>${x}</p>`).join(''):'<p>Plan und Aufträge passen genau zusammen. Es sind keine Zusatzkosten entstanden.</p>'}</div></div>
 ${T.periode<=PERIODEN?'<div class="reihe"><button class="haupt" id="w">Weiter zur Entscheidung</button></div>':''}
 <h2 style="margin-top:1.4em">Gesamtgewinn aller Teams</h2>${rangliste(T.names,T.markt.map(x=>x.ek),T.team)}
 <div class="zwei"><div><h3>Plan und Ist</h3><table><tr><th></th><th>Plan</th><th>Ist</th><th>Abweichung</th></tr>${[['Absatz (Stück)',plan.menge,r.menge],['Umsatz (€)',plan.umsatz,r.umsatz],['Aufwand (€)',plan.aufwand,r.aufwand],['Gewinn (€)',plan.gewinn,r.gewinn]].map(z=>`<tr><td>${z[0]}</td><td>${zahl(z[1])}</td><td>${zahl(z[2])}</td><td>${pl(z[1],z[2])}</td></tr>`).join('')}</table></div>
 <div><h3>Markt</h3>${markt()}</div></div>
 <div class="zwei"><div><h3>Gewinn- und Verlustrechnung</h3>${guv(r)}</div><div><h3>Liquidität</h3>${liqui(r)}</div></div><h3>Bilanz am Ende der Periode</h3>${bilanz(r)}`;
 if($('#w'))$('#w').onclick=()=>{tt='ent';team();scrollTo(0,0)};
}
function kEnt(){
 const p=T.params[T.periode-1],L=T.res.length,vor=L?T.res[L-1]:START,K=`hoodie-team-${T.id}-${T.team}-${T.periode}`,st=lade(K)||{d:{},ab:false};
 const F=[['preis','Verkaufspreis je Hoodie',`${LIM.preis[0]} bis ${LIM.preis[1]} €`,'€'],['werb','Werbung','In Schritten von 100 €, höchstens 50.000 €','€'],['abs','Geplante Absatzmenge','So viel Material reserviert ihr beim Lieferanten','Stk.'],['prod','Geplante Produktionsmenge',`So viel Personal plant ihr ein, höchstens ${zahl(p.kap)} Stück`,'Stk.']];
 const pr=L&&T.params[L-1],neu=pr?PUB.filter(k=>k!=='vol'&&pr[k]!==p[k]):[];
 const nam={ref:'Üblicher Marktpreis',mat:'Material je Hoodie',lohn:'Fertigungslohn je Hoodie',fix:'Miete, Verwaltung, Vertrieb',ueb:'Mögliche Überstunden (%)',zus:'Überstundenzuschlag (%)',kap:'Maschinenkapazität',exp:'Expresszuschlag (%)',abn:'Mindermengengebühr',ziel:'Kunden mit Zahlungsziel (%)',dar:'Darlehenszins (%)',kk:'Kontokorrentzins (%)'};
 const kopf=`<div class="news">${T.news?`<p><b>${esc(T.news)}</b></p>`:''}<p>Marktforschung: rund ${zahl(p.vol)} Aufträge je Team, wenn der Marktpreis im Schnitt bei ${eur(p.ref)} liegt.</p>${neu.length?`<p>Geändert: ${neu.map(k=>`${nam[k]} ${zahl(pr[k],pr[k]%1?2:0)} → ${zahl(p[k],p[k]%1?2:0)}`).join(', ')}</p>`:''}</div>`;
 if(st.ab){const c=codeAus(T.id,T.team,T.periode,st.d);
  const werte=`<table>${F.map(f=>zeile(f[1],f[0]==='preis'?eur(st.d.preis,2):f[3]==='€'?eur(st.d[f[0]]):stk(st.d[f[0]]))).join('')}</table>`,auto=T.g&&NETZ,per=T.periode;
  const zeig=()=>{const x=auto&&st.netz;$('#m').innerHTML=auto?`<h1 role="status">${x==='da'?'Eure Entscheidung ist gesendet':x==='fehl'?'Das Senden hat nicht geklappt':'Eure Entscheidung wird gesendet'}</h1>${x==='da'?`<p>Um ${esc(st.um)} Uhr übertragen. Lasst die Seite offen. Die Auswertung erscheint hier von selbst.</p>`:x==='fehl'?'<p>Prüft das WLAN und versucht es noch einmal. Klappt es nicht, gebt den Code bei der Spielleitung ab.</p>':'<p>Lasst die Seite kurz geöffnet.</p>'}${werte}<div class="reihe">${x==='fehl'?'<button class="haupt" id="noch">Noch einmal senden</button>':''}<button id="ae">Entscheidung ändern</button></div>${x==='fehl'?`<h3>Ersatzcode für die Spielleitung</h3><div class="code">${c}</div><button id="ko">Code kopieren</button>`:''}`
   :`<h1>Gebt diesen Code bei der Spielleitung ab</h1><div class="code">${c}</div><div class="zwei">${werte}<div class="qr klein">${qr(basis()+'#a='+c)}</div></div><div class="reihe"><button id="ae">Entscheidung ändern</button><button id="ko">Code kopieren</button></div>`;
   $('#ae').onclick=()=>{sendeNr++;st.ab=false;st.netz=null;speicher(K,st);kEnt()};if($('#ko'))$('#ko').onclick=()=>kopiere(c);if($('#noch'))$('#noch').onclick=los};
  const los=async()=>{const nr=++sendeNr;st.netz='los';zeig();const ok=await sende(T.g,c).catch(()=>false);if(nr!==sendeNr)return;st.netz=ok?'da':'fehl';st.um=new Date().toLocaleTimeString('de-DE',{hour:'2-digit',minute:'2-digit'});speicher(K,st);if(tt==='ent'&&T.periode===per)zeig()};
  if(auto&&!['da','fehl'].includes(st.netz))los();else zeig();return}
 $('#m').innerHTML=`<h1>Eure Entscheidung für Periode ${T.periode}</h1>${kopf}<div class="zwei"><form id="f" novalidate>${F.map(([k,n,h,e])=>`<div class="feld"><label for="e-${k}">${n}<small>${h}</small></label><div class="ein"><input id="e-${k}" data-e="${k}" type="number" step="any" inputmode="decimal" value="${st.d[k]??''}"><span>${e}</span></div></div>`).join('')}<div id="hin" aria-live="polite"></div><div class="reihe"><button class="haupt">Entscheidung festlegen</button></div></form><div><h3 style="margin-top:0">Plankalkulation</h3><div id="plan"></div></div></div>
 <h3>Kostensätze in Periode ${T.periode}</h3><table>${zeile('Material je Hoodie',eur(p.mat,2))}${zeile('Fertigungslohn je Hoodie',eur(p.lohn,2))}${zeile('Überstundenlohn je Hoodie',eur(p.lohn*(1+p.zus/100),2))}${zeile('Miete, Verwaltung, Vertrieb',eur(p.fix))}${zeile('Abschreibungen',eur(AFA))}${zeile('Expresszuschlag je Hoodie über Absatzplan',eur(p.mat*p.exp/100,2))}${zeile('Gebühr je Hoodie unter Absatzplan',eur(p.abn,2))}</table>`;
 const lesen=()=>{const d={};let ok=true;document.querySelectorAll('[data-e]').forEach(e=>{const v=lies(e),k=e.dataset.e;if(isNaN(v)){ok=false;return}d[k]=v});return[d,ok]};
 const zeige=()=>{const[d,ok]=lesen();st.d=d;speicher(K,st);
  if(!ok){$('#plan').innerHTML='<p class="mut">Tragt alle vier Werte ein. Dann seht ihr hier, welcher Gewinn herauskommt, wenn euer Plan aufgeht.</p>';$('#hin').innerHTML='';return}
  const kap=kapazitaet(p,d),r=rechne(p,d,Math.min(d.abs,kap),vor),db=d.preis-p.mat-p.lohn,fixk=p.fix+AFA+r.zins+d.werb,be=db>0?Math.ceil(fixk/db):null,H=[];
  if(db<=0)H.push('Der Preis deckt nicht einmal Material und Lohn. Mit jedem Hoodie macht ihr Verlust.');
  if(d.abs>kap)H.push(`Mit diesem Produktionsplan schafft ihr samt Überstunden höchstens ${stk(kap)}. Ihr wollt aber ${stk(d.abs)} verkaufen.`);else if(d.abs>d.prod)H.push(`${stk(d.abs-d.prod)} müssten in Überstunden entstehen.`);
  if(d.prod>d.abs)H.push(`Ihr plant Personal für ${stk(d.prod-d.abs)} mehr ein, als ihr verkaufen wollt. Auf Vorrat wird nicht gefertigt.`);
  $('#hin').innerHTML=H.map(h=>`<p class="warn">${h}</p>`).join('');
  $('#plan').innerHTML=`<table>${zeile('Deckungsbeitrag je Hoodie',eur(db,2))}${zeile('Gewinnschwelle',be?stk(be):'nicht erreichbar')}${zeile('Planumsatz',eur(r.umsatz))}${zeile('Material',eur(-r.material-r.express-r.minder))}${zeile('Löhne und Überstunden',eur(-r.lohn-r.ueber))}${zeile('Werbung',eur(-r.werbung))}${zeile('Fixkosten, Abschreibung, Zinsen',eur(-r.fix-r.afa-r.zins))}${zeile(r.gewinn<0?'Planverlust':'Plangewinn',eur(r.gewinn),'sum')}</table><p class="hint">Bankbestand am Ende laut Plan: ${eur(r.bank)}. Ob die Aufträge wirklich kommen, entscheidet der Markt.</p>`};
 zeige();$('#f').oninput=zeige;
 $('#f').onsubmit=e=>{e.preventDefault();const[d,ok]=lesen();if(!ok)return melde('Bitte alle vier Werte eintragen.');
  d.preis=Math.round(d.preis*10)/10;d.werb=Math.round(d.werb/100)*100;d.prod=Math.round(d.prod);d.abs=Math.round(d.abs);
  if(!gueltig(d,p))return melde('Mindestens ein Wert liegt außerhalb des erlaubten Bereichs.');st.d=d;st.ab=true;st.netz=null;speicher(K,st);kEnt();scrollTo(0,0)};
}
function kVerlauf(){
 $('#m').innerHTML=`<h1>Verlauf von ${esc(T.names[T.team])}</h1><h3>Gesamtgewinn in €</h3>${linie([0,...T.res.map(r=>r.ek-START.ek)],'Gesamtgewinn je Periode')}<div class="scroll"><table><tr><th>Periode</th><th>Preis</th><th>Werbung</th><th>Absatz geplant</th><th>Aufträge</th><th>Verkauft</th><th>Gewinn</th><th>Bank</th></tr>${T.res.map((r,i)=>`<tr><td>${i+1}</td><td>${eur(T.ents[i].preis,2)}</td><td>${eur(T.ents[i].werb)}</td><td>${zahl(T.ents[i].abs)}</td><td>${zahl(r.auftraege)}</td><td>${zahl(r.menge)}</td><td>${eur(r.gewinn)}</td><td>${eur(r.bank)}</td></tr>`).join('')}</table></div>`;
}
function kRegeln(){const p=T.params.at(-1);
 $('#m').innerHTML=`<div class="zwei"><div><h1>So funktioniert euer Betrieb</h1><p>Ihr bedruckt Hoodies nach Kundenwunsch. Gefertigt wird erst, wenn ein Auftrag da ist. Deshalb gibt es kein Lager mit fertiger Ware. Ziel ist der höchste Gesamtgewinn nach ${PERIODEN} Perioden.</p>
 <h3>Preis und Werbung bestimmen die Aufträge</h3><p>Wie viele Kunden bei euch bestellen, hängt von eurem Preis, eurer Werbung und den anderen Teams ab. Werbung wirkt zum Teil noch in der nächsten Periode. Sehr hohe Preise zahlt fast niemand.</p>
 <h3>Die geplante Absatzmenge reserviert Material</h3><p>Verkauft ihr mehr, kommt das fehlende Material per Express und kostet ${zahl(p.exp)} % Zuschlag. Verkauft ihr weniger, verlangt der Lieferant ${eur(p.abn,2)} je fehlendem Stück.</p>
 <h3>Die geplante Produktionsmenge bindet Personal</h3><p>Die Löhne für diese Menge zahlt ihr immer, auch ohne Aufträge. Darüber hinaus sind bis zu ${zahl(p.ueb)} % Überstunden möglich, mit ${zahl(p.zus)} % Lohnzuschlag. Mehr als ${zahl(p.kap)} Stück schaffen die Maschinen nicht.</p>
 <h3>Abgewiesene Kunden schaden doppelt</h3><p>Sie bestellen oft bei anderen Teams, und euer Ruf leidet in der nächsten Periode.</p></div>
 <div><h3 style="margin-top:0">Startbilanz</h3>${bilanz({...START})}<h3>Gewinn ist nicht gleich Geld</h3><p>${zahl(p.ziel)} % eures Umsatzes zahlen die Kunden erst in der nächsten Periode. Für das Darlehen zahlt ihr ${zahl(p.dar,1)} % Zinsen je Periode. Ist euer Konto überzogen, fallen in der Folgeperiode ${zahl(p.kk,1)} % Zinsen an.</p></div></div>`;
}

/* ---------- Einstieg ---------- */
function weg(){
 const h=location.hash;
 if(h.startsWith('#a=')){const[ok,t]=S?annahme(h.slice(3)):[false,'Auf diesem Gerät läuft keine Spielleitung. Bitte den Code am Gerät der Spielleitung eingeben.'];history.replaceState(null,'',basis());
  if(S){netzAn();tab=S.periode>PERIODEN?'erg':'ents';leitung();melde(t)}else app.innerHTML=`<main class="wrap"><h1>Code nicht übernommen</h1><p>${t}</p></main>`;return}
 if(h.startsWith('#t=')){let x=null;try{x=linkEin(h.slice(3))}catch(e){}
  if(x){sendeNr++;wach(false);T=x;tt=null;team();teamNetz()}else app.innerHTML='<main class="wrap"><h1>Der Link ist unvollständig</h1><p>Bitte den QR-Code noch einmal scannen.</p></main>';return}
 if(S){netzAn();leitung()}else startseite();
}
addEventListener('hashchange',()=>{if(location.hash)weg()});
addEventListener('storage',e=>{if(e.key===KEY&&!T){const v=S&&JSON.stringify([S.id,S.netz&&S.netz.g]);const alt=JSON.stringify(S&&{...S,netz:0});S=lade(KEY);if(!S)return startseite();if(!NETZ)S.netz=null;if(v!==JSON.stringify([S.id,S.netz&&S.netz.g]))netzAn();if(alt!==JSON.stringify({...S,netz:0}))leitung()}});
/* nach Sperrbildschirm oder App-Wechsel trennt iPadOS die Verbindung: sofort neu aufbauen */
const wieder=()=>{if(document.hidden)return;if(T)teamNetz();else if(S){netzAn();if(wachSoll)wach(true)}};
document.addEventListener('visibilitychange',wieder);addEventListener('online',wieder);addEventListener('pageshow',e=>{if(e.persisted)wieder()});
/* Zeichnung bleibt stehen, bis die 3D-Ansicht wirklich laeuft */
addEventListener('message',e=>{const b=$('#bild');if(e.data==='hoodie-bereit'&&b&&e.source===b.querySelector('iframe').contentWindow)b.classList.add('da')});
weg();


(function(){
"use strict";
const root=document.documentElement,nav=document.querySelector(".layout>aside nav"),bottom=document.getElementById("fkkBottom"),quick=document.getElementById("fkkQuickGrid"),menu=document.getElementById("fkkMenuToggle"),close=document.getElementById("fkkMenuClose"),shade=document.getElementById("fkkMenuShade"),login=document.getElementById("loginGate"),activate=document.getElementById("activateGate");
let promptEvent=null;
function setMenu(on){root.classList.toggle("fkk-menu-open",on);menu.setAttribute("aria-expanded",String(on));if(on)close.focus();else if(document.activeElement===close||nav.contains(document.activeElement))menu.focus();}
function source(id){return Array.from(nav.querySelectorAll("button[data-page]")).find(b=>b.dataset.page===id);}
function visible(b){return b&&!b.classList.contains("hidden")&&!b.hidden;}
function visit(id){const b=source(id);if(visible(b)){b.click();setMenu(false);}}
function sync(){
 const locked=!login.classList.contains("hidden")||!activate.classList.contains("hidden");
 bottom.hidden=locked;if(locked)setMenu(false);
 const active=nav.querySelector("button.active");
 bottom.querySelectorAll("[data-app-page]").forEach(b=>{const original=source(b.dataset.appPage);b.classList.toggle("hidden",!visible(original));b.classList.toggle("active",!!active&&active.dataset.page===b.dataset.appPage);if(active&&active.dataset.page===b.dataset.appPage)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current");});
 menu.classList.toggle("active",!!active&&!["dashboard","members","activity"].includes(active.dataset.page));
 const links=Array.from(nav.querySelectorAll("button[data-page]")).filter(b=>visible(b)&&b.dataset.page!=="dashboard");
 const signature=links.map(b=>b.dataset.page+"|"+b.textContent).join(";");
 if(quick.dataset.signature!==signature){quick.dataset.signature=signature;quick.replaceChildren();links.forEach(b=>{const item=document.createElement("button");item.type="button";const text=b.textContent.trim(),split=text.indexOf(" ");const icon=document.createElement("span"),label=document.createElement("span");icon.className="fkk-symbol";icon.textContent=split>0?text.slice(0,split):"•";label.className="fkk-label";label.textContent=split>0?text.slice(split+1):text;item.append(icon,label);item.addEventListener("click",()=>visit(b.dataset.page));quick.append(item);});}
}
bottom.querySelectorAll("[data-app-page]").forEach(b=>b.addEventListener("click",()=>visit(b.dataset.appPage)));
menu.addEventListener("click",()=>setMenu(!root.classList.contains("fkk-menu-open")));close.addEventListener("click",()=>setMenu(false));shade.addEventListener("click",()=>setMenu(false));nav.addEventListener("click",e=>{if(e.target.closest("button[data-page]"))setMenu(false);});
document.addEventListener("keydown",e=>{if(e.key==="Escape"&&root.classList.contains("fkk-menu-open"))setMenu(false);});
const observer=new MutationObserver(sync);observer.observe(nav,{subtree:true,attributes:true,attributeFilter:["class","hidden"],childList:true});[login,activate].forEach(el=>observer.observe(el,{attributes:true,attributeFilter:["class"]}));sync();
const install=document.getElementById("fkkInstall"),help=document.getElementById("fkkInstallHelp");
function installed(){return matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;}
function installState(){install.hidden=installed();if(installed())help.hidden=true;}
window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();promptEvent=e;installState();});
window.addEventListener("appinstalled",()=>{promptEvent=null;installState();});
install.addEventListener("click",async()=>{if(promptEvent){const event=promptEvent;promptEvent=null;try{await event.prompt();await event.userChoice;installState();return;}catch(e){}}
 const ios=/iPad|iPhone|iPod/.test(navigator.userAgent)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
 help.textContent=ios?"iPhone/iPad: In Safari auf Teilen tippen, Zum Home-Bildschirm wählen und Hinzufügen bestätigen.":"Android: In Chrome das Drei-Punkte-Menü öffnen und App installieren bzw. Zum Startbildschirm hinzufügen wählen. Am Computer kann das Installationssymbol in der Adressleiste erscheinen.";help.hidden=!help.hidden;});
installState();
const net=document.getElementById("fkkNetwork");function connection(){net.classList.toggle("hidden",navigator.onLine);}window.addEventListener("online",connection);window.addEventListener("offline",connection);connection();
if("serviceWorker" in navigator)navigator.serviceWorker.register("/vorstand2/sw.js",{scope:"/vorstand2/"}).catch(e=>console.warn("FKK PWA:",e));
})();

/* App 1.1 table enhancer. Keeps live DOM nodes and original event handlers. */
(function(){
"use strict";
const main=document.querySelector(".layout>main");
if(!main)return;
const boxes=new WeakMap();
function refresh(box){
 const sc=box.sc,overflow=sc.scrollWidth-sc.clientWidth;
 box.hint.hidden=overflow<=2||sc.clientWidth===0;
 if(overflow>2&&sc.clientWidth>0){const width=Math.min(66,Math.max(8,66*sc.clientWidth/sc.scrollWidth));box.thumb.style.width=width+"px";box.thumb.style.transform="translateX("+Math.max(0,Math.min(66-width,(66-width)*sc.scrollLeft/overflow))+"px)";}
}
const ro="ResizeObserver" in window?new ResizeObserver(entries=>entries.forEach(e=>{const box=boxes.get(e.target);if(box)refresh(box);})):null;
function enhance(table){
 if(table.closest(".rights-desktop")||table.classList.contains("fkk-app-table"))return;
 const parent=table.parentElement;if(!parent)return;
 const count=table.tHead?.rows[0]?.cells.length||table.rows[0]?.cells.length||4;
 table.classList.add("fkk-app-table");
 table.style.setProperty("--fkk-table-width",Math.max(400,count*105)+"px");
 if(table.closest("#members,#salescash,#memberQuickEdit,#ceremonies"))table.classList.add("fkk-table-pinned");
 if(parent.matches(".tablewrap,#cashProducts,#cashArticleReport"))parent.classList.add("fkk-table-host");
 const shell=document.createElement("div"),hint=document.createElement("div"),sc=document.createElement("div");
 shell.className="fkk-table-shell";hint.className="fkk-table-hint";hint.hidden=true;
 hint.innerHTML='<span>↔ Seitlich wischen für weitere Spalten</span><span class="fkk-table-track" aria-hidden="true"><span class="fkk-table-thumb"></span></span>';
 sc.className="fkk-table-scroll";sc.tabIndex=0;sc.setAttribute("role","region");sc.setAttribute("aria-label","Horizontal scrollbare Tabelle");
 parent.insertBefore(shell,table);shell.append(hint,sc);sc.append(table);
 const box={sc,hint,thumb:hint.querySelector(".fkk-table-thumb")};boxes.set(sc,box);boxes.set(table,box);
 sc.addEventListener("scroll",()=>refresh(box),{passive:true});if(ro){ro.observe(sc);ro.observe(table);}refresh(box);
}
let queued=false;
function scan(){queued=false;main.querySelectorAll("table").forEach(enhance);main.querySelectorAll(".fkk-table-scroll").forEach(sc=>{const box=boxes.get(sc);if(box)refresh(box);});}
function queue(){if(!queued){queued=true;requestAnimationFrame(scan);}}
new MutationObserver(queue).observe(main,{childList:true,subtree:true,attributes:true,attributeFilter:["class"]});
window.addEventListener("resize",queue);scan();
const cash=document.getElementById("salescash");
let wasActive=false;
if(cash)new MutationObserver(()=>{const active=cash.classList.contains("active");if(active&&!wasActive&&typeof cashLoad==="function"){const button=document.querySelector('nav button[data-page="salescash"]');if(button&&!button.classList.contains("hidden")&&document.getElementById("loginGate").classList.contains("hidden"))cashLoad();}wasActive=active;}).observe(cash,{attributes:true,attributeFilter:["class"]});
})();

/* App 1.3 communication tabs, search and counters. All existing sending handlers stay intact. */
(function(){
"use strict";
const root=document.getElementById("communication");if(!root)return;
const tabs=Array.from(root.querySelectorAll("[data-com-tab]"));
function show(channel,focus){
 tabs.forEach(t=>{const on=t.dataset.comTab===channel;t.setAttribute("aria-selected",String(on));t.tabIndex=on?0:-1;if(on&&focus)t.focus();});
 root.querySelectorAll("[data-com-panel]").forEach(p=>p.hidden=p.dataset.comPanel!==channel);
}
tabs.forEach((t,i)=>{t.addEventListener("click",()=>show(t.dataset.comTab,false));t.addEventListener("keydown",e=>{let idx;if(e.key==="ArrowRight")idx=(i+1)%tabs.length;else if(e.key==="ArrowLeft")idx=(i+tabs.length-1)%tabs.length;else if(e.key==="Home")idx=0;else if(e.key==="End")idx=tabs.length-1;else return;e.preventDefault();show(tabs[idx].dataset.comTab,true);});});
const target=document.getElementById("mailTarget");
const targets=Array.from(root.querySelectorAll("[data-com-target]"));
function syncTarget(){targets.forEach(b=>b.setAttribute("aria-pressed",String(b.dataset.comTarget===target.value)));}
targets.forEach(b=>b.addEventListener("click",()=>{target.value=b.dataset.comTarget;target.dispatchEvent(new Event("change",{bubbles:true}));}));
target.addEventListener("change",syncTarget);syncTarget();
function counter(field,id,max){const el=document.getElementById(field),out=document.getElementById(id);const sync=()=>{const value=el.value.length+" / "+max;if(out.textContent!==value)out.textContent=value;};el.addEventListener("input",sync);sync();return sync;}
const emailCount=counter("mailMessage","comEmailCount",5000),waCount=counter("whatsappMessage","comWhatsappCount",4000);
new MutationObserver(emailCount).observe(document.getElementById("mailResult"),{childList:true,subtree:true,characterData:true});
function addSearch(selectId){
 const select=document.getElementById(selectId),box=document.createElement("div"),input=document.createElement("input"),results=document.createElement("div");
 box.className="com-member-search";input.type="search";input.placeholder="Mitglied nach Namen suchen …";input.setAttribute("aria-label","Mitglied nach Namen suchen");input.autocomplete="off";results.className="com-member-matches";results.hidden=true;box.append(input,results);select.parentNode.insertBefore(box,select);
 const normalize=v=>String(v).toLocaleLowerCase("de-DE").normalize("NFD").replace(/[\u0300-\u036f]/g,"");
 function search(){
  const q=normalize(input.value.trim());results.replaceChildren();results.hidden=!q;if(!q)return;
  const words=q.split(/\s+/),matches=Array.from(select.options).filter(o=>o.value&&words.every(w=>normalize(o.textContent).includes(w)));
  matches.slice(0,8).forEach(o=>{const b=document.createElement("button");b.type="button";b.textContent=o.textContent;b.addEventListener("click",()=>{select.value=o.value;select.dispatchEvent(new Event("change",{bubbles:true}));input.value="";search();select.focus();});results.append(b);});
  if(!matches.length||matches.length>8){const tip=document.createElement("small");tip.textContent=matches.length?"Weitere Treffer – Suche präzisieren.":"Kein passendes Mitglied gefunden.";results.append(tip);}
 }
 input.addEventListener("input",search);input.addEventListener("keydown",e=>{if(e.key==="Escape"){input.value="";search();}});
 new MutationObserver(()=>{if(input.value)search();}).observe(select,{childList:true,subtree:true});
}
["mailSingle","whatsappMember","smsMember"].forEach(addSearch);
})();

/* 1.4 document library controls */
(function(){
"use strict";
const el=id=>document.getElementById(id),root=el("documents");if(!root)return;
function view(cards){el("docTableView").hidden=cards;el("docCardView").hidden=!cards;el("docViewTable").setAttribute("aria-pressed",String(!cards));el("docViewCards").setAttribute("aria-pressed",String(cards));}
el("docViewTable").addEventListener("click",()=>view(false));el("docViewCards").addEventListener("click",()=>view(true));
["docFilterCategory","docFilterType","docSort","docSearchAll"].forEach(id=>el(id).addEventListener("change",renderDocuments));
el("docHome").addEventListener("click",()=>{currentDocumentFolder=null;renderDocuments();fillDocumentSelectors();});
el("docRefresh").addEventListener("click",async()=>{const btn=el("docRefresh");btn.disabled=true;btn.textContent="Wird geladen …";try{await loadDocuments();}catch(e){el("docResultCount").textContent="Dokumente konnten nicht geladen werden.";}finally{btn.disabled=false;btn.textContent="↻ Aktualisieren";}});
el("docFile").addEventListener("change",()=>{const f=el("docFile").files[0];el("docFileName").textContent=f?f.name+" · "+formatBytes(f.size):"Vom Smartphone oder Computer";});
const panels=["documentUpload","docEditPanel","docMailPanel"];
panels.forEach(id=>{const p=el(id);let previous=!p.classList.contains("hidden");new MutationObserver(()=>{const on=!p.classList.contains("hidden");if(on&&!previous){panels.filter(x=>x!==id).forEach(x=>el(x).classList.add("hidden"));p.scrollIntoView({behavior:"smooth",block:"start"});}previous=on;}).observe(p,{attributes:true,attributeFilter:["class"]});});
new MutationObserver(()=>{if(!el("docFile").files.length)el("docFileName").textContent="Vom Smartphone oder Computer";}).observe(el("docUploadMessage"),{childList:true,subtree:true});
})();

/* 1.5 member profile */
function mpCan(a,edit=false){return portalRole==="admin"||!!(portalAccess?.[a]?.view&&(!edit||portalAccess?.[a]?.edit));}
function memberProfileCanEdit(){return mpCan("members",true);}
function mpName(m){return [m.first_name,m.last_name].filter(Boolean).join(" ");}
function mpField(k,v){return '<div class="mp-field"><span>'+esc(k)+'</span><strong>'+esc(v===null||v===undefined||v===""?"Nicht hinterlegt":v)+'</strong></div>';}
function mpGrid(a){return '<div class="mp-fields">'+a.join("")+'</div>';}
function mpCard(t,b){return '<section class="mp-card"><h3>'+esc(t)+'</h3>'+b+'</section>';}
function mpEntry(m){return m.entry_date?fmtDate(m.entry_date):m.entry_year||null;}
function mpDate(v){if(!v)return "Nicht hinterlegt";const d=new Date(v);return isNaN(d)?"Nicht hinterlegt":d.toLocaleString("de-DE",{timeZone:"Europe/Berlin"});}
function mpAge(v){if(!v)return null;const b=new Date(String(v).slice(0,10)+"T12:00:00"),n=new Date();if(isNaN(b))return null;const a=n.getFullYear()-b.getFullYear()-((n.getMonth()<b.getMonth()||(n.getMonth()===b.getMonth()&&n.getDate()<b.getDate()))?1:0);return a>=0?a+" Jahre":null;}
function mpTab(key,focus=false){const r=document.getElementById("memberDetail");r.querySelectorAll("[data-mp-tab]").forEach(t=>{const on=t.dataset.mpTab===key;t.setAttribute("aria-selected",String(on));t.tabIndex=on?0:-1;if(on&&focus)t.focus();});r.querySelectorAll("[data-mp-panel]").forEach(p=>p.hidden=p.dataset.mpPanel!==key);}
function mpDocs(m){
 if(!mpCan("documents"))return '<p class="mp-muted">Keine Leseberechtigung für Dokumente.</p>';
 const refs=new Set();(window.portalApplications||[]).filter(a=>Number(a.member_id)===Number(m.id)).forEach(a=>{if(a.application_no)refs.add(a.application_no);});
 const match=String(m.source||"").match(/\bFKK-\d{8}-[a-fA-F0-9]{6}\b/);if(match)refs.add(match[0]);
 const docs=(documentData.documents||[]).filter(d=>Array.from(refs).some(n=>String(d.original_filename||"").endsWith("_"+n+".pdf")));
 return docs.length?docs.map(d=>'<div class="mp-person"><div><strong>'+esc(d.title||d.original_filename)+'</strong><small>'+esc(d.original_filename)+'</small></div><button class="btn gray" type="button" onclick="openStoredDocument('+Number(d.id)+',false)">Öffnen</button></div>').join(""):'<p class="mp-muted">Kein eindeutig zugeordneter Aufnahmeantrag in den geladenen Dokumenten gefunden.</p>';
}
function mpPortal(m){if(portalRole!=="admin")return "Nur für Administratoren einsehbar";if(!Array.isArray(window.portalUserRows))return "Nicht geladen";const u=window.portalUserRows.find(x=>Number(x.member_id)===Number(m.id));return !u?"Kein zugeordneter Portal-Zugang":!u.active?"Deaktiviert":u.last_login_at?"Letzte Anmeldung: "+mpDate(u.last_login_at):u.password_set===true?"Aktiviert · noch nie angemeldet":"Noch nie angemeldet";}
function renderMemberProfile(m,spouse){
 const h=document.getElementById("memberProfileHead"),r=document.getElementById("memberDetail"),status=m.archived?"Archiviert":m.honorary_member?"Ehrenmitglied":m.current_status||"Ungeklärt",kind=m.archived?"archived":m.honorary_member?"honor":m.current_status==="Aktiv"?"active":"passive";
 const initials=[m.first_name,m.last_name].filter(Boolean).map(x=>Array.from(String(x))[0]).join("").toUpperCase();
 h.innerHTML='<div class="mp-hero"><div class="mp-avatar">'+esc(initials||"FKK")+'</div><div class="mp-identity"><small>PERSÖNLICHE MITGLIEDERAKTE</small><h1 id="memberProfileName">'+esc(mpName(m))+'</h1><div class="mp-tags"><span class="mp-status mp-'+kind+'">'+esc(status)+'</span>'+(m.honorary_member&&m.current_status?'<span class="mp-tag">'+esc(m.current_status)+'</span>':'')+(spouse?'<span class="mp-tag">💍 Ehepaar</span>':'')+'</div></div></div><div class="mp-stats">'+mpField("Mitgliedsnummer",m.member_no||"Nicht vergeben")+mpField("Mitglied seit",mpEntry(m))+mpField("Alter",mpAge(m.birth_date))+'</div>';
 const spouseCard=spouse?'<div class="mp-person"><div><strong>'+esc(mpName(spouse))+'</strong><small>'+esc(spouse.current_status||"Ungeklärt")+' · Eigenständiges Mitglied</small></div><button class="btn gray" type="button" onclick="openMember('+Number(spouse.id)+')">Akte öffnen ›</button></div>':'<p class="mp-muted">'+(m.spouse_member_id?"Verknüpfter Datensatz nicht verfügbar.":"Kein Ehepartner verknüpft.")+'</p>';
 const overview='<div class="mp-complete '+(m.data_complete?"mp-good":"mp-warning")+'"><strong>'+(m.data_complete?"✓ Stammdaten vollständig":"Angaben fehlen")+'</strong>'+(!m.data_complete?'<small>'+esc((m.missing_fields||[]).join(", ")||"Bitte Stammdaten prüfen.")+'</small>':'')+'</div>'+mpCard("Stammdaten",mpGrid([mpField("Vorname",m.first_name),mpField("Nachname",m.last_name),mpField("Geburtsdatum",m.birth_date?fmtDate(m.birth_date):null),mpField("Geschlecht",({male:"Männlich",female:"Weiblich",diverse:"Divers"})[m.gender]||"Keine Angabe"),mpField("Beantragter Status",m.requested_status),mpField("Nächstes Jubiläum",m.next_jubilee?m.next_jubilee.years+" Jahre · "+m.next_jubilee.year:"Nicht berechenbar")]))+(spouse?mpCard("Ehepartner",spouseCard):"");
 const contact=mpCard("Kontaktdaten",mpGrid([mpField("Straße / Hausnummer",m.street),mpField("PLZ / Ort",[m.postal_code,m.city].filter(Boolean).join(" ")),mpField("Telefon / Handy",m.phone),mpField("E-Mail-Adresse",m.email)]));
 const co=m.contribution||{};const finance=mpCard("Mitgliedsbeitrag",'<div class="mp-money">'+esc(co.annual_eur==null?"–":Number(co.annual_eur).toLocaleString("de-DE",{style:"currency",currency:"EUR"}))+' <small>/ Jahr</small></div><p class="mp-muted">'+esc(co.kind||"Nicht berechenbar")+'</p>'+mpGrid([mpField("Zahlungsart",m.payment_method),mpField("IBAN",m.has_iban?"✓ Sicher hinterlegt":"Nicht hinterlegt")])+(spouse?'<p class="mp-muted">Der gemeinsame aktive Ehepaarbeitrag gilt für den Haushalt.</p>':'')+'<p class="mp-muted">Berechneter Jahresbeitrag, kein Zahlungsnachweis.</p>');
 const family=mpCard("Ehepartner-Verknüpfung",spouseCard+(spouse?mpGrid([mpField("Geburtsdatum",spouse.birth_date?fmtDate(spouse.birth_date):null),mpField("Eintritt",mpEntry(spouse)),mpField("Telefon",spouse.phone),mpField("E-Mail",spouse.email)]):""));
 const b=(window.memberProfileBirthdays||[]).find(x=>Number(x.id)===Number(m.id)),today=b&&Number(b.days)===0;
 let actions="";if(mpCan("communication",true)&&!m.archived){if(m.email)actions+='<button class="btn" onclick="mpCommunicate(\'email\')">✉ E-Mail schreiben</button>';if(m.phone&&m.whatsapp_status!=="no")actions+='<button class="btn gray" onclick="mpCommunicate(\'whatsapp\')">💬 WhatsApp</button>';if(m.phone&&m.whatsapp_status==="no")actions+='<button class="btn gray" onclick="mpCommunicate(\'sms\')">▤ SMS</button>';if(today&&m.email&&!b.greeting_sent)actions+='<button class="btn gray" onclick="mpBirthday(this)">🎂 Geburtstagsgruß</button>';}
 const comm=mpCard("Kommunikation",mpGrid([mpField("E-Mail",m.email),mpField("Telefon",m.phone),mpField("WhatsApp-Status",({yes:"WhatsApp vorhanden",no:"Kein WhatsApp · SMS möglich"})[m.whatsapp_status]||"Nicht geklärt"),mpField("Geburtstagsmail",b?(b.greeting_sent?"Versendet":today?"Heute noch nicht versendet":"Noch nicht versendet"):"Kein aktueller Versandstatus verfügbar")])+'<div class="mp-quick">'+actions+'</div><div id="mpCommResult" role="status"></div>')+mpCard("Portal-Zugang",'<p>'+esc(mpPortal(m))+'</p>');
 const hist=mpCard("Datensatz-Historie",mpGrid([mpField("Erfasst am",mpDate(m.created_at)),mpField("Zuletzt geändert",mpDate(m.updated_at)),mpField("Herkunft",m.source),mpField("Archivierung",m.archived?m.archived_reason||"Archiviert":"Nicht archiviert")])+'<p class="mp-muted">Vorhandene Zeitstempel, kein vollständiger Änderungsverlauf.</p>');
 const tabs=[["overview","Übersicht",overview],["contact","Kontakt",contact],["finance","Beitrag",finance],["family","Familie",family],["docs","Dokumente",mpCard("Zugeordnete Unterlagen",mpDocs(m))],["communication","Kommunikation",comm],["history","Historie",hist]];
 r.innerHTML='<div class="mp-tabs" role="tablist" aria-label="Bereiche der Mitgliederakte">'+tabs.map(([k,l],i)=>'<button type="button" role="tab" id="mp-tab-'+k+'" aria-controls="mp-panel-'+k+'" aria-selected="'+(i===0)+'" tabindex="'+(i===0?0:-1)+'" data-mp-tab="'+k+'">'+l+'</button>').join("")+'</div>'+tabs.map(([k,l,v],i)=>'<div role="tabpanel" id="mp-panel-'+k+'" aria-labelledby="mp-tab-'+k+'" data-mp-panel="'+k+'"'+(i?' hidden':'')+'>'+v+'</div>').join("");
 const buttons=Array.from(r.querySelectorAll("[data-mp-tab]"));buttons.forEach((t,i)=>{t.addEventListener("click",()=>mpTab(t.dataset.mpTab));t.addEventListener("keydown",e=>{let n;if(e.key==="ArrowRight")n=(i+1)%buttons.length;else if(e.key==="ArrowLeft")n=(i+buttons.length-1)%buttons.length;else if(e.key==="Home")n=0;else if(e.key==="End")n=buttons.length-1;else return;e.preventDefault();mpTab(buttons[n].dataset.mpTab,true);});});
}
function mpCommunicate(channel){const m=(window.portalMembers||[]).find(x=>Number(x.id)===Number(selectedMemberId));if(!m||m.archived||!mpCan("communication",true))return;const el=id=>document.getElementById(id),nav=document.querySelector('nav button[data-page="communication"]');if(!nav||nav.classList.contains("hidden"))return;const f={email:["mailSingle",["mailSubject","mailMessage"]],whatsapp:["whatsappMember",["whatsappMessage"]],sms:["smsMember",["smsMessage"]]}[channel];if(!f)return;if(channel==="email"&&memberEmailSending)return alert("Ein E-Mail-Versand läuft gerade.");if(f[1].some(id=>el(id)?.value.trim())&&!confirm("Ein Entwurf ist vorhanden. Empfänger trotzdem ändern?"))return;if(channel==="email")refreshMailRecipients();else if(channel==="whatsapp")refreshWhatsAppMembers();else refreshSmsMembers();const sel=el(f[0]);if(!Array.from(sel.options).some(o=>Number(o.value)===Number(m.id)))return alert("Mitglied für diesen Kanal nicht verfügbar.");if(channel==="email"){el("mailTarget").value="single";el("mailTarget").dispatchEvent(new Event("change",{bubbles:true}));}sel.value=String(m.id);sel.dispatchEvent(new Event("change",{bubbles:true}));closeMember();nav.click();document.querySelector('[data-com-tab="'+channel+'"]')?.click();}
async function mpBirthday(button){const id=selectedMemberId;if(!id||!mpCan("communication",true)||!confirm("Offiziellen FKK-Geburtstagsgruß jetzt per E-Mail versenden?"))return;const out=document.getElementById("mpCommResult");button.disabled=true;out.textContent="Versand läuft …";try{const r=await api("/api/portal/members/"+id+"/birthday-email",{method:"POST"}),d=await r.json();out.textContent=d.message||d.error||"Versand abgeschlossen.";if(!r.ok)button.disabled=false;else if(mpCan("dashboard"))await loadDashboard();}catch(e){out.textContent="Versand nicht bestätigt.";button.disabled=false;}}
(function(){const m=document.getElementById("memberModal"),msg=document.getElementById("memberMessage");m.addEventListener("keydown",e=>{if(e.key==="Escape"&&!document.getElementById("memberSaveButton").disabled){e.preventDefault();closeMember();}});new MutationObserver(()=>{if(msg.textContent.trim()&&!m.classList.contains("hidden"))msg.scrollIntoView({block:"nearest",behavior:"smooth"});}).observe(msg,{childList:true,subtree:true,characterData:true});})();

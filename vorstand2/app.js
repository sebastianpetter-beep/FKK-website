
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

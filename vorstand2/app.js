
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

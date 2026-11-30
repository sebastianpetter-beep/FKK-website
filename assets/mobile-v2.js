(function(){
 const menu=document.getElementById("menuBtn"),nav=document.getElementById("navLinks"),bottom=document.getElementById("v2BottomMenu");
 const sync=()=>{const on=nav.classList.contains("open");menu.setAttribute("aria-expanded",String(on));menu.setAttribute("aria-label",on?"Menü schließen":"Menü öffnen");bottom.setAttribute("aria-expanded",String(on));bottom.setAttribute("aria-label",on?"Menü schließen":"Menü öffnen");};
 bottom.addEventListener("click",()=>{if(!nav.classList.contains("open"))menu.scrollIntoView({block:"start",behavior:"auto"});menu.click();sync();});
 new MutationObserver(sync).observe(nav,{attributes:true,attributeFilter:["class"]});sync();
 document.addEventListener("keydown",e=>{if(e.key==="Escape"&&nav.classList.contains("open")){menu.click();menu.focus();}});
 document.addEventListener("click",e=>{if(nav.classList.contains("open")&&!nav.contains(e.target)&&!menu.contains(e.target)&&!bottom.contains(e.target))menu.click();});
 const months={JAN:1,FEB:2,MAR:3,MÄR:3,APR:4,MAI:5,JUN:6,JUL:7,AUG:8,SEP:9,OKT:10,NOV:11,DEZ:12};
 const area=document.getElementById("termine"),events=Array.from(area.querySelectorAll(":scope > .event-box"));
 const now=new Intl.DateTimeFormat("sv-SE",{timeZone:"Europe/Berlin",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());
 const upcoming=[],past=[];
 events.forEach(e=>{const day=e.querySelector(".date-box b")?.textContent.trim().match(/\d+/g),my=e.querySelector(".date-box span")?.textContent.trim().split(/\s+/);const month=months[my?.[0]],year=my?.[1];if(!day||!month||!/^\d{4}$/.test(year||"")){upcoming.push(e);return;}const end=year+"-"+String(month).padStart(2,"0")+"-"+day[day.length-1].padStart(2,"0");if(end<now){e.classList.add("v2-past");past.push(e);}else upcoming.push(e);});
 const add=(title,items)=>{if(!items.length)return;const h=document.createElement("h3");h.className="v2-event-heading";h.textContent=title;area.append(h,...items);};
 add("Kommende Veranstaltungen",upcoming);add("Vergangene Veranstaltungen",past.reverse());
})();
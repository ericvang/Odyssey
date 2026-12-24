// Align navigation with the section that owns each screen.
const sections={
 Activity:["Activity","Route","Saved","Empty feed","Cheers"],
 Discover:["Discover","Search","Culture","Gallery","Bookshop","Viewpoint","Place","Stop","Adventure","Active","Paused","Summary","Route preview","Tracking","Plan","Mystery","Second clue","Reveal","Lens","No results","Loading","API failure","Denied","Permission","First visit"],
 Log:["Log","Rank","Rating","Receipt","Revisit","Memory","Book memory","Photo","Stop rating","Preview","Compose","Published","Order"],
 World:["World","Visited","Filters","Territory","Empty world","Partial connectivity"]
}
function finishScreen(section,route,social){
 section.dataset.screen=route
 const tab=social?"Activity":Object.keys(sections).find(t=>sections[t].includes(route))||"Passport"
 const active=main.querySelector('nav a[href="#'+tab+'"]')
 active?.classList.add("current")
 active?.setAttribute("aria-current","page")
 const icons={
 search:"M16 16l5 5M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0",
 lock:"M5 10h14v11H5zM8 10V7a4 4 0 1 1 8 0v3",
 map:"M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2zM9 3v16M15 5v16",
 offline:"M2 2l20 20M3 9l2-1m4-2q7-2 12 3M6 13l3-2m6 0 3 2m-8 4 2-1 2 1",
 alert:"M12 3 2 21h20zM12 10v4m0 3v.5",
 plus:"M12 5v14M5 12h14",
 done:"M4 12l5 5L20 6",
 camera:"M2 7h5l2-3h6l2 3h5v13H2zM16 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0"
 }
 function glyph(id){
 return '<svg class="glyph" aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="'+icons[id]+'"/></svg>'
 }
 const top=section.querySelector(":scope > header")
 const link=top?.querySelector("a")
 if(link&&["Map","Only me"].includes(link.textContent))link.insertAdjacentHTML("afterbegin",glyph(link.textContent==="Map"?"map":"lock"))
 const status={
 Offline:"offline","Sync failure":"offline","API failure":"offline","Partial connectivity":"offline",Expired:"lock",Privacy:"lock",Denied:"lock","No results":"search",Loading:"search","Empty world":"map","Delete account":"alert","Delete visit":"alert"
 }[route]
 if(status)top?.insertAdjacentHTML("afterend",'<span class="statusMark">'+glyph(status)+'</span>')
 for(const search of section.querySelectorAll('#lookup,:scope > input:not([id]),:scope > a[href="#Search"].secondary')){
 if(search.tagName==="A"){
 search.classList.add("searchBar")
 search.insertAdjacentHTML("afterbegin",glyph("search"))
 }else{
 const label=document.createElement("label")
 label.className="searchBar"
 search.replaceWith(label)
 label.innerHTML=glyph("search")
 label.append(search)
 if(!search.id){search.onkeydown=e=>{if(e.key==="Enter"){storeQuery(search.value)}}}
 }
 }
 for(const button of section.querySelectorAll('.row[data-do^="add:"],.row[data-do^="theme:"]')){
 const theme=button.dataset.do.startsWith("theme:")
 if(theme){
 button.setAttribute("aria-pressed",button.dataset.do==="theme:"+app.theme)
 if(button.getAttribute("aria-pressed")==="false")continue
 }
 button.querySelector("b").innerHTML=glyph(theme?"done":"plus")
 }
 const photo=section.querySelector("#photo")
 if(photo){
 photo.parentNode.classList.add("photoPicker")
 photo.parentNode.insertAdjacentHTML("afterbegin",glyph("camera"))
 }
 if(route==="Receipt")top?.querySelector("h1").insertAdjacentHTML("afterbegin",glyph("done"))
}
let pendingQuery=""
function storeQuery(value){pendingQuery=value.trim();location.hash="Search"}

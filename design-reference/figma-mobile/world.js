const mapModes={}
let disposeWorld
function visitedScreen(){return worldScreen(true)}
function worldScreen(visited=false){
 return '<section class="globe">'+segment([["Explore World","World"],["My Visited","Visited"]],+visited)+
 '<section class="chips"></section><section id="earth" aria-label="Place map"></section><button class="area">Search this area</button><button class="planet">Worldwide</button><section class="tray"><button class="grip" aria-label="Resize place list"></button><section class="results"></section></section></section>'
}
function mountWorld(mode,target){
 const visited=mode==="Visited"
 const seen=new Set(app.visits.map(x=>x.place))
 const state=mapModes[mode]??={center:[47.611,-122.336],zoom:14,filter:"All",snap:1}
 if(allKeys.includes(target)){
 Object.assign(state,{center:locations[target].ll,zoom:13,filter:"All",pin:target,snap:1})
 history.replaceState(null,"","#"+mode)
 }
 const el=document.querySelector(".globe")
 const $=s=>el.querySelector(s)
 const tray=$(".tray"),results=$(".results"),area=$(".area")
 const map=L.map("earth",{attributionControl:false,zoomControl:false,minZoom:1,maxZoom:18,worldCopyJump:true,zoomAnimation:false}).setView(state.center,state.zoom)
 L.control.zoom({position:"topright"}).addTo(map)
 const tiles=L.tileLayer("https://server.arcgisonline.com/ArcGIS/rest/services/World_Street_Map/MapServer/tile/{z}/{y}/{x}",{maxZoom:18}).addTo(map)
 tiles.on("tileerror",()=>el.classList.add("offline"))
 const markers=L.layerGroup().addTo(map)
 const order=revisitOrder()
 let timer,keysInView=[],last=map.getCenter()
 disposeWorld=()=>{clearTimeout(timer);map.off("moveend");map.remove();disposeWorld=null}
 const animated=!matchMedia("(prefers-reduced-motion: reduce)").matches
 function snap(n){
 state.snap=n
 tray.dataset.snap=n
 $(".grip").setAttribute("aria-label",["Expand list","Show full list","Collapse list"][n])
 }
 function setView(center,zoom){
 map.setView(center,zoom,{animate:animated})
 }
 function eligible(k){
 if(visited&&!seen.has(k))return false
 const f=state.filter
 return f==="All"||f===types(k)||f==="Trending"&&locations[k].trending||f==="Top Rated"&&locations[k].score>=9||f==="Unvisited Only"&&!seen.has(k)||f==="Want to Go"&&app.saved.includes(k)
 }
 function drawChips(){
 const filters=["All","Trending","Top Rated",...(visited?[]:["Unvisited Only"]),"Want to Go",...new Set(allKeys.map(types))]
 $(".chips").innerHTML=filters.map(f=>'<button aria-pressed="'+(f===state.filter)+'">'+f+'</button>').join("")
 $(".chips").querySelector('[aria-pressed=true]').scrollIntoView({block:"nearest",inline:"nearest"})
 }
 $(".chips").onclick=e=>{
 if(e.target.tagName!=="BUTTON")return
 state.filter=e.target.textContent;state.pin=null;drawChips();load()
 }
 function select(k){
 state.pin=k;snap(1)
 const z=Math.max(13,map.getZoom())
 setView(locations[k].ll,z)
 load()
 }
 function cluster(){
 markers.clearLayers()
 const groups=[]
 for(const k of keysInView){
 const pt=map.latLngToContainerPoint(locations[k].ll)
 const group=groups.find(g=>map.getZoom()<18&&pt.distanceTo(g.pt)<42)
 if(group)group.items.push(k)
 else groups.push({pt,items:[k]})
 }
 for(const {items} of groups){
 const k=items.includes(state.pin)?state.pin:items[0]
 const many=items.length>1
 const saved=app.saved.includes(k)
 const rank=order.indexOf(k)+1
 const label=many?items.length:seen.has(k)?rank?"#"+rank:"✓":saved?"★":"•"
 const style=many?"group":seen.has(k)?"been":saved?"star":"new"
 const marker=L.marker(locations[k].ll,{title:many?items.length+" places":titleOf(k),icon:L.divIcon({className:"spot "+style+(state.pin===k?" focused":""),html:String(label),iconSize:[36,36]})}).addTo(markers)
 marker.on("click",()=>{if(!many)return select(k)
 state.pin=null
 const bounds=L.latLngBounds(items.map(x=>locations[x].ll))
 setView(bounds.getCenter(),Math.min(18,Math.max(map.getZoom()+1,map.getBoundsZoom(bounds,false,[70,70]))))
 })
 }
 }
 function preview(k){
 const rank=order.indexOf(k)+1
 return '<article>'+picture(k)+'<section><button class="close" aria-label="Close preview">×</button><h2>'+titleOf(k)+'</h2><small>'+types(k)+' · '+locations[k].area+'</small><small>'+locations[k].score+' / 10 sample'+(rank?' · Your rank #'+rank:'')+'</small></section></article><footer>'+
 (seen.has(k)?jump(rank?"Re-rank / Edit":"Rate visit","Rating/"+k+"/"+mode,"primary"):action("Log & Rank","maplog:"+k,"primary"))+
 '<button class="bookmark">'+(app.saved.includes(k)?"Saved ✓":"Want to Go")+'</button></footer>'
 }
 function list(){
 results.scrollTop=0
 results.innerHTML=state.pin?preview(state.pin):'<h2>'+keysInView.length+' places in view</h2>'
 if(!keysInView.length)results.innerHTML+='<p>No places found here yet. Zoom out or try another filter.</p>'
 results.innerHTML+='<small class="credit">Esri, HERE, Garmin, USGS, OpenStreetMap · Sample scores</small>'
 const remaining=keysInView.filter(k=>k!==state.pin)
 function batch(){
 results.insertAdjacentHTML("beforeend",remaining.splice(0,18).map(k=>'<button class="row" data-key="'+k+'">'+picture(k)+'<span>'+titleOf(k)+'<small>'+types(k)+' · '+locations[k].area+'</small></span><b>'+locations[k].score+'</b></button>').join(""))
 }
 batch()
 results.onscroll=()=>{if(remaining.length&&results.scrollHeight-results.scrollTop-results.clientHeight<200)batch()}
 }
 function load(){
 clearTimeout(timer)
 last=map.getCenter()
 area.hidden=true
 const bounds=map.getBounds()
 keysInView=allKeys.filter(k=>eligible(k)&&bounds.contains(locations[k].ll))
 if(!keysInView.includes(state.pin))state.pin=null
 keysInView.sort((a,b)=>state.filter==="Top Rated"?locations[b].score-locations[a].score:last.distanceTo(locations[a].ll)-last.distanceTo(locations[b].ll))
 cluster();list()
 }
 function resize(n){
 snap(n)
 if(n<2){
 map.invalidateSize({pan:true,animate:false})
 load()
 }
 }
 const grip=$(".grip")
 let startY
 grip.onpointerdown=e=>{startY=e.clientY;grip.setPointerCapture(e.pointerId)}
 grip.onpointermove=e=>{if(startY!=null)tray.style.transform='translateY('+Math.max(-350,Math.min(350,e.clientY-startY))+'px)'}
 grip.onpointerup=e=>{
 const dy=e.clientY-startY;startY=null;tray.style.transform=""
 resize(Math.abs(dy)<14?(state.snap+1)%3:Math.max(0,Math.min(2,state.snap-Math.sign(dy))))
 }
 grip.onpointercancel=()=>{startY=null;tray.style.transform=""}
 grip.onclick=e=>{if(!e.detail)resize((state.snap+1)%3)}
 results.onclick=e=>{
 const key=e.target.closest("[data-key]")?.dataset.key
 if(key){resize(1);select(key)}
 if(e.target.closest(".close")){state.pin=null;cluster();list()}
 if(e.target.closest(".bookmark")){
 const k=state.pin
 app.saved=app.saved.includes(k)?app.saved.filter(x=>x!==k):[k,...app.saved]
 localStorage.setItem(modelKey,JSON.stringify(app));load()
 }
 }
 $(".planet").onclick=()=>{state.pin=null;setView([21,0],1)}
 area.onclick=load
 map.on("moveend",()=>{
 state.center=map.getCenter();state.zoom=map.getZoom()
 area.hidden=map.latLngToContainerPoint(last).distanceTo(map.getSize().divideBy(2))<65
 clearTimeout(timer)
 results.innerHTML='<section class="skeleton"></section>'
 timer=setTimeout(load,300)
 })
 snap(state.snap);map.invalidateSize();drawChips();load()
}

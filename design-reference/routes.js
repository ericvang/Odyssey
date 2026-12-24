'use strict';
const positions=[[158,97],[258,51],[62,154],[210,137],[296,121],[97,44]];
const sampleRoute={id:'harbor',title:'A slow harbor morning',stops:[2,0,1],author:'Mira Chen',memories:{2:{rating:4,caption:'Split a cardamom bun before the walk up the ridge.',photo:'photos/coffee.jpg'},0:{rating:5,caption:'Found a field guide to the birds we saw along the harbor.'},1:{rating:5,caption:'Worth the last climb for the view of the ferry.'}}};
const dockSymbols={
 Activity:'M3 16l5-7 4 4 7-9',Discover:'M3 11a8 8 0 1 0 16 0 8 8 0 1 0-16 0 M14 8l-2 5-5 2 2-5z',
 Log:'M11 4v14M4 11h14',World:'M2 5l6-2 6 3 6-2v14l-6 2-6-3-6 2z M8 3v14m6-11v14',
 Passport:'M5 3h11a2 2 0 0 1 2 2v14H5z M8 9h7m-6 4h5'
};
function icon(name){return '<svg aria-hidden="true" viewBox="0 0 22 22"><path d="'+dockSymbols[name]+'"/></svg>'}
function safeText(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
function routeMap(stops){
 const blocks=Array.from({length:63},(_,n)=>'<rect x="'+((n%9)*45-24)+'" y="'+(Math.floor(n/9)*34-24)+'" width="'+(n%3===0?26:33)+'" height="22" rx="3"/>').join('');
 const points=stops.map(i=>positions[i]);
 let line='';
 points.forEach(([x,y],i)=>{if(!i){line='M'+x+' '+y;return}const [px,py]=points[i-1];line+=' L'+(px+x)/2+' '+(py-5)+' L'+((px+x)/2+10)+' '+(y+6)+' L'+x+' '+y});
 return '<svg class="routeMap" viewBox="0 0 360 200" role="img" aria-label="Illustrated route connecting '+stops.map(i=>places[i][0]).join(', ')+'"><rect width="360" height="200" fill="#efeee4"/><g transform="rotate(-17 160 100)" fill="#d9dacf">'+blocks+'</g><path d="M0 14 Q60 8 78 50L45 81 0 66Z M212 0 L235 58 281 43 303 0" fill="#bdcca9"/><path d="M0 179 Q95 193 162 158T269 140Q310 146 360 83V200H0Z" fill="#a6c9cc"/><text x="223" y="177" fill="#4e777b" font-size="9" letter-spacing="2">NORTH HARBOR</text><path d="'+line+'" fill="none" stroke="white" stroke-width="8" stroke-linejoin="round"/><path d="'+line+'" fill="none" stroke="#aa5141" stroke-width="4" stroke-linejoin="round"/>'+points.map(([x,y],i)=>'<circle cx="'+x+'" cy="'+y+'" r="10" fill="#233a32" stroke="#fff" stroke-width="2"/><text x="'+x+'" y="'+(y+3.5)+'" text-anchor="middle" font-size="10" fill="white">'+(i+1)+'</text>').join('')+'</svg>';
}
let watcher=null;
function stopTracking(){
 if(watcher!==null)navigator.geolocation.clearWatch(watcher);
 watcher=null;
}
function trackingControls(){
 const count=state.routeDraft.trace?.length||0;
 return '<div class="track"><strong>Walking path</strong><p class="meta">Optional foreground location. The preview includes the shape of your walk.</p>'+
 button(watcher===null?'Record my path':'Stop recording',watcher===null?'track':'stopTrack','text')+
 (count?button('Discard path ('+count+' points)','discardTrace','text'):'')+'</div>';
}
function startTracking(){
 if(!navigator.geolocation){notify('Location unavailable. You can still connect stops.');return}
 if(watcher!==null)return;
 watcher=navigator.geolocation.watchPosition(position=>{
   const trace=state.routeDraft.trace??=[];
   if(position.coords.accuracy>100)return;
   trace.push([position.coords.longitude,position.coords.latitude]);
   persist();
 },()=>{stopTracking();render();notify('Location unavailable. Your stop list is still available.')},
 {enableHighAccuracy:true,maximumAge:0});
 render();
}
function traceMap(trace){
 const lats=trace.map(p=>p[1]),factor=Math.cos(lats[0]*Math.PI/180);
 const xs=trace.map(p=>(p[0]-trace[0][0])*factor),ys=lats.map(y=>lats[0]-y);
 const minX=xs.reduce((a,b)=>Math.min(a,b)),minY=ys.reduce((a,b)=>Math.min(a,b));
 const scale=Math.min(308/Math.max(.00001,xs.reduce((a,b)=>Math.max(a,b))-minX),150/Math.max(.00001,ys.reduce((a,b)=>Math.max(a,b))-minY));
 const points=xs.map((x,i)=>(24+(x-minX)*scale).toFixed(1)+','+(24+(ys[i]-minY)*scale).toFixed(1)).join(' ');
 return '<svg class="routeMap" viewBox="0 0 360 200" role="img" aria-label="Recorded walking path"><rect width="360" height="200" fill="#e3ebdc"/><polyline points="'+points+'" fill="none" stroke="#97513f" stroke-width="4" stroke-linejoin="round"/></svg>';
}
function outingMap(r){return r.trace?.length>=2?traceMap(r.trace):routeMap(r.stops)}
document.addEventListener('visibilitychange',()=>{if(document.hidden && watcher!==null){stopTracking();render()}});
function routeCard(r){
 const own=r.author==='You';
 return '<article class="outing"><div class="byline"><span class="avatar">'+(own?'Y':'MC')+'</span><div><strong>'+safeText(r.author)+'</strong><small>'+(own?'Shared with friends':'Shared a neighborhood walk')+'</small></div></div><h2>'+safeText(r.title)+'</h2><p class="routeMeta">Walking &nbsp;·&nbsp; '+r.stops.length+' stops &nbsp;·&nbsp; North Harbor</p>'+outingMap(r)+stopList(r)+'<div class="routeTools">'+
 (own?button('Make private','unshare:'+r.id):button(state.savedRoutes.includes(r.id)?'✓ Route saved':'＋ Save route','bookmark:'+r.id))+'</div></article>';
}
function activity(){
 const feed=state.routes.filter(r=>r.shared).slice().reverse();
 if(!state.blocked && state.friend!==false)feed.push(sampleRoute);
 return '<p class="sectionLabel">Your circle</p><h1>Activity</h1>'+(feed.length?feed.map(routeCard).join(''):'<p class="empty">Shared walks from you and your friends appear here.</p>')+'<p class="endline">You’re caught up</p>';
}
function routeComposer(preview){
 const d=state.routeDraft;
 const chosen=d.stops.map((i,n)=>row(i,'removeStop:'+n,'Stop '+(n+1),'Remove')+memoryEditor(i)).join('');
 return '<p class="sectionLabel">Your outing</p><h1>'+(preview?'Share route':'Build a route')+'</h1><p class="sub">'+(preview?'Friends will see this title, selected stops photos, captions, ratings and any recorded path.':'Add places in the order you visited them.')+'</p>'+
 (preview?'<h2>'+safeText(d.title||'My harbor walk')+'</h2>'+outingMap(d)+stopList(d)+'<div class="actions">'+button('Share with friends','publish','primary')+button('Edit route','compose','text')+'</div>':
 '<label>Outing name<input id="routeTitle" maxlength="60" value="'+safeText(d.title)+'" placeholder="My harbor walk"></label>'+trackingControls()+chosen+'<h3>Add a stop</h3>'+ids.filter(i=>!d.stops.includes(i)).map(i=>row(i,'addStop:'+i,places[i][2],'＋')).join('')+'<div class="actions">'+(d.stops.length>=1?button('Preview sharing','preview','primary'):'<p class="sub">Choose a stop to start your outing.</p>')+'</div>');
}

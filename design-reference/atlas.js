'use strict';

const places = [
  ['Alder Books', 'Culture', 'Quay Street', 7, 'books', 'Look for the shelves beneath the stairs.'],
  ['Fern Observatory', 'Outdoors', 'North Ridge', 14, 'ridge', 'Follow the ridge to a clearing above the harbor.'],
  ['Harbor Coffee', 'Coffee', 'Ferry Lane', 5, 'coffee', 'Find the counter tucked behind the ferry landing.'],
  ['Quay Print House', 'Culture', 'Museum Row', 12, 'gallery', 'A former workshop holds a collection of local prints.'],
  ['Marsh Boardwalk', 'Outdoors', 'West Marsh', 10, 'marsh', 'Follow the wooden path through the reeds.'],
  ['Square Espresso', 'Coffee', 'Market Square', 8, 'espresso', 'A sunny counter looks out on the old market.']
];
const ids = [1, 2, 3, 4, 0, 5];
const categories = ['Culture', 'Outdoors', 'Coffee'];
const state = JSON.parse(localStorage.odysseyStudy || '{}');
state.visits ??= [];
state.saved ??= [];
state.routes ??= [];
state.savedRoutes ??= [];
state.routeDraft ??= {title:"",stops:[]};
let filter = categories[state.interest] || 'All';
let layer = 'Visited';
let mysteryId;
let revealed = false;
let query = '';
let noticeTimer;
const main = document.querySelector('main');
const button = (text, action, style = '') => '<button class="'+style+'" data-action="'+action+'">'+text+'</button>';
const photo = (i, cls = '') => '<img class="'+cls+'" src="photos/'+places[i][4]+'.jpg" alt="">';
const meta = i => places[i][1]+' · '+places[i][3]+' min walk';
const intro = title => '<div class="intro"><h1>'+title+'</h1><span class="location">⌖ North Harbor</span></div>';
const back = () => button('← Back','back','back');
function persist(){ localStorage.odysseyStudy = JSON.stringify(state); }
function notify(message){
  clearTimeout(noticeTimer);
  document.querySelector('#notice').textContent = message;
  noticeTimer = setTimeout(()=>document.querySelector('#notice').textContent='',4200);
}
function navigate(page){
  if(page!=='Compose')stopTracking();
  if(location.hash === '#'+page) render();
  else location.hash = page;
}
function grid(items){
  return '<div class="grid">'+items.map(i=>button(photo(i)+'<strong>'+places[i][0]+'</strong><span class="meta">'+meta(i)+'</span>','place:'+i,'place')).join('')+'</div>';
}
function row(i, action, secondary, trailing){
  return button(photo(i)+'<span><strong>'+places[i][0]+'</strong><small>'+secondary+'</small></span>'+trailing,action,'row');
}
function hero(active){
  const i = state.outing;
  return '<section class="hero"><div class="heroCopy"><span class="eyebrow">'+(active?'Your outing':'Mystery outing')+'</span><h2>'+(active?places[i][0]:'Take the<br>scenic route.')+'</h2><p>'+(active?meta(i)+' · '+places[i][2]:'Pick up a clue and uncover a nearby place.')+'</p>'+
    (active?button('Log my visit','log:'+i,'light')+button('End outing','end','text'):button('Get a clue &nbsp; ↗','mystery','light'))+'</div><div class="heroPhoto"><img src="photos/'+(active?places[i][4]:'coast')+'.jpg" alt=""></div></section>';
}
function discover(){
  const options = ['All',...categories].map(c=>'<button aria-pressed="'+(filter===c)+'" data-action="filter:'+c+'">'+c+'</button>').join('');
  return intro('Discover')+hero(Number.isInteger(state.outing))+'<section><div class="sectionHead"><h2>Explore nearby</h2><div class="filters" aria-label="Interests">'+options+'</div></div>'+grid(ids.filter(i=>filter==='All'||places[i][1]===filter))+'</section>';
}
function pickMystery(){
  const pool=ids.filter(i=>i!==mysteryId && (filter==='All'||places[i][1]===filter));
  mysteryId=pool[Math.floor(Math.random()*pool.length)];
  revealed=false;
}
function detail(i, mystery){
  const hidden=mystery&&!revealed;
  return back()+'<section class="detail"><img class="detailPhoto" src="photos/'+(hidden?'coast':places[i][4])+'.jpg" alt=""><p class="eyebrow">'+(mystery?'Mystery outing':places[i][1])+'</p><h1>'+(hidden?'Your clue':places[i][0])+'</h1><p>'+places[i][5]+'</p><p class="meta">'+(hidden?places[i][3]+' min walk · North Harbor':meta(i)+' · '+places[i][2])+'</p><div class="actions">'+
    (hidden?button('Reveal the place','reveal','primary'):button('Choose this outing','choose:'+i,'primary')+button(state.saved.includes(i)?'Saved ✓':'Save place','save:'+i,'text'))+
    (mystery?button('Skip clue','skip','text'):'')+'</div>'+(!hidden?ratingSelect(i,state.placeRatings?.[i],'private')+friendTake(i):'')+'</section>';
}
function logRows(){
  const matches=ids.filter(i=>places[i].slice(0,3).join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  return matches.map(i=>row(i,'log:'+i,meta(i),'Log ＋')).join('')||'<p class="empty">No matching places. Try a name, interest or street.</p>';
}
function passport(){
  const visits=[...state.visits].reverse();
  return intro('Passport')+(state.savedRoutes.includes('harbor')&&!state.blocked&&state.friend!==false?'<h3>Saved route</h3>'+routeCard(sampleRoute):'')+state.routes.filter(r=>!r.shared).map(r=>'<h3>Private route · '+safeText(r.title)+'</h3>'+outingMap(r)).join('')+'<h2>'+new Set(visits.map(v=>v.i)).size+' places explored</h2><p class="sub">'+visits.length+' recorded visits · Private history</p>'+
    (visits.length?visits.map(v=>row(v.i,'place:'+v.i,new Date(v.t).toLocaleDateString(undefined,{month:'short',day:'numeric'})+' · '+v.visibility+(state.placeRatings?.[v.i]?' · ★ '+state.placeRatings[v.i]+'/5':''),'↗')).join(''):'<p class="empty">Log your first visit to start your passport.</p>')+
    '<div class="actions">'+button('Friends’ activity','allActivity','text')+'</div>';
}
function world(){
  const items=layer==='Saved'?state.saved:[...new Set(state.visits.map(v=>v.i))];
  const coords=[[9,19],[60,10],[34,42],[72,53],[12,67],[49,70]];
  return intro('Your world')+'<div class="filters">'+['Visited','Saved'].map(t=>'<button aria-pressed="'+(layer===t)+'" data-action="layer:'+t+'">'+t+'</button>').join('')+'</div><div class="atlasMap" aria-label="Illustrated North Harbor map">'+items.map(i=>'<button class="pin" style="left:'+coords[i][0]+'%;top:'+coords[i][1]+'%" data-action="place:'+i+'" aria-label="'+places[i][0]+'">'+(i+1)+'</button>').join('')+'</div><p class="sub">North Harbor · Schematic map</p>'+
    (items.length?items.map(i=>row(i,'place:'+i,places[i][2],'↗')).join(''):'<p class="empty">Your '+layer.toLowerCase()+' places will appear here.</p>');
}
function render(){
  const route=location.hash.slice(1)||'Activity';
  const content={Activity:activity,Compose:()=>routeComposer(false),Preview:()=>routeComposer(state.routeDraft.stops.length>=1),Discover:discover,Passport:passport,World:world,Log:()=>intro('Log')+button('Connect stops into a route','compose','primary')+'<p class="sub">Choose the place you visited. Each log is private.</p><label>Search places<input type="search" id="search" placeholder="Name, interest or street"></label><div id="results">'+logRows()+'</div>',
    Mystery:()=>{if(mysteryId===undefined)pickMystery();return detail(mysteryId,true)},
    Friends:()=>back()+intro('Friends’ activity')+(state.blocked||state.friend===false?'<p class="empty">Your friends’ shared discoveries will appear here.</p>':'<p class="sub">Mira discovered Alder Books</p>'+row(0,'place:0',meta(0),'↗')+button(state.saved.includes(0)?'Saved ✓':'Save destination','save:0','text'))};
  main.innerHTML=/^Place-[0-5]$/.test(route)?detail(Number(route.at(-1)),false):(content[route]||discover)();
  document.querySelector('nav').innerHTML=['Activity','Discover','Log','World','Passport'].map(t=>'<button data-page="'+t+'" aria-current="'+((route===t||(t==='Log'&&['Preview','Compose'].includes(route)))?'page':'false')+'">'+icon(t)+'<span>'+t+'</span></button>').join('');
  document.title='Odyssey · '+route.split('-')[0];
}
document.addEventListener('input',e=>{if(e.target.id==='routeTitle'){state.routeDraft.title=e.target.value;persist()}if(e.target.id==='search'){query=e.target.value;document.querySelector('#results').innerHTML=logRows();}});
document.addEventListener('click',e=>{
  const target=e.target.closest('button');if(!target)return;
  if(target.dataset.page){query='';navigate(target.dataset.page);return;}
  const [action,value]=(target.dataset.action||'').split(':');
  const i=Number(value);
  switch(action){
    case 'track':startTracking();break;
    case 'stopTrack':stopTracking();render();break;
    case 'discardTrace':stopTracking();delete state.routeDraft.trace;persist();render();break;
    case 'compose':navigate('Compose');break;
    case 'addStop':if(!state.routeDraft.stops.includes(i))state.routeDraft.stops.push(i);persist();render();break;
    case 'removePhoto':delete stopMemory(i).photo;persist();render();break;
    case 'removeStop':delete state.routeDraft.memories?.[state.routeDraft.stops[i]];state.routeDraft.stops.splice(i,1);persist();render();break;
    case 'preview':navigate('Preview');break;
    case 'publish':if(state.routeDraft.stops.length<1)break;state.routes.push({id:crypto.randomUUID(),author:'You',title:state.routeDraft.title.trim()||'My harbor walk',stops:state.routeDraft.stops,trace:state.routeDraft.trace,memories:state.routeDraft.memories,shared:true});state.routeDraft={title:'',stops:[]};persist();navigate('Activity');notify('Route shared in demo');break;
    case 'unshare':{const r=state.routes.find(r=>r.id===value);if(r)r.shared=false;persist();render();break}
    case 'bookmark':state.savedRoutes=state.savedRoutes.includes(value)?state.savedRoutes.filter(id=>id!==value):[...state.savedRoutes,value];persist();render();break;
    case 'filter':filter=value;state.interest=categories.indexOf(value);persist();render();break;
    case 'mystery':pickMystery();navigate('Mystery');break;
    case 'skip':pickMystery();render();break;
    case 'reveal':revealed=true;render();break;
    case 'place':navigate('Place-'+i);break;
    case 'choose':state.outing=i;persist();navigate('Discover');break;
    case 'end':delete state.outing;persist();render();break;
    case 'log':state.visits.push({i,t:Date.now(),visibility:'Only me',status:'Saved in demo',reaction:'',note:''});if(state.outing===i)delete state.outing;persist();navigate('Discover');notify(places[i][0]+' · Visit logged privately');break;
    case 'save':state.saved=state.saved.includes(i)?state.saved.filter(n=>n!==i):[...state.saved,i];persist();render();break;
    case 'layer':layer=value;render();break;
    case 'allActivity':navigate('Activity');break;
    case 'friends':navigate('Friends');break;
    case 'back':if(history.state?.atlas)history.back();else navigate('Discover');break;
  }
});
window.addEventListener('hashchange',()=>{stopTracking();history.replaceState({atlas:true},'');render();window.scrollTo(0,0)});
render();

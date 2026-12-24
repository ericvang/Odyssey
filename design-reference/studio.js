'use strict';
const directions = [
 ['Activity first','modern','Choose an interest or try a mystery outing.','#faf9f6','#202628','#973e43','Discover'],
 ['Editorial Explorer','editor','A place opens the issue. Follow its story into the atlas.','#fbf3df','#45392e','#86401e','Discover'],
 ['Modern Cartographer','cart','Choose a point in the atlas. The place index stays within reach.','#edf0e3','#263f37','#315d4d','World'],
 ['Social Activity','social','Read one friend’s dispatch, save the place, then head outside.','#fffaf3','#282c31','#883e34','Activity'],
 ['Digital Passport','passport','File a visit on a dated page. Watch a personal geography emerge.','#f6f2e8','#202d29','#90452e','Passport'],
 ['Quiet Futurism','quiet','Consider a single nearby place, then reveal context as needed.','#ecf1eb','#223630','#345c50','Focus']
];
const places=['Alder Books','Fern Observatory','Harbor Coffee','Quay Print House','Marsh Boardwalk','Square Espresso'];
const kinds=['Bookshop','Viewpoint','Café','Gallery','Nature walk','Café'];
const initial={visits:[],saved:[],liked:false,friend:true,blocked:false,visibility:'Only me',user:'Explorer'};
let db; try{db=JSON.parse(localStorage.odysseyStudy||'null')||structuredClone(initial)}catch{db=structuredClone(initial)}
let page='Discover', selected=0, direction=0, query='',filter='All',phase='Setup',receipt='',reaction='',back='Passport',zoom='City';
const $=id=>document.getElementById(id);
const esc=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const btn=(name,action,cls='')=>'<button class="'+cls+'" data-act="'+action+'">'+name+'</button>';
const go=(name,target=name)=>'<button data-page="'+target+'">'+name+'</button>';
const heading=(label,title)=>'<small>'+label+'</small><h2>'+title+'</h2>';
const list=ids=>ids.map(i=>btn(places[i]+'<br><small>'+kinds[i]+' · North Harbor</small>','place'+i,'row')).join('')||'<p>No matching places.</p>';
function map(ids){return '<div class="map" aria-label="Illustrated North Harbor map">'+ids.map(i=>btn((db.saved.includes(i)?'◇':'●')+' '+(i+1),'place'+i)).join('')+'</div><p class="fine">North Harbor · schematic · ● place / ◇ saved</p>'}
function save(){localStorage.odysseyStudy=JSON.stringify(db)}
function render(){
 const d=directions[direction],article=document.querySelector('article');article.className=d[1];
 ['--paper','--ink','--accent'].forEach((v,i)=>article.style.setProperty(v,d[i+3]));
 $('rationale').textContent=d[2];$('swatches').innerHTML=d.slice(3,6).map(c=>'<i style="background:'+c+'"></i>').join('');
 const navs=direction===0?['Discover','Log','World','Passport']:direction===1?['Discover','Activity','Log','World','Passport']:direction===2?['World','Log','Activity','Passport']:direction===3?['Activity','Log','World','Passport']:direction===5?['Focus','Log','World','Passport']:['World','Activity','Log','Passport'];
 $('rail').innerHTML=navs.map(n=>'<button aria-current="'+(page===n)+'" class="'+(n==='Log'?'log':'')+'" data-page="'+n+'">'+n+'</button>').join('');
 const visited=[...new Set(db.visits.map(v=>v.i))], condition=$('condition').value;
 let html='';
 switch(page){
 case 'Study':{
   const [label,title,body,choices,action,target]=studies[$('scenario').value];
   html=heading(label,title)+'<p>'+body+'</p>'+(choices?'<label>Selection<select id="choice">'+choices.split('|').map(x=>'<option>'+x+'</option>').join('')+'</select></label>':'')+btn(action,'studyNext','action');
   break
 }
 case 'Welcome':html=heading('Odyssey','Keep a record of somewhere.')+go('Create a demo account','Username')+go('Demo sign-in','Username');break;
 case 'Username':html=heading('Your passport','Choose a name')+'<input id="username" maxlength="24" aria-label="Display name" placeholder="Explorer">'+btn('Continue','name','action');break;
 case 'Permission':html=heading('Nearby suggestions','Find the right place')+'<p>Use location while logging to suggest nearby places. You can also search by name.</p>'+btn('Try nearby suggestions','allow','action')+btn('Use manual search','deny');break;
 case 'Passport':html=heading('Personal archive',esc(db.user)+'’s passport')+'<div class="stamp">North Harbor<strong>'+visited.length+'</strong>distinct places</div><h3>Visit ledger</h3>'+(db.visits.length?db.visits.slice().reverse().map(v=>btn(places[v.i]+'<br><small>'+new Date(v.t).toLocaleDateString()+' · '+v.visibility+' · '+v.status+'</small>','place'+v.i,'row')).join(''):'<p>Your first confirmed place will appear here.</p>')+go('Saved destinations','Saved')+go('Friends’ activity','Activity')+go('Friends','Friends');break;
 case 'World':{const ids=filter==='Nearby'?places.map((_,i)=>i):filter==='Saved'?db.saved:visited;html=heading('Personal atlas',zoom==='City'?'North Harbor':zoom)+'<label>Map scale<select id="zoom">'+['World','Region','City'].map(x=>'<option '+(x===zoom?'selected':'')+'>'+x+'</option>').join('')+'</select></label>'+map(zoom==='City'?ids:[])+(zoom!=='City'?btn('North Harbor · '+ids.length+' places','zoomCity','row'):'')+['Visited','Saved','Nearby'].map(x=>btn((x===(filter==='All'?'Visited':filter)?'✓ ':'')+x,'filter'+x)).join('')+(ids.length?list(ids):'<p>No places in this layer yet.</p>')+go('Explore nearby','Discover');break}
 case 'Discover':
   if(direction===0){html=discoverHome();break}
   html=heading('Field guide · North Harbor','Around here')+
     '<div class="bookplate"><span class="bookspines" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></span><small>Neighborhood bookshop</small><h3>Alder Books</h3></div>'+
     (condition==='Nearby available'?btn('Log Alder Books · Only me','quick0','action'):go('Choose a place to log','Log'))+
     '<h3>Other places nearby</h3>'+list([1,2])+go('Saved destinations','Saved');break;
 case 'Focus':html=heading('Nearby / North Harbor','One place nearby')+'<div class="plate"><small>'+kinds[selected]+'</small><h3>'+places[selected]+'</h3></div>'+btn('View this place','place'+selected,'action')+btn('Next suggestion','next');break;
 case 'Log':html=heading('Only me · Private visit','Log a place')+(condition==='Nearby available'?'<p>Nearby in North Harbor</p>':'<p>'+esc(condition)+' · Search the demo place index.</p>')+'<label>Search places<input id="search" type="search" value="'+esc(query)+'" placeholder="Place name or category"></label><div id="results"></div>'+btn('Cancel','back');break;
 case 'Place':html=heading(kinds[selected],places[selected])+'<p>North Harbor</p>'+map([selected])+btn('Log a visit','confirm','action')+btn(db.saved.includes(selected)?'Remove from saved':'Want to go','save')+btn('Change place','change');break;
 case 'Confirm':html=heading('Confirm visit',places[selected])+'<p>'+kinds[selected]+' · North Harbor</p><label>Audience<select id="audience"><option>Only me</option><option>Friends</option></select></label><details><summary>Add a reaction or note</summary><label>Reaction<select id="reaction"><option></option><option>Loved it</option><option>Enjoyed it</option><option>Not for me</option></select></label><textarea id="note" aria-label="Private note"></textarea><label>Choose a demo photo<input id="photo" type="file" accept="image/*"></label></details>'+btn(visited.includes(selected)?'Log a revisit':'Log discovery','commit','action')+btn('Change place','change');break;
 case 'Receipt':html=heading('Visit ledger',receipt)+'<div class="stamp">Filed<strong>✓</strong>North Harbor</div><h3>'+places[selected]+'</h3><p>'+db.visits.at(-1)?.status+' · '+db.visits.at(-1)?.visibility+'</p>'+go('Open passport','Passport')+go('View in World','World')+btn('Done','back');break;
 case 'Activity':html=heading('Friends / dispatches','Activity')+(db.friend&&!db.blocked?'<small>Today · Mira Chen</small><h3>Discovered Alder Books</h3><p>Bookshop · North Harbor</p>'+btn('View discovery','place0','row')+btn(db.liked?'Appreciated ✓':'Appreciate','like')+btn(db.saved.includes(0)?'Saved ✓':'Want to go','saveFriend')+'<hr><p>You’re caught up.</p>':'<p>Your friends’ shared discoveries will appear here.</p>')+go('Manage friends','Friends');break;
 case 'Friends':html=heading('Connections','Friends')+'<label>Find by username<input id="friendSearch" placeholder="mira"></label><div id="friendResult"></div>';break;
 case 'Friend profile':html=heading('Shared with friends','Mira Chen')+(db.friend&&!db.blocked?list([0]):'<p>No shared discoveries.</p>')+btn(db.blocked?'Unblock Mira':'Block Mira','block')+btn('Report profile','report');break;
 case 'Saved':html=heading('Want to go','Saved destinations')+list(db.saved);break;
 case 'Adventure':html=heading('Experimental session',phase)+'<p>North Harbor · a two-stop bookshop and coffee walk.</p>'+map([0,2])+btn(({Setup:'Preview route',Route:'Start walk',Walking:'Pause',Paused:'Resume',Complete:'New adventure'})[phase],'advance','action')+(['Walking','Paused'].includes(phase)?btn('Finish walk','finish'):'')+(phase==='Complete'?'<p>Demo walk completed. Your route is private.</p>':'');break;
 case 'Settings':html=heading('Study controls','Settings')+'<p>New visits default to Only me. Each visit has its own audience.</p>'+btn('Retry pending visits','retry','row')+btn('Delete latest visit','delete','row')+go('Delete demo account','Delete account');break;
 case 'Delete account':html=heading('Local demo account','Erase this study history?')+btn('Erase local history','erase','action')+go('Cancel','Settings');break;
 }
 $('screen').innerHTML=html;$('screen').scrollTop=0;
 if(page==='Log')results();
 if(page==='Friends')friendResult();
}
function results(){const ids=places.map((_,i)=>i).filter(i=>(places[i]+' '+kinds[i]).toLowerCase().includes(query.toLowerCase()));$('results').innerHTML=ids.map(i=>btn('Log '+places[i]+'<br><small>'+kinds[i]+' · North Harbor</small>','quick'+i,'row')).join('')||'<p>No results. Try another spelling or category.</p>'}
function friendResult(){const q=$('friendSearch').value.trim().toLowerCase();$('friendResult').innerHTML='mira'.includes(q)?go('Mira Chen','Friend profile')+(db.blocked?'Blocked':btn(db.friend?'Remove friend':'Accept demo request','friend')):'No matching username.'}
$('concept').innerHTML=directions.map((d,i)=>'<option value="'+i+'">'+d[0]+'</option>').join('');$('concept').value=direction;
Object.keys(studies).forEach(s=>$('scenario').add(new Option(s,s)));
$('scenario').onchange=()=>{if($('scenario').value){page='Study';render()}};
$('concept').onchange=e=>{direction=Number(e.target.value);page=directions[direction][6];render()};
$('condition').onchange=()=>render();
document.addEventListener('input',e=>{if(e.target.id==='username')e.target.setCustomValidity('');if(e.target.id==='search'){query=e.target.value;results()}if(e.target.id==='friendSearch')friendResult()});
document.addEventListener('change',e=>{if(e.target.id==='zoom'){zoom=e.target.value;render()}});
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b)return;
 if(b.dataset.page){if(b.dataset.page==='Log'){back=page==='Log'?'Passport':page;query=''}page=b.dataset.page;render();return}
 const a=b.dataset.act;
 if(a.startsWith('quick')){
   const i=Number(a.slice(5));
   const revisit=db.visits.some(v=>v.i===i);
   const pending=['Offline','Sync failure'].includes($('condition').value);
   db.visits.push({i,t:Date.now(),visibility:'Only me',status:pending?'Pending sync':'Saved in demo',reaction:'',note:''});
   if(db.outing===i)delete db.outing;
   save();
   if(page==='Log')page=['Log','Receipt','Confirm'].includes(back)?'Discover':back;
   render();
   const message=document.createElement('p');
   message.className='inlineReceipt';
   message.textContent=places[i]+' · '+(revisit?'Revisit recorded':'Visit recorded')+(pending?' · Pending sync':' · Only me');
   $('screen').prepend(message);
   return
 }
 if(a.startsWith('interest')){db.interest=Number(a.slice(8))}
 else if(a.startsWith('outing')){db.outing=Number(a.slice(6));mystery=null}
 else if(a.startsWith('place')||a.startsWith('pick')){selected=Number(a.at(-1));page=a.startsWith('pick')?'Confirm':'Place'}
 else if(a.startsWith('filter'))filter=a.slice(6);
 else switch(a){
 case 'mystery':case 'shuffle':nextMystery();break;
 case 'reveal':revealed=true;break;
 case 'exitMystery':mystery=null;break;
 case 'endOuting':delete db.outing;break;
 case 'studyNext':{
   const study=$('scenario').value,choice=$('choice')?.value;
   if(study==='Category browsing')query=choice;
   if(choice && places.includes(choice))selected=places.indexOf(choice);
   page=studies[study][5];break
 }
 case 'zoomCity':zoom='City';break;
 case 'confirm':page='Confirm';break;
 case 'change':query='';page='Log';break;
 case 'commit':{const revisit=db.visits.some(v=>v.i===selected);db.visits.push({i:selected,t:Date.now(),visibility:$('audience').value,status:['Offline','Sync failure'].includes($('condition').value)?'Pending sync':'Saved in demo',reaction:$('reaction').value,note:$('note').value});receipt=revisit?'Revisit recorded':'Discovery recorded';page='Receipt';break}
 case 'save':case 'saveFriend':{const i=a==='saveFriend'?0:selected;db.saved=db.saved.includes(i)?db.saved.filter(x=>x!==i):[...db.saved,i];break}
 case 'like':db.liked=!db.liked;break;
 case 'friend':db.friend=!db.friend;break;
 case 'block':db.blocked=!db.blocked;db.friend=false;page='Friends';break;
 case 'report':b.textContent='Report recorded in demo';b.disabled=true;return;
 case 'retry':if(['Offline','Sync failure'].includes($('condition').value)){b.textContent='Still offline or unavailable · retry later';return}db.visits.forEach(v=>v.status='Saved in demo');page='Passport';break;
 case 'delete':db.visits.pop();page='Passport';break;
 case 'erase':db=structuredClone(initial);page='Welcome';break;
 case 'name':if(!$('username').value.trim()){ $('username').setCustomValidity('Enter a display name');$('username').reportValidity();return}db.user=$('username').value.trim();page='Permission';break;
 case 'allow':case 'deny':$('condition').value=a==='deny'?'Location denied':'Nearby available';page='Log';back='Passport';break;
 case 'advance':phase=({Setup:'Route',Route:'Walking',Walking:'Paused',Paused:'Walking',Complete:'Setup'})[phase];break;
 case 'finish':phase='Complete';break;
 case 'next':selected=(selected+1)%3;break;
 case 'back':page=['Receipt','Confirm','Log'].includes(back)?'Passport':back;break;
 }
 save();render()
});render();

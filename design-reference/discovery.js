'use strict';
const interests = ['Culture', 'Outdoors', 'Coffee'];
const neighborhoods = ['Quay Street', 'North Ridge', 'Ferry Lane', 'Museum Row', 'West Marsh', 'Market Square'];
const walkTimes = [7, 14, 5, 12, 10, 8];
const clues = [
  'Look for a narrow storefront with shelves tucked beneath the stairs.',
  'Climb above the harbor for a clear view of the inlet.',
  'Follow the smell of coffee down a lane near the ferry.',
  'A former workshop holds a collection of local prints.',
  'A boardwalk winds through reeds at the water’s edge.',
  'Watch the square wake up from a sunny coffee counter.'
];
let mystery = null;
let revealed = false;
function itinerary(i) {
  return kinds[i]+' · '+walkTimes[i]+' min walk · '+neighborhoods[i];
}
function nextMystery(){
  const pool=places.map((_,i)=>i).filter(i=>i!==mystery);
  const preferred=pool.filter(i=>i%3===db.interest);
  mystery=preferred.length?preferred[Math.floor(Math.random()*preferred.length)]:pool[Math.floor(Math.random()*pool.length)];
  revealed=false;
}
function discoverHome(){
  if(Number.isInteger(db.outing)){
    const i=db.outing;
    return heading('Your outing',places[i])+'<p>'+itinerary(i)+'</p><div class="routeArt" aria-hidden="true">↗</div><p>'+clues[i]+'</p>'+btn('I visited · Log privately','quick'+i,'action')+btn('End outing','endOuting');
  }
  if(mystery!==null){
    return heading('Mystery outing',revealed?places[mystery]:'Your first clue')+'<div class="mysteryPanel"><small>'+walkTimes[mystery]+' min walk · North Harbor</small><h3>'+clues[mystery]+'</h3></div>'+
      (revealed?'<p>'+itinerary(mystery)+'</p>'+btn('Choose this outing','outing'+mystery,'action'):btn('Reveal destination','reveal','action'))+
      btn('Skip this place','shuffle')+btn('Exit mystery','exitMystery');
  }
  const chosen=Number.isInteger(db.interest);
  const choices=interests.map((name,i)=>'<button class="interest" aria-pressed="'+(db.interest===i)+'" data-act="interest'+i+'">'+name+'</button>').join('');
  const matches=chosen?places.map((_,i)=>i).filter(i=>i%3===db.interest):[];
  return heading('Discover · North Harbor','What feels good today?')+'<div class="interests">'+choices+'</div>'+
    (chosen?'<h3>Nearby for you</h3>'+matches.map(i=>btn('<strong>'+places[i]+'</strong><br><span>'+itinerary(i)+'</span>','outing'+i,'row')).join(''):'')+
    '<button class="mysteryPanel mysteryCard" data-act="mystery"><small>Surprise me</small><strong>Mystery outing</strong><span>Start with a clue <b aria-hidden="true">↗</b></span></button>'+
    (db.visits.length?'<h3>Last visited</h3>'+list([db.visits.at(-1).i]):'');
}

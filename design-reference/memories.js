'use strict';
function stopList(route){
 return '<ol class="stops memories">'+route.stops.map(i=>{
   const m=route.memories?.[i]||{};
   const picture=m.photo && (/^data:image\/jpeg;base64,[a-z0-9+/=]+$/i.test(m.photo)||m.photo==='photos/coffee.jpg');
   return '<li><div>'+button(places[i][0]+(m.rating?' <em>★ '+Number(m.rating)+'/5</em>':'')+'<small>'+places[i][2]+'</small>','place:'+i)+
     (m.caption?'<p>'+safeText(m.caption)+'</p>':'')+(picture?'<img class="stopPhoto" src="'+m.photo+'" alt="Photo from '+places[i][0]+'">':'')+'</div></li>';
 }).join('')+'</ol>';
}
function ratingSelect(i,value,scope){
 return '<label>'+ (scope==='private'?'Your private place rating':'Place rating')+'<select data-rating="'+scope+'" data-place="'+i+'"><option value="">Unrated</option>'+
 [1,2,3,4,5].map(n=>'<option value="'+n+'" '+(n===value?'selected':'')+'>'+n+' / 5'+(n===5?' · Loved it':'')+'</option>').join('')+'</select></label>';
}
function memoryEditor(i){
 const m=state.routeDraft.memories?.[i]||{};
 return '<details class="memoryEditor"><summary>Photo, caption &amp; rating</summary>'+ratingSelect(i,m.rating,'stop')+
 '<label>What did you do here?<textarea data-caption="'+i+'" maxlength="400" rows="2">'+safeText(m.caption||'')+'</textarea></label>'+
 (m.photo?'<img class="stopPhoto" src="'+m.photo+'" alt="Selected stop photo">'+button('Remove photo','removePhoto:'+i,'text'):'')+
 '<label>'+ (m.photo?'Replace photo':'Add photo')+'<input type="file" accept="image/*" data-photo="'+i+'"></label></details>';
}
function stopMemory(i){
 const draft=state.routeDraft;
 draft.memories??={};
 return draft.memories[i]??={};
}
async function storeStopPhoto(input){
 const file=input.files[0];
 if(!file)return;
 const i=Number(input.dataset.photo),draft=state.routeDraft;
 try{
   const bitmap=await createImageBitmap(file);
   const canvas=document.createElement('canvas'),scale=Math.min(1,720/Math.max(bitmap.width,bitmap.height));
   canvas.width=Math.max(1,Math.round(bitmap.width*scale));canvas.height=Math.max(1,Math.round(bitmap.height*scale));
   canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close();
   if(draft!==state.routeDraft||!draft.stops.includes(i)||!input.isConnected)return;
   const m=stopMemory(i),old=m.photo;m.photo=canvas.toDataURL('image/jpeg',.7);
   try{persist()}catch(error){m.photo=old;throw error}
   const editor=input.closest('details');editor.outerHTML=memoryEditor(i).replace('<details ','<details open ');
 }catch{notify('Photo could not be saved. Try a smaller JPEG or remove a photo.')}
}
document.addEventListener('change',e=>{
 const input=e.target;
 if(input.matches('[data-photo]')){storeStopPhoto(input);return}
 if(!input.matches('[data-rating]'))return;
 const i=Number(input.dataset.place),n=Number(input.value);
 if(input.dataset.rating==='private'){state.placeRatings??={};state.placeRatings[i]=n;}
 else stopMemory(i).rating=n;
 persist();
});
document.addEventListener('input',e=>{
 if(e.target.matches('[data-caption]')){stopMemory(Number(e.target.dataset.caption)).caption=e.target.value;persist()}
});
function friendTake(i){
 const m=sampleRoute.memories[i];
 if(!m||state.blocked||state.friend===false)return '';
 return '<section class="friendTake"><h3>Mira’s take · ★ '+m.rating+'/5</h3><p>'+safeText(m.caption)+'</p></section>';
}

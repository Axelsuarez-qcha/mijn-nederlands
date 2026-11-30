(()=>{
'use strict';
const catalog=window.mijnIslandPhrases||[];
const anchor=document.querySelector('.soundpanel');
if(!catalog.length||!anchor)return;
const K='mijn_nederlands_feedback_v1';
let data={};try{data=JSON.parse(localStorage.getItem(K)||'{}')||{}}catch{}
const style=document.createElement('style');style.textContent='.fbpanel{background:#fff;border:1px solid #dce7dc;border-radius:16px;padding:17px;margin:16px 0}.fbpanel h3{margin:0 0 8px}.fbpanel .sub{font-size:13px;color:#607166}.fbrow{padding:10px 0;border-bottom:1px solid #e8eee8}.fbrow strong{display:block;font-size:14px;margin-bottom:8px}.fbbuttons{display:flex;flex-wrap:wrap;gap:6px}.fbpanel button,.fbpanel select{border:1px solid #c9dcca;border-radius:9px;padding:9px;font:inherit;background:#f5faf5;color:#264837}.fbpanel button.active,.fbpanel button.main{background:#206c50;color:white;border-color:#206c50}.fbpanel input[type=text],.fbpanel textarea{margin:7px 0;width:100%}.fbpanel textarea{min-height:90px}.fbstatus{min-height:19px;color:#216b4b;font-size:13px}';document.head.appendChild(style);
const root=document.createElement('div');root.className='fbpanel';
root.innerHTML='<h3>📝 Feedback de la isla</h3><p class="sub">Evaluá cada frase. Las fluidas no aparecerán como pendientes en tus próximas clases Live.</p><label for="fbIsland">Elegir isla</label><select id="fbIsland"></select><p class="sub" id="fbSummary"></p><div id="fbRows"></div><label for="fbNotes">Observaciones sobre esta isla</label><textarea id="fbNotes" placeholder="Ej.: Me cuesta pronunciar uit y hacer preguntas."></textarea><button id="fbSave" class="main" type="button">Guardar feedback de la isla</button><p class="fbstatus" id="fbStatus" role="status"></p><p class="sub">Para reunir los pendientes de todas las islas y preparar una clase, entrá en la pestaña <strong>Clases Live</strong>.</p>';
anchor.after(root);
const $=id=>document.getElementById(id);
$('fbIsland').innerHTML=catalog.map(x=>'<option value="'+x.id+'">'+x.name+'</option>').join('');
let id='i001',draft=null,dirty=false;
function save(){
 data[id]={ratings:{...(draft.ratings||{})},phraseNotes:{...(draft.phraseNotes||{})},notes:draft.notes||'',updated:new Date().toISOString()};
 try{localStorage.setItem(K,JSON.stringify(data));dirty=false;window.dispatchEvent(new Event('mijn:dictionary-updated'));$('fbStatus').textContent='Feedback guardado.'}catch(e){$('fbStatus').textContent='No pude guardar los cambios: '+e.message}
}
function select(next,finished=false){
 if(dirty)save();id=next;
 draft=JSON.parse(JSON.stringify(data[id]||{ratings:{},phraseNotes:{},notes:''}));
 draft.ratings=draft.ratings||{};draft.phraseNotes=draft.phraseNotes||{};
 $('fbIsland').value=id;$('fbNotes').value=draft.notes||'';
 $('fbStatus').textContent=finished?'¡Isla terminada! Marcá qué te salió bien y qué necesita práctica.':'';
 $('fbRows').replaceChildren();const lines=catalog.find(x=>x.id===id).lines;
 const count=()=>{const v=Object.values(draft.ratings);$('fbSummary').textContent=v.filter(x=>x==='fluent').length+' fluidas · '+v.filter(x=>x==='practice').length+' para practicar · '+(lines.length-v.length)+' sin evaluar'};
 lines.forEach((phrase,i)=>{
  const div=document.createElement('div');div.className='fbrow';
  const label=document.createElement('strong');label.textContent=(i+1)+'. '+phrase;div.appendChild(label);
  const grp=document.createElement('div');grp.className='fbbuttons';
  [['fluent','✓ Fluida'],['practice','↻ Practicar'],['unset','Sin evaluar']].forEach(([rating,title])=>{
   const b=document.createElement('button');b.type='button';b.textContent=title;b.classList.toggle('active',(draft.ratings[i]||'unset')===rating);
   b.onclick=()=>{if(rating==='unset')delete draft.ratings[i];else draft.ratings[i]=rating;dirty=true;[...grp.children].forEach(x=>x.classList.toggle('active',x===b));count();$('fbStatus').textContent='Cambios sin guardar'};
   grp.appendChild(b);
  });
  div.appendChild(grp);
  const note=document.createElement('input');note.type='text';note.setAttribute('aria-label','Dificultad específica con '+phrase);note.placeholder='¿Qué te cuesta de esta frase?';note.value=draft.phraseNotes[i]||'';
  note.oninput=()=>{draft.phraseNotes[i]=note.value;dirty=true;$('fbStatus').textContent='Cambios sin guardar'};
  div.appendChild(note);$('fbRows').appendChild(div);
 });count()
}
$('fbIsland').onchange=e=>select(e.target.value);
$('fbNotes').oninput=e=>{draft.notes=e.target.value;dirty=true;$('fbStatus').textContent='Cambios sin guardar'};
$('fbSave').onclick=save;
window.addEventListener('mijn:island-ended',e=>{const next=e.detail&&e.detail.islandId;if(!catalog.some(x=>x.id===next))return;select(next,true);if(!document.hidden&&!window.mijnPlaylistActive)root.scrollIntoView({behavior:'smooth',block:'start'})});
window.addEventListener('pagehide',()=>{if(dirty)save()});
select('i001');
})();
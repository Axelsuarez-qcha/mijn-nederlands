(()=>{
'use strict';
const catalog=window.mijnIslandPhrases||[];
const anchor=document.querySelector('.soundpanel');
if(!catalog.length||!anchor)return;
const K='mijn_nederlands_feedback_v1';
let savedData={};try{savedData=JSON.parse(localStorage.getItem(K)||'{}')||{}}catch{}
const st=document.createElement('style');st.textContent='.fbpanel{background:#fff;border:1px solid #dce7dc;border-radius:16px;margin:16px 0;padding:16px}.fbpanel h3{margin:0 0 8px}.fbpanel p{font-size:13px;color:#607166}.fbrow{border-bottom:1px solid #e8eee8;padding:11px 0}.fbrow strong{display:block;font-size:14px;margin-bottom:8px}.fbbuttons{display:flex;flex-wrap:wrap;gap:6px}.fbpanel button,.fbpanel select{border:1px solid #c9dcca;border-radius:9px;padding:9px;font:inherit;background:#f5faf5;color:#264837}.fbpanel button.active,.fbpanel button.main{background:#206c50;color:white;border-color:#206c50}.fbpanel textarea{width:100%;min-height:110px;margin:8px 0}.fbactions{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.fbstatus{font-size:13px;color:#216b4b;min-height:20px}';document.head.appendChild(st);
const root=document.createElement('div');root.className='fbpanel';root.innerHTML='<h3>📝 Feedback de la isla</h3><p>Al terminar, marcá las frases que decís con fluidez y las que necesitás practicar. El feedback se guarda en tu celular.</p><label for="fbIsland">Isla</label><select id="fbIsland"></select><p id="fbSummary"></p><div id="fbRows"></div><label for="fbNotes">¿Qué te cuesta y qué querés aprender?</label><textarea id="fbNotes" placeholder="Me cuesta responder rápido, pronunciar algunas palabras, construir preguntas..."></textarea><div class="fbactions"><button id="fbSave" class="main" type="button">Guardar feedback</button><button id="fbCopy" type="button">Copiar para ChatGPT</button><button id="fbShare" type="button">Compartir</button></div><div class="fbstatus" id="fbStatus" role="status" aria-live="polite"></div><p>Para usarlo en una clase Live, enviá el texto a esta conversación antes de empezar. La app no tiene acceso automático a los chats.</p>';
anchor.after(root);
const $=id=>document.getElementById(id);
$('fbIsland').innerHTML=catalog.map(x=>'<option value="'+x.id+'">'+x.name+'</option>').join('');
let id='i001',draft=null,dirty=false;
const getIsland=()=>catalog.find(x=>x.id===id);
function count(){const v=Object.values(draft.ratings);$('fbSummary').textContent=v.filter(x=>x==='fluent').length+' fluidas · '+v.filter(x=>x==='practice').length+' para repasar · '+(getIsland().lines.length-v.length)+' sin evaluar'}
function persist(){savedData[id]={ratings:{...draft.ratings},notes:draft.notes,updated:new Date().toISOString()};localStorage.setItem(K,JSON.stringify(savedData));dirty=false;$('fbStatus').textContent='Feedback guardado'}
function choose(next,completed){
 if(dirty)persist();
 id=next;draft=JSON.parse(JSON.stringify(savedData[id]||{ratings:{},notes:''}));dirty=false;
 $('fbIsland').value=id;$('fbNotes').value=draft.notes;$('fbStatus').textContent=completed?'¡Isla terminada! Marcá cómo te salieron las frases.':'';
 $('fbRows').replaceChildren();
 getIsland().lines.forEach((phrase,i)=>{
  const div=document.createElement('div');div.className='fbrow';
  const label=document.createElement('strong');label.textContent=(i+1)+'. '+phrase;div.appendChild(label);
  const grp=document.createElement('div');grp.className='fbbuttons';
  [['fluent','✓ Fluida'],['practice','↻ Practicar'],['unset','Sin evaluar']].forEach(([val,txt])=>{
   const b=document.createElement('button');b.type='button';b.textContent=txt;
   if((draft.ratings[i]||'unset')===val)b.classList.add('active');
   b.onclick=()=>{if(val==='unset')delete draft.ratings[i];else draft.ratings[i]=val;dirty=true;for(const x of grp.children)x.classList.toggle('active',x===b);count();$('fbStatus').textContent='Cambios sin guardar'};
   grp.appendChild(b);
  });div.appendChild(grp);$('fbRows').appendChild(div);
 });count()
}
function prompt(){
 const isl=getIsland(),flu=[],needs=[];
 isl.lines.forEach((s,i)=>{if(draft.ratings[i]==='fluent')flu.push('- '+s);if(draft.ratings[i]==='practice')needs.push('- '+s)});
 return ['Quiero preparar mi próxima clase de neerlandés en modo Voz (Live).',
 'Isla: '+isl.name,
 'Frases que me salen fluidas:\n'+(flu.join('\n')||'(sin marcar)'),
 'Frases que necesito practicar:\n'+(needs.join('\n')||'(sin marcar)'),
 'Mis dificultades y objetivos:\n'+(draft.notes.trim()||'(sin notas)'),
 'Diseñá una clase de 30 minutos priorizando estos errores y situaciones cotidianas. Hablame principalmente en neerlandés de Países Bajos, con pronunciación natural. Seguí mis respuestas sin interrumpir por cada error y dame correcciones de gramática, vocabulario y pronunciación al final. No asumas que memorizar una frase significa dominarla.'
 ].join('\n\n')
}
$('fbIsland').onchange=e=>choose(e.target.value,false);
$('fbNotes').oninput=e=>{draft.notes=e.target.value;dirty=true;$('fbStatus').textContent='Cambios sin guardar'};
$('fbSave').onclick=persist;
$('fbCopy').onclick=async()=>{persist();try{await navigator.clipboard.writeText(prompt());$('fbStatus').textContent='¡Copiado! Pegalo en este chat antes de iniciar la clase Live.'}catch{$('fbStatus').textContent='No pude copiar automáticamente. Probá Compartir.'}};
$('fbShare').onclick=async()=>{persist();if(navigator.share){try{await navigator.share({title:'Mi feedback de neerlandés',text:prompt()});$('fbStatus').textContent='Compartido'}catch(e){if(e.name!=='AbortError')$('fbStatus').textContent='No se pudo compartir; probá Copiar'}}else{$('fbCopy').click()}};
window.addEventListener('mijn:island-ended',e=>{const next=e.detail&&e.detail.islandId;if(!catalog.some(x=>x.id===next))return;choose(next,true);if(!document.hidden)root.scrollIntoView({behavior:'smooth',block:'start'})});
choose('i001',false);
})();
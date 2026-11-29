(()=>{
'use strict';
const catalog=window.mijnIslandPhrases||[];
const anchor=document.querySelector('.soundpanel');
if(!catalog.length||!anchor)return;
const K='mijn_nederlands_feedback_v1';
const GK='mijn_nederlands_global_feedback_v1';
let savedData={};try{savedData=JSON.parse(localStorage.getItem(K)||'{}')||{}}catch{}
const st=document.createElement('style');st.textContent='.fbpanel{background:#fff;border:1px solid #dce7dc;border-radius:16px;margin:16px 0;padding:16px}.fbpanel h3{margin:0 0 8px}.fbpanel p{font-size:13px;color:#607166}.fbrow{border-bottom:1px solid #e8eee8;padding:11px 0}.fbrow strong{display:block;font-size:14px;margin-bottom:8px}.fbbuttons{display:flex;flex-wrap:wrap;gap:6px}.fbpanel button,.fbpanel select{border:1px solid #c9dcca;border-radius:9px;padding:9px;font:inherit;background:#f5faf5;color:#264837}.fbpanel button.active,.fbpanel button.main{background:#206c50;color:white;border-color:#206c50}.fbpanel textarea{width:100%;min-height:110px;margin:8px 0}.fbactions{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.fbstatus{font-size:13px;color:#216b4b;min-height:20px}';document.head.appendChild(st);
const root=document.createElement('div');root.className='fbpanel';root.innerHTML='<h3>📝 Feedback por isla</h3><p>Al terminar, marcá las frases que decís con fluidez y las que necesitás practicar. El feedback se guarda en tu celular.</p><label for="fbIsland">Isla</label><select id="fbIsland"></select><p id="fbSummary"></p><div id="fbRows"></div><label for="fbNotes">Detalles de pronunciación, gramática o dificultades en esta isla</label><textarea id="fbNotes" placeholder="Me cuesta responder rápido, pronunciar algunas palabras, construir preguntas..."></textarea><div class="fbactions"><button id="fbSave" class="main" type="button">Guardar feedback</button><button id="fbCopy" type="button">Copiar todas las islas</button><button id="fbShare" type="button">Compartir resumen completo</button></div><div class="fbstatus" id="fbStatus" role="status" aria-live="polite"></div><p>Para usarlo en una clase Live, enviá el texto a esta conversación antes de empezar. La app no tiene acceso automático a los chats.</p>';
anchor.after(root);
const central=document.createElement('section');central.className='fbpanel';central.id='fbCentral';
central.innerHTML='<h3>🎯 Preparar la clase Live</h3><p>El resumen incluye todas las frases marcadas «Practicar» y tus notas de cada isla. Las fluidas no se incluyen como ejercicios pendientes.</p><label for="fbGeneral">Feedback general y objetivos de la próxima clase</label><textarea id="fbGeneral" placeholder="Ej.: Me cuesta formular preguntas, conjugar el pasado y entender a velocidad normal."></textarea><div class="fbactions"><button id="fbGlobalSave" type="button">Guardar objetivos generales</button><button id="fbGlobalCopy" class="main" type="button">Copiar prompt completo para ChatGPT</button><button id="fbGlobalShare" type="button">Compartir prompt</button></div><div class="fbstatus" id="fbGlobalStatus" role="status" aria-live="polite"></div><hr><h4>Registro de la clase</h4><p>Después de hacer la clase de 30 minutos en ChatGPT Live, confirmá que la terminaste para sumar el tiempo al historial. No se registra al copiar el prompt.</p><button id="fbLiveDone" class="main" type="button">✓ Terminé mi clase Live — sumar 30 min</button><p id="fbLiveStatus" role="status" class="fbstatus"></p>';
root.after(central);

const $=id=>document.getElementById(id);
$('fbIsland').innerHTML=catalog.map(x=>'<option value="'+x.id+'">'+x.name+'</option>').join('');
let id='i001',draft=null,dirty=false;
const getIsland=()=>catalog.find(x=>x.id===id);
function count(){const v=Object.values(draft.ratings);$('fbSummary').textContent=v.filter(x=>x==='fluent').length+' fluidas · '+v.filter(x=>x==='practice').length+' para repasar · '+(getIsland().lines.length-v.length)+' sin evaluar'}
function persist(){savedData[id]={ratings:{...draft.ratings},phraseNotes:{...(draft.phraseNotes||{})},notes:draft.notes,updated:new Date().toISOString()};localStorage.setItem(K,JSON.stringify(savedData));dirty=false;$('fbStatus').textContent='Feedback guardado'}
function choose(next,completed){
 if(dirty)persist();
 id=next;draft=JSON.parse(JSON.stringify(savedData[id]||{ratings:{},phraseNotes:{},notes:''}));dirty=false;draft.phraseNotes=draft.phraseNotes||{};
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
  });div.appendChild(grp);const note=document.createElement('input');note.type='text';note.setAttribute('aria-label','Dificultad específica con esta frase');note.placeholder='¿Qué te cuesta de esta frase? Ej.: pronunciar uit';note.value=draft.phraseNotes[i]||'';note.oninput=()=>{draft.phraseNotes[i]=note.value;dirty=true;$('fbStatus').textContent='Cambios sin guardar'};div.appendChild(note);$('fbRows').appendChild(div);
 });count()
}
function prompt(){
 const all={...savedData,[id]:{ratings:{...draft.ratings},phraseNotes:{...(draft.phraseNotes||{})},notes:draft.notes}};
 const parts=[];
 let totalPending=0;
 for(const island of catalog){
  const fb=all[island.id]||{ratings:{},notes:''};
  const needs=island.lines.map((p,i)=>({text:p,index:i})).filter(x=>fb.ratings&&fb.ratings[x.index]==='practice');
  const notes=(fb.notes||'').trim();
  if(!needs.length&&!notes)continue;
  totalPending+=needs.length;
  parts.push('ISLA '+island.name+'\n'+(needs.length?'Frases para practicar:\n'+needs.map(p=>'- '+p.text+((fb.phraseNotes||{})[p.index]?' | Dificultad: '+fb.phraseNotes[p.index]:'')).join('\n'):'Sin frases pendientes marcadas.')+(notes?'\nDificultades concretas: '+notes:''));
 }
 const general=($('fbGeneral').value||'').trim();
 return [
 'Prepará mi próxima clase Live de neerlandés de 30 minutos utilizando el siguiente feedback consolidado de Mijn Nederlands.',
 'FEEDBACK DE TODAS LAS ISLAS:\n'+(parts.join('\n\n')||'No hay frases marcadas como pendientes.'),
 'OBJETIVOS GENERALES:\n'+(general||'No agregué objetivos generales.'),
 'Total de frases pendientes: '+totalPending+'.',
 'Priorizá las frases marcadas como Practicar y los errores específicos, especialmente la pronunciación y la gramática. Omití las frases marcadas como fluidas en los ejercicios de repaso; podés usarlas como contexto si aparecen espontáneamente. No presupongas que una frase no evaluada está dominada.',
 'Hablame principalmente en neerlandés cotidiano de Países Bajos, con pronunciación natural. Hacé preguntas espontáneas y simulaciones reales. Si se entiende lo que digo, seguí sin interrumpir por cada error y dame un feedback breve al terminar. Adaptá el nivel según mis respuestas.'
 ].join('\n\n')
}
$('fbIsland').onchange=e=>choose(e.target.value,false);
$('fbNotes').oninput=e=>{draft.notes=e.target.value;dirty=true;$('fbStatus').textContent='Cambios sin guardar'};
$('fbSave').onclick=persist;
$('fbCopy').onclick=async()=>{persist();try{await navigator.clipboard.writeText(prompt());$('fbStatus').textContent='¡Copiado! Pegalo en este chat antes de iniciar la clase Live.'}catch{$('fbStatus').textContent='No pude copiar automáticamente. Probá Compartir.'}};
$('fbShare').onclick=async()=>{persist();if(navigator.share){try{await navigator.share({title:'Mi feedback de neerlandés',text:prompt()});$('fbStatus').textContent='Compartido'}catch(e){if(e.name!=='AbortError')$('fbStatus').textContent='No se pudo compartir; probá Copiar'}}else{$('fbCopy').click()}};

$('fbGeneral').value=localStorage.getItem(GK)||'';
function saveAll(){persist();localStorage.setItem(GK,$('fbGeneral').value);$('fbGlobalStatus').textContent='Feedback general guardado';}
$('fbGlobalSave').onclick=saveAll;
async function copyAll(){saveAll();const text=prompt();try{await navigator.clipboard.writeText(text);$('fbGlobalStatus').textContent='Prompt completo copiado. Pegalo en ChatGPT antes de iniciar Live.'}catch{$('fbGlobalStatus').textContent='No pude copiarlo. Probá Compartir.'}}
async function shareAll(){saveAll();if(navigator.share){try{await navigator.share({title:'Mi plan de clase de neerlandés',text:prompt()});$('fbGlobalStatus').textContent='Compartido'}catch(e){if(e.name!=='AbortError')$('fbGlobalStatus').textContent='No se pudo compartir; probá copiar.'}}else await copyAll()}
$('fbCopy').onclick=copyAll;$('fbShare').onclick=shareAll;
$('fbGlobalCopy').onclick=copyAll;$('fbGlobalShare').onclick=shareAll;
$('fbLiveDone').onclick=()=>{
 if(!confirm('¿Confirmás que ya terminaste tu clase Live de 30 minutos?'))return;
 if(typeof window.recordLiveClass!=='function'){$('fbLiveStatus').textContent='La función de registro no está disponible todavía.';return}
 const res=window.recordLiveClass();
 $('fbLiveStatus').textContent=res.ok?'Clase Live registrada: +'+res.minutes+' minutos. ¡Goed gedaan!':res.reason;
};
window.addEventListener('mijn:island-ended',e=>{const next=e.detail&&e.detail.islandId;if(!catalog.some(x=>x.id===next))return;choose(next,true);if(!document.hidden)root.scrollIntoView({behavior:'smooth',block:'start'})});
choose('i001',false);
})();
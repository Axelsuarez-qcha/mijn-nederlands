(()=>{
'use strict';
const host=document.getElementById('phraseInbox');if(!host)return;
const KEY='mijn_nederlands_phrase_inbox_v1';
let db={groups:[],phrases:[]};
try{const data=JSON.parse(localStorage.getItem(KEY)||'{}');if(data&&Array.isArray(data.groups)&&Array.isArray(data.phrases))db=data}catch{}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','"':'&quot;'}[c]));
const css=document.createElement('style');css.textContent='.phr-panel{border:1px solid #dce7dc;background:#fff;border-radius:17px;padding:17px;margin:12px 0 18px}.phr-panel h3{margin:0 0 12px}.phr-panel label{display:block;color:#365749;font-weight:650;font-size:13px;margin:11px 0 5px}.phr-panel input,.phr-panel select,.phr-panel textarea{width:100%;font:inherit;max-width:100%}.phr-panel textarea{min-height:84px}.phr-panel button{border:1px solid #c8daca;border-radius:10px;padding:10px 12px;font:inherit;background:#edf5ee;color:#1c523e}.phr-panel button.primary{background:#206f52;color:white}.phr-actions{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.phr-card{padding:13px 0;border-top:1px solid #e6eee6}.phr-card:first-child{border-top:0}.phr-card p{margin:7px 0;white-space:pre-wrap;overflow-wrap:anywhere}.phr-meta{font-size:12px;color:#607166}.phr-status{min-height:20px;font-size:13px;color:#236545}.phr-group-title{font-size:14px;font-weight:700;color:#214d3a;margin:15px 0 6px}.phr-muted{color:#607166;font-size:13px}.phr-counter{font-variant-numeric:tabular-nums;font-weight:650;color:#315b45}.phr-inline{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:500px){.phr-inline{grid-template-columns:1fr}}';document.head.appendChild(css);
host.innerHTML='<div class="phr-panel"><h3>➕ Guardar una frase</h3><form id="phraseAddForm"><label for="phraseText">¿Qué querés aprender a decir?</label><textarea id="phraseText" required maxlength="2000" placeholder="Ej.: ¿Podrías hablar un poco más despacio? / Can I use this machine?"></textarea><div class="phr-inline"><div><label for="phraseLanguage">Idioma de origen</label><select id="phraseLanguage"><option value="Español">Español</option><option value="Inglés">Inglés</option><option value="Otro / mixto">Otro / mixto</option></select></div><div><label for="phraseGroup">Agrupar en isla</label><select id="phraseGroup"></select></div></div><div class="phr-actions"><button type="submit" class="primary">Guardar frase</button></div><div id="phraseStatus" class="phr-status" role="status" aria-live="polite"></div></form></div><div class="phr-panel"><h3>📁 Organizar futuras islas</h3><label for="newGroupName">Nombre de la nueva isla</label><input id="newGroupName" maxlength="100" placeholder="Ej.: Restaurante, entrevistas, llamadas al médico"><label for="newGroupNotes">Objetivo o contexto (opcional)</label><textarea id="newGroupNotes" placeholder="Ej.: Quiero aprender a reservar una mesa y explicar alergias."></textarea><div class="phr-actions"><button id="createGroup" type="button">Crear isla</button></div><div id="groupStatus" class="phr-status" role="status"></div></div><div class="phr-panel"><h3>🗂️ Mis frases pendientes <span id="phraseCount" class="phr-counter"></span></h3><p class="phr-muted">Podés cambiar una frase de grupo, editarla o eliminarla antes de exportar. Los cambios se guardan automáticamente en este celular.</p><div id="phraseList"></div></div><div class="phr-panel"><h3>📤 Enviar a ChatGPT</h3><p class="phr-muted">Se prepara un único texto con las islas propuestas y las frases sueltas. Pegalo en un chat de este proyecto para crear nuevas Language Islands en neerlandés. ChatGPT no recibe los datos automáticamente desde esta web.</p><div class="phr-actions"><button id="phraseCopy" class="primary" type="button">Copiar todas las frases</button><button id="phraseShare" type="button">Compartir con ChatGPT</button></div><div id="exportStatus" class="phr-status" role="status" aria-live="polite"></div><details><summary>Vista previa del texto para ChatGPT</summary><textarea id="phrasePreview" readonly style="min-height:210px;margin-top:12px"></textarea></details></div>';
const $=id=>document.getElementById(id);
function persist(){try{localStorage.setItem(KEY,JSON.stringify(db));return true}catch(e){$('phraseStatus').textContent='No pude guardar los datos en este navegador: '+e.message;return false}}
function groupOptions(selected=''){return '<option value="">Sin isla · Frases sueltas</option>'+db.groups.map(g=>'<option value="'+esc(g.id)+'"'+(selected===g.id?' selected':'')+'>'+esc(g.name)+'</option>').join('')}
function redraw(){
 $('phraseGroup').innerHTML=groupOptions();
 $('phraseCount').textContent='('+db.phrases.length+')';
 const root=$('phraseList');root.replaceChildren();
 const sections=[{id:'',name:'Frases sueltas'},...db.groups.map(x=>({...x}))];
 for(const g of sections){
  const phrases=db.phrases.filter(x=>x.groupId===g.id);
  if(!phrases.length&&!g.id)continue;
  const title=document.createElement('div');title.className='phr-group-title';title.textContent=g.name+' · '+phrases.length+' frases';root.appendChild(title);
  if(g.notes){const d=document.createElement('p');d.className='phr-muted';d.textContent=g.notes;root.appendChild(d)}
  if(g.id){
   const actions=document.createElement('div');actions.className='phr-actions';
   const rename=document.createElement('button');rename.type='button';rename.textContent='Editar isla';rename.onclick=()=>{const name=prompt('Nombre de la isla',g.name);if(name===null)return;const value=name.trim();if(!value)return;const notes=prompt('Objetivo/contexto de la isla',g.notes||'');if(notes===null)return;const match=db.groups.find(x=>x.id===g.id);match.name=value;match.notes=notes.trim();persist();redraw()};
   const remove=document.createElement('button');remove.type='button';remove.textContent='Eliminar grupo';remove.onclick=()=>{if(!confirm('¿Eliminar este grupo? Sus frases volverán a Frases sueltas.'))return;db.groups=db.groups.filter(x=>x.id!==g.id);db.phrases.forEach(x=>{if(x.groupId===g.id)x.groupId=''});persist();redraw()};
   actions.append(rename,remove);root.appendChild(actions)
  }
  for(const item of phrases){
   const card=document.createElement('div');card.className='phr-card';
   const p=document.createElement('p');p.textContent=item.text;card.appendChild(p);
   const meta=document.createElement('div');meta.className='phr-meta';meta.textContent=item.language;card.appendChild(meta);
   const actions=document.createElement('div');actions.className='phr-actions';
   const edit=document.createElement('button');edit.type='button';edit.textContent='Editar';edit.onclick=()=>{const updated=prompt('Editar frase',item.text);if(updated===null)return;if(!updated.trim())return;item.text=updated.trim();persist();redraw()};
   const move=document.createElement('select');move.setAttribute('aria-label','Grupo para '+item.text);move.innerHTML=groupOptions(item.groupId);move.value=item.groupId;move.onchange=()=>{item.groupId=move.value;persist();redraw()};
   const remove=document.createElement('button');remove.type='button';remove.textContent='Eliminar';remove.onclick=()=>{if(!confirm('¿Eliminar esta frase?'))return;db.phrases=db.phrases.filter(x=>x.id!==item.id);persist();redraw()};
   actions.append(edit,move,remove);card.appendChild(actions);root.appendChild(card);
  }
 }
 if(!db.phrases.length){const empty=document.createElement('p');empty.className='phr-muted';empty.textContent='Todavía no guardaste frases. Agregá una arriba para empezar.';root.appendChild(empty)}
 $('phrasePreview').value=exportPrompt()
}
function exportPrompt(){
 const parts=[
 'Estoy construyendo nuevas Language Islands para mi aplicación personal Mijn Nederlands. A continuación te paso frases que escribí en español, inglés o una mezcla de idiomas.',
 'INSTRUCCIONES PARA CHATGPT:',
 '1. Traduce cada frase al neerlandés natural de Países Bajos, apropiado para situaciones cotidianas. Mantené su intención y contexto.',
 '2. Respeta las categorías/islas que definí. Los grupos con menos de diez frases pueden completarse con propuestas útiles, distinguiendo claramente las frases nuevas sugeridas de las que envié.',
 '3. Las FRASES SUELTAS todavía no tienen isla: sugerí cómo agruparlas, sin asignarlas definitivamente sin mi confirmación.',
 '4. Priorizá bloques de 10 frases por isla para practicarlas con voz, repeticiones y pausas. Si una isla tiene más de diez, proponé dividirla en bloques.',
 '5. Antes de modificar el repositorio de GitHub, mostrame una propuesta con nombres, traducciones y composición de las islas para que pueda revisarla y aprobarla.',
 '6. Una vez aprobadas, ayudame a incorporarlas a Mijn Nederlands (frases, feedback, audios y sesiones continuas), conservando el progreso existente. No afirmes que las incorporaste si todavía no lo hiciste.',
 '7. Este texto es una exportación manual de mi app. La app no sincroniza ni envía datos automáticamente.',
 '',
 'ISLAS PROPUESTAS:'
 ];
 if(!db.groups.length)parts.push('(Todavía no creé grupos.)');
 for(const g of db.groups){
  parts.push('\nISLA: '+g.name);
  if(g.notes)parts.push('Objetivo/contexto: '+g.notes);
  const items=db.phrases.filter(x=>x.groupId===g.id);
  if(!items.length)parts.push('(Todavía sin frases)');
  items.forEach((x,i)=>parts.push((i+1)+'. ['+x.language+'] '+x.text));
 }
 parts.push('\nFRASES SUELTAS:');
 const loose=db.phrases.filter(x=>!x.groupId);
 if(!loose.length)parts.push('(Ninguna)');
 loose.forEach((x,i)=>parts.push((i+1)+'. ['+x.language+'] '+x.text));
 return parts.join('\n')
}
$('phraseAddForm').onsubmit=e=>{e.preventDefault();const text=$('phraseText').value.trim();if(!text)return;db.phrases.push({id:uid(),text,language:$('phraseLanguage').value,groupId:$('phraseGroup').value,createdAt:new Date().toISOString()});if(persist()){$('phraseText').value='';$('phraseStatus').textContent='Frase guardada.';redraw()}};
$('createGroup').onclick=()=>{const name=$('newGroupName').value.trim();if(!name){$('groupStatus').textContent='Ingresá un nombre para la isla.';return}if(db.groups.some(x=>x.name.toLowerCase()===name.toLowerCase())){$('groupStatus').textContent='Ya existe una isla con ese nombre.';return}const id=uid();db.groups.push({id,name,notes:$('newGroupNotes').value.trim()});if(persist()){$('newGroupName').value='';$('newGroupNotes').value='';$('groupStatus').textContent='Isla creada. Ya podés asignarle frases.';redraw();$('phraseGroup').value=id}};
$('phraseCopy').onclick=async()=>{if(!db.phrases.length){$('exportStatus').textContent='Agregá por lo menos una frase antes de exportar.';return}try{await navigator.clipboard.writeText(exportPrompt());$('exportStatus').textContent='Texto copiado. Pegalo en un chat de Clases de holandés.'}catch{$('phrasePreview').value=exportPrompt();$('phrasePreview').focus();$('phrasePreview').select();$('exportStatus').textContent='No se pudo copiar automáticamente. Seleccioná y copiá el texto de la vista previa.'}};
$('phraseShare').onclick=async()=>{if(!db.phrases.length){$('exportStatus').textContent='Agregá por lo menos una frase antes de compartir.';return}if(navigator.share){try{await navigator.share({title:'Nuevas Language Islands para ChatGPT',text:exportPrompt()});$('exportStatus').textContent='Elegí ChatGPT en el menú, si aparece.'}catch(e){if(e.name!=='AbortError')$('exportStatus').textContent='No se pudo compartir; probá Copiar todas las frases.'}}else $('phraseCopy').click()};
redraw();
})();
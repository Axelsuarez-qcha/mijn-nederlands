(()=>{
'use strict';
const host=document.getElementById('phraseInbox');if(!host)return;
const KEY='mijn_nederlands_phrase_inbox_v1';
let db={groups:[],phrases:[],archives:[]};
try{const data=JSON.parse(localStorage.getItem(KEY)||'{}');if(data&&Array.isArray(data.groups)&&Array.isArray(data.phrases))db={...data,archives:Array.isArray(data.archives)?data.archives:[]}}catch{}
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,8);
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;','"':'&quot;'}[c]));
const css=document.createElement('style');css.textContent='.phr-panel{border:1px solid #dce7dc;background:#fff;border-radius:17px;padding:17px;margin:12px 0 18px}.phr-panel h3{margin:0 0 12px}.phr-panel label{display:block;color:#365749;font-weight:650;font-size:13px;margin:11px 0 5px}.phr-panel input,.phr-panel select,.phr-panel textarea{width:100%;font:inherit;max-width:100%}.phr-panel textarea{min-height:84px}.phr-panel button{border:1px solid #c8daca;border-radius:10px;padding:10px 12px;font:inherit;background:#edf5ee;color:#1c523e}.phr-panel button.primary{background:#206f52;color:white}.phr-actions{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.phr-card{padding:13px 0;border-top:1px solid #e6eee6}.phr-card:first-child{border-top:0}.phr-card p{margin:7px 0;white-space:pre-wrap;overflow-wrap:anywhere}.phr-meta{font-size:12px;color:#607166}.phr-status{min-height:20px;font-size:13px;color:#236545}.phr-group-title{font-size:14px;font-weight:700;color:#214d3a;margin:15px 0 6px}.phr-muted{color:#607166;font-size:13px}.phr-counter{font-variant-numeric:tabular-nums;font-weight:650;color:#315b45}.phr-inline{display:grid;grid-template-columns:1fr 1fr;gap:12px}@media(max-width:500px){.phr-inline{grid-template-columns:1fr}}';document.head.appendChild(css);
host.innerHTML='<div class="phr-panel"><h3>➕ Guardar una frase</h3><form id="phraseAddForm"><label for="phraseText">¿Qué querés aprender a decir?</label><textarea id="phraseText" required maxlength="2000" placeholder="Ej.: ¿Podrías hablar un poco más despacio? / Can I use this machine?"></textarea><div class="phr-inline"><div><label for="phraseLanguage">Idioma de origen</label><select id="phraseLanguage"><option value="Español">Español</option><option value="Inglés">Inglés</option><option value="Otro / mixto">Otro / mixto</option></select></div><div><label for="phraseGroup">Agrupar en isla</label><select id="phraseGroup"></select></div></div><div class="phr-actions"><button type="submit" class="primary">Guardar frase</button></div><div id="phraseStatus" class="phr-status" role="status" aria-live="polite"></div></form></div><div class="phr-panel"><h3>📁 Organizar futuras islas</h3><label for="newGroupName">Nombre de la nueva isla</label><input id="newGroupName" maxlength="100" placeholder="Ej.: Restaurante, entrevistas, llamadas al médico"><label for="newGroupNotes">Objetivo o contexto (opcional)</label><textarea id="newGroupNotes" placeholder="Ej.: Quiero aprender a reservar una mesa y explicar alergias."></textarea><div class="phr-actions"><button id="createGroup" type="button">Crear isla</button></div><div id="groupStatus" class="phr-status" role="status"></div></div><div class="phr-panel"><h3>🗂️ Mis frases pendientes <span id="phraseCount" class="phr-counter"></span></h3><p class="phr-muted">Podés cambiar una frase de grupo, editarla o eliminarla antes de exportar. Los cambios se guardan automáticamente en este celular.</p><div id="phraseList"></div></div><div class="phr-panel"><h3>✨ Crear islas con ChatGPT + Maarten</h3><p class="phr-muted">Guardá tus frases en español, copialas a ChatGPT y revisá la traducción natural. Cuando la apruebes, ChatGPT la publicará en GitHub: Maarten generará el MP3 automáticamente y la isla aparecerá en Mis islas y Sesión continua. No necesitás ElevenLabs. La web no envía datos a ChatGPT sin tu intervención.</p><div class="phr-actions"><button id="phraseCopy" class="primary" type="button">Preparar isla en ChatGPT</button><button id="phraseShare" type="button">Compartir con ChatGPT</button><button id="phraseArchive" type="button">Archivar y limpiar propuestas</button></div><div id="exportStatus" class="phr-status" role="status" aria-live="polite"></div><details><summary>Vista previa del texto para ChatGPT</summary><textarea id="phrasePreview" readonly style="min-height:210px;margin-top:12px"></textarea></details></div><div class="phr-panel"><h3>🗃️ Propuestas archivadas <span id="archiveCount" class="phr-counter"></span></h3><p class="phr-muted">Cuando limpies las propuestas, se conservará aquí una copia para recuperarlas si las necesitás. No se exportan nuevamente mientras estén archivadas.</p><div id="archiveList"></div></div>';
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
 $('phrasePreview').value=exportPrompt();
 redrawArchives()
}
function redrawArchives(){
 $('archiveCount').textContent='('+db.archives.length+')';
 const root=$('archiveList');root.replaceChildren();
 if(!db.archives.length){const p=document.createElement('p');p.className='phr-muted';p.textContent='Todavía no hay propuestas archivadas.';root.appendChild(p);return}
 for(const a of db.archives.slice().reverse()){
  const wrap=document.createElement('div');wrap.className='phr-card';
  const date=document.createElement('strong');date.textContent=new Date(a.createdAt).toLocaleString('es-AR');wrap.appendChild(date);
  const info=document.createElement('p');info.className='phr-muted';info.textContent=a.phrases.length+' frases · '+a.groups.length+' islas propuestas';wrap.appendChild(info);
  const actions=document.createElement('div');actions.className='phr-actions';
  const restore=document.createElement('button');restore.type='button';restore.textContent='Restaurar a pendientes';
  restore.onclick=()=>{
   if(!confirm('¿Volver a agregar estas propuestas a la lista de pendientes? No se borrarán las que ya tenés.'))return;
   const originalGroups=db.groups.slice(),originalPhrases=db.phrases.slice(),originalArchives=db.archives.slice();
   const existingGroups=new Set(db.groups.map(g=>g.id)),existingPhrases=new Set(db.phrases.map(p=>p.id));
   const groupMap={};
   for(const g of a.groups){
    const id=existingGroups.has(g.id)?uid():g.id;existingGroups.add(id);groupMap[g.id]=id;
    db.groups.push({...g,id});
   }
   for(const p of a.phrases){
    const id=existingPhrases.has(p.id)?uid():p.id;existingPhrases.add(id);
    db.phrases.push({...p,id,groupId:groupMap[p.groupId]||''});
   }
   const old=db.archives;db.archives=old.filter(x=>x.id!==a.id);
   if(persist()){redraw();$('exportStatus').textContent='Propuestas restauradas a pendientes.'}
   else{db.groups=originalGroups;db.phrases=originalPhrases;db.archives=originalArchives;}
  };
  actions.appendChild(restore);wrap.appendChild(actions);root.appendChild(wrap)
 }
}
$('phraseArchive').onclick=()=>{
 if(!db.phrases.length&&!db.groups.length){$('exportStatus').textContent='No hay propuestas para limpiar.';return}
 const count=db.phrases.length,groups=db.groups.length;
 if(!confirm('¿Archivar y quitar de pendientes '+count+' frases y '+groups+' islas propuestas? Podrás recuperarlas desde Propuestas archivadas.'))return;
 const original={groups:db.groups,phrases:db.phrases,archives:db.archives};
 db.archives=[...db.archives,{id:uid(),createdAt:new Date().toISOString(),groups:structuredClone(db.groups),phrases:structuredClone(db.phrases)}];
 db.groups=[];db.phrases=[];
 if(persist()){redraw();$('exportStatus').textContent='Propuestas archivadas. Tu lista de pendientes quedó limpia.'}
 else{db.groups=original.groups;db.phrases=original.phrases;db.archives=original.archives}
};
function exportPromptEnglish(){
 const parts=[
 'I am building new Language Islands for my personal Dutch learning app, Mijn Nederlands. These phrases were collected in Spanish, English, or a mixture of languages.',
 'INSTRUCTIONS FOR CHATGPT:',
 '1. Translate each phrase into natural everyday Dutch as spoken in the Netherlands, preserving the original meaning and context.',
 '2. Respect my proposed Island groups. If a group has fewer than ten phrases, suggest useful additions and clearly distinguish your suggestions from my original phrases.',
 '3. UNGROUPED PHRASES have not been assigned to an Island yet. Suggest groupings but ask for my confirmation before assigning them.',
 '4. Prioritize blocks of ten phrases for audio practice with repetition and pauses. If an Island contains more than ten phrases, suggest dividing it into blocks.',
 '5. Before changing GitHub, show me Island names, natural Dutch phrases and their translations for my review and approval.',
 '6. After approval, create one approved JSON request per Island at islands/requests/ in Axelsuarez-qcha/mijn-nederlands using the format from islands/requests/README.md. GitHub Actions automatically synthesizes Maarten (+10% rate, 2 repetitions, 5-second pauses) and publishes the audio and catalog. Verify the result before claiming success.',
 '7. This text is a manual export from my app. The app does not automatically sync or send data.',
 '',
 'PROPOSED ISLANDS:'
 ];
 if(!db.groups.length)parts.push('(No groups created yet.)');
 for(const g of db.groups){
  parts.push('\nISLAND: '+g.name);
  if(g.notes)parts.push('Goal/context: '+g.notes);
  const items=db.phrases.filter(x=>x.groupId===g.id);
  if(!items.length)parts.push('(No phrases yet)');
  items.forEach((x,i)=>parts.push((i+1)+'. ['+x.language+'] '+x.text));
 }
 parts.push('\nUNGROUPED PHRASES:');
 const loose=db.phrases.filter(x=>!x.groupId);
 if(!loose.length)parts.push('(None)');
 loose.forEach((x,i)=>parts.push((i+1)+'. ['+x.language+'] '+x.text));
 return parts.join('\n')
}
function exportPrompt(){
 if(localStorage.getItem('mijn_nederlands_ui_language_v1')==='en')return exportPromptEnglish();
 const parts=[
 'Estoy construyendo nuevas Language Islands para mi aplicación personal Mijn Nederlands. A continuación te paso frases que escribí en español, inglés o una mezcla de idiomas.',
 'INSTRUCCIONES PARA CHATGPT:',
 '1. Traduce cada frase al neerlandés natural de Países Bajos, apropiado para situaciones cotidianas. Mantené su intención y contexto.',
 '2. Respeta las categorías/islas que definí. Los grupos con menos de diez frases pueden completarse con propuestas útiles, distinguiendo claramente las frases nuevas sugeridas de las que envié.',
 '3. Las FRASES SUELTAS todavía no tienen isla: sugerí cómo agruparlas, sin asignarlas definitivamente sin mi confirmación.',
 '4. Priorizá bloques de 10 frases por isla para practicarlas con voz, repeticiones y pausas. Si una isla tiene más de diez, proponé dividirla en bloques.',
 '5. Antes de modificar GitHub, mostrame los títulos, las frases en neerlandés natural y sus traducciones al español para que pueda corregirlas y aprobarlas.',
 '6. Después de mi aprobación, creá un archivo JSON por isla en el repositorio Axelsuarez-qcha/mijn-nederlands, dentro de islands/requests/ y con el formato de islands/requests/README.md. No pongas claves ni datos de autenticación en la página. GitHub Actions generará automáticamente la voz Maarten (+10 %, 2 repeticiones, pausas de 5 segundos), publicará el MP3 y añadirá la isla a Sesión continua. Verificá el resultado antes de confirmarme que está lista.',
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
$('phraseCopy').onclick=async()=>{if(!db.phrases.length){$('exportStatus').textContent='Agregá por lo menos una frase antes de exportar.';return}try{await navigator.clipboard.writeText(exportPrompt());$('exportStatus').textContent='¡Listo! Pegá el texto en esta conversación de Clases de holandés. Te mostraré las traducciones para aprobar antes de generar la isla.'}catch{$('phrasePreview').value=exportPrompt();$('phrasePreview').focus();$('phrasePreview').select();$('exportStatus').textContent='No se pudo copiar automáticamente. Seleccioná y copiá el texto de la vista previa.'}};
$('phraseShare').onclick=async()=>{if(!db.phrases.length){$('exportStatus').textContent='Agregá por lo menos una frase antes de compartir.';return}if(navigator.share){try{await navigator.share({title:'Nuevas Language Islands para ChatGPT',text:exportPrompt()});$('exportStatus').textContent='Elegí ChatGPT en el menú, si aparece.'}catch(e){if(e.name!=='AbortError')$('exportStatus').textContent='No se pudo compartir; probá Copiar todas las frases.'}}else $('phraseCopy').click()};
window.addEventListener('mijn:languagechanged',()=>{$('phrasePreview').value=exportPrompt()});
redraw();
})();
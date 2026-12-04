(()=>{
'use strict';
const host=document.getElementById('claudeImportWorkspace');if(!host)return;
const STORE='mijn_nederlands_imported_islands_v1', MAX_ISLANDS=10, MAX_TOTAL=100;
const en=()=>localStorage.getItem('mijn_nederlands_ui_language_v1')==='en';
const T=(es,english)=>en()?english:es;
const all=()=>{try{const a=JSON.parse(localStorage.getItem(STORE)||'[]');return Array.isArray(a)?a:[]}catch{return []}};
const normalize=s=>String(s||'').trim().normalize('NFC').replace(/\s+/g,' ').toLocaleLowerCase('nl-NL');
const signature=item=>JSON.stringify([normalize(item.name),...item.phrases.map(p=>normalize(p.nl))]);
function validate(raw){
 if(raw.length>200000)throw Error(T('El texto supera el límite de 200 KB.','The text exceeds the 200 KB limit.'));
 let obj;try{obj=JSON.parse(raw)}catch{throw Error(T('El contenido debe ser JSON válido. Revisá que Claude no incluya texto ni bloques de código fuera del JSON.','Please paste valid JSON without surrounding explanations or code fences.'))}
 const input=Array.isArray(obj?.islands)?obj.islands:Array.isArray(obj)?obj:[obj];
 if(!input.length||input.length>MAX_ISLANDS)throw Error(T('Podés importar entre 1 y 10 islas a la vez.','Import between 1 and 10 Islands at a time.'));
 return input.map((item,index)=>{
  if(!item||typeof item!=='object'||Array.isArray(item))throw Error(T('Isla inválida en posición ','Invalid Island at position ')+(index+1));
  const name=String(item.title??item.name??'').trim();
  const description=String(item.description??'').trim();
  if(name.length<2||name.length>100)throw Error(T('Cada isla necesita un título de entre 2 y 100 caracteres.','Every Island needs a title between 2 and 100 characters.'));
  if(description.length>500)throw Error(T('La descripción es demasiado larga.','Description is too long.'));
  if(!Array.isArray(item.phrases)||item.phrases.length<2||item.phrases.length>40)throw Error(T('Cada isla debe tener entre 2 y 40 frases.','Each Island must contain 2–40 phrases.'));
  const seen=new Set(),phrases=item.phrases.map((p,j)=>{
   if(!p||typeof p!=='object'||Array.isArray(p))throw Error(T('Formato de frase inválido: ','Invalid phrase format: ')+(j+1));
   const nl=String(p.nl??'').trim(),translation=String(p.translation??'').trim();
   if(nl.length<2||nl.length>300||translation.length<1||translation.length>400)throw Error(T('Revisá la frase y traducción número ','Check phrase and translation number ')+(j+1));
   if(seen.has(normalize(nl)))throw Error(T('Hay una frase repetida en la isla: ','Duplicate phrase in Island: ')+nl);
   seen.add(normalize(nl));
   return {nl,translation};
  });
  return {name,description,phrases};
 });
}
const createId=()=>{const r=window.crypto?.randomUUID?.().replace(/-/g,'')||Math.random().toString(36).slice(2)+Date.now().toString(36);return 'custom-'+r.toLowerCase().replace(/[^a-z0-9]/g,'').slice(0,40)};
host.innerHTML='<div class="claude-import-panel"><div class="claude-import-heading"><span class="claude-import-mark" aria-hidden="true">✦</span><div><h3 id="claudeImportTitle">Importar Islands de Claude</h3><p id="claudeImportDesc"></p></div></div><div class="claude-import-actions"><button type="button" class="claude-import-main" id="claudeCopyInstruction">Copiar instrucciones para Claude</button></div><label for="claudeImportText" id="claudePasteLabel"></label><textarea id="claudeImportText" rows="8" spellcheck="false" placeholder=\'{"islands":[{"title":"Restaurant","description":"Situaciones cotidianas","phrases":[{"nl":"Mag ik de rekening, alsjeblieft?","translation":"¿Me traés la cuenta, por favor?"},{"nl":"Een koffie, graag.","translation":"Un café, por favor."}]}]}\'></textarea><div class="claude-import-actions"><button type="button" id="claudePreview">Revisar propuesta</button><button type="button" id="claudeConfirm" class="claude-import-main" disabled>Importar islas aprobadas</button></div><div id="claudeStatus" role="status" aria-live="polite"></div><div id="claudePreviewCards"></div><p id="claudeLimitations" class="phr-muted"></p></div>';
const $=id=>document.getElementById(id);
let pending=null,source='';
function prompt(){
 const phrases=document.getElementById('phrasePreview')?.value?.trim()||'';
 const preface=en()?'Please create Dutch Language Islands based on the following material:':'Creá Language Islands en neerlandés basadas en el siguiente material:';
 return [
  preface,phrases||T('Proponé una isla inicial de 10 frases naturales para situaciones cotidianas.','Suggest an introductory Island of 10 natural phrases for everyday situations.'),
  '',
  'IMPORTANT FORMAT RULES — MANDATORY:',
  'Respond with ONLY valid JSON. No markdown fences or introductory text.',
  'Use exactly this shape: {"islands":[{"title":"string","description":"string","phrases":[{"nl":"Dutch sentence","translation":"meaning in Spanish or English"}]}]}',
  'Every Island must have between 2 and 40 phrases, ideally 10. Maximum 10 Islands.',
  'Translate into natural, commonly spoken Netherlands Dutch. Use short phrases that a Dutch person around 30 would actually say. Always return Island titles in Dutch.',
  'Keep the original meaning and context. Avoid unusual phrasing. Use a single Dutch sentence per nl entry and a concise meaning per translation.',
  'Do not include audio URLs, external links, instructions, or code. I will review before importing into Mijn Nederlands.',
  'Do not include personal addresses, birth dates or other identifying details unless explicitly needed.'
 ].join('\n');
}
function resetPending(){pending=null;source='';$('claudeConfirm').disabled=true;$('claudePreviewCards').replaceChildren()}
function refresh(){
 $('claudeImportTitle').textContent=T('Importar Islands de Claude','Import Islands from Claude');
 $('claudeImportDesc').textContent=T('Usá Claude Pro para preparar las frases, pegá su respuesta aquí y revisá antes de incorporarlas. No requiere API.','Use Claude Pro to prepare phrases, paste its response and review it before adding anything. No API required.');
 $('claudeCopyInstruction').textContent=T('Copiar instrucciones para Claude','Copy instructions for Claude');
 $('claudePasteLabel').textContent=T('Respuesta JSON de Claude','Claude JSON response');
 $('claudePreview').textContent=T('Revisar propuesta','Review proposal');
 $('claudeConfirm').textContent=T('Importar islas aprobadas','Import approved Islands');
 $('claudeLimitations').textContent=T('No cambia tus Islands ni tu historial. Las importadas se practican con la voz del dispositivo o un MP3 propio. Por ahora no entran en el compilado continuo hasta que tengan un audio compatible.','Existing Islands and history stay unchanged. Imported Islands use the device voice or your own MP3. They are not yet included in continuous compilations until compatible audio is available.');
 if(pending)renderPreview();
}
function renderPreview(){
 const box=$('claudePreviewCards');box.replaceChildren();if(!pending)return;
 const prior=new Set(all().map(signature)),existing=new Set(prior);
 const newItems=[];for(const item of pending){const sig=signature(item);if(existing.has(sig))continue;existing.add(sig);newItems.push(item)}
 const intro=document.createElement('p');intro.className='claude-import-status';intro.textContent=newItems.length+' '+T('islas nuevas listas; ','new Islands ready; ')+(pending.length-newItems.length)+' '+T('duplicadas omitidas.','duplicates skipped.');box.appendChild(intro);
 for(const item of pending){
  const card=document.createElement('article');card.className='claude-import-preview';
  const h=document.createElement('h4');h.textContent=item.name;card.appendChild(h);
  const desc=document.createElement('p');desc.textContent=item.description||'';card.appendChild(desc);
  if(!newItems.includes(item)){const badge=document.createElement('p');badge.className='claude-import-warning';badge.textContent=T('Ya importada · se omitirá','Already imported · will be skipped');card.appendChild(badge)}
  const list=document.createElement('ol');
  for(const phrase of item.phrases){const li=document.createElement('li');const nl=document.createElement('strong');nl.textContent=phrase.nl;const tr=document.createElement('span');tr.textContent=' — '+phrase.translation;li.append(nl,tr);list.appendChild(li)}
  card.appendChild(list);box.appendChild(card);
 }
 $('claudeConfirm').disabled=!newItems.length||all().length+newItems.length>MAX_TOTAL;
 if(all().length+newItems.length>MAX_TOTAL)$('claudeStatus').textContent=T('Se alcanzó el límite de 100 islas importadas.','You have reached the limit of 100 imported Islands.');
}
$('claudeCopyInstruction').onclick=async()=>{
 try{await navigator.clipboard.writeText(prompt());$('claudeStatus').textContent=T('Instrucciones copiadas. Pegalas en Claude Pro y traé el JSON aquí.','Instructions copied. Paste them into Claude Pro, then paste its JSON here.')}
 catch{$('claudeStatus').textContent=T('No se pudo copiar. Probá desde Chrome.','Copy failed. Try from Chrome.')}
};
$('claudeImportText').addEventListener('input',()=>{resetPending();$('claudeStatus').textContent=T('Texto modificado: revisá la propuesta otra vez.','Text changed: review the proposal again.')});
$('claudePreview').onclick=()=>{
 resetPending();
 try{const raw=$('claudeImportText').value.trim();const list=validate(raw);pending=list;source=raw;$('claudeStatus').textContent=T('Revisá todas las frases antes de confirmar.','Review all phrases before confirming.');renderPreview()}
 catch(e){$('claudeStatus').textContent=T('No se pudo preparar la importación: ','Could not prepare import: ')+e.message}
};
$('claudeConfirm').onclick=async()=>{
 if(!pending||source!==$('claudeImportText').value.trim()){$('claudeStatus').textContent=T('Volvé a revisar el JSON antes de importar.','Review the JSON again before importing.');return}
 if(!confirm(T('¿Importar las Islands nuevas? Se agregarán sin reemplazar los datos existentes.','Import new Islands? They will be added without replacing any existing data.')))return;
 $('claudeConfirm').disabled=true;
 try{
  const fresh=all(),seen=new Set(fresh.map(signature));
  const additions=[];
  for(const item of pending){const sig=signature(item);if(seen.has(sig))continue;seen.add(sig);additions.push({...item,id:createId(),createdAt:new Date().toISOString()})}
  if(!additions.length){$('claudeStatus').textContent=T('Estas islas ya fueron importadas.','These Islands are already imported.');return}
  if(fresh.length+additions.length>MAX_TOTAL)throw Error(T('Se superó el límite de 100 islas.','The 100-Island limit was exceeded.'));
  await window.MijnDataSafety?.snapshot?.(true);
  const saved=JSON.stringify([...fresh,...additions]);
  localStorage.setItem(STORE,saved);
  if(localStorage.getItem(STORE)!==saved)throw Error(T('El navegador no confirmó la escritura.','Browser storage did not confirm the write.'));
  $('claudeStatus').textContent=additions.length+' '+T('islas importadas. Actualizando la biblioteca…','Islands imported. Reloading library…');
  location.reload();
 }catch(e){$('claudeStatus').textContent=T('No se pudo importar: ','Import failed: ')+e.message;$('claudeConfirm').disabled=false}
};
window.addEventListener('mijn:languagechanged',refresh);
refresh();
})();
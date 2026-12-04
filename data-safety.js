(()=>{
'use strict';
const ROOT='mijn_nederlands_', DBNAME='mijn-nederlands-safety',STORE='snapshots',MAX=20;
const panel=document.getElementById('dataSafety');
if(!panel)return;
const status=document.getElementById('safetyStatus');
const $=id=>document.getElementById(id);
let db=null,queue=Promise.resolve(),lastSerialized='',busy=false;
function readAll(){
 const data={};
 for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k&&k.startsWith(ROOT))data[k]=localStorage.getItem(k)}
 return data
}
function meaningful(data){
 const parse=(key)=>{try{return JSON.parse(data[key]||'{}')||{}}catch{return {}}};
 const core=parse('mijn_nederlands_v1'),phrases=parse('mijn_nederlands_phrase_inbox_v1'),feedback=parse('mijn_nederlands_feedback_v1');
 return (Array.isArray(core.entries)?core.entries.length:0)
 +(Array.isArray(phrases.phrases)?phrases.phrases.length:0)
 +Object.keys(feedback).length
 +Object.keys(core.liveReschedules||{}).length;
}
function openDB(){return new Promise((resolve,reject)=>{
 const req=indexedDB.open(DBNAME,1);
 req.onupgradeneeded=()=>{if(!req.result.objectStoreNames.contains(STORE))req.result.createObjectStore(STORE,{keyPath:'created'})};
 req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error)
})}
function tx(mode,act){return new Promise((resolve,reject)=>{
 const t=db.transaction(STORE,mode),store=t.objectStore(STORE);let output;
 try{output=act(store)}catch(e){reject(e);return}
 t.oncomplete=()=>resolve(output);t.onabort=t.onerror=()=>reject(t.error||Error('La escritura del respaldo se interrumpió.'))
})}
function list(){return new Promise((resolve,reject)=>{
 const t=db.transaction(STORE,'readonly'),request=t.objectStore(STORE).getAll();
 request.onsuccess=()=>resolve(request.result.sort((a,b)=>b.created-a.created));
 request.onerror=()=>reject(request.error)
})}
function snapshot(force=false,strict=false){
 const result=queue.then(async()=>{
  const keys=readAll(),serialized=JSON.stringify(keys);
  if(!force&&serialized===lastSerialized)return;
  if(!Object.keys(keys).length)return;
  if(!db)db=await openDB();
  const old=await list();
  const previous=old[0];
  const size=meaningful(keys);
  // If a former populated history disappears, keep it in previous snapshots.
  if(size===0&&previous&&previous.count>0&&!force){status.textContent='Aviso: tu historial parece vacío. Hay un respaldo anterior disponible para recuperar.';return}
  const created=Date.now();
  await tx('readwrite',store=>{
   store.put({created,count:size,keys});
   old.slice(MAX-1).forEach(item=>store.delete(item.created));
  });
  lastSerialized=serialized;
  $('safetyLast').textContent='Última copia local: '+new Date(created).toLocaleString('es-AR');
  return true;
 });
 queue=result.catch(e=>{status.textContent='Respaldo automático no disponible: '+e.message});
 return strict?result:queue;
}
function download(name,data){
 const b=new Blob([JSON.stringify(data,null,2)],{type:'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');
 a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(u),1500)
}
function validate(payload){
 if(!payload||payload.format!=='mijn-nederlands-full-backup'||typeof payload.data!=='object'||Array.isArray(payload.data))throw Error('Archivo de respaldo no reconocido.');
 if(!payload.data.mijn_nederlands_v1)throw Error('El respaldo no incluye los datos principales.');
 const c=JSON.parse(payload.data.mijn_nederlands_v1);
 if(!c.settings||!Array.isArray(c.entries)||!Array.isArray(c.islands))throw Error('Historial principal inválido.');
 for(const [k,v] of Object.entries(payload.data))if(!k.startsWith(ROOT)||typeof v!=='string')throw Error('Dato inválido en el archivo: '+k);
 return payload.data
}
function restore(keys){
 const before=readAll();
 // Persist a safety copy of the current data before overwriting it.
 return snapshot(true).then(()=>{
  try{
   Object.entries(keys).forEach(([k,v])=>localStorage.setItem(k,v));
   // Do not remove any keys not present in the import.
   status.textContent='Datos restaurados. Recargando…';
   location.reload();
  }catch(e){Object.entries(before).forEach(([k,v])=>localStorage.setItem(k,v));throw e}
 })
}
function drawOptions(items){
 const sel=$('safetyVersions');sel.replaceChildren();
 items.forEach(item=>{const o=document.createElement('option');o.value=item.created;o.textContent=new Date(item.created).toLocaleString('es-AR')+' · '+item.count+' registros/observaciones';sel.appendChild(o)});
 $('safetyRecover').disabled=!items.length;
 if(items.length)$('safetyLast').textContent='Última copia local: '+new Date(items[0].created).toLocaleString('es-AR')
}
async function refresh(){if(!db)db=await openDB();const items=await list();drawOptions(items);return items}
$('safetyExport').onclick=()=>{
 const data=readAll();
 download('mijn-nederlands-COPIA-COMPLETA-'+new Date().toISOString().slice(0,10)+'.json',{format:'mijn-nederlands-full-backup',version:1,exportedAt:new Date().toISOString(),data});
 status.textContent='Copia completa descargada. Guardala fuera del navegador, por ejemplo en Google Drive.';
};
$('safetyBackupNow').onclick=async()=>{await snapshot(true);await refresh();status.textContent='Copia local de seguridad guardada.'};
$('safetyImport').onclick=()=>$('safetyFile').click();
$('safetyFile').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{
  const data=validate(JSON.parse(await file.text()));
  if(confirm('¿Restaurar el respaldo? Antes se guardará una copia de los datos actuales. Se recargará la app.'))await restore(data);
 }catch(err){status.textContent='No pude importar el respaldo: '+err.message}
 e.target.value='';
};
$('safetyRecover').onclick=async()=>{
 try{
  const items=await refresh(),item=items.find(x=>String(x.created)===$('safetyVersions').value);
  if(!item)return;
  if(confirm('¿Recuperar la copia del '+new Date(item.created).toLocaleString('es-AR')+'? Se guardará una copia de la versión actual.'))await restore(item.keys);
 }catch(e){status.textContent='No pude recuperar: '+e.message}
};
window.MijnDataSafety={snapshot, async requireSnapshot(){
 if(!await snapshot(true,true)&&Object.keys(readAll()).length)throw Error('No se pudo verificar el respaldo local.');
}};
setTimeout(()=>snapshot().then(refresh),500);
setInterval(()=>snapshot(),5000);
window.addEventListener('pagehide',()=>{snapshot()});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')snapshot()});
})();

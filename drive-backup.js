(()=>{
'use strict';
const host=document.getElementById('driveBackup');
if(!host)return;
const PREFIX='mijn_nederlands_',CONFIG='drive_backup_client_id',FOLDER='drive_backup_folder_id',STAMP='drive_backup_last_success',SIGN='drive_backup_last_signature';
const SCOPE='https://www.googleapis.com/auth/drive.file',ROOT='https://www.googleapis.com/drive/v3/files';
let token='',expiration=0,connecting=false,uploading=false,queued=false,lastCheck=0,runAfter=0,sessionFailed=false;
const $=id=>document.getElementById(id);
host.innerHTML='<h3>☁️ Respaldo en Google Drive</h3><p class="mini muted">Después de conectar tu cuenta, Mijn Nederlands guardará una copia completa cuando haya cambios y la app esté abierta. Las copias anteriores no se eliminan. La conexión puede requerir renovarse al volver a abrir la app.</p><details style="margin:12px 0"><summary style="cursor:pointer;font-weight:650">Cómo conectar Google Drive (configuración inicial)</summary><div class="mini muted" style="line-height:1.75"><p>1. Abrí <a href="https://console.cloud.google.com/" target="_blank" rel="noopener noreferrer">Google Cloud Console</a> y creá o seleccioná un proyecto personal.</p><p>2. En APIs y servicios, habilitá <strong>Google Drive API</strong>. Configurá la pantalla de consentimiento OAuth (usuario externo o interno, según tu cuenta) y agregá tu propia cuenta como usuario de prueba si corresponde.</p><p>3. Creá un <strong>OAuth Client ID</strong> de tipo <strong>Web application</strong>. En <strong>Authorized JavaScript origins</strong> agregá exactamente <code>https://axelsuarez-qcha.github.io</code> (sin ruta y sin barra final).</p><p>4. Copiá el Client ID, pegalo abajo, guardá y elegí «Conectar Google Drive». Cuando Google lo solicite, aceptá el acceso limitado a archivos creados por la app.</p><p>5. La primera conexión creará la carpeta <strong>Backup Mijn Nederlands (App)</strong>. Podés moverla a tu carpeta actual de respaldos desde Google Drive.</p><p>No compartas secretos de cliente ni claves privadas; únicamente se necesita el Client ID público.</p></div></details><label for="driveClientId">Google OAuth Client ID (configuración de una sola vez)</label><input id="driveClientId" type="text" autocomplete="off" placeholder="xxxxx.apps.googleusercontent.com" style="width:100%;margin:7px 0"><div class="actions"><button id="driveSaveClient" type="button" class="btn secondary">Guardar configuración</button><button id="driveConnect" type="button" class="btn">Conectar Google Drive</button><button id="driveSync" type="button" class="btn secondary" disabled>Guardar copia ahora</button></div><p class="mini muted">Usamos permisos <code>drive.file</code> (solo archivos creados por esta aplicación). Para evitar pedir acceso a todo Drive, se creará una carpeta nueva <strong>Backup Mijn Nederlands (App)</strong>. Podrás moverla luego desde Drive si querés. No se guarda ningún token de acceso en el navegador.</p><p id="driveState" class="mini muted" role="status" aria-live="polite">Google Drive todavía no está conectado.</p><p id="driveLast" class="mini muted"></p>';
const state=$('driveState');
$('driveClientId').value=localStorage.getItem(CONFIG)||'';
function update(){
 const signed=!!token&&Date.now()<expiration-60000;
 $('driveSync').disabled=!signed||uploading;
 $('driveConnect').textContent=signed?'Reconectar Google Drive':'Conectar Google Drive';
 const last=Number(localStorage.getItem(STAMP)||0);
 $('driveLast').textContent=last?'Último respaldo enviado: '+new Date(last).toLocaleString('es-AR'):'Todavía no hay una copia enviada por la aplicación.';
}
function readAll(){
 const data={};for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k?.startsWith(PREFIX))data[k]=localStorage.getItem(k)}
 return data;
}
function makeBackup(){
 const data=readAll();
 return {format:'mijn-nederlands-full-backup',version:1,exportedAt:new Date().toISOString(),data};
}
function signature(data){
 // A stable value for the current browser session. Avoid processing unchanged data.
 const keys=Object.keys(data).sort();
 let hash=2166136261;
 for(const k of keys){const str=k+'\u0000'+data[k];for(let i=0;i<str.length;i++){hash^=str.charCodeAt(i);hash=Math.imul(hash,16777619)}}
 return String(hash>>>0)+':'+keys.length+':'+keys.reduce((sum,k)=>sum+data[k].length,0);
}
function requireToken(){if(!token||Date.now()>=expiration-60000)throw Error('La autorización de Google caducó. Tocá «Conectar Google Drive» nuevamente.')}
async function api(url,options={}){
 requireToken();
 const response=await fetch(url,{...options,headers:{Authorization:'Bearer '+token,...options.headers}});
 const raw=await response.text();
 let body={};try{body=raw?JSON.parse(raw):{}}catch{body={message:raw.slice(0,200)}}
 if(!response.ok){if(response.status===401){token='';expiration=0;update()}throw Error(body.error?.message||body.message||'Google Drive HTTP '+response.status)}
 return body;
}
async function folder(){
 let id=localStorage.getItem(FOLDER);
 if(id){try{await api(ROOT+'/'+encodeURIComponent(id)+'?fields=id,trashed');return id}catch{localStorage.removeItem(FOLDER)}}
 const q=encodeURIComponent("name = 'Backup Mijn Nederlands (App)' and mimeType = 'application/vnd.google-apps.folder' and trashed = false");
 const found=await api(ROOT+'?q='+q+'&fields=files(id,name),nextPageToken&pageSize=100');
 id=found.files?.[0]?.id;
 if(!id){const created=await api(ROOT+'?fields=id',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:'Backup Mijn Nederlands (App)',mimeType:'application/vnd.google-apps.folder'})});id=created.id}
 if(!id)throw Error('No se pudo identificar la carpeta de respaldo.');
 localStorage.setItem(FOLDER,id);return id;
}
async function upload(force=false){
 if(uploading)return;
 if(!token||Date.now()>=expiration-60000){state.textContent='Conectá nuevamente tu cuenta para continuar con los respaldos.';update();return}
 const data=readAll(),sig=signature(data);
 if(!force&&sig===localStorage.getItem(SIGN))return;
 if(!data.mijn_nederlands_v1){state.textContent='No hay un historial válido para respaldar.';return}
 try{
  const c=JSON.parse(data.mijn_nederlands_v1);
  if(!Array.isArray(c.entries)||!c.settings||!Array.isArray(c.islands))throw Error('Estructura principal inválida: no voy a subir una copia vacía o corrupta.');
 }catch(e){state.textContent='Respaldo detenido para proteger tus datos: '+e.message;return}
 uploading=true;update();state.textContent='Guardando una copia completa en Google Drive…';
 try{
  const folderId=await folder();
  const payload=makeBackup(),now=new Date(),date=now.toISOString().replace(/[:.]/g,'-');
  const metadata={name:'mijn-nederlands-backup-'+date+'.json',mimeType:'application/json',parents:[folderId],description:'Copia completa de Mijn Nederlands creada con permiso drive.file'};
  const boundary='mnbackup'+Date.now();
  const bytes=new Blob(['--'+boundary+'\r\nContent-Type: application/json; charset=UTF-8\r\n\r\n',JSON.stringify(metadata),'\r\n--'+boundary+'\r\nContent-Type: application/json\r\n\r\n',JSON.stringify(payload),'\r\n--'+boundary+'--\r\n'],{type:'multipart/related; boundary='+boundary});
  const result=await api('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id,name,webViewLink',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body:bytes});
  if(!result.id)throw Error('Google no confirmó el archivo subido.');
  localStorage.setItem(STAMP,String(Date.now()));
  localStorage.setItem(SIGN,sig);
  state.textContent='Copia subida correctamente: '+result.name;
  sessionFailed=false;
 }catch(e){sessionFailed=true;state.textContent='No se pudo enviar el respaldo: '+e.message}
 finally{uploading=false;update()}
}

const keys=['mijn_nederlands_v1','mijn_nederlands_feedback_v1','mijn_nederlands_dictionary_notes_v1','mijn_nederlands_phrase_inbox_v1','mijn_nederlands_imported_islands_v1','mijn_nederlands_global_feedback_v1'];
const BASE='mn_sync_base_v1',PENDING='mn_sync_pending_v1';
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k),eq=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const safe=k=>typeof k==='string'&&!['__proto__','prototype','constructor'].includes(k);
function flatten(data){
 const out=Object.create(null);
 function walk(p,v){
  if(!p.every(safe))return;
  if(Array.isArray(v)&&v.every(x=>x&&typeof x.id==='string'&&safe(x.id))){
   out[JSON.stringify([...p,'@array'])]=true;
   for(const x of v)walk([...p,'@id:'+x.id],x);
  }else if(v&&typeof v==='object'&&!Array.isArray(v)){
   out[JSON.stringify([...p,'@object'])]=true;
   for(const [k,x] of Object.entries(v))walk([...p,k],x);
  }else out[JSON.stringify(p)]=v;
 }
 for(const k of keys)if(own(data,k))walk([k],k===keys[5]?data[k]:JSON.parse(data[k]));
 return out;
}
function inflate(flat){
 const root=Object.create(null);
 for(const [p,v] of Object.entries(flat).map(([k,v])=>[JSON.parse(k),v]).sort((a,b)=>a[0].length-b[0].length)){
  if(!keys.includes(p[0])||!p.every(safe))throw Error('Campo remoto inválido');
  let o=root;
  for(let i=0;i<p.length;i++){
   const k=p[i],n=p[i+1];
   if(k==='@array'||k==='@object')break;
   if(Array.isArray(o)){
    if(!k.startsWith('@id:'))throw Error('Registro inválido');
    const id=k.slice(4);let item=o.find(x=>x.id===id);if(!item){item={id};o.push(item)}o=item;
   }else if(i===p.length-1)o[k]=v;
   else{if(!own(o,k))o[k]=n==='@array'||n.startsWith('@id:')?[]:Object.create(null);o=o[k]}
  }
 }
 return Object.fromEntries(Object.entries(root).map(([k,v])=>[k,k===keys[5]?v:JSON.stringify(v)]));
}
function delta(a,b,initial=false){
 return [...new Set([...Object.keys(a),...Object.keys(b)])].flatMap(k=>!own(b,k)?(initial?[]:[{k,del:true}]):!own(a,k)||!eq(a[k],b[k])?[{k,v:b[k]}]:[]);
}
function resolve(events){
 const winners=Object.create(null);
 for(const e of events){
  if(e.format!=='mn-sync-v1'||!Number.isFinite(e.time)||typeof e.id!=='string'||!Array.isArray(e.ops))throw Error('Evento remoto inválido');
  for(const op of e.ops){
   const p=JSON.parse(op.k);if(!Array.isArray(p)||!keys.includes(p[0])||!p.every(safe))throw Error('Ruta inválida');
   const old=winners[op.k];if(!old||e.time>old.time||(e.time===old.time&&e.id>old.id))winners[op.k]={...op,time:e.time,id:e.id};
  }
 }
 return Object.fromEntries(Object.entries(winners).filter(([k,v])=>!v.del).map(([k,v])=>[k,v.v]));
}

let syncing=false;
const syncStatus=document.createElement('p');syncStatus.className='mini muted';syncStatus.setAttribute('role','status');
const syncBtn=document.createElement('button');syncBtn.type='button';syncBtn.className='btn';syncBtn.textContent='Sincronizar dispositivos';
const applyBtn=document.createElement('button');applyBtn.type='button';applyBtn.className='btn secondary';applyBtn.textContent='Aplicar datos compartidos y recargar';applyBtn.hidden=true;
host.append(syncBtn,applyBtn,syncStatus);
async function publish(e,f){
 const boundary='mn'+crypto.randomUUID(),meta={name:'mn-sync-v1-'+e.id+'.json',mimeType:'application/json',parents:[f]};
 const body=new Blob(['--'+boundary+'\r\nContent-Type: application/json\r\n\r\n',JSON.stringify(meta),'\r\n--'+boundary+'\r\nContent-Type: application/json\r\n\r\n',JSON.stringify(e),'\r\n--'+boundary+'--\r\n']);
 const res=await api('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body});
 if(!res.id)throw Error('Drive no confirmó la escritura');
}
async function events(f){
 const q=encodeURIComponent("'"+f+"' in parents and trashed = false and name contains 'mn-sync-v1-'");
 let page='',files=[];
 do{const res=await api(ROOT+'?q='+q+'&fields=nextPageToken,files(id)&pageSize=100'+(page?'&pageToken='+encodeURIComponent(page):''));files.push(...(res.files||[]));page=res.nextPageToken||''}while(page);
 const result=[];for(const x of files)result.push(await api(ROOT+'/'+encodeURIComponent(x.id)+'?alt=media'));return result;
}
async function sync(apply=false){
 if(syncing||uploading)return;
 if(!token||Date.now()>=expiration-60000){syncStatus.textContent='Conectá Google Drive primero.';return}
 syncing=true;syncBtn.disabled=applyBtn.disabled=true;
 try{
  const f=await folder(),current=flatten(readAll()),stored=localStorage.getItem(BASE);
  let base=stored?JSON.parse(stored):{},pending=JSON.parse(localStorage.getItem(PENDING)||'null');
  if(pending){await publish(pending.event,f);base=pending.base;localStorage.setItem(BASE,JSON.stringify(base));localStorage.removeItem(PENDING)}
  const ops=delta(base,current,!stored&&!pending);
  if(ops.length){
   const event={format:'mn-sync-v1',id:crypto.randomUUID(),time:stored||pending?Date.now():0,ops};
   localStorage.setItem(PENDING,JSON.stringify({event,base:current}));
   await publish(event,f);localStorage.setItem(BASE,JSON.stringify(current));localStorage.removeItem(PENDING);
  }
  const merged=resolve(await events(f));
  if(!eq(flatten(readAll()),current))throw Error('Hubo cambios durante la sincronización. Intentá nuevamente.');
  const data=inflate(merged),core=JSON.parse(data[keys[0]]||'null');
  if(!core||!Array.isArray(core.entries)||!Array.isArray(core.islands)||!core.settings)throw Error('Historial remoto incompleto');
  const same=Object.keys(current).length===Object.keys(merged).length&&Object.keys(current).every(k=>own(merged,k)&&eq(current[k],merged[k]));
  if(same){localStorage.setItem(BASE,JSON.stringify(current));applyBtn.hidden=true;syncStatus.textContent='Sincronizado · '+core.entries.length+' prácticas · '+new Date().toLocaleTimeString();return}
  applyBtn.hidden=false;syncStatus.textContent='Datos compartidos disponibles: '+core.entries.length+' prácticas. Aplicá cuando termines de practicar.';
  if(!apply)return;
  await upload(true);if(sessionFailed)throw Error('Falló el respaldo previo');
  if(!eq(flatten(readAll()),current))throw Error('Hubo cambios durante el respaldo');
  const before=readAll();
  try{for(const k of keys){if(own(data,k))localStorage.setItem(k,data[k]);else localStorage.removeItem(k)}localStorage.setItem(BASE,JSON.stringify(flatten(data)))}
  catch(e){for(const k of keys){if(own(before,k))localStorage.setItem(k,before[k]);else localStorage.removeItem(k)}throw e}
  location.reload();
 }catch(e){syncStatus.textContent='Sincronización detenida: '+e.message}
 finally{syncing=false;syncBtn.disabled=applyBtn.disabled=false}
}
syncBtn.onclick=()=>sync();
applyBtn.onclick=()=>{if(confirm('Se guardará un respaldo y se recargará la app. ¿Continuar?'))sync(true)};
setInterval(()=>{if(localStorage.getItem(BASE)&&token&&!uploading)sync()},120000);
window.addEventListener('focus',()=>{if(localStorage.getItem(BASE)&&token&&!uploading)sync()});

function loadGIS(){return new Promise((resolve,reject)=>{
 if(window.google?.accounts?.oauth2){resolve();return}
 const existing=document.getElementById('mnGoogleIdentityScript');
 if(existing){existing.addEventListener('load',resolve,{once:true});existing.addEventListener('error',()=>reject(Error('No se pudo cargar Google Identity Services')),{once:true});return}
 const script=document.createElement('script');script.id='mnGoogleIdentityScript';script.src='https://accounts.google.com/gsi/client';script.async=true;script.onload=resolve;script.onerror=()=>reject(Error('No se pudo cargar Google Identity Services'));document.head.appendChild(script)
})}
$('driveSaveClient').onclick=()=>{
 const id=$('driveClientId').value.trim();
 if(!/^[a-zA-Z0-9._-]+\.apps\.googleusercontent\.com$/.test(id)){state.textContent='Pegá un OAuth Client ID válido de Google Cloud.';return}
 if(id!==localStorage.getItem(CONFIG)){token='';expiration=0;localStorage.removeItem(FOLDER);localStorage.removeItem(SIGN)}
 localStorage.setItem(CONFIG,id);state.textContent='Configuración guardada. Ahora podés conectar tu cuenta.';update()
};
$('driveConnect').onclick=async()=>{
 if(connecting)return;
 const clientId=$('driveClientId').value.trim()||localStorage.getItem(CONFIG)||'';
 if(!clientId){state.textContent='Primero configurá tu OAuth Client ID.';return}
 if(clientId!==localStorage.getItem(CONFIG)){$('driveSaveClient').click();if(clientId!==localStorage.getItem(CONFIG))return}
 connecting=true;state.textContent='Abriendo autorización de Google…';
 try{
  await loadGIS();
  const client=google.accounts.oauth2.initTokenClient({client_id:clientId,scope:SCOPE,callback:res=>{
    connecting=false;
    if(res.error||!res.access_token){state.textContent='Google no autorizó la conexión: '+(res.error||'sin token');return}
    token=res.access_token;expiration=Date.now()+(Number(res.expires_in)||3600)*1000;
    state.textContent='Google Drive conectado. Preparando primera copia…';update();upload(false)
  },error_callback:err=>{connecting=false;state.textContent='No se completó el inicio de sesión: '+(err.type||'error de Google')}});
  client.requestAccessToken({prompt:'consent'});
 }catch(e){connecting=false;state.textContent='No se pudo conectar: '+e.message}
};
$('driveSync').onclick=()=>upload(true);
window.addEventListener('focus',()=>{if(token&&Date.now()<expiration-60000&&Date.now()-lastCheck>120000){lastCheck=Date.now();upload(false)}});
setInterval(()=>{
 if(!token||Date.now()>=expiration-60000||uploading)return;
 if(Date.now()-runAfter<180000)return;
 runAfter=Date.now();upload(false)
},30000);
update();
})();
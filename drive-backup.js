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

 // Immutable device snapshots: only explicit approval changes local history.
 const deviceKey='mn_sync_device_v2', baseKey='mn_sync_base_v2';
 const baseline=()=>{try{return JSON.parse(localStorage.getItem(baseKey)||'null')}catch{return null}};
 let syncing=false, preview=null, lastPublished='';
 const syncPanel=document.createElement('div');
 syncPanel.innerHTML='<h3>Sincronización entre dispositivos (prueba)</h3><p class="mini muted">Conectá la misma cuenta en ambos dispositivos. Guardá una copia desde cada uno antes de revisar la fusión. No se aplican cambios automáticamente.</p><div class="actions"><button type="button" class="btn" id="mnSyncReview">Revisar sincronización</button><button type="button" class="btn secondary" id="mnSyncApply" disabled>Aplicar y recargar</button></div><p class="mini muted" id="mnSyncStatus" role="status"></p><div id="mnSyncConflicts"></div>';
 host.append(syncPanel);
 const syncMsg=$('mnSyncStatus'), review=$('mnSyncReview'), apply=$('mnSyncApply'), conflictsBox=$('mnSyncConflicts');
 const engine=window.MijnSyncMerge;
 const device=()=>{let id=localStorage.getItem(deviceKey);if(!id){id=crypto.randomUUID();localStorage.setItem(deviceKey,id)}return id};
 function canonical(raw){return JSON.stringify(engine.encode(engine.validate(raw)))}
 async function listSnapshots(f){
  const q=encodeURIComponent("'"+f+"' in parents and trashed = false and name contains 'mn-sync-v2-'");
  let page='',files=[];
  do{const result=await api(ROOT+'?q='+q+'&fields=nextPageToken,files(id,name,createdTime)&pageSize=100'+(page?'&pageToken='+encodeURIComponent(page):''));files.push(...(result.files||[]));page=result.nextPageToken||''}while(page);
  const latest=new Map();
  for(const file of files){const match=/^mn-sync-v2-([0-9a-f-]{36})-/.exec(file.name);if(!match)continue;const old=latest.get(match[1]);if(!old||file.createdTime>old.createdTime||(file.createdTime===old.createdTime&&file.id>old.id))latest.set(match[1],file)}
  const out=[];
  for(const [id,file] of latest){const value=await api(ROOT+'/'+encodeURIComponent(file.id)+'?alt=media');if(value.format!=='mn-sync-v2'||value.device!==id)throw Error('Copia de sincronización inválida');engine.validate(value.data);out.push(value)}
  return out;
 }
 async function publishSnapshot(f,raw){
  const id=device(),data=engine.encode(engine.validate(raw));
  const meta={name:'mn-sync-v2-'+id+'-'+crypto.randomUUID()+'.json',mimeType:'application/json',parents:[f]};
  const boundary='mn'+crypto.randomUUID(),payload={format:'mn-sync-v2',device:id,data};
  const body=new Blob(['--'+boundary+'\r\nContent-Type: application/json\r\n\r\n',JSON.stringify(meta),'\r\n--'+boundary+'\r\nContent-Type: application/json\r\n\r\n',JSON.stringify(payload),'\r\n--'+boundary+'--\r\n']);
  const result=await api('https://www.googleapis.com/upload/drive/v3/files?uploadType=multipart&fields=id',{method:'POST',headers:{'Content-Type':'multipart/related; boundary='+boundary},body});
  if(!result.id)throw Error('Drive no confirmó la copia');
 }
 function setBusy(v){syncing=v;review.disabled=v;apply.disabled=v||!preview||preview.conflicts.length>0}
 async function reviewSync(){
  if(syncing||uploading)return;
  preview=null;conflictsBox.replaceChildren();setBusy(true);
  try{
   if(!engine)throw Error('Motor de fusión no disponible. Actualizá la app.');
   requireToken();
   const raw=readAll(),local=engine.validate(raw),f=await folder(),remote=await listSnapshots(f),id=device();
   // Save immutable local snapshot before proposing any merge.
   const stamp=f+'|'+canonical(raw);
   if(stamp!==lastPublished){await publishSnapshot(f,raw);lastPublished=stamp;}
   let merged=local,conflicts=[];
   // Without per-device common ancestors, unequal values must be reviewed, never guessed.
   for(const item of remote.filter(x=>x.device!==id)){
    // Independent snapshots have no proven common ancestor: never infer one.
    const result=engine.merge(merged,engine.validate(item.data));
    merged=result.data;conflicts.push(...result.conflicts)
   }
   if(canonical(readAll())!==canonical(raw))throw Error('Los datos cambiaron durante la revisión. Repetí la revisión.');
   preview={raw,merged,conflicts,f,remoteFingerprint:JSON.stringify(remote.map(x=>[x.device,canonical(x.data)]).filter(x=>x[0]!==id).sort())};
   const c=merged.mijn_nederlands_v1;
   syncMsg.textContent='Dispositivos encontrados: '+(remote.filter(x=>x.device!==id).length+1)+' · Prácticas propuestas: '+c.entries.length+' · Conflictos: '+conflicts.length;
   if(conflicts.length){const p=document.createElement('p');p.textContent='Hay diferencias que requieren revisión. No se aplicarán datos. Exportá las copias completas para resolverlas.';conflictsBox.append(p);for(const conflict of conflicts.slice(0,30)){const d=document.createElement('details'),s=document.createElement('summary'),pre=document.createElement('pre');s.textContent=conflict.path.join(' / ');pre.style.whiteSpace='pre-wrap';pre.textContent='Local: '+JSON.stringify(conflict.local)+'\nOtro dispositivo: '+JSON.stringify(conflict.remote);d.append(s,pre);conflictsBox.append(d)}}
   if(!conflicts.length&&canonical(raw)===canonical(engine.encode(merged))){localStorage.setItem(baseKey,JSON.stringify({folder:f,data:engine.encode(merged)}));preview=null;syncMsg.textContent+=' · No hay cambios que aplicar.'}
  }catch(e){preview=null;syncMsg.textContent='Revisión detenida: '+e.message}
  finally{setBusy(false)}
 }
 async function applySync(){
  if(syncing||uploading||!preview||preview.conflicts.length)return;
  if(!confirm('Guardaremos un respaldo y recargaremos la aplicación. Cerrá cualquier práctica en curso antes de continuar.'))return;
  const p=preview;setBusy(true);
  try{
   if(canonical(readAll())!==canonical(p.raw))throw Error('Cambios locales detectados. Revisá nuevamente.');
   const payload=engine.encode(p.merged);engine.validate(payload);
   const fresh=await listSnapshots(p.f),fingerprint=JSON.stringify(fresh.map(x=>[x.device,canonical(x.data)]).filter(x=>x[0]!==device()).sort());
   if(fingerprint!==p.remoteFingerprint)throw Error('Otro dispositivo cambió los datos. Revisá nuevamente.');
   await publishSnapshot(p.f,p.raw);
   if(canonical(readAll())!==canonical(p.raw))throw Error('Cambios locales durante el respaldo.');
   // Full local recovery file is stored before mutation; never remove existing keys.
   const before=readAll(),recovery='mn_sync_recovery_v2';
   if(window.MijnDataSafety)await window.MijnDataSafety.snapshot(true);
   if(canonical(readAll())!==canonical(p.raw))throw Error('Cambios locales durante el respaldo.');
   localStorage.setItem(recovery,JSON.stringify(before));
   try{for(const [k,v] of Object.entries(payload))localStorage.setItem(k,v);localStorage.setItem(baseKey,JSON.stringify({folder:p.f,data:payload}));}
   catch(e){for(const [k,v] of Object.entries(before))localStorage.setItem(k,v);for(const k of Object.keys(payload))if(!Object.hasOwn(before,k))localStorage.removeItem(k);throw e}
   location.reload();
  }catch(e){preview=null;syncMsg.textContent='Aplicación detenida: '+e.message;setBusy(false)}
 }
 review.onclick=reviewSync;apply.onclick=applySync;
 const autoReview=()=>{if(token&&Date.now()<expiration-60000&&baseline()&&!syncing&&!uploading&&document.visibilityState==='visible'&&!preview)reviewSync()};
 setInterval(autoReview,180000);
 window.addEventListener('focus',autoReview);
 window.addEventListener('online',()=>{syncMsg.textContent='Conexión recuperada. Revisá la sincronización cuando termines de estudiar.';autoReview()});

function loadGIS(){return new Promise((resolve,reject)=>{
 if(window.google?.accounts?.oauth2){resolve();return}
 const existing=document.getElementById('mnGoogleIdentityScript');
 if(existing){existing.addEventListener('load',resolve,{once:true});existing.addEventListener('error',()=>reject(Error('No se pudo cargar Google Identity Services')),{once:true});return}
 const script=document.createElement('script');script.id='mnGoogleIdentityScript';script.src='https://accounts.google.com/gsi/client';script.async=true;script.onload=resolve;script.onerror=()=>reject(Error('No se pudo cargar Google Identity Services'));document.head.appendChild(script)
})}
$('driveSaveClient').onclick=()=>{
 const id=$('driveClientId').value.trim();
 if(!/^[a-zA-Z0-9._-]+\.apps\.googleusercontent\.com$/.test(id)){state.textContent='Pegá un OAuth Client ID válido de Google Cloud.';return}
 if(id!==localStorage.getItem(CONFIG)){token='';expiration=0;preview=null;lastPublished='';setBusy(false);localStorage.removeItem(baseKey);localStorage.removeItem(FOLDER);localStorage.removeItem(SIGN)}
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
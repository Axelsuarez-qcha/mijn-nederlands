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
 // Experimental sync is deliberately disabled until a lossless merge is validated.
const syncNotice=document.createElement('p');
syncNotice.className='mini muted';
syncNotice.textContent='Sincronización entre dispositivos en preparación. Los respaldos siguen funcionando; no se aplicarán datos remotos automáticamente.';
host.append(syncNotice);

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
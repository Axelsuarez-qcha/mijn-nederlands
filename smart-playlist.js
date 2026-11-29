(()=>{
'use strict';
const entries=window.mijnIslandPhrases||[];
const pane=document.querySelector('.soundpanel');
if(!pane||!entries.length)return;
const K='mijn_nederlands_feedback_v1',P='mijn_nederlands_playlist_prefs_v1';
let prefs={goal:15,mode:'smart',selected:entries.map(x=>x.id)};
try{prefs={...prefs,...JSON.parse(localStorage.getItem(P)||'{}')}}catch{}
const $=id=>document.getElementById(id);
const style=document.createElement('style');style.textContent='.playlist-box{border:1px solid #dce7dc;border-radius:16px;background:#fff;padding:17px;margin:12px 0 20px}.playlist-box h3{margin:0 0 8px}.playlist-box p{color:#607166;font-size:13px}.playlist-opts{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:12px 0}.playlist-opts label{display:flex;flex-direction:column;gap:6px}.playlist-choice{display:flex;gap:8px;align-items:center;padding:11px 0;border-bottom:1px solid #eef2ee}.playlist-choice input{width:auto}.playlist-choice span{flex:1}.playlist-choice small{font-size:12px;color:#627567}.playlist-box button{border:1px solid #cfddd1;border-radius:10px;padding:10px 12px;background:#f3f8f3;color:#234c38;font:inherit}.playlist-box button.primary{background:#216e51;color:white}.playlist-buttons{display:flex;gap:8px;flex-wrap:wrap;margin:15px 0}.playlist-queue{font-size:13px;padding:12px;border-radius:12px;background:#f0f7f0;white-space:pre-line}.playlist-status{font-size:13px;color:#2c6e4e;min-height:20px}@media(max-width:440px){.playlist-opts{grid-template-columns:1fr}}';document.head.appendChild(style);
const root=document.createElement('div');root.className='playlist-box';
root.innerHTML='<h3>🎧 Sesión de audio continua</h3><p>Elegí varias islas o usá la lista inteligente. Reproduce una tras otra y registra los minutos cuando termina cada isla.</p><div class="playlist-opts"><label>Modalidad<select id="playlistMode"><option value="smart">Recomendada para mí</option><option value="manual">Elegir islas</option></select></label><label>Duración objetivo<select id="playlistGoal"><option value="5">5 minutos</option><option value="10">10 minutos</option><option value="15">15 minutos</option><option value="20">20 minutos</option><option value="30">30 minutos</option><option value="45">45 minutos</option></select></label></div><div id="playlistChoices"></div><div class="playlist-buttons"><button id="playlistPreview" type="button">Preparar lista</button><button id="playlistStart" type="button" class="primary">▶ Reproducir sesión</button><button id="playlistNext" type="button">Siguiente</button><button id="playlistStop" type="button">Detener</button></div><div id="playlistStatus" class="playlist-status" role="status"></div><div id="playlistQueue" class="playlist-queue"></div><p>La recomendación tiene en cuenta repeticiones terminadas, última escucha y frases para practicar. Para ir en bici, prepará la lista antes de salir y mantené el celular guardado.</p>';
pane.before(root);
const bike=document.createElement('section');
bike.className='playlist-box';
bike.innerHTML='<h3>🚲 Modo bici · Audio sin cortes</h3><p>Un solo MP3 largo, sin saltos entre archivos: ideal para escuchar con el teléfono bloqueado. Incluye las tres islas repetidas en secuencia fija. Las listas personalizadas de abajo todavía pueden detenerse en Android.</p><div class="playlist-opts"><label>Duración aproximada<select id="bikeGoal"><option value="15">15 minutos</option><option value="30">30 minutos</option></select></label></div><audio id="bikePlayer" controls preload="metadata" style="display:block;width:100%;margin:12px 0"></audio><div id="bikeStatus" class="playlist-status" role="status">Elegí una duración y reproducí.</div><p>Al terminar el audio completo, se agregan los minutos reales al historial. Si pausás antes, todavía no se registran.</p>';
root.before(bike);
const bikePlayer=document.getElementById('bikePlayer'),bikeGoal=document.getElementById('bikeGoal'),bikeStatus=document.getElementById('bikeStatus');
function updateBike(){
 const minutes=bikeGoal.value;
 bikePlayer.pause();bikePlayer.src='./audio/bici-'+minutes+'min.mp3';bikePlayer.load();
 bikeStatus.textContent='Audio continuo de alrededor de '+minutes+' minutos, con las tres islas repetidas.';
}
bikeGoal.onchange=updateBike;
bikePlayer.addEventListener('ended',()=>{
 const secs=Number(bikePlayer.duration);
 if(Number.isFinite(secs)&&secs>0&&typeof window.recordIslandPlayback==='function'){
  const ok=window.recordIslandPlayback('bike',secs);
  if(ok)bikeStatus.textContent='¡Sesión terminada! '+(Math.round(secs/6)/10)+' minutos registrados.';
 }
});
bikePlayer.addEventListener('error',()=>{
 if(!bikePlayer.currentSrc)return;
 bikeStatus.textContent='Este audio largo todavía no está disponible. Estamos preparándolo en GitHub.';
});
bikePlayer.addEventListener('play',()=>{
 if(running)stop();
 bikeStatus.textContent='Reproduciendo audio continuo. Podés bloquear la pantalla.';
});
document.getElementById('playlistStart').addEventListener('click',()=>bikePlayer.pause());
updateBike();

let queue=[],running=false,index=0,playedSeconds=0,token=0,transition=false,selected=new Set(prefs.selected);
$('playlistMode').value=prefs.mode;
$('playlistGoal').value=String(prefs.goal);
if(!$('playlistGoal').value)$('playlistGoal').value='15';
function persist(){prefs.mode=$('playlistMode').value;prefs.goal=Number($('playlistGoal').value);prefs.selected=[...selected];try{localStorage.setItem(P,JSON.stringify(prefs))}catch{}}
function parseDate(date){if(!date)return null;const p=new Date(date+'T12:00:00');return Number.isNaN(p.getTime())?null:p}
function daysSince(date){const d=parseDate(date);if(!d)return 999;return Math.max(0,Math.floor((Date.now()-d.getTime())/86400000))}
function scores(){
 const log=window.getIslandPlayHistory?.()||[];
 let feedback={};try{feedback=JSON.parse(localStorage.getItem(K)||'{}')||{}}catch{}
 return entries.map((island,position)=>{
  const attempts=log.filter(e=>e.topic===island.id),times=attempts.length;
  const last=attempts.reduce((x,e)=>!x||e.date>x?e.date:x,'');
  const elapsed=daysSince(last);
  const fb=feedback[island.id]||{},ratings=Object.values(fb.ratings||{});
  const difficult=ratings.filter(x=>x==='practice').length;
  const fluent=ratings.filter(x=>x==='fluent').length;
  const unset=Math.max(0,island.lines.length-difficult-fluent);
  const mastered=fluent===island.lines.length&&difficult===0;
  let priority=25+Math.min(elapsed,30)*1.6+Math.max(0,9-times)*3+difficult*13+unset*1.5+position*5;
  if(times===0)priority+=42;
  if(mastered){priority-=95;if(elapsed>=21)priority+=65;if(elapsed>=35)priority+=45}
  if(times>=15&&elapsed<14&&difficult===0)priority-=45;
  let why=difficult?difficult+' frases por mejorar':times===0?'Todavía no practicada':mastered&&elapsed<21?'Dominada · repaso espaciado':elapsed>13?'Hace '+elapsed+' días':times+' escuchas completadas';
  return {id:island.id,title:island.name,times,last,elapsed,difficult,fluent,mastered,priority,why};
 })
}
function drawChoices(){
 const list=$('playlistChoices');list.replaceChildren();
 const ranking=scores();
 for(const x of ranking){
  const label=document.createElement('label');label.className='playlist-choice';
  const ck=document.createElement('input');ck.type='checkbox';ck.checked=selected.has(x.id);
  ck.onchange=()=>{ck.checked?selected.add(x.id):selected.delete(x.id);persist();preview()};
  const span=document.createElement('span');span.textContent=x.title;
  const stat=document.createElement('small');stat.textContent=x.times+' veces · '+(x.last?'última '+x.last:'nueva');
  label.append(ck,span,stat);list.appendChild(label)
 }
 list.hidden=$('playlistMode').value!=='manual'
}
function build(){
 const ranked=scores();let available=$('playlistMode').value==='smart'?ranked.filter(x=>!x.mastered||x.elapsed>=21):ranked.filter(x=>selected.has(x.id));
 if(!available.length&&$('playlistMode').value==='smart')available=ranked;
 if(!available.length)return [];
 const goal=Number($('playlistGoal').value)||15;
 // A typical island is around 2-3 minutes. Actual time is determined by the MP3.
 const size=Math.max(1,Math.min(32,Math.ceil(goal/2.5)));
 let counts={},sequence=[];
 for(let i=0;i<size;i++){
  const rankedNow=available.map(x=>({...x,rank:x.priority-(counts[x.id]||0)*22-(sequence[i-1]===x.id?65:0)})).sort((a,b)=>b.rank-a.rank);
  const best=rankedNow[0];sequence.push(best.id);counts[best.id]=(counts[best.id]||0)+1;
 }
 return sequence
}
function preview(){
 if(running)return;
 persist();queue=build();index=0;playedSeconds=0;
 const lookup=new Map(scores().map(x=>[x.id,x]));
 const names=queue.map((id,i)=>(i+1)+'. '+lookup.get(id).title);
 $('playlistQueue').textContent=names.length?names.join('  ·  '):'Elegí por lo menos una isla.';
 $('playlistStatus').textContent=$('playlistMode').value==='smart'?'Lista ordenada según dificultad, novedad y última práctica.':'Lista con las islas seleccionadas.'
}
function playAt(k){
 if(!running||k>=queue.length){finish();return}
 index=k;const t=token;transition=true;
 const id=queue[index],x=entries.find(x=>x.id===id);
 $('playlistStatus').textContent='Reproduciendo '+(index+1)+'/'+queue.length+': '+x.name;
 try{
  // Start immediately from the previous audio's ended event.
  const playback=window.playHostedIslandInstantly(id);
  transition=false;
  Promise.resolve(playback).catch(err=>{
   if(t!==token||!running)return;
   running=false;window.mijnPlaylistActive=false;
   $('playlistStatus').textContent='Chrome bloqueó el siguiente audio: '+err.message+'. Tocá Reproducir para reanudar.';
  });
 }catch(e){
  if(t!==token)return;
  running=false;transition=false;window.mijnPlaylistActive=false;
  $('playlistStatus').textContent='No pude reproducir la isla: '+e.message;
 }
}
function finish(){
 document.getElementById('soundAudio')?.pause();
 running=false;window.mijnPlaylistActive=false;transition=false;
 $('playlistStatus').textContent='Sesión terminada · '+Math.round(playedSeconds/6)/10+' minutos escuchados y registrados.';
}
function stop(){
 token++;running=false;transition=false;window.mijnPlaylistActive=false;
 document.getElementById('soundAudio')?.pause();
 $('playlistStatus').textContent='Sesión detenida. El audio que quedó incompleto no se registró.'
}
$('playlistMode').onchange=()=>{drawChoices();preview()};
$('playlistGoal').onchange=preview;
$('playlistPreview').onclick=preview;
$('playlistStart').onclick=()=>{if(running)return;if(!queue.length)preview();if(!queue.length)return;running=true;window.mijnPlaylistActive=true;token++;playAt(index)};
$('playlistStop').onclick=stop;
$('playlistNext').onclick=()=>{if(!running)return;document.getElementById('soundAudio')?.pause();playAt(index+1)};
window.addEventListener('mijn:island-ended',e=>{
 if(!running||transition)return;
 if(queue[index]!==e.detail?.islandId)return;
 playedSeconds+=Number(e.detail.seconds)||0;
 // Continue on the same player while media permission is retained.
 playAt(index+1)
});
document.getElementById('soundIsland').addEventListener('change',()=>{if(running)stop()});
drawChoices();preview();
})();

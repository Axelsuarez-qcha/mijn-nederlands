(()=>{
'use strict';
const catalog=window.mijnIslandPhrases||[];
const section=document.getElementById('islas');
if(!section||!catalog.length)return;
const PREF='mijn_nederlands_compiled_prefs_v1';
const FEEDBACK='mijn_nederlands_feedback_v1';
const DUR={i001:125.832,i002:150.36,i003:122.568};
const FILES={i001:'./audio/normalized/i001.mp3',i002:'./audio/normalized/i002.mp3',i003:'./audio/normalized/i003.mp3'};
let prefs={mode:'smart',goal:15,selected:catalog.map(x=>x.id)};
try{prefs={...prefs,...JSON.parse(localStorage.getItem(PREF)||'{}')}}catch{}
let selected=new Set(prefs.selected);
let queue=[],compiled=[],url=null,building=false,hasBuild=false;
const styles=document.createElement('style');styles.textContent='.compile-panel{background:white;border:1px solid #dce7dc;border-radius:18px;padding:18px;margin:12px 0 20px}.compile-panel h3{margin:0 0 10px}.compile-panel p,.compile-panel small{color:#607166;font-size:13px}.compile-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:14px 0}.compile-grid label{display:flex;flex-direction:column;gap:5px}.compile-check{display:flex;align-items:center;gap:11px;padding:10px 0;border-bottom:1px solid #e8eee8}.compile-check input{width:auto}.compile-check span{flex:1}.compile-panel button{font:inherit;border:1px solid #bdd4c5;border-radius:10px;padding:11px 14px;background:#edf5ee;color:#173b2c}.compile-panel button.primary{background:#1f7556;color:white}.compile-panel button:disabled{opacity:.5}.compile-panel audio{display:block;width:100%;margin-top:14px}.compile-queue{background:#f2f7f1;border-radius:12px;padding:12px;line-height:1.75;font-size:13px;white-space:pre-line}.compile-status{margin:10px 0;color:#25583f;font-size:13px;min-height:20px}.compile-panel .compile-hint{margin-bottom:0}@media(max-width:450px){.compile-grid{grid-template-columns:1fr}}';document.head.appendChild(styles);
const panel=document.getElementById('compiledIslands')||document.createElement('section');panel.className='compile-panel';panel.id='compiledIslands';
panel.innerHTML='<h3>🎧 Sesión continua</h3><p>Creá un solo audio con varias islas, para escucharlo sin cortes incluso cuando vas en bici. Elegí la selección manual o recomendada.</p><div class="compile-grid"><label for="compileMode">Selección<select id="compileMode"><option value="smart">Recomendada para mí</option><option value="manual">Manual · Elegir islas</option></select></label><label for="compileGoal">Duración objetivo<select id="compileGoal"><option value="5">5 minutos</option><option value="10">10 minutos</option><option value="15">15 minutos</option><option value="20">20 minutos</option><option value="30">30 minutos</option><option value="45">45 minutos</option></select></label></div><div id="compileChoices"></div><div class="compile-queue" id="compileQueue"></div><div style="margin-top:13px"><button type="button" class="primary" id="compileBuild">Crear compilado</button></div><div class="compile-status" id="compileStatus" role="status" aria-live="polite"></div><audio id="compileAudio" controls preload="metadata"></audio><p class="compile-hint">Las islas sin MP3 normalizado todavía no se incluyen en el compilado. La lista es orientativa hasta que se prepara el MP3. Reproducí desde el botón Play del audio cuando aparezca «Compilado listo». Si completás el compilado, sus minutos e islas se suman al historial.</p>';
const legacy=document.getElementById('bikeMode');if(legacy)legacy.remove();
const sound=document.querySelector('.soundpanel');
if(!panel.isConnected){if(sound)sound.before(panel);else section.appendChild(panel)}
const $=id=>document.getElementById(id);
$('compileMode').value=prefs.mode;
$('compileGoal').value=String(prefs.goal);
if(!$('compileGoal').value)$('compileGoal').value='15';
const audio=$('compileAudio');
function persist(){prefs.mode=$('compileMode').value;prefs.goal=Number($('compileGoal').value);prefs.selected=[...selected];try{localStorage.setItem(PREF,JSON.stringify(prefs))}catch{}}
function daysSince(s){if(!s)return 999;const d=new Date(s+'T12:00:00');if(Number.isNaN(d.getTime()))return 999;return Math.max(0,Math.floor((Date.now()-d.getTime())/86400000))}
function scores(){
 const log=window.getIslandPlayHistory?.()||[];
 let feedback={};try{feedback=JSON.parse(localStorage.getItem(FEEDBACK)||'{}')||{}}catch{}
 return catalog.map((island,index)=>{
  const play=log.filter(x=>x.topic===island.id),times=play.length,last=play.reduce((a,x)=>x.date>a?x.date:a,'');
  const elapsed=daysSince(last),fb=feedback[island.id]||{},ratings=Object.values(fb.ratings||{});
  const difficult=ratings.filter(x=>x==='practice').length,fluent=ratings.filter(x=>x==='fluent').length;
  const mastery=fluent===island.lines.length&&difficult===0,unknown=Math.max(0,island.lines.length-fluent-difficult);
  let score=25+Math.min(elapsed,30)*1.6+Math.max(0,9-times)*3+difficult*13+unknown*1.5+index*5;
  if(!times)score+=42;
  if(mastery){score-=95;if(elapsed>=21)score+=65;if(elapsed>=35)score+=45}
  if(times>=15&&elapsed<14&&!difficult)score-=45;
  const explanation=difficult?difficult+' frases por practicar':!times?'Isla nueva':mastery&&elapsed<21?'Dominada · en descanso':elapsed>13?'Sin repasar hace '+elapsed+' días':times+' reproducciones';
  return {...island,times,last,elapsed,mastery,score,explanation};
 })
}
function makeQueue(){
 let candidates=scores().filter(x=>Number.isFinite(DUR[x.id])&&FILES[x.id]);
 if($('compileMode').value==='manual')candidates=candidates.filter(x=>selected.has(x.id));
 else{
  const open=candidates.filter(x=>!x.mastery||x.elapsed>=21);
  if(open.length)candidates=open;
 }
 if(!candidates.length)return[];
 const goal=Number($('compileGoal').value)*60;
 let total=0,last='',counts={},result=[];
 while(total<goal&&result.length<40){
  const ranked=candidates.map(x=>({...x,rank:x.score-(counts[x.id]||0)*22-(last===x.id?65:0)})).sort((a,b)=>b.rank-a.rank);
  const x=ranked[0];result.push({id:x.id,name:x.name,seconds:DUR[x.id],reason:x.explanation});
  counts[x.id]=(counts[x.id]||0)+1;total+=DUR[x.id];last=x.id;
 }
 return result
}
function resetBuild(){audio.pause();audio.removeAttribute('src');audio.load();if(url){URL.revokeObjectURL(url);url=null}hasBuild=false;compiled=[];$('compileStatus').textContent=''}
function showChoices(){
 const node=$('compileChoices');node.replaceChildren();
 node.hidden=$('compileMode').value!=='manual';
 if(node.hidden)return;
 for(const island of catalog){
  const label=document.createElement('label');label.className='compile-check';
  const ck=document.createElement('input');ck.type='checkbox';ck.checked=selected.has(island.id)&&Boolean(FILES[island.id]);ck.disabled=!FILES[island.id];
  ck.onchange=()=>{ck.checked?selected.add(island.id):selected.delete(island.id);persist();preview()};
  const span=document.createElement('span');span.textContent=island.name+(FILES[island.id]?'':' · MP3 pendiente');
  label.append(ck,span);node.appendChild(label)
 }
}
function preview(){
 if(building)return;persist();resetBuild();queue=makeQueue();
 const total=queue.reduce((sum,x)=>sum+x.seconds,0),min=(total/60).toFixed(1);
 $('compileQueue').textContent=queue.length?'Duración estimada: '+min+' min\n'+queue.map((x,i)=>(i+1)+'. '+x.name).join(' · '):'Elegí al menos una isla para crear el compilado.';
 $('compileBuild').disabled=!queue.length
}
async function compile(){
 if(building)return;
 queue=makeQueue();if(!queue.length)return;
 building=true;resetBuild();$('compileBuild').disabled=true;
 $('compileStatus').textContent='Preparando un solo MP3…';
 try{
  const unique=[...new Set(queue.map(x=>x.id))],files={};
  for(let i=0;i<unique.length;i++){
   const id=unique[i];$('compileStatus').textContent='Descargando audios '+(i+1)+'/'+unique.length+'…';
   const resp=await fetch(FILES[id]);
   if(!resp.ok)throw Error('No se pudo descargar '+id+' (HTTP '+resp.status+').');
   const bytes=await resp.arrayBuffer();
   if(bytes.byteLength<10000)throw Error('El archivo '+id+' está vacío o incompleto.');
   files[id]=bytes;
  }
  $('compileStatus').textContent='Uniendo '+queue.length+' islas en un único archivo…';
  // All tracks have exactly the same codec, sample rate, channels and CBR,
  // and do not contain Xing/ID3 headers; concatenating complete MP3 frames
  // produces one continuous stream accepted by Chrome/Android.
  const chunks=queue.map(x=>files[x.id]);
  const b=new Blob(chunks,{type:'audio/mpeg'});
  url=URL.createObjectURL(b);
  audio.src=url;audio.load();compiled=queue.slice();hasBuild=true;
  const mins=(b.size/16000/60).toFixed(1);
  $('compileStatus').textContent='Compilado listo · '+mins+' min. Tocá Play una sola vez; podés bloquear el celular.';
  $('compileQueue').textContent=compiled.map((x,i)=>(i+1)+'. '+x.name).join(' · ');
 }catch(e){$('compileStatus').textContent='No pude crear el compilado: '+e.message;hasBuild=false}
 finally{building=false;$('compileBuild').disabled=false}
}
$('compileMode').onchange=()=>{showChoices();preview()};
$('compileGoal').onchange=preview;
$('compileBuild').onclick=compile;
audio.addEventListener('ended',()=>{
 if(!hasBuild||!compiled.length)return;
 const items=compiled.slice();hasBuild=false;
 let count=0;
 for(const item of items)if(window.recordIslandPlayback?.(item.id,item.seconds))count++;
 $('compileStatus').textContent='¡Sesión terminada! '+count+' islas y '+(items.reduce((sum,x)=>sum+x.seconds,0)/60).toFixed(1)+' minutos registrados.';
});
audio.addEventListener('error',()=>{if(audio.getAttribute('src'))$('compileStatus').textContent='El audio generado no pudo reproducirse. Probá prepararlo nuevamente.'});
showChoices();preview();
// Keep individual phrase practice accessible without duplicating long-form players.
if(sound){
 const old=document.createElement('details');old.style.marginTop='18px';
 const title=document.createElement('summary');title.textContent='Práctica individual por frase';title.style.cursor='pointer';title.style.fontWeight='700';
 sound.before(old);old.appendChild(title);old.appendChild(sound);
}
})();

(()=>{
const dentalId=window.mijnDentalIslandId||'i007';
const data=[
['i001','Mezelf voorstellen',['Hoi, ik ben Axel.','Ik ben dertig jaar oud.','Ik woon in Leiderdorp.','Ik kom uit Argentinië.','Ik werk in Amsterdam.','Ik werk bij een handelsbedrijf.','Ik werk vooral met energiecertificaten.','In mijn vrije tijd speel ik voetbal.','Ik hou van koken en muziek maken.','Ik probeer Nederlands te leren.']],
['i002','Telefoneren',['Goedemorgen, ik bel omdat ik een vraag heb.','Mijn geboortedatum is eenentwintig juni negentienhonderdzesennegentig.','Mijn postcode is twee drie vijf twee, H L. Mijn huisnummer is één twee drie.','Laan van Ouderzorg, één twee drie.','Kunt u dat herhalen, alstublieft?','Kunt u iets langzamer praten, alstublieft?','Waarmee kan ik u helpen?','Ik zou graag een afspraak willen maken.','Heeft u verder nog vragen?','Nee hoor, dat was alles. Dank u wel. Fijne dag en tot ziens!']],
['i003','In de sportschool',['Moet je nog veel sets?','Kunnen we om de beurt?','Ik moet nog twee sets.','Dit is mijn laatste set.','Kun je me even spotten?','Kun je me even spotten bij het bankdrukken?','Gebruik je dit nog?','Hoeveel sets moet je nog?','Mag ik deze gebruiken als je klaar bent?','Ben je klaar met dit apparaat?']],
["i004","Uit eten",["Mag ik een halve liter bier, alsjeblieft?","Mogen we de menukaart, alsjeblieft?","Mag ik de rekening, alsjeblieft?","Wat hebben jullie dat glutenvrij is?","Welk gerecht raad je aan?","Sorry, ik heb nog geen bestek.","Een glaasje wijn en een tonic, graag.","We slaan het toetje over, we zitten echt vol.","Hoe groot is de portie?","Het was heerlijk en de service was top!"]],
["i005","Mijn weekend",["Heel relaxed. Ik heb lekker kunnen uitrusten.","We hebben wat klusjes in huis gedaan en lekker uitgerust.","We zijn bij vrienden gaan eten.","Mijn schoonzus kwam met de kinderen eten.","We zijn bij een Italiaans restaurant gaan eten.","We zijn naar het strand gegaan, want het was heerlijk weer.","Ik heb met een vriend naar een wedstrijd van onze favoriete club gekeken.","We zijn in Den Haag wezen shoppen.","Zondag regende het flink, dus zijn we thuisgebleven.","Zondag ben ik in het park gaan hardlopen."]],
["i006","Voetbal · Scheids en tegenstanders",["Sorry, scheids, ik ging voor de bal.","Het was geen opzet.","Dat was echt buitenspel.","Scheids, dat is toch geel?","Volgens mij was dat een overtreding.","Ik raakte gewoon de bal.","Hij raakt me niet eens!","Hij raakt de bal niet eens!","Rustig aan, man.","Het is maar een wedstrijd.","Gaat het?"]],
[dentalId,'Bij de tandarts',window.mijnDentalIslandLines||["Ik heb een beetje last van mijn kies.","Alles is goed, maar ik heb wat tandsteen op een paar tanden.","Laten we het eerst zonder verdoving proberen.","Ik ben nog niet naar de tandarts geweest.","Het doet een beetje pijn.","Het doet geen pijn, maar ik heb er wel een beetje last van.","Ik poets elke dag mijn tanden.","Ik heb mijn verstandskies nog niet laten trekken.","Ik ben naar de tandarts geweest en ze zei dat alles in orde was.","Die dag kan ik niet, maar donderdag rond twaalf uur zou wel kunnen."]]
];
const CUSTOM_KEY='mijn_nederlands_imported_islands_v1';
let customIslands=[];
try{
 const parsed=JSON.parse(localStorage.getItem(CUSTOM_KEY)||'[]');
 if(Array.isArray(parsed))customIslands=parsed.filter(x=>x&&/^custom-[a-z0-9-]{8,80}$/.test(x.id)&&typeof x.name==='string'&&x.name.trim()&&Array.isArray(x.phrases)&&x.phrases.length>0&&x.phrases.length<=40&&x.phrases.every(p=>p&&typeof p.nl==='string'&&p.nl.trim().length>0&&p.nl.length<=300));
}catch(e){console.warn('Imported islands unavailable:',e)}
const existing=new Set(data.map(x=>x[0]));
for(const x of customIslands){
 if(existing.has(x.id))continue;
 existing.add(x.id);
 data.push([x.id,window.mijnDutchIslandTitle?.(x.name)||x.name,x.phrases.map(p=>p.nl)]);
}
window.mijnIslandPhrases=data.map(([id,name,lines])=>({id,name,lines}));
const area=document.getElementById('islandList');if(!area)return;
const style=document.createElement('style');style.textContent='.soundpanel{margin:18px 0;padding:16px;border:1px solid #dce7dc;border-radius:15px;background:#fff}.soundpanel audio{width:100%;margin:12px 0}.soundpanel .soundrow{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.soundpanel .soundrow>*{max-width:100%}.soundpanel button,.soundpanel select{padding:9px;border:1px solid #bdd4c5;border-radius:8px;background:#edf5ee;color:#153a2c;font:inherit}.soundpanel .soundline{display:block;width:100%;margin-top:5px;text-align:left;background:#fff;border:0;border-bottom:1px solid #e6eee6}.soundpanel small{color:#597064}';document.head.appendChild(style);
const root=document.createElement('div');root.className='soundpanel';root.innerHTML='<h3>🎧 Practicar con audio</h3><div class="soundrow"><label>Isla <select id="soundIsland"><option value="i001">001 · Presentación</option><option value="i002">002 · Llamadas</option><option value="i003">003 · Gimnasio</option><option value="i004">004 · Uit eten</option><option value="i005">005 · Mijn weekend</option><option value="i006">006 · Voetbal · Scheids en tegenstanders</option></select></label></div><small id="soundNotice">Cargando reproductor…</small><audio id="soundAudio" controls preload="metadata"></audio><div class="soundrow"><label>Guardar MP3 en este celular <input id="soundFile" type="file" accept=".mp3,audio/mpeg"></label><button id="soundRemove" type="button">Quitar MP3</button></div><small>Los MP3 de GitHub se cargan solos; también podés guardar una copia privada en este dispositivo. La reproducción completa funciona con pantalla bloqueada según el reproductor de Android.</small><h4>Frases individuales</h4><div class="soundrow"><label>Repetir <select id="soundRepeat"><option>2</option><option>1</option><option>3</option></select></label><label>Pausa <select id="soundPause"><option>5</option><option>3</option><option>8</option></select> s</label><button id="soundPractice" type="button">Practicar todas</button><button id="soundStop" type="button">Detener</button></div><small id="soundProgress"></small><div id="soundLines"></div>';
area.after(root);
const soundChoice=root.querySelector('#soundIsland');
soundChoice.replaceChildren();
for(const [id,name] of data){const opt=document.createElement('option');opt.value=id;opt.textContent=(id===dentalId?'007 · ':/^i\d{3}$/.test(id)?id.slice(1)+' · ':'')+name;soundChoice.appendChild(opt);}
const $=id=>document.getElementById(id);let db,url,current='i001',token=0,delay=null,renderToken=0;
let loadedIsland='i001';
const audioPlayer=$('soundAudio');
audioPlayer.addEventListener('ended',()=>{
 const secs=Number(audioPlayer.duration);
 if(!Number.isFinite(secs)||secs<=0)return;
 if(typeof window.recordIslandPlayback==='function'){
  const ok=window.recordIslandPlayback(loadedIsland,secs);
  if(ok){
   $('soundNotice').textContent='¡Isla terminada! '+(Math.round(secs/6)/10)+' min registrados automáticamente.';
   window.dispatchEvent(new CustomEvent('mijn:island-ended',{detail:{islandId:loadedIsland,seconds:secs}}));
  }
 }
});

const remoteFiles={i001:'./Isla_001_Presentacion_2_repeticiones_5s.mp3',i002:'./Isla_002_Llamadas_2_repeticiones_5s.mp3',i003:'./Isla_003_Gimnasio_2_repeticiones_5s.mp3',i004:"./Isla_004_Uit_eten_2_repeticiones_5s.mp3",i005:"./Isla_005_Mijn_weekend_2_repeticiones_5s.mp3",i006:"./Isla_006_Voetbal_Scheids_en_tegenstanders_2_repeticiones_5s.mp3",[dentalId]:"./Dentista_Ruben_2_repeticiones_5s.mp3"};

function open(){return new Promise((ok,no)=>{const r=indexedDB.open('mijn-nederlands-audios',1);r.onupgradeneeded=()=>r.result.createObjectStore('files');r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)})}
function store(mode,key,value){return new Promise((ok,no)=>{const tx=db.transaction('files',mode),os=tx.objectStore('files');const req=value===undefined?os.get(key):value===null?os.delete(key):os.put(value,key);req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)})}
function stop(){token++;clearTimeout(delay);if('speechSynthesis' in window)speechSynthesis.cancel();$('soundProgress').textContent=''}
async function show(){
 stop();const view=++renderToken;current=$('soundIsland').value;const selected=current;
 const d=data.find(x=>x[0]===selected);$('soundLines').replaceChildren();
 d[2].forEach((line,i)=>{const b=document.createElement('button');b.type='button';b.className='soundline';b.textContent=(i+1)+'. '+line;b.onclick=()=>speak(i,false);$('soundLines').appendChild(b)});
 if(url)URL.revokeObjectURL(url);url=null;
 const player=$('soundAudio');player.pause();loadedIsland=selected;player.removeAttribute('src');player.load();
 const src=remoteFiles[selected];
 function useHosted(){
  if(view!==renderToken)return;
  if(!src){
   player.removeAttribute('src');player.load();
   $('soundNotice').textContent='Island importada: practicá con la voz del dispositivo o cargá un MP3. Para sumar minutos, completá «Practicar todas».';
   return;
  }
  player.src=src;player.load();$('soundNotice').textContent='Audio disponible desde GitHub. Tocá reproducir.';
 }
 player.onerror=()=>{if(view!==renderToken)return;if(url){URL.revokeObjectURL(url);url=null;useHosted();return}$('soundNotice').textContent=selected===dentalId?'El MP3 de Ruben todavía no está disponible en GitHub. Podés cargarlo en este dispositivo o practicar con la voz del navegador.':'No pude reproducir este archivo. Probá actualizar la página o abrir el MP3 directamente en GitHub.'};
 try{
  const file=await store('readonly',selected);if(view!==renderToken)return;
  if(file){url=URL.createObjectURL(file);player.src=url;player.load();$('soundNotice').textContent='MP3 guardado en este celular. Si falla, probaré el de GitHub.';return}
 }catch(e){console.warn('No se pudo leer el audio local',e)}
 useHosted();
}
function speak(from,all){if(!('speechSynthesis' in window)){alert('La voz de Android no está disponible. Usá el reproductor MP3.');return}stop();$('soundAudio').pause();let i=from,n=0;const mine=token,lines=data.find(x=>x[0]===current)[2],count=Number($('soundRepeat').value),wait=Number($('soundPause').value)*1000,started=Date.now(),practicedId=current;function next(){if(mine!==token)return;if(i>=lines.length){$('soundProgress').textContent='Práctica terminada';if(all){const seconds=Math.max(1,(Date.now()-started)/1000);if(window.recordIslandPlayback?.(practicedId,seconds))window.dispatchEvent(new CustomEvent('mijn:island-ended',{detail:{islandId:practicedId,seconds}}));}return}$('soundProgress').textContent='Frase '+(i+1)+'/'+lines.length+' · Repetición '+(n+1)+'/'+count;const u=new SpeechSynthesisUtterance(lines[i]);u.lang='nl-NL';u.rate=.88;const voices=speechSynthesis.getVoices();u.voice=voices.find(v=>v.lang.toLowerCase()==='nl-nl')||null;u.onend=()=>{if(mine!==token)return;n++;if(n>=count){n=0;i++;if(!all){$('soundProgress').textContent='Frase completada';return}}delay=setTimeout(next,wait)};u.onerror=()=>{$('soundProgress').textContent='No se pudo reproducir la voz. Revisá las voces de Android.'};speechSynthesis.speak(u)}next()}
window.playHostedIslandInstantly=islandId=>{
 const d=data.find(x=>x[0]===islandId);
 if(!d)throw Error('Isla no encontrada');
 // Keep the entire transition within the audio ended event: no IndexedDB waits.
 stop();renderToken++;current=islandId;loadedIsland=islandId;
 $('soundIsland').value=islandId;
 const player=$('soundAudio');
 if(url){URL.revokeObjectURL(url);url=null}
 player.onerror=()=>$('soundNotice').textContent='Error al reproducir '+d[1]+'.';
 player.autoplay=true;
 if(!remoteFiles[islandId])throw Error('Esta Island aún no tiene un MP3 continuo; usá práctica por frases.');
 player.src=remoteFiles[islandId];
 player.load();
 $('soundNotice').textContent='Reproduciendo '+d[1]+'…';
 if('mediaSession' in navigator){try{navigator.mediaSession.metadata=new MediaMetadata({title:d[1],artist:'Mijn Nederlands',album:'Language Islands'})}catch{}}
 return player.play();
};
window.playIslandById=async islandId=>{
 if(!data.some(x=>x[0]===islandId))throw Error('Isla no encontrada');
 $('soundIsland').value=islandId;
 await show();
 if(!audioPlayer.getAttribute('src'))throw Error('Esta Island requiere un MP3 para reproducción directa. Usá «Practicar todas» con voz del dispositivo.');
 if('mediaSession' in navigator){try{navigator.mediaSession.metadata=new MediaMetadata({title:data.find(x=>x[0]===islandId)[1],artist:'Mijn Nederlands',album:'Language Islands'})}catch{}}
 await audioPlayer.play();
};
$('soundIsland').onchange=show;$('soundPractice').onclick=()=>speak(0,true);$('soundStop').onclick=stop;
$('soundFile').onchange=async e=>{const file=e.target.files[0];if(!file)return;if(!/\.mp3$/i.test(file.name)){alert('Elegí un MP3');return}try{await store('readwrite',current,file);await show()}catch(err){alert('No pude guardar el audio: '+err.message)}e.target.value=''};
$('soundRemove').onclick=async()=>{if(confirm('¿Eliminar el MP3 guardado en este dispositivo?')){await store('readwrite',current,null);await show()}};
open().then(x=>{db=x;show()}).catch(()=>{$('soundNotice').textContent='Este navegador no permite guardar audios localmente.'});
})();
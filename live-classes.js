(()=>{
'use strict';
const host=document.getElementById('liveWorkspace');if(!host)return;
const K='mijn_nederlands_global_feedback_v1',FK='mijn_nederlands_feedback_v1';
const p=document.createElement('style');p.textContent='.livepanel{background:#fff;border:1px solid #dce7dc;border-radius:17px;padding:17px;margin:12px 0}.livepanel h3{margin:0 0 10px}.livepanel p{font-size:13px;color:#607166}.livepanel textarea{width:100%;min-height:110px;margin:7px 0}.livepanel input[type=number]{max-width:145px}.livepanel button{border:1px solid #c9dcca;border-radius:10px;padding:10px 12px;font:inherit;background:#f4faf4;color:#244b37}.livepanel button.main{background:#206b51;color:white}.liveactions{display:flex;flex-wrap:wrap;gap:8px;margin:12px 0}.livestatus{font-size:13px;color:#226c50;min-height:20px}.livemeter{height:9px;border-radius:20px;background:#dce7dc;overflow:hidden}.livemeter span{height:100%;display:block;background:#2c8161}.liverecord{border-top:1px solid #e6ece6;padding:13px 0}.liverecord summary{cursor:pointer;font-weight:650}.livehint{background:#f0f7f0;padding:12px;border-radius:11px;margin:10px 0}';document.head.appendChild(p);
host.innerHTML='<div class="livepanel"><h3>🎯 Preparar la próxima clase</h3><p>Acá van tus objetivos generales, separados de los feedbacks de cada isla. Los pendientes de todas las islas se juntan automáticamente en un único prompt.</p><label for="liveGeneral">Objetivos y dificultades generales</label><textarea id="liveGeneral" placeholder="Ej.: Me cuesta formular preguntas espontáneas y entender cuando me hablan rápido. Quiero practicar situaciones cotidianas."></textarea><div class="liveactions"><button id="liveSaveGeneral" type="button">Guardar objetivos</button><button class="main" id="liveCopyPlan" type="button">Copiar plan para ChatGPT Live</button><button id="liveSharePlan" type="button">Compartir plan</button></div><div id="livePlanStatus" class="livestatus" role="status"></div></div><div class="livepanel"><h3>🎙️ Registrar clase Live</h3><p id="liveRequirement"></p><div class="livemeter"><span id="liveDailyMeter" style="width:0%"></span></div><div class="livehint" id="liveDailyDetail"></div><label for="liveDuration">Duración real de esta sesión (minutos)</label><input id="liveDuration" type="number" min="1" max="240" step="1" value="30"><div class="liveactions"><button id="liveLog" class="main" type="button">Registrar clase terminada</button></div><div id="liveLogStatus" class="livestatus" role="status"></div><p>Podés registrar todas las sesiones que quieras. Las Islands son tu práctica diaria. Las clases Live son adicionales y se programan cada dos días; podés hacer tantas sesiones como quieras.</p></div><div class="livepanel"><h3>📘 Feedback después de la clase</h3><p>Al terminar Live, pedile a ChatGPT una evaluación de gramática, pronunciación, fluidez y un plan de práctica. Copiá su respuesta acá y guardala junto a la sesión correspondiente. ChatGPT no puede guardarla automáticamente en esta web.</p><div class="liveactions"><button id="liveCopyReview" type="button">Copiar solicitud de feedback para ChatGPT</button></div><label for="liveRecordSelect">Sesión a evaluar</label><select id="liveRecordSelect"></select><label for="liveReview">Feedback de ChatGPT</label><textarea id="liveReview" placeholder="Pegá aquí el feedback que ChatGPT te dio al terminar la sesión."></textarea><label for="liveNext">Propuesta para la siguiente clase</label><textarea id="liveNext" placeholder="Pegá aquí la propuesta de ChatGPT: gramática, frases y situaciones para practicar."></textarea><div class="liveactions"><button class="main" id="liveSaveReview" type="button">Guardar evaluación de esta sesión</button></div><div id="liveReviewStatus" class="livestatus" role="status"></div><h3>Historial de clases Live</h3><div id="liveRecordList"></div></div>';
const $=id=>document.getElementById(id);
$('liveGeneral').value=localStorage.getItem(K)||'';
function saveGeneral(){try{localStorage.setItem(K,$('liveGeneral').value);$('livePlanStatus').textContent='Objetivos guardados'}catch(e){$('livePlanStatus').textContent='No pude guardar los objetivos: '+e.message}}
function pending(){
 const en=localStorage.getItem('mijn_nederlands_ui_language_v1')==='en';
 let feedback={};try{feedback=JSON.parse(localStorage.getItem(FK)||'{}')||{}}catch{}
 const islands=window.mijnIslandPhrases||[],sections=[];
 for(const isl of islands){
  const fb=feedback[isl.id]||{},ratings=fb.ratings||{},notes=(fb.notes||'').trim();
  const lines=isl.lines.map((s,i)=>({s,i})).filter(x=>ratings[x.i]==='practice');
  if(!lines.length&&!notes)continue;
  const items=lines.map(x=>'- '+x.s+((fb.phraseNotes||{})[x.i]?(en?' | Specific difficulty: ':' | Dificultad específica: ')+fb.phraseNotes[x.i]:''));
  sections.push((en?'ISLAND ':'ISLA ')+isl.name+'\n'+(items.length?items.join('\n'):(en?'No phrases marked for practice.':'Sin frases pendientes marcadas.'))+(notes?(en?'\nNotes: ':'\nObservaciones: ')+notes:''));
 }
 return sections.length?sections.join('\n\n'):(en?'No phrases currently marked for practice.':'No hay frases marcadas como pendientes.');
}
function planPrompt(){
 const mins=Number($('liveDuration').value)||30;
 const logs=(window.getLiveRecords?.()||[]).filter(x=>x.liveFeedback||x.liveProposal).sort((a,b)=>b.created.localeCompare(a.created)).slice(0,2);
 const previous=logs.map(x=>'Sesión '+x.date+'\nFeedback: '+(x.liveFeedback||'')+'\nPropuesta: '+(x.liveProposal||'')).join('\n\n');
 if(localStorage.getItem('mijn_nederlands_ui_language_v1')==='en'){
  const recent=logs.map(x=>'Session '+x.date+'\nFeedback: '+(x.liveFeedback||'')+'\nNext steps: '+(x.liveProposal||'')).join('\n\n');
  return ['I want to practice Dutch in ChatGPT Live voice mode for about '+mins+' minutes.',
   'OVERALL GOALS:\n'+($('liveGeneral').value.trim()||'No overall goals added.'),
   'PHRASES TO PRACTICE AND NOTES FROM ALL ISLANDS:\n'+pending(),
   'FEEDBACK FROM RECENT CLASSES:\n'+(recent||'No post-class feedback has been saved yet.'),
   'Prioritize my specific difficulties and phrases marked Practice. Do not review phrases I have already marked Fluent, although you can use them as context. Treat unrated phrases as not yet mastered.',
   'Practice natural everyday Dutch as spoken in the Netherlands. Ask spontaneous questions, keep the conversation flowing without interrupting for every understandable mistake, and reserve grammar, pronunciation, vocabulary and confidence feedback for the end.',
   'At the end, give specific feedback about improvements and mistakes and a NEXT CLASS PLAN. Separate those two sections so I can save them in Mijn Nederlands.'
  ].join('\n\n')
 }

 return ['Quiero hacer una clase de neerlandés en modo Voz (Live) de aproximadamente '+mins+' minutos.',
 'OBJETIVOS GENERALES:\n'+($('liveGeneral').value.trim()||'Sin objetivos añadidos.'),
 'FRASES PENDIENTES Y NOTAS DE TODAS LAS ISLAS:\n'+pending(),
 'FEEDBACK DE LAS ÚLTIMAS CLASES:\n'+(previous||'Todavía no hay evaluaciones posteriores guardadas.'),
 'Priorizá mis dificultades concretas y las frases marcadas como Practicar. No hagas ejercicios de repaso con las frases que ya marqué como Fluidas; podés usarlas como contexto. Las frases sin evaluar tampoco se consideran dominadas.',
 'Quiero practicar conversaciones cotidianas en neerlandés natural de Países Bajos. Hacé preguntas espontáneas, seguí la conversación sin interrumpir por cada error entendible y reservá la corrección de gramática, pronunciación, vocabulario y confianza para el final.',
 'Al terminar, generá un feedback específico con lo que mejoré, mis errores y una PROPUESTA PARA LA PRÓXIMA CLASE. Separá claramente ambas partes para poder guardarlas en Mijn Nederlands.'
 ].join('\n\n')
}
async function copyText(s,target){
 try{await navigator.clipboard.writeText(s);$(target).textContent='Texto copiado. Pegalo en ChatGPT.'}
 catch(e){$(target).textContent='No se pudo copiar. Probá desde Chrome o usá Compartir.'}
}
$('liveSaveGeneral').onclick=saveGeneral;
$('liveCopyPlan').onclick=()=>{saveGeneral();copyText(planPrompt(),'livePlanStatus')};
$('liveSharePlan').onclick=async()=>{saveGeneral();if(navigator.share){try{await navigator.share({title:'Plan para mi clase Live',text:planPrompt()})}catch(e){if(e.name!=='AbortError')$('livePlanStatus').textContent='No se pudo compartir.'}}else copyText(planPrompt(),'livePlanStatus')};
$('liveCopyReview').onclick=()=>copyText((localStorage.getItem('mijn_nederlands_ui_language_v1')==='en'?'We have finished the Dutch class. Give me an evaluation based only on what we practiced, without inventing details. Use two sections: 1) FEEDBACK: pronunciation, grammar, vocabulary, fluency, and priority mistakes with examples; 2) NEXT CLASS: concrete goals and exercises for a 30-minute follow-up session. I want to save both sections in Mijn Nederlands.':'Terminamos la clase de neerlandés. Generá una evaluación basada en lo que practicamos, sin inventar detalles. Usá dos secciones: 1) FEEDBACK: pronunciación, gramática, vocabulario, fluidez y errores prioritarios con ejemplos; 2) PRÓXIMA CLASE: objetivos y ejercicios concretos para una próxima sesión de 30 minutos. Quiero copiar ambas secciones a Mijn Nederlands.'),'liveReviewStatus');
function getRecords(){return (window.getLiveRecords?.()||[]).slice().sort((a,b)=>(b.created||'').localeCompare(a.created||''))}
function draw(preserve=true){
 const records=getRecords(),prev=$('liveRecordSelect').value;
 const fmt=n=>Number.isInteger(n)?n:Number(n).toFixed(1);
 const schedule=window.getLiveSchedule?.()||{today:'',required:false,target:30};
 const today=records.filter(e=>e.date===schedule.today).reduce((a,e)=>a+(Number(e.minutes)||0),0);
 $('liveRequirement').textContent=schedule.required?'Hoy tenés programada una clase Live adicional de '+schedule.target+' minutos Live.':'Hoy no hay clase Live programada. Si hacés una, cuenta como actividad extra.';
 $('liveDailyMeter').style.width=Math.min(100,today/schedule.target*100)+'%';
 $('liveDailyDetail').textContent=fmt(today)+' min de Live hoy · '+(schedule.required?(today>=schedule.target?'✓ Clase Live programada completada':fmt(Math.max(0,schedule.target-today))+' min restantes para completar la clase Live programada'):'Sin clase Live programada hoy');
 $('liveRecordSelect').innerHTML=records.length?records.map(e=>'<option value="'+e.id+'">'+e.date+' · '+fmt(Number(e.minutes)||0)+' min · '+new Date(e.created).toLocaleTimeString('es-AR',{hour:'2-digit',minute:'2-digit'})+'</option>').join(''):'<option value="">Primero registrá una clase</option>';
 if(preserve&&records.some(x=>x.id===prev))$('liveRecordSelect').value=prev;
 $('liveRecordList').replaceChildren();
 for(const entry of records){
  const item=document.createElement('details');item.className='liverecord';
  const h=document.createElement('summary');h.textContent=entry.date+' · '+fmt(Number(entry.minutes)||0)+' min · '+(entry.liveFeedback||entry.liveProposal?'Con feedback':'Feedback pendiente');item.appendChild(h);
  const a=document.createElement('p');a.textContent='Feedback: '+(entry.liveFeedback||'Todavía no guardado');item.appendChild(a);
  const b=document.createElement('p');b.textContent='Próxima clase: '+(entry.liveProposal||'Todavía no guardada');item.appendChild(b);
  $('liveRecordList').appendChild(item);
 }
 loadSelected()
}
function loadSelected(){const entry=getRecords().find(e=>e.id===$('liveRecordSelect').value);$('liveReview').value=entry?.liveFeedback||'';$('liveNext').value=entry?.liveProposal||''}
$('liveRecordSelect').onchange=loadSelected;
$('liveLog').onclick=()=>{
 const mins=Number($('liveDuration').value);
 if(!Number.isInteger(mins)||mins<1||mins>240){$('liveLogStatus').textContent='Ingresá una duración entre 1 y 240 minutos.';return}
 if(!confirm('¿Confirmás que terminaste una clase Live de '+mins+' minutos?'))return;
 const result=window.recordLiveClass?.(mins);
 $('liveLogStatus').textContent=result?.ok?'Sesión de '+mins+' minutos registrada correctamente.':'No se pudo registrar: '+(result?.reason||'Error desconocido');
 if(result?.ok){draw(false);$('liveRecordSelect').value=result.id;loadSelected()}
};
$('liveSaveReview').onclick=()=>{
 const id=$('liveRecordSelect').value;if(!id){$('liveReviewStatus').textContent='Primero registrá una sesión.';return}
 const ok=window.updateLiveRecord?.(id,$('liveReview').value.trim(),$('liveNext').value.trim());
 $('liveReviewStatus').textContent=ok?'Feedback y propuesta guardados en esta sesión.':'No pude guardar la evaluación.';
 if(ok)draw(true)
};
draw(false);
window.addEventListener('focus',()=>draw(true));
})();
(()=>{
'use strict';
const $=id=>document.getElementById(id);
if(!$('calendar')||!window.getDayPlan)return;
const K='mijn_nederlands_reminders_v1';
let settings={enabled:false,time:'19:00',seen:''};
try{settings={...settings,...JSON.parse(localStorage.getItem(K)||'{}')}}catch{}
$('reminderOn').checked=!!settings.enabled;
$('reminderTime').value=settings.time||'19:00';
let selected='',swapping='';
function localDate(s){return new Date(s+'T12:00:00')}
function dayLabel(s){return localDate(s).toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long'})}
function openDay(s){selected=s;const plan=window.getDayPlan(s);
 $('dayEditor').hidden=false;
 $('editDayTitle').textContent=dayLabel(s);
 $('editDayType').textContent=plan.type==='class'?'Clase Live obligatoria':'Día de repaso';
 $('editDayTime').value=plan.time||'';
 $('swapMessage').textContent=swapping?'Elegí otro día del calendario para intercambiar.':'Podés fijar un horario o intercambiar una clase con un día de repaso.';
 $('swapDay').textContent=swapping?'Cancelar intercambio':'Intercambiar con otro día';
}
$('calendar').addEventListener('click',e=>{
 const button=e.target.closest('[data-plan-date]');if(!button)return;
 const d=button.dataset.planDate;
 if(swapping){
  const first=swapping;swapping='';
  if(first===d){openDay(d);return}
  if(!window.swapScheduleDays(first,d)){$('swapMessage').textContent='Elegí un día del otro tipo (Clase vs. Repaso).';openDay(first);return}
  openDay(d);
  $('swapMessage').textContent='Días intercambiados. El calendario y las metas se actualizaron.';
  return;
 }
 openDay(d)
});
$('saveDayTime').onclick=()=>{
 if(!selected)return;
 const time=$('editDayTime').value;
 window.saveDayTime(selected,time);
 openDay(selected);
 $('swapMessage').textContent=time?'Horario guardado: '+time+'.':'Horario eliminado.';
};
$('swapDay').onclick=()=>{
 if(!selected)return;
 if(swapping){swapping='';openDay(selected);return}
 swapping=selected;openDay(selected);
 $('swapMessage').textContent='Seleccioná otro día de tipo contrario para intercambiar Clase y Repaso.';
};
$('cancelDayEdit').onclick=()=>{$('dayEditor').hidden=true;swapping='';selected=''};
function reminderSave(){settings.enabled=$('reminderOn').checked;settings.time=$('reminderTime').value||'19:00';try{localStorage.setItem(K,JSON.stringify(settings))}catch(e){$('reminderInfo').textContent='No pude guardar el recordatorio.';return}
 $('reminderInfo').textContent=settings.enabled?'Aviso activado mientras Mijn Nederlands esté abierto. Para avisos garantizados con la app cerrada, usá el calendario.':'Avisos dentro de la aplicación desactivados.';
 if(settings.enabled&&'Notification' in window&&Notification.permission==='default')Notification.requestPermission().catch(()=>{});
}
$('saveReminder').onclick=reminderSave;
function nowISO(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')}
function checkReminder(){
 if(!settings.enabled)return;
 const d=new Date(),date=nowISO(),hh=String(d.getHours()).padStart(2,'0')+':'+String(d.getMinutes()).padStart(2,'0');
 if(hh<settings.time||settings.seen===date)return;
 const stats=window.getDailyStats(date);
 if(stats.minutes>=stats.target)return;
 const text='Todavía te faltan '+Math.max(0,Math.ceil(stats.target-stats.minutes))+' minutos de '+(window.getDayPlan(date).type==='class'?'clase Live':'repaso')+'.';
 settings.seen=date;localStorage.setItem(K,JSON.stringify(settings));
 $('reminderInfo').textContent='Recordatorio de hoy: '+text;
 if('Notification' in window&&Notification.permission==='granted'&&document.visibilityState==='visible'){
   try{new Notification('Mijn Nederlands — práctica pendiente',{body:text,tag:'mijn-nederlands-today'})}catch{}
 }
}
window.addEventListener('focus',checkReminder);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkReminder()});
setInterval(checkReminder,60000);
function escIC(s){return String(s||'').replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/,/g,'\\,').replace(/;/g,'\\;')}
function icsDT(date,time){return date.replace(/-/g,'')+'T'+time.replace(':','')+'00'}
function plusMinutes(date,time,duration){const d=new Date(date+'T'+time+':00');d.setMinutes(d.getMinutes()+duration);const s=d.getFullYear()+String(d.getMonth()+1).padStart(2,'0')+String(d.getDate()).padStart(2,'0');return s+'T'+String(d.getHours()).padStart(2,'0')+String(d.getMinutes()).padStart(2,'0')+'00'}
$('exportCalendar').onclick=()=>{
 const events=[],today=nowISO();
 for(let i=0;i<28;i++){
  const d=new Date(today+'T12:00:00');d.setDate(d.getDate()+i);
  const day=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const plan=window.getDayPlan(day),stats=window.getDailyStats(day);
  if(stats.minutes>=stats.target)continue;
  const time=plan.time||settings.time||'19:00',len=plan.type==='class'?30:7;
  events.push(['BEGIN:VEVENT','UID:mijn-nl-'+day+'@mijn-nederlands','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),
    'DTSTART:'+icsDT(day,time),'DTEND:'+plusMinutes(day,time,len),
    'SUMMARY:'+escIC(plan.type==='class'?'Nederlands — Clase Live':'Nederlands — Repaso'),
    'DESCRIPTION:'+escIC('Mijn Nederlands: practicar durante '+len+' minutos.'),
    'BEGIN:VALARM','TRIGGER:-PT15M','ACTION:DISPLAY','DESCRIPTION:Recordatorio Mijn Nederlands','END:VALARM','END:VEVENT'].join('\r\n'));
 }
 const content='BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Mijn Nederlands//Practice Tracker//ES\r\nCALSCALE:GREGORIAN\r\n'+events.join('\r\n')+'\r\nEND:VCALENDAR\r\n';
 const blob=new Blob([content],{type:'text/calendar;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='mijn-nederlands-proximas-4-semanas.ics';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
 $('reminderInfo').textContent='Calendario exportado con '+events.length+' eventos pendientes. Importalo en tu calendario para recibir avisos con la app cerrada. Los eventos exportados no se actualizan automáticamente si cambiás el plan.';
};
})();

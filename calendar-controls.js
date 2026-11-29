(()=>{
'use strict';
const $=id=>document.getElementById(id);
if(!$('calendar')||!window.getDayPlan)return;
const K='mijn_nederlands_reminders_v1';
let settings={enabled:false,time:'19:00',seen:''};
try{settings={...settings,...JSON.parse(localStorage.getItem(K)||'{}')}}catch{}
$('reminderOn').checked=!!settings.enabled;
$('reminderTime').value=settings.time||'19:00';
let selected='';
function localDate(s){return new Date(s+'T12:00:00')}
function dayLabel(s){return localDate(s).toLocaleDateString('es-AR',{weekday:'long',day:'numeric',month:'long'})}
function openDay(s){
 selected=s;const plan=window.getDayPlan(s);
 $('dayEditor').hidden=false;
 $('editDayTitle').textContent=dayLabel(s);
 $('editDayType').textContent='Islands obligatorias cada día'+(plan.liveScheduled?' + clase Live adicional':'');
 $('editDayTime').value=plan.time||'';
 $('editLiveTime').value=plan.liveTime||'';
 $('liveTimeField').hidden=!plan.liveScheduled;
 $('moveLiveField').hidden=!plan.liveScheduled;
 $('moveLiveDate').value='';
 $('moveLiveDate').min=todayISO();
 $('moveLiveToday').hidden=!plan.liveScheduled||s<=todayISO();

 $('swapMessage').textContent='Islands y clases Live son actividades independientes.';
}
$('calendar').addEventListener('click',e=>{
 const button=e.target.closest('[data-plan-date]');if(button)openDay(button.dataset.planDate);
});
$('saveDayTime').onclick=()=>{
 if(!selected)return;
 const time=$('editDayTime').value,liveTime=$('editLiveTime').value;
 window.saveDayTime(selected,time,window.getDayPlan(selected).liveScheduled?liveTime:'');
 openDay(selected);$('swapMessage').textContent='Horarios guardados.';
};
const todayISO=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};
function moveTo(target){
 if(!selected)return;
 const origin=selected;
 const result=window.moveLiveClass?.(origin,target);
 if(result?.ok){
  openDay(target);
  $('swapMessage').textContent='Clase Live movida de '+dayLabel(origin)+' a '+dayLabel(target)+'. Las Islands quedan igual.';
 }else $('swapMessage').textContent=result?.reason||'No se pudo mover la clase.';
}
$('moveLiveButton').onclick=()=>moveTo($('moveLiveDate').value);
$('moveLiveToday').onclick=()=>moveTo(todayISO());
$('cancelDayEdit').onclick=()=>{$('dayEditor').hidden=true;selected=''};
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
 const text='Todavía te faltan '+Math.max(0,Math.ceil(stats.target-stats.minutes))+' minutos de Islands hoy.';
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
  if(stats.minutes>=stats.target&&!plan.liveScheduled)continue;
  const time=plan.time||settings.time||'19:00',len=Number(stats.target)||7;
  if(stats.minutes<stats.target)events.push(['BEGIN:VEVENT','UID:mijn-nl-islands-'+day+'@mijn-nederlands','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),
    'DTSTART:'+icsDT(day,time),'DTEND:'+plusMinutes(day,time,len),
    'SUMMARY:'+escIC('Nederlands — Islands'),
    'DESCRIPTION:'+escIC('Mijn Nederlands: Islands diarias durante '+len+' minutos.'),
    'BEGIN:VALARM','TRIGGER:-PT15M','ACTION:DISPLAY','DESCRIPTION:Recordatorio Islands','END:VALARM','END:VEVENT'].join('\r\n'));
  if(plan.liveScheduled&&stats.liveMinutes<stats.liveTarget){
   const liveTime=plan.liveTime||'18:00',duration=Number(stats.liveTarget)||30;
   events.push(['BEGIN:VEVENT','UID:mijn-nl-live-'+day+'@mijn-nederlands','DTSTAMP:'+new Date().toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,''),
      'DTSTART:'+icsDT(day,liveTime),'DTEND:'+plusMinutes(day,liveTime,duration),
      'SUMMARY:'+escIC('Nederlands — Clase Live adicional'),
      'DESCRIPTION:'+escIC('Clase Live adicional programada de '+duration+' minutos.'),
      'BEGIN:VALARM','TRIGGER:-PT15M','ACTION:DISPLAY','DESCRIPTION:Recordatorio clase Live','END:VALARM','END:VEVENT'].join('\r\n'));
  }
 }
 const content='BEGIN:VCALENDAR\r\nVERSION:2.0\r\nPRODID:-//Mijn Nederlands//Practice Tracker//ES\r\nCALSCALE:GREGORIAN\r\n'+events.join('\r\n')+'\r\nEND:VCALENDAR\r\n';
 const blob=new Blob([content],{type:'text/calendar;charset=utf-8'}),url=URL.createObjectURL(blob),a=document.createElement('a');
 a.href=url;a.download='mijn-nederlands-proximas-4-semanas.ics';document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),2000);
 $('reminderInfo').textContent='Calendario exportado con '+events.length+' eventos pendientes. Importalo en tu calendario para recibir avisos con la app cerrada. Los eventos exportados no se actualizan automáticamente si cambiás el plan.';
};
})();

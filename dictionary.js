(()=>{
'use strict';
const host=document.getElementById('dictionaryWorkspace');
if(!host)return;
const CORE='mijn_nederlands_v1',FEEDBACK='mijn_nederlands_feedback_v1',NOTES='mijn_nederlands_dictionary_notes_v1';
const catalog=window.mijnIslandPhrases||[];
const en=()=>localStorage.getItem('mijn_nederlands_ui_language_v1')==='en';
const T=(es,english)=>en()?english:es;
const normal=s=>String(s||'').normalize('NFC').toLocaleLowerCase('nl-NL').replace(/[’‘]/g,"'").trim();
const tokens=s=>[...String(s||'').matchAll(/[\p{L}]+(?:['’\-][\p{L}]+)*/gu)].map(m=>m[0]);
const skipWords=new Set(['axel','leiderdorp','amsterdam','argentinië','ouderzorg','den','haag','nederland','h','l','één']);
const expressions=[
['graag gedaan','de nada',"you're welcome"],
['nog maar','solo queda / apenas','only / just ... left'],
['om de beurt','por turnos','taking turns'],
['volgens mij','en mi opinión / creo que','in my opinion / I think'],
['tot ziens','hasta luego','goodbye / see you'],
['dank u wel','muchas gracias (formal)','thank you very much (formal)'],
['dank je wel','muchas gracias (informal)','thank you very much (informal)'],
['geen opzet','sin intención','not intentional'],
['geen probleem','ningún problema','no problem'],
['niet eens','ni siquiera','not even'],
['alstublieft','por favor / aquí tiene (formal)','please / here you are (formal)'],
['alsjeblieft','por favor / aquí tenés','please / here you go'],
['hoeveel sets','cuántas series','how many sets'],
['mag ik','¿puedo...?','may I ...?'],
['kun je','¿podés...?','can you ...?'],
['kunt u','¿puede usted...?','could you ...? (formal)'],
['ik zou graag','me gustaría','I would like'],
['ik hou van','me encanta / me gusta','I love / I like'],
['in mijn vrije tijd','en mi tiempo libre','in my free time'],
['graag willen','quisiera','would like'],
['hoe groot','qué tan grande','how big'],
['wat hebben jullie','qué tienen ustedes','what do you have'],
['het was heerlijk','estuvo delicioso','it was delicious'],
['tot morgen','hasta mañana','see you tomorrow'],
['rustig aan','tranquilo','take it easy'],
['even spotten','ayudar en una serie','spot me briefly'],
['als je klaar bent','cuando termines','when you are finished'],
['het is maar','es solamente','it is only'],
['het was geen opzet','no fue intencional','it was not intentional'],
['fijne dag','que tengas lindo día','have a nice day'],
['wat hebben','qué tienen','what do you have']
];
const glossary={
ik:['yo','I'],ben:['soy / estoy','am'],heb:['tengo / he','have'],hebben:['tener','have'],hebben:['tener','have'],jou:['te / vos','you'],jij:['vos','you'],je:['vos / tu','you / your'],u:['usted','you (formal)'],wij:['nosotros','we'],we:['nosotros','we'],mijn:['mi','my'],van:['de','of / from'],uit:['de / fuera','from / out'],in:['en','in'],met:['con','with'],naar:['a / hacia','to / toward'],bij:['en / junto a','at / near'],aan:['a / en','on / at'],voor:['para / por','for'],op:['en / sobre','on'],om:['a / para','at / around'],dat:['eso / que','that'],dit:['esto','this'],die:['ese / esa','that / those'],de:['el / la','the'],het:['el / lo','the / it'],een:['un / una','a / an'],en:['y','and'],of:['o / si','or / whether'],maar:['pero / solo','but / only'],nog:['todavía / más','still / more'],ook:['también','also'],niet:['no','not'],geen:['ningún / nada de','no / none'],wel:['sí / bien','indeed / well'],al:['ya','already'],alleen:['solamente','only'],zo:['así / tan','like that / so'],als:['si / como','if / as'],want:['porque','because'],omdat:['porque','because'],dus:['entonces','so'],toch:['igual / ¿no?','still / right?'],waar:['dónde','where'],wat:['qué','what'],wie:['quién','who'],hoe:['cómo','how'],hoeveel:['cuánto(s)','how many / much'],wanneer:['cuándo','when'],waarom:['por qué','why'],welk:['cuál','which'],welke:['cuál','which'],kunt:['puede (formal)','can (formal)'],kun:['podés','can'],kunnen:['poder','can / be able to'],kan:['puedo / puede','can'],mag:['puedo (permiso)','may'],moet:['tengo que / debe','must / have to'],moeten:['tener que','have to'],wil:['quiero','want'],willen:['querer','want'],zou:['querría / sería','would'],graag:['con gusto / me gustaría','gladly / would like to'],klaar:['listo / terminado','ready / finished'],goed:['bien / bueno','good / well'],goedemorgen:['buen día','good morning'],hoi:['hola','hi'],hallo:['hola','hello'],sorry:['perdón','sorry'],dank:['gracias','thanks'],welkom:['bienvenido','welcome'],fijne:['lindo / agradable','nice / pleasant'],dag:['día','day'],vandaag:['hoy','today'],morgen:['mañana','tomorrow'],gisteren:['ayer','yesterday'],zondag:['domingo','Sunday'],zaterdag:['sábado','Saturday'],weekend:['fin de semana','weekend'],jaar:['año','year'],oud:['viejo / de edad','old'],dertig:['treinta','thirty'],twee:['dos','two'],drie:['tres','three'],nog:['todavía / más','still / more'],laatste:['último','last / final'],sets:['series','sets'],set:['serie','set'],apparaat:['máquina / aparato','machine / device'],gebruik:['uso (imperativo)','use'],gebruiken:['usar','to use'],bankdrukken:['press de banca','bench press'],spotten:['asistir en una serie','to spot'],bal:['pelota','ball'],wedstrijd:['partido','match'],scheids:['árbitro','referee'],buitenspel:['offside','offside'],geel:['amarilla','yellow card'],overtreding:['falta','foul'],voetbal:['fútbol','football / soccer'],spelen:['jugar','play'],speel:['juego','play'],koken:['cocinar','cook'],muziek:['música','music'],maken:['hacer','make'],leren:['aprender','learn'],spreken:['hablar','speak'],praten:['hablar','talk'],langzamer:['más despacio','more slowly'],herhalen:['repetir','repeat'],vraag:['pregunta','question'],vragen:['preguntas / preguntar','questions / ask'],bellen:['llamar por teléfono','to call'],bel:['llamo','call'],afspraak:['cita','appointment'],postcodes:['códigos postales','postcodes'],postcode:['código postal','postal code'],huisnummer:['número de casa','house number'],huis:['casa','house'],werken:['trabajar','work'],werk:['trabajo / trabajo (verbo)','work'],handel:['comercio','trade'],handelsbedrijf:['empresa comercial','trading company'],energiecertificaten:['certificados de energía','energy certificates'],vooral:['principalmente','mainly'],tijd:['tiempo','time'],vrije:['libre','free'],vriend:['amigo','friend'],vrienden:['amigos','friends'],gekeken:['mirado','watched'],gedaan:['hecho','done'],geweest:['estado','been'],gaan:['ir','go'],gegaan:['ido','gone'],zijn:['ser / estar','to be'],was:['era / estuvo','was'],waren:['éramos / estaban','were'],heerlijk:['riquísimo / agradable','delicious / wonderful'],eten:['comer / comida','eat / food'],drinken:['beber','drink'],wijn:['vino','wine'],bier:['cerveza','beer'],menukaart:['carta / menú','menu'],rekening:['cuenta','bill'],gerecht:['plato','dish'],bestek:['cubiertos','cutlery'],toetje:['postre','dessert'],portie:['porción','portion'],glutenvrij:['sin gluten','gluten-free'],groot:['grande','big'],klein:['pequeño','small'],vol:['lleno','full'],zitten:['estar sentado','sit'],service:['servicio','service'],top:['excelente','great'],rustig:['tranquilo','calm'],gewoon:['simplemente','just'],raakte:['toqué / golpeé','touched / hit'],raakt:['toca','touches'],hij:['él','he'],hem:['lo / a él','him'],mij:['a mí / me','me'],zelf:['mismo','self'],echt:['realmente','really'],gelijk:['igual','same'],voorbij:['pasado / terminó','over / past'],fout:['error / mal','wrong / mistake']
};
function readJSON(key,fallback){try{const v=JSON.parse(localStorage.getItem(key)||'null');return v??fallback}catch{return fallback}}
let manual=readJSON(NOTES,{});
if(!manual||typeof manual!=='object'||Array.isArray(manual))manual={};
const clean=s=>normal(s).replace(/[^\p{L}']+/gu,' ').replace(/\s+/g,' ').trim();
const hasTerm=(text,term)=>(' '+clean(text)+' ').includes(' '+term+' ');
function listTerms(line){
 const text=normal(line);
 const out=new Set();
 for(const word of tokens(line)){
  const key=normal(word);
  if(key.length>=2&&!skipWords.has(key))out.add(key);
 }
 for(const [phrase] of expressions){
  if(hasTerm(text,phrase))out.add(phrase);
 }
 return [...out];
}
function extractMentions(text,term){
 if(!text||term.length<3||!hasTerm(text,term))return [];
 const segments=String(text).split(/\n|[.!?](?=\s|$)/).map(x=>x.trim()).filter(Boolean);
 const positive=/\b(dominad[oa]s?|fluido|fluida|fluent|mastered|pronunci[oó] bien|pronunciation is good|correctly|correcta|bien pronunciad[oa]|excelente|excellent|se expresa bien|good command|muy bien con|great with)\b/i;
 const negative=/\b(me cuesta|le cuesta|te cuesta|dificultad(?:es)?|struggl(?:e|ing|es)|needs? (?:more )?(?:work|practice)|error(?:es)?|mistake|pronunciaci[oó]n (?:dif[ií]cil|incorrecta)|mispronounc|practicar|practice|problemas? con|a mejorar|improve|mejorar|weakness)\b/i;
 const out=[];
 for(const raw of segments){
  const snippet=raw.trim().slice(0,240);
  if(!hasTerm(snippet,term))continue;
  const neg=negative.test(snippet),pos=positive.test(snippet);
  if(neg===pos)continue;
  out.push({kind:neg?'needsWork':'positive',snippet});
 }
 return out;
}
function build(){
 const all=readJSON(CORE,{}),entries=Array.isArray(all.entries)?all.entries:[],
 feedback=readJSON(FEEDBACK,{}),plays=new Map();
 for(const e of entries){
  if(e.kind==='Audio / repetición'&&!String(e.topic||'').startsWith('bike')&&catalog.some(i=>i.id===e.topic)){
   const a=plays.get(e.topic)||{count:0,last:''};
   a.count++;if(e.date>a.last)a.last=e.date;
   plays.set(e.topic,a);
  }
 }
 const learned=catalog.filter(i=>(plays.get(i.id)?.count||0)>0);
 const terms=new Map();
 for(const island of learned){
  const play=plays.get(island.id),fb=feedback?.[island.id]||{};
  island.lines.forEach((line,index)=>{
   for(const term of listTerms(line)){
    if(!terms.has(term))terms.set(term,{term,contexts:[],islands:new Set(),plays:0,last:'',fluent:0,practice:0,unrated:0,evidence:[],feedbackRefs:new Set()});
    const v=terms.get(term);
    v.contexts.push({island:island.name,id:island.id,line,index});
    v.islands.add(island.name);
    const rating=fb.ratings?.[index];
    if(rating==='fluent')v.fluent++;
    else if(rating==='practice')v.practice++;
    else v.unrated++;
    if(rating==='practice'&&fb.phraseNotes?.[index]){
     // Phrase-level notes are relevant to the specific phrase, but not proof
     // about every individual word unless the term was explicitly mentioned.
     for(const mention of extractMentions(fb.phraseNotes[index],term)){
      const key='phrase:'+island.id+':'+index+':'+term;
      if(!v.feedbackRefs.has(key)){v.feedbackRefs.add(key);v.evidence.push({source:T('Feedback de isla','Island feedback'),...mention})}
     }
    }
   }
  });
 }
 for(const v of terms.values()){
  for(const island of learned){
   if(v.contexts.some(c=>c.id===island.id)){
    const p=plays.get(island.id);
    v.plays+=p.count;
    if(p.last>v.last)v.last=p.last;
    const notes=feedback?.[island.id]?.notes||'';
    for(const mention of extractMentions(notes,v.term))v.evidence.push({source:T('Observaciones de isla','Island notes'),...mention});
   }
  }
  for(const entry of entries){
   if(entry.kind!=='Clase Live'||!entry.liveFeedback)continue;
   for(const mention of extractMentions(entry.liveFeedback,v.term))v.evidence.push({source:T('ChatGPT · clase Live','ChatGPT · Live class'),...mention});
  }
  const negative=v.evidence.filter(x=>x.kind==='needsWork').length;
  const positive=v.evidence.filter(x=>x.kind==='positive').length;
  // Listening establishes exposure, not proven fluency.
  let score=Math.min(54,14+Math.log2(v.plays+1)*12);
  if(v.fluent)score+=Math.min(26,v.fluent*9);
  if(v.practice)score-=Math.min(27,v.practice*11);
  if(negative)score-=Math.min(36,negative*18);
  if(positive)score+=Math.min(38,positive*22);
  if(negative&&positive){score=Math.min(score,67)}
  if(!v.fluent&&!positive)score=Math.min(score,54);
  if(v.fluent&&!positive)score=Math.min(score,79);
  if(positive&&v.plays<2)score=Math.min(score,79);
  score=Math.max(10,Math.min(98,Math.round(score)));
  v.score=score;
  v.level=score>=85?'mastered':score>=70?'confident':score>=50?'progress':score>=28?'recognize':'new';
  v.negative=negative;v.positive=positive;
  v.evidence=v.evidence.slice(-12);
  v.contexts=v.contexts.slice(0,8);
 }
 return {items:[...terms.values()].sort((a,b)=>a.term.localeCompare(b.term,'nl')),heard:learned.length,total:catalog.length};
}
const style=document.createElement('style');style.textContent='.dic-stats{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;margin-bottom:15px}.dic-stat{background:#fff;border:1px solid #dce7dc;border-radius:14px;padding:13px}.dic-stat b{display:block;font-size:26px;line-height:1.2;color:#1b674e}.dic-stat small{color:#65776b}.dic-panel{background:#fff;border:1px solid #dce7dc;border-radius:17px;padding:17px;margin:12px 0}.dic-fields{display:flex;gap:12px;flex-wrap:wrap;margin:15px 0}.dic-fields>label{flex:1;min-width:170px}.dic-fields input,.dic-fields select{width:100%;margin-top:5px}.dic-entry{border-top:1px solid #e1e9e1;padding:13px 0}.dic-head{display:flex;align-items:flex-start;justify-content:space-between;gap:10px}.dic-word{font-size:18px;font-weight:750;color:#183f30;overflow-wrap:anywhere}.dic-meaning{color:#597064;margin:3px 0}.dic-chip{font-size:11px;border:1px solid #d1e4d3;background:#edf5ee;border-radius:20px;padding:5px 8px;white-space:nowrap;color:#206247}.dic-meta{color:#617269;font-size:12px;margin:8px 0}.dic-bar{height:6px;border-radius:7px;background:#e6eee6;margin:8px 0;overflow:hidden}.dic-bar>span{display:block;height:100%;background:#279071}.dic-details summary{cursor:pointer;color:#196a4f;font-size:12px}.dic-details p{font-size:12px;color:#53675d;margin:9px 0}.dic-details .evidence{border-left:3px solid #b9d1c3;padding-left:9px}.dic-entry button{border:1px solid #bcd4c4;border-radius:9px;padding:7px 9px;background:#f1f7f2;font:inherit;color:#215e43}.dic-hint{font-size:12px;color:#627368}.dic-status{font-size:13px;color:#246246;min-height:16px}.dic-word,.dic-context{font-variant-ligatures:normal}@media(max-width:500px){.dic-stats{grid-template-columns:repeat(3,minmax(0,1fr))}.dic-stat{padding:10px}.dic-stat b{font-size:22px}}';document.head.appendChild(style);
host.innerHTML='<div class="dic-stats"><div class="dic-stat"><b id="dictCount">0</b><small id="dictCountLabel"></small></div><div class="dic-stat"><b id="dictProgress">0</b><small id="dictProgressLabel"></small></div><div class="dic-stat"><b id="dictMastered">0</b><small id="dictMasteredLabel"></small></div></div><div class="dic-panel"><div id="dictExplanation" class="dic-hint"></div><div class="dic-fields"><label id="dictSearchLabel"><input id="dictSearch" type="search" autocomplete="off"></label><label id="dictFilterLabel"><select id="dictFilter"><option value="all"></option><option value="new"></option><option value="working"></option><option value="confident"></option></select></label></div><div class="dic-legend" aria-label="Progress colors"><span><i style="background:#efb6aa"></i><b id="dictLegendNew"></b></span><span><i style="background:#f2db95"></i><b id="dictLegendMiddle"></b></span><span><i style="background:#a6dcb1"></i><b id="dictLegendKnown"></b></span></div><div id="dictSource" class="dic-hint"></div><div id="dictList" class="dic-tiles" aria-live="polite"></div><p id="dictSaveStatus" class="dic-status"></p></div>';
const $=id=>document.getElementById(id);
let filter='all',query='',cached=null;
const status=v=>T(
 {new:'Recién visto',recognize:'Reconozco',progress:'En práctica',confident:'Bastante fluido',mastered:'Dominado (estimado)'}[v],
 {new:'Just introduced',recognize:'Recognizing',progress:'In practice',confident:'Quite fluent',mastered:'Mastered (estimated)'}[v]
);
function addText(parent,tag,text,klass){
 const el=document.createElement(tag);if(klass)el.className=klass;el.textContent=text;parent.appendChild(el);return el
}
function refresh(){
 cached=build();
 $('dictCount').textContent=cached.items.length;
 $('dictProgress').textContent=cached.items.filter(x=>x.level==='progress'||x.level==='recognize'||x.level==='new').length;
 $('dictMastered').textContent=cached.items.filter(x=>x.level==='mastered'||x.level==='confident').length;
 $('dictCountLabel').textContent=T('Términos descubiertos','Terms discovered');
 $('dictProgressLabel').textContent=T('En aprendizaje','Still learning');
 $('dictMasteredLabel').textContent=T('Con buena evidencia','Strong evidence');
 $('dictExplanation').textContent=T(
 'El vocabulario aparece después de escuchar una isla completa. Los niveles son estimaciones, no una prueba: las reproducciones miden exposición; tu feedback y las observaciones explícitas de ChatGPT pesan más. Las palabras de una frase fluida no se consideran automáticamente dominadas.',
 'Vocabulary appears after you finish listening to an Island. Levels are estimates, not test results: plays measure exposure; your feedback and explicit observations from ChatGPT carry more weight. Words in a fluent sentence are not automatically considered mastered.'
 );
 $('dictSearchLabel').firstChild?.nodeType; // The label holds a real, persistent search input.
 $('dictSearch').placeholder=T('Buscar palabra o expresión…','Search word or expression…');
 $('dictLegendNew').textContent=T('Por aprender','To learn');
 $('dictLegendMiddle').textContent=T('En práctica','Practicing');
 $('dictLegendKnown').textContent=T('Bien aprendido','Well learned');
 $('dictFilterLabel').setAttribute('aria-label',T('Filtrar progreso','Filter progress'));
 const opts=$('dictFilter').options;
 [T('Todas','All'),T('Recién vistas','Recently introduced'),T('Necesitan práctica','Need practice'),T('Bien aprendidas','Well learned')].forEach((value,i)=>opts[i].textContent=value);
 $('dictSource').textContent=T('Islas escuchadas: ','Islands listened to: ')+cached.heard+' / '+cached.total+' · '+T('El feedback se actualiza al volver a abrir esta pestaña.','Feedback updates when you reopen this tab.');
 draw();
}
function draw(){
 const node=$('dictList');node.replaceChildren();
 let list=cached?.items||[];
 if(query)list=list.filter(x=>x.term.includes(normal(query))||(manual[x.term]?.meaning||'').toLocaleLowerCase().includes(normal(query)));
 if(filter==='new')list=list.filter(x=>x.level==='new'||x.level==='recognize');
 if(filter==='working')list=list.filter(x=>x.practice>0||x.negative>0||x.level==='progress');
 if(filter==='confident')list=list.filter(x=>x.level==='mastered'||x.level==='confident');
 if(!list.length){addText(node,'p',cached?.items.length?T('No hay resultados para este filtro.','No results for this filter.'):T('Todavía no hay vocabulario. Escuchá una isla completa para empezar a construir tu diccionario.','No vocabulary yet. Finish listening to an Island to start building your dictionary.'),'dic-hint');return}
 for(const item of list){
  const card=addText(node,'article','','dic-entry'),head=addText(card,'div','','dic-head'),lhs=addText(head,'div','');
  card.style.setProperty('--dic-hue',String(Math.round(Math.min(100,Math.max(0,item.score))*1.25)));
  addText(lhs,'div',item.term,'dic-word vocab-dutch');
  const g=expressions.find(x=>x[0]===item.term);
  const known=g?g[en()?2:1]:glossary[item.term]?.[en()?1:0];
  const meaning=manual[item.term]?.meaning||known||T('Significado pendiente · ver contexto','Meaning not entered · see context');
  addText(lhs,'p',meaning,'dic-meaning vocab-meaning');
  addText(head,'span',status(item.level),'dic-chip');
  const bar=addText(card,'div','','dic-bar');bar.setAttribute('role','progressbar');bar.setAttribute('aria-valuemin','0');bar.setAttribute('aria-valuemax','100');bar.setAttribute('aria-valuenow',String(item.score));bar.setAttribute('aria-label',T('Progreso estimado','Estimated progress'));addText(bar,'span','').style.width=item.score+'%';
  addText(card,'div',
    item.plays+' '+T('escuchas','listens')+' · '+item.fluent+' '+T('frases fluidas','fluent sentences')+' · '+item.practice+' '+T('por practicar','to practice')+
    (item.negative?' · '+item.negative+' '+T('observaciones de dificultad','difficulty notes'):'')+
    (item.positive?' · '+item.positive+' '+T('observaciones positivas','positive notes'):''),
   'dic-meta');
  const details=addText(card,'details','','dic-details');
  addText(details,'summary',T('Ver contexto y evidencia','View context and evidence'));
  addText(details,'p',T('Islas: ','Islands: ')+[...item.islands].join(' · '));
  for(const ctx of item.contexts.slice(0,3))addText(details,'p',ctx.line,'dic-context vocab-dutch');
  for(const evidence of item.evidence.slice(-4)){
   addText(details,'p',evidence.source+' · '+(evidence.kind==='needsWork'?T('Necesita práctica','Needs practice'):T('Positivo','Positive'))+': '+evidence.snippet,'evidence vocab-user-content');
  }
  const label=addText(details,'label',T('Significado personal (opcional)','Your meaning (optional)'));
  const input=addText(label,'input','');input.type='text';input.value=manual[item.term]?.meaning||'';input.maxLength=180;input.placeholder=T('Escribí tu definición…','Enter your definition…');
  const button=addText(details,'button',T('Guardar significado','Save meaning'));button.type='button';
  button.onclick=()=>{
   const value=input.value.trim();
   if(value)manual[item.term]={meaning:value};else delete manual[item.term];
   try{localStorage.setItem(NOTES,JSON.stringify(manual));$('dictSaveStatus').textContent=T('Significado guardado.','Meaning saved.');draw()}catch(e){$('dictSaveStatus').textContent=T('No se pudo guardar: ','Could not save: ')+e.message}
  };
 }
}
$('dictSearch').addEventListener('input',e=>{query=e.target.value;draw()});
$('dictFilter').addEventListener('change',e=>{filter=e.target.value;draw()});
document.querySelectorAll('[data-tab="diccionario"]').forEach(button=>button.addEventListener('click',()=>refresh()));
window.addEventListener('focus',()=>{if(!document.getElementById('diccionario').hidden)refresh()});
window.addEventListener('mijn:dictionary-updated',()=>{if(!document.getElementById('diccionario').hidden)refresh()});
window.addEventListener('mijn:languagechanged',()=>refresh());
refresh();
})();
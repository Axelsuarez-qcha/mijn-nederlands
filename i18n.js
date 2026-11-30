(()=>{
'use strict';
// Interface language is independent from user progress, audio and Dutch phrase content.
const KEY='mijn_nederlands_ui_language_v1';
const rows=[
['Inicio','Home'],['Mis islas','My Islands'],['Nuevas frases','New phrases'],['Clases Live','Live classes'],['Historial','History'],['Ajustes','Settings'],['Secciones','Sections'],
['Idioma / Language','Language'],['Español','Spanish'],['English','English'],
['Minutos acumulados','Total minutes'],['Ejercicios realizados','Exercises completed'],['Ejercicios de hoy',"Today's exercises"],['Hoy','Today'],['Objetivo diario','Daily goal'],['Escuchar islas','Listen to Islands'],['Clase Live','Live class'],['Calendario','Calendar'],['Tocá un día para editarlo','Tap a day to edit it'],
['● Islands todos los días','● Daily Islands'],['🎙️ Live programada','🎙️ Scheduled Live'],['✓ Islands completadas','✓ Islands completed'],
['Editar día','Edit day'],['Horario de Islands (opcional)','Islands time (optional)'],['Horario de clase Live (opcional)','Live class time (optional)'],['Mover clase Live al día','Move Live class to date'],['Mover clase Live','Move Live class'],['Mover a hoy','Move to today'],['Guardar horario','Save time'],['Cerrar','Close'],['Recordatorios','Reminders'],
['Avisos dentro de la app cuando esté abierta. Para recordatorios con la app cerrada, exportá tus clases al calendario del teléfono.','In-app reminders while the app is open. For reminders when it is closed, export your classes to your phone calendar.'],
['Hora del recordatorio','Reminder time'],['Activar avisos en la app','Enable in-app reminders'],['Guardar recordatorio','Save reminder'],['Exportar próximas 4 semanas (.ics)','Export next 4 weeks (.ics)'],
['Mis Language Islands','My Language Islands'],['Elegí varias islas o dejá que la app recomiende cuáles repasar según tu progreso.','Choose multiple Islands or let the app recommend what to review based on your progress.'],
['🎧 Sesión continua','🎧 Continuous session'],
['Elegí una duración y reproducí un audio sin cortes. Para compilados manuales o recomendados, aguardá a que se cargue el selector.','Choose a duration and play uninterrupted audio. Wait for the selector to load to build manual or recommended compilations.'],
['Duración','Duration'],['15 minutos','15 minutes'],['30 minutos','30 minutes'],['Si no aparece el selector personalizado, este reproductor sigue disponible.','If the custom selector does not appear, this player remains available.'],
['Guardá ideas en español o inglés. Organizalas en futuras islas o dejalas sueltas hasta que estés listo.','Save ideas in Spanish or English. Organize them into future Islands or leave them ungrouped until you are ready.'],
['Plan y respaldo','Plan and backups'],['Fecha inicial de clases Live','Live classes start date'],['Meta semanal de referencia (min)','Weekly target (min)'],['Duración de clase (min)','Class duration (min)'],['Islands diarias (minutos)','Daily Islands (minutes)'],
['Islands se practican todos los días. Las clases Live se programan cada dos días como actividad adicional; no reemplazan las Islands. Podés reservar horarios para ambas. Cambiar la fecha inicial modifica las próximas clases Live, sin borrar el historial.','Practice Islands every day. Live classes are an additional activity scheduled every other day; they do not replace Islands. You can schedule times for both. Changing the start date changes future Live classes without deleting your history.'],
['Guardar plan','Save plan'],['Protección y recuperación de datos','Data protection and recovery'],
['Tus prácticas, calendario, frases, feedback y preferencias se guardan en este navegador. La app conserva copias locales automáticas, pero para evitar pérdidas al cambiar de celular o borrar datos de Chrome, descargá una copia completa.','Your practice, calendar, phrases, feedback and preferences are stored in this browser. The app keeps automatic local backups, but download a full copy in case you switch phones or clear Chrome data.'],
['Descargar copia completa','Download full backup'],['Guardar copia local ahora','Save local backup now'],['Restaurar desde archivo','Restore from file'],['Preparando protección de datos…','Preparing data protection…'],['Recuperar copia local anterior','Restore an earlier local backup'],['Recuperar copia seleccionada','Restore selected backup'],['Tus datos','Your data'],
['Todo se guarda en este navegador y dispositivo. Las actualizaciones del código no deberían borrar esos datos. Las copias locales también pueden desaparecer si borrás los datos de Chrome; por eso descargá una copia completa en tu teléfono o Drive.','Everything is stored in this browser and device. Code updates should not delete it. Local backups can also disappear if you clear Chrome data, so download a full backup to your phone or Drive.'],
['Hacé una copia de seguridad JSON regularmente. Para pasar tus datos a otro dispositivo, importá ese archivo.','Back up your data as JSON regularly. To transfer data to another device, import that file.'],
['Exportar historial (formato anterior)','Export history (older format)'],['Importar respaldo','Import backup'],['Borrar registros','Delete records'],['Exportar registro CSV','Export history CSV'],['Minutos reales','Actual minutes'],
['Registrar una práctica','Log a practice'],['No necesitás registrar todo: anotá cuánto practicaste, qué aprendiste y dónde te trabaste.',"You don't need to log everything: note how long you practiced, what you learned, and what was difficult."],
['Temporizador opcional','Optional timer'],['Iniciar','Start'],['Reiniciar','Reset'],['Usar minutos','Use minutes'],['Fecha','Date'],['Tipo de práctica','Practice type'],['Tema / isla','Topic / Island'],['Confianza al hablar (1–5)','Speaking confidence (1–5)'],['Frases nuevas practicadas','New phrases practiced'],
['¿Qué aprendiste o practicaste?','What did you learn or practice?'],['¿Qué error o duda querés repasar?','Which mistake or question do you want to review?'],['Guardar práctica','Save practice'],['Clase guiada','Guided class'],['Audio / repetición','Audio / repetition'],['Conversación real','Real conversation'],['Gramática','Grammar'],['Repaso breve','Quick review'],['Otro','Other'],['General / sin isla','General / no Island'],
['1 · Me costó mucho','1 · Very difficult'],['2 · Con ayuda','2 · With help'],['3 · Más o menos','3 · So-so'],['4 · Bastante bien','4 · Quite good'],['5 · Con soltura','5 · Confidently'],
['Nuevo','New'],['Reconozco','Recognize'],['Repito','Repeat'],['Respondo','Respond'],['Espontáneo','Spontaneous'],
['Presentación personal','Personal introduction'],['Llamadas telefónicas','Phone calls'],['Gimnasio','Gym'],['Presentación','Introduction'],['Llamadas','Calls'],['Origen, ciudad, trabajo y hobbies','Origin, city, work and hobbies'],['Citas, datos personales y pedir que repitan','Appointments, personal details, and asking people to repeat'],['Máquinas, turnos, sets y pedir ayuda','Machines, taking turns, sets, and asking for help'],
['🎧 Practicar con audio','🎧 Practice with audio'],['Isla','Island'],['Guardar MP3 en este celular','Save MP3 on this phone'],['Quitar MP3','Remove MP3'],
['Los MP3 de GitHub se cargan solos; también podés guardar una copia privada en este dispositivo. La reproducción completa funciona con pantalla bloqueada según el reproductor de Android.','MP3s load automatically from GitHub; you can also save a private copy on this device. Background playback depends on your Android player.'],
['Frases individuales','Individual phrases'],['Repetir','Repeat'],['Pausa','Pause'],['Practicar todas','Practice all'],['Detener','Stop'],['Cargando reproductor…','Loading player…'],
['📝 Feedback de la isla','📝 Island feedback'],['Evaluá cada frase. Las fluidas no aparecerán como pendientes en tus próximas clases Live.','Rate each phrase. Fluent phrases will not appear as practice priorities in your next Live classes.'],
['Elegir isla','Choose an Island'],['Observaciones sobre esta isla','Notes about this Island'],['Guardar feedback de la isla','Save Island feedback'],
['Para reunir los pendientes de todas las islas y preparar una clase, entrá en la pestaña','To gather practice priorities from all Islands and prepare a class, open the'],
['✓ Fluida','✓ Fluent'],['↻ Practicar','↻ Practice'],['Sin evaluar','Not rated'],
['🎯 Preparar la próxima clase','🎯 Prepare the next class'],['Acá van tus objetivos generales, separados de los feedbacks de cada isla. Los pendientes de todas las islas se juntan automáticamente en un único prompt.','Add your overall goals here, separate from individual Island feedback. Practice priorities from all Islands are automatically combined into one prompt.'],
['Objetivos y dificultades generales','Overall goals and difficulties'],['Guardar objetivos','Save goals'],['Copiar plan para ChatGPT Live','Copy plan for ChatGPT Live'],['Compartir plan','Share plan'],
['🎙️ Registrar clase Live','🎙️ Log a Live class'],['Duración real de esta sesión (minutos)','Actual session duration (minutes)'],['Registrar clase terminada','Log completed class'],
['Podés registrar todas las sesiones que quieras. Las Islands son tu práctica diaria. Las clases Live son adicionales y se programan cada dos días; podés hacer tantas sesiones como quieras.','Log as many sessions as you like. Islands are your daily practice. Live classes are additional and scheduled every other day; you can do as many as you want.'],
['📘 Feedback después de la clase','📘 Post-class feedback'],
['Al terminar Live, pedile a ChatGPT una evaluación de gramática, pronunciación, fluidez y un plan de práctica. Copiá su respuesta acá y guardala junto a la sesión correspondiente. ChatGPT no puede guardarla automáticamente en esta web.','After Live, ask ChatGPT for feedback on grammar, pronunciation and fluency, plus a practice plan. Paste its response here and save it with the relevant session. ChatGPT cannot save it automatically to this website.'],
['Copiar solicitud de feedback para ChatGPT','Copy feedback request for ChatGPT'],['Sesión a evaluar','Session to review'],['Feedback de ChatGPT','ChatGPT feedback'],['Propuesta para la siguiente clase','Plan for the next class'],['Guardar evaluación de esta sesión','Save session feedback'],['Historial de clases Live','Live class history'],
['➕ Guardar una frase','➕ Add a phrase'],['¿Qué querés aprender a decir?','What would you like to learn to say?'],['Idioma de origen','Source language'],['Inglés','English'],['Otro / mixto','Other / mixed'],['Agrupar en isla','Assign to Island'],['Sin isla · Frases sueltas','No Island · Ungrouped phrases'],['Guardar frase','Save phrase'],
['📁 Organizar futuras islas','📁 Organize future Islands'],['Nombre de la nueva isla','New Island name'],['Objetivo o contexto (opcional)','Goal or context (optional)'],['Crear isla','Create Island'],['🗂️ Mis frases pendientes','🗂️ Pending phrases'],
['Podés cambiar una frase de grupo, editarla o eliminarla antes de exportar. Los cambios se guardan automáticamente en este celular.','You can reassign, edit or delete a phrase before exporting it. Changes are saved automatically on this phone.'],
['📤 Enviar a ChatGPT','📤 Send to ChatGPT'],['Se prepara un único texto con las islas propuestas y las frases sueltas. Pegalo en un chat de este proyecto para crear nuevas Language Islands en neerlandés. ChatGPT no recibe los datos automáticamente desde esta web.','A single text combines proposed Islands and ungrouped phrases. Paste it into a chat in this project to create new Dutch Language Islands. ChatGPT does not receive data automatically from this website.'],
['Copiar todas las frases','Copy all phrases'],['Compartir con ChatGPT','Share with ChatGPT'],['Archivar y limpiar propuestas','Archive and clear proposals'],['Vista previa del texto para ChatGPT','Preview text for ChatGPT'],['🗃️ Propuestas archivadas','🗃️ Archived proposals'],
['Cuando limpies las propuestas, se conservará aquí una copia para recuperarlas si las necesitás. No se exportan nuevamente mientras estén archivadas.','When you clear proposals, a copy is kept here so you can restore them if needed. Archived proposals are excluded from new exports.'],
['Frases sueltas','Ungrouped phrases'],['Editar isla','Edit Island'],['Eliminar grupo','Delete group'],['Editar','Edit'],['Eliminar','Delete'],['Restaurar a pendientes','Restore to pending'],
['☁️ Respaldo en Google Drive','☁️ Google Drive backup'],['Cómo conectar Google Drive (configuración inicial)','How to connect Google Drive (initial setup)'],['Google OAuth Client ID (configuración de una sola vez)','Google OAuth Client ID (one-time setup)'],['Guardar configuración','Save configuration'],['Conectar Google Drive','Connect Google Drive'],['Reconectar Google Drive','Reconnect Google Drive'],['Guardar copia ahora','Save backup now'],
['Después de conectar tu cuenta, Mijn Nederlands guardará una copia completa cuando haya cambios y la app esté abierta. Las copias anteriores no se eliminan. La conexión puede requerir renovarse al volver a abrir la app.','After connecting your account, Mijn Nederlands saves a full backup when data changes while the app is open. Earlier backups are preserved. You may need to reconnect when reopening the app.'],
['Usamos permisos','We use the permission'],['Google Drive todavía no está conectado.','Google Drive is not connected yet.'],
['Versión personal 4.8','Personal version 4.8'],['Sin cuenta ni conexión','No account required'],['Diseñado para práctica sostenible','Designed for consistent practice'],
['Ej.: pedir que repitan más lento; ordenar palabras con omdat...','E.g. ask someone to speak more slowly; word order with omdat...'],
['Ej.: orden del verbo, de/het, pasado, pronunciación...','E.g. verb order, de/het, past tense, pronunciation...'],
['Ej.: Me cuesta pronunciar uit y hacer preguntas.','E.g. I struggle with pronouncing uit and asking questions.'],
['Ej.: Me cuesta formular preguntas espontáneas y entender cuando me hablan rápido. Quiero practicar situaciones cotidianas.','E.g. I struggle with spontaneous questions and understanding fast speech. I want to practice everyday situations.'],
['Pegá aquí el feedback que ChatGPT te dio al terminar la sesión.','Paste the feedback ChatGPT gave you after the session.'],
['Pegá aquí la propuesta de ChatGPT: gramática, frases y situaciones para practicar.','Paste ChatGPT’s proposed next steps: grammar, phrases, and situations to practice.'],
['¿Qué te cuesta de esta frase?','What is difficult about this phrase?'],['Dificultad específica con','Specific difficulty with'],
['Ej.: Restaurante, entrevistas, llamadas al médico','E.g. restaurant, interviews, calls to the doctor'],
['Ej.: Quiero aprender a reservar una mesa y explicar alergias.','E.g. I want to learn to book a table and explain allergies.'],
['Ej.: ¿Podrías hablar un poco más despacio? / Can I use this machine?','E.g. Could you speak a bit more slowly? / Can I use this machine?'],
['Ej.: pedir que repitan más lento; ordenar palabras con omdat...','E.g. asking someone to repeat more slowly; word order with omdat...'],
['Nunca','Never']
];
rows.push(...[
['La lista es orientativa hasta que se prepara el audio. Reproducí desde el botón Play del audio cuando aparezca «Compilado listo». Si completás el compilado, sus minutos e islas se suman al historial.','The list is a preview until the audio is prepared. Press Play when you see “Compilation ready”. After playing it all, its minutes and Islands are added to your history.'],
['Creá un solo audio con varias islas, para escucharlo sin cortes incluso cuando vas en bici. Elegí la selección manual o recomendada.','Create one audio track with multiple Islands for uninterrupted listening, even while cycling. Choose manual or recommended selection.'],
['Recomendada para mí','Recommended for me'],['Manual · Elegir islas','Manual · Choose Islands'],['Duración objetivo','Target duration'],['Selección','Selection'],['Crear compilado','Build compilation'],
['5 minutos','5 minutes'],['10 minutos','10 minutes'],['20 minutos','20 minutes'],['45 minutos','45 minutes'],['Objetivo semanal','Weekly goal'],
['No se pudo reproducir este archivo. Probá actualizar la página o abrir el MP3 directamente en GitHub.','Could not play this file. Try refreshing the page or opening the MP3 directly on GitHub.'],
['La voz de Android no está disponible. Usá el reproductor MP3.','Android voice is unavailable. Use the MP3 player.'],
['Este navegador no permite guardar audios localmente.','This browser cannot save audio files locally.'],
['Práctica individual por frase','Individual phrase practice'],
['Todavía no registraste prácticas. Empezá con una clase o un repaso corto.','No practice recorded yet. Start with a class or a short review.'],
['Aprendí:','Learned:'],['Para repasar:','To review:'],['Confianza','Confidence'],
['✓ ¡Objetivo cumplido! Podés seguir sumando.','✓ Goal reached! You can keep practicing.'],
['✓ Clase Live programada completada','✓ Scheduled Live class completed'],
['Hoy no hay clase Live programada. Si hacés una, cuenta como actividad extra.','No Live class is scheduled today. Any session you complete counts as extra practice.'],
['Sin clase Live programada hoy','No Live class scheduled today'],
['Clase de conversación Live completada','Live conversation class completed'],
['Escuché la isla completa','Listened to the full Island'],
['Feedback y propuesta guardados en esta sesión.','Feedback and next steps saved for this session.'],
['Feedback pendiente','Feedback pending'],['Con feedback','With feedback'],
['Feedback:','Feedback:'],['Próxima clase:','Next class:'],['Todavía no guardado','Not yet saved'],
['Todavía no hay evaluaciones posteriores guardadas.','No post-class feedback has been saved yet.'],
['No hay frases marcadas como pendientes.','No phrases marked for practice.'],
['No agregué objetivos generales.','No overall goals added.'],
['No se pudo compartir; probá copiar.','Could not share; try copying.'],
['No se pudo guardar la evaluación.','Could not save the feedback.'],
['No pude guardar los objetivos:','Could not save goals:'],
['No se pudo guardar la configuración.','Could not save settings.'],
['No hay registros para mostrar.','No records to display.'],
['Isla creada','Island created'],['Isla nueva','New Island'],
['Guardar y cerrar','Save and close'],['Compartir','Share'],
['1. Abrí','1. Open'],['y creá o seleccioná un proyecto personal.','and create or select a personal project.'],
['2. En APIs y servicios, habilitá','2. Under APIs and Services, enable'],
['Configurá la pantalla de consentimiento OAuth (usuario externo o interno, según tu cuenta) y agregá tu propia cuenta como usuario de prueba si corresponde.','Configure the OAuth consent screen (external or internal, depending on your account) and add your account as a test user if needed.'],
['3. Creá un','3. Create a'],['de tipo','of type'],
['En','Under'],['agregá exactamente','add exactly'],
['(sin ruta y sin barra final).','(without a path or trailing slash).'],
['4. Copiá el Client ID, pegalo abajo, guardá y elegí «Conectar Google Drive». Cuando Google lo solicite, aceptá el acceso limitado a archivos creados por la app.','4. Copy the Client ID, paste it below, save and select “Connect Google Drive”. When prompted, authorize limited access to files created by the app.'],
['5. La primera conexión creará la carpeta','5. The first connection creates the folder'],
['Podés moverla a tu carpeta actual de respaldos desde Google Drive.','You can move it to your existing backup folder in Google Drive.'],
['No compartas secretos de cliente ni claves privadas; únicamente se necesita el Client ID público.','Do not share client secrets or private keys; only the public Client ID is needed.'],
['(solo archivos creados por esta aplicación). Para evitar pedir acceso a todo Drive, se creará una carpeta nueva','(only files created by this app). To avoid access to your entire Drive, a new folder will be created named'],
['Podrás moverla luego desde Drive si querés. No se guarda ningún token de acceso en el navegador.','You can move it later in Drive. No access tokens are stored in the browser.'],
['Copia local de seguridad guardada.','Local backup saved.'],
['Copia completa descargada. Guardala fuera del navegador, por ejemplo en Google Drive.','Full backup downloaded. Store it outside the browser, for example in Google Drive.'],
['Datos restaurados. Recargando…','Data restored. Reloading…'],
['Todavía no hay una copia enviada por la aplicación.','The app has not uploaded a backup yet.'],
['La conexión puede requerir renovarse al volver a abrir la app.','You may need to reconnect when reopening the app.'],
['Cambio sin guardar','Unsaved change'],
['¿Eliminar esta práctica?','Delete this practice?'],
['¿Eliminar este grupo? Sus frases volverán a Frases sueltas.','Delete this group? Its phrases will move to Ungrouped phrases.'],
['¿Eliminar esta frase?','Delete this phrase?'],
['¿Restaurar el respaldo? Antes se guardará una copia de los datos actuales. Se recargará la app.','Restore the backup? Your current data will be backed up first and the app will reload.']
]);
rows.push(...[
['Mijn Nederlands · Versión personal 4.9 · Sin cuenta ni conexión · Diseñado para práctica sostenible','Mijn Nederlands · Personal version 4.9 · No account required · Designed for consistent practice'],
['Primero registrá una clase','Log a class first'],
['¿Confirmás que terminaste una clase Live de','Do you confirm that you completed a Live class of'],
['No se pudo guardar la evaluación.','Could not save your evaluation.'],
['✓ Hecho','✓ Done'],
['¿Eliminar esta práctica?','Delete this practice?'],
['¿Borrar TODOS los registros de práctica? Las islas y el plan quedarán guardados.','Delete ALL practice records? Islands and settings will be kept.'],
['¿Reemplazar todos los datos actuales con este respaldo?','Replace all your current data with this backup?'],
['¿Mover esta clase?','Move this class?'],
['¿Qué querés aprender a decir?','What would you like to learn to say?'],
['Nombre de la isla','Island name'],
['Objetivo/contexto de la isla','Island goal/context'],
['¿Eliminar este grupo? Sus frases volverán a Frases sueltas.','Delete this group? Its phrases will become ungrouped.'],
['¿Volver a agregar estas propuestas a la lista de pendientes? No se borrarán las que ya tenés.','Restore these proposals to your pending list? Existing proposals will be kept.'],
['No hay propuestas para limpiar.','No proposals to clear.'],
['¿Eliminar esta frase?','Delete this phrase?'],
['¿Confirmás que terminaste una clase Live de 30 minutos?','Do you confirm you finished a 30-minute Live class?'],
['Navegador no compatible','Browser not supported'],
['Frase completada','Phrase completed'],
['Práctica terminada','Practice completed']
]);
rows.push(...[
['Diccionario','Dictionary'],
['Vocabulario adquirido a través de tus Islands y del feedback de las clases Live. Las islas nuevas aparecen aquí después de escucharlas.','Vocabulary learned from your Islands and feedback from Live classes. New Islands appear here after you have listened to them.'],
['Términos descubiertos','Terms discovered'],
['En aprendizaje','Still learning'],
['Con buena evidencia','Strong evidence'],
['Ver contexto y evidencia','View context and evidence'],
['Guardar significado','Save meaning'],
['Significado pendiente · ver contexto','Meaning not entered · see context']
]);
rows.push(...[
 ['TU RUTINA DIARIA','YOUR DAILY ROUTINE'],
 ['Un poco de neerlandés cada día, a tu ritmo.','A little Dutch every day, at your own pace.'],
 ['TU PROGRESO DE HOY',"TODAY'S PROGRESS"],
 ['TU ESPACIO PARA APRENDER NEERLANDÉS','YOUR DUTCH LEARNING SPACE'],
 ['Cada día, un poco mejor.','A little better every day.']
]);
rows.push(...[
 ['ESCUCHÁ · REPETÍ · APRENDÉ','LISTEN · REPEAT · LEARN'],
 ['TU VOCABULARIO EN CRECIMIENTO','YOUR GROWING VOCABULARY'],
 ['Por aprender','To learn'],
 ['En práctica','Practicing'],
 ['Bien aprendido','Well learned']
]);
rows.push(...[
 ['HABLÁ · PRACTICÁ · MEJORÁ','SPEAK · PRACTICE · IMPROVE'],
 ['Prepará tus conversaciones, registrá cada clase y organizá el feedback para seguir avanzando.','Prepare your conversations, log each class, and organize feedback to keep improving.'],
 ['CAPTURÁ IDEAS · CREÁ ISLAS','CAPTURE IDEAS · CREATE ISLANDS'],
 ['Más','More'],
 ['Otras secciones','Other sections'],
 ['Navegación principal','Main navigation']
]);
rows.push(...[
 ['TUS PASOS · TU PROGRESO','YOUR STEPS · YOUR PROGRESS'],
 ['Cada práctica cuenta. Consultá tus sesiones anteriores y seguí cómo avanzás con el neerlandés.','Every practice counts. Review past sessions and follow your progress in Dutch.'],
 ['ACTIVIDAD REGISTRADA','RECORDED ACTIVITY'],
 ['Mis prácticas','My practice sessions'],
 ['TU APRENDIZAJE · TUS REGLAS','YOUR LEARNING · YOUR RULES'],
 ['Personalizá tu rutina, protegé tu progreso y mantené el control de tus datos.','Customize your routine, protect your progress, and stay in control of your data.'],
 ['Tu rutina de aprendizaje','Your learning routine'],
 ['Elegí tus objetivos y la duración de cada actividad.','Choose your goals and the duration of each activity.'],
 ['Copias de seguridad','Backups'],
 ['Tu progreso, siempre protegido.','Your progress, always protected.'],
 ['Exportar, importar y administrar tu historial.','Export, import and manage your history.']
]);
const dictionary=new Map(rows);
const originalTexts=new WeakMap(),originalAttrs=new WeakMap();
let locale=localStorage.getItem(KEY)==='en'?'en':'es',scheduled=false;
const selector=document.getElementById('uiLanguage');
if(!selector)return;
const skipSelector='script,style,noscript,code,pre,textarea,option[data-user],.soundline,.phr-card p,.phr-card .phr-meta,.phr-group-title,.entry p,.livepanel textarea,.fbrow strong,.compile-queue';
const rules=[
[/^(\d+(?:[.,]\d+)?) \/ (\d+(?:[.,]\d+)?) min hoy$/,(m,a,b)=>a+' / '+b+' min today'],
[/^(\d+(?:[.,]\d+)?) min de Live hoy · /,(m,a)=>a+' Live min today · '],
[/^(\d+(?:[.,]\d+)?) min restantes para completar la clase Live programada$/,(m,a)=>a+' min remaining to complete the scheduled Live class'],
[/^Hoy tenés programada una clase Live adicional de (.+) minutos Live\.$/,(m,a)=>'You have an additional '+a+'-minute Live class scheduled today.'],
[/^Hoy tenés programada una clase Live adicional de (.+)$/,(m,a)=>'Additional Live class scheduled today: '+a],
[/^Hoy no hay clase Live programada\..*$/ ,()=> 'No Live class is scheduled today. Any session you complete counts as extra practice.'],
[/^(\d+(?:[.,]\d+)?) fluidas · (\d+) para practicar · (\d+) sin evaluar$/,(m,a,b,c)=>a+' fluent · '+b+' to practice · '+c+' unrated'],
[/^(\d+) frases · (\d+) islas propuestas$/,(m,a,b)=>a+' phrases · '+b+' proposed Islands'],
[/^(.+) · (\d+) frases$/,(m,a,b)=>a+' · '+b+' phrases'],
[/^(\d+) min · (.+)$/,(m,a,b)=>a+' min · '+b],
[/^Islands obligatorias cada día( \+ clase Live adicional)?$/,(m,x)=>'Daily Islands are required'+(x?' + additional Live class':'')],
[/^Islands y clases Live son actividades independientes\.$/,()=> 'Islands and Live classes are separate activities.'],
[/^Islands (\d+(?:[.,]\d+)?) min diarios, Live (\d+(?:[.,]\d+)?) min, meta semanal (\d+(?:[.,]\d+)?) min\.$/,(m,a,b,c)=>'Daily Islands '+a+' min, Live '+b+' min, weekly goal '+c+' min.'],
[/^✓ Guardado y comprobado: Islands (\d+) min diarios, Live (\d+) min, meta semanal (\d+) min\.$/,(m,a,b,c)=>'✓ Saved and verified: daily Islands '+a+' min, Live '+b+' min, weekly target '+c+' min.'],
[/^(\d+) veces · última (.+)$/,(m,a,b)=>a+' plays · last '+b],
[/^(\d+) escuchas completadas$/,(m,a)=>a+' completed listens'],
[/^(\d+) frases por practicar$/,(m,a)=>a+' phrases to practice'],
[/^Hace (\d+) días$/,(m,a)=>a+' days ago'],
[/^Frase (\d+)\/(\d+) · Repetición (\d+)\/(\d+)$/,(m,a,b,c,d)=>'Phrase '+a+'/'+b+' · Repeat '+c+'/'+d],
[/^(.+) · (\d+(?:[.,]\d+)?) min · (.+)$/,(m,a,b,c)=>a+' · '+b+' min · '+c]
];
const exact={
'Tu objetivo diario es escuchar tus Islands.':'Your daily goal is to listen to your Islands.',
'✓ Islands de hoy completadas. Podés seguir practicando.':"✓ Today's Islands are complete. You can keep practicing.",
'Hoy · Islands diarias':'Today · Daily Islands',
'¡Islands completadas!':'Islands completed!',
'Tus Islands de hoy':"Today's Islands",
'Clase Live adicional prevista:':'Additional Live class scheduled:',
'Clase Live adicional:':'Additional Live class:',
'min registrados (sin clase programada hoy).':'min logged (no class scheduled today).',
'Islands':'Islands','Repaso':'Review','Clase':'Class','✓ Islands':'✓ Islands',
'🎙 Live':'🎙 Live','✓ Live':'✓ Live','✓ Hecho':'✓ Done',
'¡Isla terminada!':'Island completed!',
'¡Cumpliste tu objetivo de hoy! Podés seguir sumando minutos.':"You've reached today's goal! You can keep adding minutes.",
'Cambios sin guardar':'Unsaved changes','Feedback guardado.':'Feedback saved.',
'Objetivos guardados':'Goals saved','Texto copiado. Pegalo en ChatGPT.':'Text copied. Paste it into ChatGPT.',
'No se pudo copiar. Probá desde Chrome o usá Compartir.':'Could not copy. Try Chrome or Share.',
'Isla nueva':'New Island','Dominada · en descanso':'Mastered · spaced review',
'Preparando un solo audio…':'Preparing one continuous audio…',
'Uniendo':'Combining','islas en un único archivo…':'Islands into one file…',
'Duración estimada:':'Estimated duration:',
'Compilado listo':'Compilation ready','Compilado listo ·':'Compilation ready ·',
'Tocá Play una sola vez; podés bloquear el celular.':'Press Play once; you can lock your phone.',
'No hay propuestas para limpiar.':'There are no proposals to clear.',
'Propuestas archivadas. Tu lista de pendientes quedó limpia.':'Proposals archived. Your pending list is now empty.',
'Frase guardada.':'Phrase saved.','Isla creada. Ya podés asignarle frases.':'Island created. You can now assign phrases to it.',
'No hay frases marcadas como pendientes.':'No phrases marked for practice.',
'Sin clase Live programada hoy':'No Live class scheduled today',
'Sin frases pendientes marcadas.':'No phrases currently marked for practice.',
'Isla terminada':'Island completed','Práctica terminada':'Practice finished',
'Sin evaluar':'Not rated','Sin isla · Frases sueltas':'No Island · Ungrouped phrases',
'Todavía no guardaste frases. Agregá una arriba para empezar.':"You haven't saved any phrases yet. Add one above to get started.",
'Todavía no hay propuestas archivadas.':'No archived proposals yet.',
'Ya existe una isla con ese nombre.':'An Island with this name already exists.',
'Ingresá un nombre para la isla.':'Enter a name for the Island.',
'Audio disponible desde GitHub. Tocá reproducir.':'Audio available from GitHub. Press Play.',
'MP3 guardado en este celular. Si falla, probaré el de GitHub.':'MP3 saved on this phone. If it fails, I will try GitHub.',
'¡Isla terminada!':'Island completed!',
'Guardar ahora':'Save now',
'Última copia local:':'Last local backup:',
'Último respaldo enviado:':'Last uploaded backup:',
'Google Drive conectado. Preparando primera copia…':'Google Drive connected. Preparing the first backup…',
'Google Drive todavía no está conectado.':'Google Drive is not connected yet.',
'No se pudo guardar el recordatorio.':'Could not save the reminder.',
'Horarios guardados.':'Times saved.',
'Islands y clases Live son actividades independientes.':'Islands and Live classes are separate activities.',
'Sesión terminada':'Session finished',
'Guardar':'Save',
'minutos':'minutes','minuto':'minute'
};
for(const [a,b] of Object.entries(exact))dictionary.set(a,b);
function translate(text){
 if(dictionary.has(text))return dictionary.get(text);
 let out=text;
 for(const [re,fn] of rules){const match=out.match(re);if(match)return fn(...match)}
 if(/^\d{3} · /.test(text)){const label=text.slice(6);return text.slice(0,6)+(dictionary.get(label)||label)}
 const prefixes=[
 ['Clase Live adicional prevista: ','Additional Live class scheduled: '],
 ['Clase Live adicional: ','Additional Live class: '],
 ['Error: no se pudieron guardar los minutos. ','Error: minutes could not be saved. '],
 ['Isla ','Island '],['Frase ','Phrase '],
 ['Última copia local: ','Last local backup: '],['Último respaldo enviado: ','Last uploaded backup: '],
 ['Guardado y comprobado: ','Saved and verified: '],
 ['No pude guardar los cambios: ','Could not save changes: '],
 ['No pude crear el compilado: ','Could not create the compilation: '],
 ['No pude guardar: ','Could not save: '],
 ['Archivar y quitar de pendientes ','Archive and remove from pending ']
 ];
 for(const [a,b] of prefixes)if(text.startsWith(a))return b+text.slice(a.length);
 return text;
}
function setText(node){
 if(!node.parentElement||node.parentElement.closest(skipSelector))return;
 const value=node.nodeValue||'',trim=value.trim();if(!trim)return;
 let record=originalTexts.get(node);
 if(!record||value!==record.last){record={original:value,last:value};originalTexts.set(node,record)}
 let next=record.original;
 if(locale==='en'){
  const clean=next.trim(),translation=translate(clean);
  if(translation!==clean)next=next.slice(0,next.indexOf(clean))+translation+next.slice(next.indexOf(clean)+clean.length);
 }
 if(value!==next){record.last=next;node.nodeValue=next}
}
function setAttrs(el){
 if(el.matches('input,textarea')&&el.hasAttribute('value'))return;
 for(const attr of ['placeholder','title','aria-label']){
  if(!el.hasAttribute(attr))continue;
  const val=el.getAttribute(attr);if(!val)continue;
  let dict=originalAttrs.get(el);if(!dict){dict={};originalAttrs.set(el,dict)}
  let state=dict[attr];
  if(!state||val!==state.last){state={original:val,last:val};dict[attr]=state}
  const next=locale==='en'?translate(state.original):state.original;
  if(val!==next){state.last=next;el.setAttribute(attr,next)}
 }
}
function walk(root){
 if(!root)return;
 if(root.nodeType===3){setText(root);return}
 if(root.nodeType!==1)return;
 if(root.matches('script,style,noscript'))return;
 setAttrs(root);
 if(root.matches('input,textarea')||root.closest('.soundline,.phr-card p,.phr-group-title,.fbrow strong,.vocab-dutch,.vocab-user-content,.vocab-meaning'))return;
 const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 let n;while((n=w.nextNode())!==null)setText(n);
 root.querySelectorAll('[placeholder],[title],[aria-label]').forEach(setAttrs);
}
function refresh(){document.documentElement.lang=locale;selector.value=locale;walk(document.body)}
selector.addEventListener('change',()=>{
 locale=selector.value==='en'?'en':'es';
 try{localStorage.setItem(KEY,locale)}catch{}
 refresh();
 window.dispatchEvent(new CustomEvent('mijn:languagechanged',{detail:{language:locale}}));
});
const observer=new MutationObserver(list=>{
 const roots=new Set();
 for(const m of list){
  if(m.type==='characterData'){roots.add(m.target)}
  else m.addedNodes.forEach(n=>roots.add(n));
 }
 if(!roots.size)return;
 if(scheduled)return;
 scheduled=true;
 queueMicrotask(()=>{scheduled=false;for(const n of roots)if(n.isConnected)walk(n)})
});
observer.observe(document.body,{subtree:true,childList:true,characterData:true});
refresh();
const browserAlert=window.alert.bind(window),browserConfirm=window.confirm.bind(window),browserPrompt=window.prompt.bind(window);
window.alert=function(message){return browserAlert(locale==='en'?translate(String(message)):message)};
window.confirm=function(message){return browserConfirm(locale==='en'?translate(String(message)):message)};
window.prompt=function(message,defaultValue){return browserPrompt(locale==='en'?translate(String(message)):message,defaultValue)};
window.MijnLanguage={get:()=>locale,set:code=>{selector.value=code;selector.dispatchEvent(new Event('change'))}};
})();
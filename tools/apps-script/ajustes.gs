/**
 * ============================================================================
 *  CAMPUS PANAL → GOOGLE CLASSROOM · SCRIPT ÚNICO
 *  Lo único que tenés que hacer es ejecutar  EJECUTAR_TODO
 * ============================================================================
 *
 *  Qué hace solo, en orden:
 *   1. Encuentra los materiales que ya están en Drive (carpeta «Campus Panal · Classroom»).
 *   2. Ordena la planilla de Respuestas (nombra cada pestaña con su lección).
 *   3. Corrige las comillas dobles en los cuestionarios.
 *   4. Busca la clase «Campus Panal» en Classroom. Si no existe, la crea.
 *   5. Publica en la clase: bienvenida, 6 temas y las 37 lecciones (documento + cuestionario).
 *  Si se corta por tiempo, sigue solo al minuto. Si lo volvés a ejecutar, continúa donde quedó:
 *  nunca duplica nada.
 *
 *  Antes de ejecutar, una sola vez: a la izquierda, «Servicios» (+) → «Google Classroom API» → «Agregar».
 */

const NOMBRE_CLASE = 'Campus Panal';
const SECCION_CLASE = 'Capacitación para pymes';
const URL_CAMPUS_WEB = '';   // opcional: link del campus interactivo

function EJECUTAR_TODO() {
  const t0 = Date.now();
  const P = PropertiesService.getScriptProperties();
  const log = m => console.log(m);

  if (typeof Classroom === 'undefined') {
    throw new Error('FALTA UN PASO: a la izquierda tocá «Servicios» (+), elegí «Google Classroom API» y tocá «Agregar». Después volvé a ejecutar EJECUTAR_TODO.');
  }

  // 1) Materiales
  const indice = archivo_(P, 'indice', 'Campus Panal · Índice');
  const respuestas = archivo_(P, 'respuestas', 'Campus Panal · Respuestas');
  const filas = indice.getSheets()[0].getDataRange().getValues().slice(1).filter(f => f[11]);
  log('✓ Materiales encontrados: ' + filas.length + ' lecciones.');
  const rutas = [];
  filas.forEach(f => { if (rutas.indexOf(f[9]) < 0) rutas.push(f[9]); });
  const nombreRuta = {};
  filas.forEach(f => { nombreRuta[f[9]] = f[0]; });

  // 2) y 3) Ajustes (una sola vez)
  if (!P.getProperty('ajustes_ok')) {
    const porForm = {};
    filas.forEach(f => { porForm[f[11]] = (rutas.indexOf(f[9]) + 1) + '.' + f[2] + ' ' + f[3]; });
    respuestas.getSheets().forEach(sh => {
      const url = sh.getFormUrl();
      if (!url) return;
      try {
        const id = FormApp.openByUrl(url).getId();
        if (porForm[id]) sh.setName(porForm[id].replace(/[\[\]\*\?\/\\:]/g, '').slice(0, 95));
      } catch (e) { log('Aviso: no pude renombrar ' + sh.getName()); }
    });
    const vacia = respuestas.getSheetByName('Hoja 1') || respuestas.getSheetByName('Sheet1');
    if (vacia && respuestas.getSheets().length > 1 && vacia.getLastRow() === 0) respuestas.deleteSheet(vacia);
    filas.forEach(f => {
      FormApp.openById(f[11]).getItems().forEach(it => {
        const t = it.getTitle();
        if (t.indexOf('««') === 0) it.setTitle(t.replace('««', '«').replace('»»', '»'));
      });
    });
    P.setProperty('ajustes_ok', '1');
    log('✓ Planilla de respuestas y cuestionarios ordenados.');
  }

  // 4) Clase
  let courseId = P.getProperty('courseId');
  if (courseId) {
    try { const c = Classroom.Courses.get(courseId); if (c.courseState === 'ARCHIVED' || c.courseState === 'DECLINED') courseId = null; }
    catch (e) { courseId = null; }
    if (!courseId) limpiarEstadoClase_(P);
  }
  if (!courseId) {
    const lista = (Classroom.Courses.list({ teacherId: 'me', pageSize: 100 }).courses || [])
      .filter(c => c.name === NOMBRE_CLASE && (c.courseState === 'ACTIVE' || c.courseState === 'PROVISIONED'));
    lista.sort((a, b) => (a.courseState === 'ACTIVE' ? -1 : 1));
    if (lista.length) courseId = lista[0].id;
    else {
      courseId = Classroom.Courses.create({ name: NOMBRE_CLASE, section: SECCION_CLASE, ownerId: 'me', courseState: 'PROVISIONED' }).id;
      log('✓ Clase «' + NOMBRE_CLASE + '» creada.');
    }
    P.setProperty('courseId', courseId);
  }
  const curso = Classroom.Courses.get(courseId);
  if (curso.courseState === 'PROVISIONED') {
    try { Classroom.Courses.patch({ courseState: 'ACTIVE' }, courseId, { updateMask: 'courseState' }); }
    catch (e) {
      throw new Error('UN PASO EN CLASSROOM: entrá a classroom.google.com, buscá la tarjeta «' + NOMBRE_CLASE +
        '» y tocá «Aceptar». Después volvé a ejecutar EJECUTAR_TODO (sigue donde quedó).');
    }
  }
  log('✓ Clase lista: ' + curso.alternateLink);

  // 5) Temas y bienvenida
  rutas.slice().reverse().forEach(r => {
    if (P.getProperty('tema_' + r)) return;
    const tp = Classroom.Courses.Topics.create({ name: (rutas.indexOf(r) + 1) + '. ' + nombreRuta[r] }, courseId);
    P.setProperty('tema_' + r, tp.topicId);
  });
  if (!P.getProperty('tema_bienvenida')) {
    const tb = Classroom.Courses.Topics.create({ name: '0. Bienvenida' }, courseId);
    const mat = { title: 'Bienvenida al Campus Panal', topicId: tb.topicId, state: 'PUBLISHED',
      description: 'Microaprendizaje para equipos de pymes. Cada tema es una ruta: leé el documento de cada lección (5 a 7 minutos) y después respondé su cuestionario. En cada cuestionario completá tu nombre y apellido y tu empresa: así queda registrado tu avance.' };
    if (URL_CAMPUS_WEB) mat.materials = [{ link: { url: URL_CAMPUS_WEB, title: 'Campus Panal interactivo' } }];
    Classroom.Courses.CourseWorkMaterials.create(mat, courseId);
    P.setProperty('tema_bienvenida', tb.topicId);
  }
  log('✓ Temas creados.');

  // Lecciones (en orden inverso para que queden ordenadas en pantalla)
  const orden = filas.slice().reverse();
  let k = Number(P.getProperty('pub_idx') || 0);
  while (k < orden.length) {
    if ((Date.now() - t0) / 1000 > 270) {
      P.setProperty('pub_idx', String(k));
      ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'EJECUTAR_TODO').forEach(t => ScriptApp.deleteTrigger(t));
      ScriptApp.newTrigger('EJECUTAR_TODO').timeBased().after(60 * 1000).create();
      log('⏸ Pausa por tiempo (' + k + ' de ' + orden.length + '). Sigue solo en 1 minuto: no hace falta hacer nada.');
      return;
    }
    const f = orden[k];
    const topicId = P.getProperty('tema_' + f[9]);
    const titulo = (rutas.indexOf(f[9]) + 1) + '.' + f[2] + ' · ' + f[3];
    Classroom.Courses.CourseWork.create({
      title: 'Cuestionario ' + titulo, workType: 'ASSIGNMENT', state: 'PUBLISHED', topicId: topicId,
      maxPoints: Number(f[8]) || 10,
      description: 'Respondé después de leer la lección. Completá nombre y apellido y empresa.',
      materials: [{ link: { url: f[6], title: 'Cuestionario: ' + f[3] } }]
    }, courseId);
    Classroom.Courses.CourseWorkMaterials.create({
      title: titulo, topicId: topicId, state: 'PUBLISHED',
      description: f[1] + ' · ' + f[4] + ' min de lectura',
      materials: [{ driveFile: { driveFile: { id: f[10] }, shareMode: 'VIEW' } }]
    }, courseId);
    k++;
    P.setProperty('pub_idx', String(k));
    log('✓ ' + titulo);
  }
  ScriptApp.getProjectTriggers().filter(t => t.getHandlerFunction() === 'EJECUTAR_TODO').forEach(t => ScriptApp.deleteTrigger(t));
  log('🎉 TODO TERMINADO. Tu clase: ' + curso.alternateLink + ' · Código para invitar: ' + (curso.enrollmentCode || 'ver en Classroom'));
}

function archivo_(P, clave, nombre) {
  const id = P.getProperty(clave);
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) {} }
  const it = DriveApp.getFilesByName(nombre);
  while (it.hasNext()) {
    const f = it.next();
    if (!f.isTrashed()) { P.setProperty(clave, f.getId()); return SpreadsheetApp.openById(f.getId()); }
  }
  throw new Error('No encontré «' + nombre + '» en tu Drive. ¿Estás con la cuenta proyectopanalarg@gmail.com?');
}

function limpiarEstadoClase_(P) {
  Object.keys(P.getProperties()).forEach(k => {
    if (k === 'courseId' || k === 'pub_idx' || k.indexOf('tema_') === 0 || k === 'temas_ok' || k === 'p2_idx') P.deleteProperty(k);
  });
}


/* ============================================================================
 *  DEVOLUCIONES DEL SITIO DE PANAL (test y ruta de Eslabones)
 *  App web que recibe los formularios del sitio en GitHub Pages y los guarda
 *  en la planilla «Panal · Devoluciones del test y la ruta».
 * ============================================================================ */
const DEVOL_PLANILLA_ID = '1PaPKhzat47L48Gx1WN2y_YlMMP-Z_1_dyhf6TxLbAlI';

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const p = (e && e.parameter) || {};
    const hoja = SpreadsheetApp.openById(DEVOL_PLANILLA_ID).getSheets()[0];
    let enc = hoja.getRange(1, 1, 1, Math.max(hoja.getLastColumn(), 1)).getValues()[0].map(String).filter(String);
    if (!enc.length) { enc = ['fecha', 'origen']; hoja.getRange(1, 1, 1, 2).setValues([enc]); }
    const nuevas = Object.keys(p).filter(k => enc.indexOf(k) < 0 && k !== 'campo-trampa' && k !== 'form-name');
    if (nuevas.length) { enc = enc.concat(nuevas); hoja.getRange(1, 1, 1, enc.length).setValues([enc]); }
    if (p['campo-trampa']) return ContentService.createTextOutput('ok');
    const fila = enc.map(k => k === 'fecha' ? new Date() : (k === 'origen' ? (p.origen || p['form-name'] || '') : String(p[k] || '').slice(0, 2000)));
    hoja.appendRow(fila);
    return ContentService.createTextOutput('ok');
  } finally {
    lock.releaseLock();
  }
}

// ===== IA para tu Pyme · Nivel inicial → Classroom =====
function crearAulaIA(){
  const P = PropertiesService.getScriptProperties();
  const AULA = 'https://proyectopanalarg-glitch.github.io/Panal/campus/ia-para-pymes/aula/';
  const HEX = 'https://proyectopanalarg-glitch.github.io/Panal/eslabones/test/';
  const G = '1dt5_ZAYSAfKs9rw5uvEZ8z_O5qb53nf9i3_BdCuPvpI';
  let cid = P.getProperty('IA_COURSE_ID');
  if(!cid){
    const c = Classroom.Courses.create({name:'IA para tu Pyme · Nivel inicial', section:'Panal · Campus', descriptionHeading:'Usar la IA con criterio y con tus datos en casa',
      description:'Para dueños y gerentes de pymes sin experiencia técnica. Lecciones en el aula web ('+AULA+'), entregas con devolución escrita y foro de consultas en cada módulo. Facilitadores: Diego y Matías.',
      ownerId:'me', courseState:'PROVISIONED'});
    cid = c.id; P.setProperty('IA_COURSE_ID', cid);
  }
  try{ Classroom.Courses.patch({courseState:'ACTIVE'}, cid, {updateMask:'courseState'}); }catch(e){ Logger.log('activar: '+e); }
  const M = [
   {n:'Módulo 0 · Punto de partida', h:'2 h',
    lec:'Lecciones: «Cómo funciona este nivel» y «Elegir tus dos áreas». Hacé también el Diagnóstico (pestaña Diagnóstico del aula web) y el test del hexágono: '+HEX,
    tarea:'Entrega M0 · Mi punto de partida', tdesc:'Completá tu copia de la plantilla con el resultado del diagnóstico, el test del hexágono y tus dos áreas prioritarias. Usá datos ficticios si hace falta.', doc:'1U2q2mlxCnbbuc0eGXr-GN8-KTTEMZ1oWbwuHrmciC9A',
    foro:'¿Qué tarea de tu empresa te gustaría resolver mejor con IA? Contalo en una o dos líneas y comentá la de alguien más.'},
   {n:'Módulo 1 · Qué es y qué no es un asistente de IA', h:'4 h',
    lec:'Lecciones: «Cómo funciona por dentro», «Por qué a veces inventa», «Gratis, pago y lo que no se ve» y «Actividad: el mismo pedido en dos asistentes».',
    tarea:'Actividad M1 · El mismo pedido en dos asistentes', tdesc:'Elegí una tarea real de tus áreas, escribí un único pedido, probalo en dos asistentes gratuitos y compará. Completá tu copia de la plantilla.', doc:'1jQTzGIB77vL2mRlx9LwDHVIq4HsGlUEElRQ1CU4pNZA',
    foro:'¿Te pasó que un asistente de IA inventara algo con total seguridad? ¿Cómo te diste cuenta?'},
   {n:'Módulo 2 · Pedir bien', h:'5 h',
    lec:'Lecciones: «Anatomía de un buen pedido», «Ejemplos y formato», «Iterar: la primera respuesta es un borrador» y «Tus prompts por área».',
    tarea:'Entrega M2 · Un prompt de trabajo para cada área', tdesc:'Armá un prompt reutilizable para cada una de tus dos áreas, con los cinco ingredientes y los [datos variables] entre corchetes. Completá tu copia de la plantilla.', doc:'1iRNfuINNEWO4xQgvMMrTh34DAIdH5xl-W1BGJLR34Io',
    foro:'Compartí (sin datos sensibles) el pedido que mejor te funcionó esta semana y qué cambiaste al iterar.'},
   {n:'Módulo 3 · Datos que no se suben', h:'4 h',
    lec:'Lecciones: «Qué datos son sensibles para tu empresa», «La Ley 25.326 en cinco minutos», «El semáforo de datos» y «Trabajar con datos ficticios». Son introductorias: no reemplazan asesoramiento legal.',
    tarea:'Entrega M3 · Semáforo de datos de mi empresa', tdesc:'Clasificá datos y documentos de tu empresa en verde, amarillo y rojo, y mostrá cómo anonimizarías lo amarillo. Completá tu copia de la plantilla.', doc:'1OrWlfxfwAf8hSXm2_J9UlcAqn3lnpxHa74jGRjHS_Hc',
    foro:'¿Qué dato de tu empresa te costó clasificar en el semáforo? Planteá el caso (sin datos reales) y lo pensamos entre todos.'},
   {n:'Módulo 4 · Verificar y decidir', h:'5 h',
    lec:'Lecciones: «Pedir fuentes y chequear», «Buscar la mejor objeción», «Decidís vos» y «Tu política de uso de IA en una página».',
    tarea:'Entrega final · Kit de prompts y política de uso de IA', tdesc:'Reuní tus prompts probados y mejorados y escribí la política de uso de IA de tu empresa en una página, con el semáforo del módulo 3. Completá tu copia de la plantilla.', doc:'1ZYFFBm0g8DHKugqkcBAIroMAPXnAS24nTZlZcOa5s_o',
    foro:'¿Qué regla de tu política te parece más difícil de sostener en el día a día? ¿Cómo la vas a comunicar al equipo?'}
  ];
  const hechos = JSON.parse(P.getProperty('IA_HECHOS')||'{}');
  const save = ()=>P.setProperty('IA_HECHOS', JSON.stringify(hechos));
  // Classroom muestra primero lo más nuevo: se crea del módulo 4 al 0, y dentro de cada tema foro → tarea → material.
  for(let i=M.length-1;i>=0;i--){
    const m = M[i], k='m'+i;
    if(!hechos[k+'t']){ hechos[k+'t'] = Classroom.Courses.Topics.create({name:m.n}, cid).topicId; save(); }
    const tid = hechos[k+'t'];
    if(!hechos[k+'f']){ Classroom.Courses.CourseWork.create({title:'Foro de consultas · '+m.n.split(' · ')[0], description:m.foro+'\n\nRespondé acá y usá los comentarios de la clase para conversar con el resto del grupo. Las dudas sobre las lecciones también van en los comentarios.', workType:'SHORT_ANSWER_QUESTION', state:'PUBLISHED', topicId:tid}, cid); hechos[k+'f']=1; save(); }
    if(!hechos[k+'a']){ Classroom.Courses.CourseWork.create({title:m.tarea, description:m.tdesc+'\n\nClassroom te crea tu propia copia: completala y tocá Entregar. Recibís una devolución escrita.', workType:'ASSIGNMENT', state:'PUBLISHED', topicId:tid, materials:[{driveFile:{driveFile:{id:m.doc}, shareMode:'STUDENT_COPY'}}]}, cid); hechos[k+'a']=1; save(); }
    if(!hechos[k+'m']){
      const mats=[{link:{url:AULA, title:'Aula web · IA para tu Pyme · Nivel inicial'}}];
      if(i===0) mats.push({driveFile:{driveFile:{id:G}, shareMode:'VIEW'}});
      Classroom.Courses.CourseWorkMaterials.create({title:'Lecciones · '+m.n+' ('+m.h+')', description:m.lec+'\n\nEntrá al aula web con tu nombre y empresa: tu avance se guarda en tu navegador.', state:'PUBLISHED', topicId:tid, materials:mats}, cid);
      hechos[k+'m']=1; save();
    }
  }
  const c = Classroom.Courses.get(cid);
  Logger.log('LISTO IA · '+c.name+' · estado '+c.courseState+' · código '+c.enrollmentCode+' · '+c.alternateLink);
}

// ===== IA para tu Pyme · Niveles intermedio y avanzado → Classroom =====
const IA_NIVELES = [{"prop": "IA_INT", "name": "IA para tu Pyme · Nivel intermedio", "section": "Panal · Campus", "heading": "Flujos de trabajo con IA", "desc": "Resolvés un proceso real de tu Pyme con un flujo de IA documentado. Lecciones en el aula web (https://proyectopanalarg-glitch.github.io/Panal/campus/ia-para-pymes/intermedio/), entregas con devolución escrita y foro en cada módulo. Regla del nivel: en la nube, solo datos verdes o ficticios. Facilitadores: Diego y Matías.", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/ia-para-pymes/intermedio/", "guia": "1hwCKAFa7foOq0QTeX3fYRtOSpFLWOX5d55b5hT97wQo", "mods": [{"n": "Módulo 0 · La regla de este nivel", "h": "1 h", "lec": "Lecciones: «De pedir bien a armar procesos» y «En la nube, solo datos verdes».", "foro": "¿Qué proceso de tu empresa te parece más difícil de llevar a la nube por los datos que usa?", "tarea": null, "tdesc": null, "doc": null}, {"n": "Módulo 1 · Mapear procesos y elegir uno", "h": "4 h", "lec": "Lecciones: «Qué conviene automatizar primero», «Pensar el flujo desde el resultado» y «Tu mapa de procesos».", "foro": "Compartí (sin datos sensibles) el proceso que elegiste y por qué. Comentá el de alguien más.", "tarea": "Entrega M1 · Mapa de procesos", "tdesc": "Armá el mapa con 8 a 12 procesos de tus áreas prioritarias, elegí el proceso del nivel y pensá su flujo desde el resultado.", "doc": "12dp14pdktc_VrXpqqhFZV8fSoszDdj9i-JjEwfO8EB4"}, {"n": "Módulo 2 · Asistentes que repiten bien", "h": "4 h", "lec": "Lecciones: «Instrucciones como un procedimiento», «Probar antes de confiar» y «Mantenerlo sano».", "foro": "¿Qué caso de prueba hizo fallar a tu asistente y cómo lo corregiste?", "tarea": "Entrega M2 · Asistente personalizado y sus pruebas", "tdesc": "Escribí las instrucciones de tu asistente como un procedimiento y probalo con una batería de 10 casos (datos ficticios).", "doc": "1s1VarvNVEAEKgtMXKutB2ouoMHbjyWornlPjSGUn0M0"}, {"n": "Módulo 3 · Planillas y escenarios sin exponer datos", "h": "3 h", "lec": "Lecciones: «Pedí la fórmula, no subas la planilla» y «Escenarios para tu sector».", "foro": "¿Qué escenario armaste para tu sector? ¿Qué variable te sorprendió?", "tarea": null, "tdesc": null, "doc": null}, {"n": "Módulo 4 · Flujos automáticos", "h": "5 h", "lec": "Lecciones: «Cómo funciona una automatización», «El flujo modelo: consultas con borrador» y «Documentar y medir tu flujo».", "foro": "¿Qué te costó más al armar el flujo: el disparador, los permisos o las pruebas?", "tarea": "Entrega M4 · Flujo probado y documentado", "tdesc": "Documentá tu flujo en una página, cargá las pruebas y las métricas de las primeras semanas.", "doc": "1IKqj5P3kHw6Rtr3FFS7-e4TsbPzPG2P7tNXO-gEiSog"}, {"n": "Módulo 5 · Prototipos sin programar", "h": "3 h", "lec": "Lecciones: «Qué es el vibe coding», «Pedir una app: del requisito al prototipo» y «Entrega final del nivel».", "foro": "¿Qué herramienta interna te gustaría prototipar con vibe coding?", "tarea": "Entrega final · Nivel intermedio", "tdesc": "Reuní mapa, flujo, asistente y la lista de procesos para el asistente propio.", "doc": "1RtD09yErcbWo1aZ0YGs9jDG_p0R_PHI-h19mr-JVUAY"}]}, {"prop": "IA_AV", "name": "IA para tu Pyme · Nivel avanzado", "section": "Panal · Campus", "heading": "Tu asistente privado", "desc": "En dupla: instalan un asistente de IA en una computadora de la empresa y lo conectan a sus documentos, sin que salgan de ahí. Lecciones en el aula web (https://proyectopanalarg-glitch.github.io/Panal/campus/ia-para-pymes/avanzado/), entregas con devolución escrita y foro en cada módulo. Facilitadores: Diego y Matías.", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/ia-para-pymes/avanzado/", "guia": "19GNu6oM2vYZZfmGdBGXLMBQHxoezcBWtHQ2WRBrtpt4", "mods": [{"n": "Módulo 0 · La dupla y el caso", "h": "2 h", "lec": "Lecciones: «Por qué en dupla» y «Elegir el caso».", "foro": "Presenten su dupla y su caso en dos líneas. ¿Qué documentos les preocupa más ordenar?", "tarea": "Entrega A0 · Ficha del caso", "tdesc": "Definan el caso del asistente, los documentos que necesita y 10 preguntas reales con su respuesta correcta. Una entrega por dupla.", "doc": "1PuQ-f7X-bAgwf1JYoGLXJ3POxkm1p5ywiGfYTEvRZH0"}, {"n": "Módulo 1 · Cómo funciona un asistente local", "h": "3 h", "lec": "Lecciones: «Un modelo que corre en tu computadora» y «Cómo lee tus documentos: el examen a libro abierto».", "foro": "¿Qué parte de cómo funciona un asistente local les quedó menos clara?", "tarea": null, "tdesc": null, "doc": null}, {"n": "Módulo 2 · La máquina", "h": "3 h", "lec": "Lecciones: «¿Alcanza la computadora que tenemos?» y «Elegir el modelo».", "foro": "¿Qué computadora van a usar? Compartan memoria, placa de video y qué modelo piensan probar.", "tarea": "Entrega A2 · Ficha técnica", "tdesc": "Describan la computadora, comparen 2 o 3 modelos con las mismas 10 preguntas y elijan uno. Una entrega por dupla.", "doc": "1kR_YuKzDQdWR3gEWOIG1cqIzz-oPXxXtA09CbptVUm4"}, {"n": "Módulo 3 · Instalación", "h": "4 h", "lec": "Lecciones: «Las piezas: motor y aplicación», «Paso a paso de la instalación» y «La prueba del cable desenchufado».", "foro": "¿Dónde se trabaron en la instalación? Cuenten el paso y el mensaje de error (sin datos sensibles).", "tarea": null, "tdesc": null, "doc": null}, {"n": "Módulo 4 · Conectar tus documentos", "h": "4 h", "lec": "Lecciones: «Documentos que se dejan leer», «Espacios de trabajo y accesos» y «Las instrucciones del asistente».", "foro": "¿Qué documento les dio más trabajo preparar para que el asistente lo lea bien?", "tarea": null, "tdesc": null, "doc": null}, {"n": "Módulo 5 · Probar, asegurar y poner en marcha", "h": "4 h", "lec": "Lecciones: «La batería de 20 preguntas», «Seguridad básica» y «Puesta en marcha y entrega final».", "foro": "¿Qué pregunta hizo fallar al asistente y cómo lo corrigieron?", "tarea": "Entrega final · Asistente privado", "tdesc": "Registro de instalación, instrucciones, accesos, batería de 20 preguntas, plan de seguridad, piloto y política de uso. Una entrega por dupla.", "doc": "1qq-keZEriLZFZPpTfYPC3ZWoZo4BTdb8iOYJynYbtxI"}]}];
const IA_INI_LEC = {"2": "Lecciones: «Anatomía de un buen pedido», «Ejemplos y formato», «Iterar: la primera respuesta es un borrador», «Tres tipos de tarea, tres formas de pedir», «Proyectos y asistentes personalizados» y «Tus prompts por área».", "3": "Lecciones: «Qué datos son sensibles para tu empresa», «La Ley 25.326 en cinco minutos», «Memoria, proyectos y equipos: dónde quedan tus datos», «Herramientas que escuchan, miran y copian», «El semáforo de datos» y «Trabajar con datos ficticios»."};
function crearAulasIA23(){
  const out=[]; IA_NIVELES.forEach(c=>out.push(crearAulaNivelIA_(c))); actualizarInicialIA_(); Logger.log(out.join('\n'));
}
function crearAulaNivelIA_(C){
  const P=PropertiesService.getScriptProperties();
  let cid=P.getProperty(C.prop+'_COURSE');
  if(!cid){ cid=Classroom.Courses.create({name:C.name,section:C.section,descriptionHeading:C.heading,description:C.desc,ownerId:'me',courseState:'PROVISIONED'}).id; P.setProperty(C.prop+'_COURSE',cid); }
  const H=JSON.parse(P.getProperty(C.prop+'_HECHOS')||'{}'); const save=()=>P.setProperty(C.prop+'_HECHOS',JSON.stringify(H));
  for(let i=C.mods.length-1;i>=0;i--){
    const m=C.mods[i], k='m'+i;
    if(!H[k+'t']){ H[k+'t']=Classroom.Courses.Topics.create({name:m.n},cid).topicId; save(); }
    const tid=H[k+'t'];
    if(!H[k+'f']){ Classroom.Courses.CourseWork.create({title:'Foro de consultas · '+m.n.split(' · ')[0],description:m.foro+'\n\nRespondé acá y usá los comentarios de la clase para conversar con el resto del grupo.',workType:'SHORT_ANSWER_QUESTION',state:'PUBLISHED',topicId:tid},cid); H[k+'f']=1; save(); }
    if(m.tarea && !H[k+'a']){ Classroom.Courses.CourseWork.create({title:m.tarea,description:m.tdesc+'\n\nClassroom te crea tu propia copia: completala y tocá Entregar. Recibís una devolución escrita.',workType:'ASSIGNMENT',state:'PUBLISHED',topicId:tid,materials:[{driveFile:{driveFile:{id:m.doc},shareMode:'STUDENT_COPY'}}]},cid); H[k+'a']=1; save(); }
    if(!H[k+'m']){
      const mats=[{link:{url:C.url,title:'Aula web · '+C.name}}];
      if(i===0) mats.push({driveFile:{driveFile:{id:C.guia},shareMode:'VIEW'}});
      Classroom.Courses.CourseWorkMaterials.create({title:'Lecciones · '+m.n+' ('+m.h+')',description:m.lec+'\n\nEntrá al aula web con tu nombre y empresa: tu avance se guarda en tu navegador.',state:'PUBLISHED',topicId:tid,materials:mats},cid);
      H[k+'m']=1; save();
    }
  }
  const c=Classroom.Courses.get(cid);
  return 'LISTO '+c.name+' · estado '+c.courseState+' · código '+c.enrollmentCode+' · '+c.alternateLink;
}
function actualizarInicialIA_(){
  const cid=PropertiesService.getScriptProperties().getProperty('IA_COURSE_ID'); if(!cid) return;
  const r=Classroom.Courses.CourseWorkMaterials.list(cid,{pageSize:50}).courseWorkMaterial||[];
  r.forEach(w=>{ ['2','3'].forEach(n=>{ if(w.title.indexOf('Lecciones · Módulo '+n+' ')===0){
    Classroom.Courses.CourseWorkMaterials.patch({description:IA_INI_LEC[n]+'\n\nEntrá al aula web con tu nombre y empresa: tu avance se guarda en tu navegador.'},cid,w.id,{updateMask:'description'});
    Logger.log('inicial actualizado: '+w.title); } }); });
}

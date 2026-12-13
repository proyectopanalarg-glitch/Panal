/**
 * ============================================================================
 *  CAMPUS PANAL · RUTAS 7 Y 8 (GESTIÓN DE PERSONAS CON IA) · SCRIPT COMPLEMENTARIO
 *  Lo único que tenés que hacer es ejecutar  PUBLICAR_RUTAS_7_Y_8
 * ============================================================================
 *
 *  Cómo instalarlo (una sola vez, con la cuenta proyectopanalarg@gmail.com):
 *   1. Abrí el mismo proyecto de Apps Script donde está EJECUTAR_TODO.
 *   2. A la izquierda, «Archivos» (+) → «Secuencia de comandos». Nombrala «Rutas 7 y 8».
 *   3. Pegá este código completo en ese archivo nuevo (no en el original) y guardá.
 *   4. Arriba, elegí PUBLICAR_RUTAS_7_Y_8 y tocá «Ejecutar». Aceptá los permisos que pida.
 *
 *  Qué hace solo, en orden:
 *   1. Crea los cuestionarios y formularios que faltan, a partir de la planilla
 *      «Campus Panal · Rutas 7-8 · Preguntas», y los conecta a «Campus Panal · Respuestas».
 *   2. Anota en «Campus Panal · Rutas 7-8 · Lecciones» el ID y el link de cada formulario.
 *   3. En la clase «Campus Panal» crea los temas 7 y 8 si no existen.
 *   4. Publica lecciones (documento + cuestionario), formularios y kits.
 *      Los kits se entregan como copia individual: cada participante edita la suya
 *      y solo la ve el equipo docente.
 *      Los encuentros en vivo se publican recién cuando completás su columna «Link».
 *
 *  No toca las rutas 1 a 6 ni el script original. Si lo volvés a ejecutar, no duplica
 *  nada: saltea lo que ya está publicado (compara por título).
 *  Para sumar cursos: agregá filas en «Lecciones» y preguntas en «Preguntas», y ejecutá de nuevo.
 *
 *  IMPORTANTE: no agregues estas lecciones al «Campus Panal · Índice» original.
 *  EJECUTAR_TODO retoma desde la posición donde quedó y, con filas nuevas, volvería
 *  a publicar lecciones viejas en lugar de las nuevas.
 */

const R78_LECCIONES_ID = '14QL12vm1d_CuP4_e0W_S0k7mMcLHS4ho1LDVEvxZeZ8';
const R78_PREGUNTAS_ID = '1Yx1f1ENivIypW1eX55aioWMqpC0LMP3s_CDiy5TY5TU';
const R78_RESPUESTAS_ID = '1cYfnzxQqO_iY7dUiwky_ZFClKRdHUzkUu7cu9JMdF3w';
const R78_CLASE = 'Campus Panal';

function PUBLICAR_RUTAS_7_Y_8() {
  if (typeof Classroom === 'undefined') {
    throw new Error('FALTA UN PASO: a la izquierda tocá «Servicios» (+), elegí «Google Classroom API» y tocá «Agregar». Después volvé a ejecutar.');
  }
  const log = m => console.log(m);

  // Planilla de lecciones
  const hoja = SpreadsheetApp.openById(R78_LECCIONES_ID).getSheets()[0];
  const datos = hoja.getDataRange().getValues();
  const cab = datos[0].map(c => String(c).trim());
  const col = nombre => {
    const i = cab.indexOf(nombre);
    if (i < 0) throw new Error('Falta la columna «' + nombre + '» en la planilla Lecciones.');
    return i;
  };
  const C = {
    ruta: col('Ruta'), num: col('RutaNum'), curso: col('Curso'), n: col('N°'), titulo: col('Título'),
    tipo: col('Tipo'), min: col('Minutos'), doc: col('DocId'), clave: col('Clave'), pts: col('Puntos'),
    link: col('Link'), desc: col('Descripción'), formId: col('FormId'), formUrl: col('FormUrl')
  };
  const filas = [];
  datos.slice(1).forEach((f, i) => { if (String(f[C.titulo]).trim()) filas.push({ f: f, fila: i + 2 }); });
  const tipoDe = x => String(x.f[C.tipo]).trim().toLowerCase();
  const tituloDe = x => x.f[C.num] + '.' + x.f[C.n] + ' · ' + String(x.f[C.titulo]).trim();
  log('✓ Planilla leída: ' + filas.length + ' elementos.');

  // 1) y 2) Formularios
  const preguntas = SpreadsheetApp.openById(R78_PREGUNTAS_ID).getSheets()[0].getDataRange().getValues();
  const pc = preguntas[0].map(c => String(c).trim());
  const P = {
    clave: pc.indexOf('Clave'), orden: pc.indexOf('Orden'), tipo: pc.indexOf('Tipo'), preg: pc.indexOf('Pregunta'),
    opc: pc.indexOf('Opciones'), ok: pc.indexOf('Correcta'), pts: pc.indexOf('Puntos'), obl: pc.indexOf('Obligatoria')
  };
  if (Object.keys(P).some(k => P[k] < 0)) throw new Error('Revisá los encabezados de la planilla Preguntas.');

  const porClave = {};
  filas.forEach(x => {
    const clave = String(x.f[C.clave]).trim();
    if (clave && x.f[C.formId]) porClave[clave] = { id: x.f[C.formId], url: x.f[C.formUrl] };
  });
  filas.forEach(x => {
    const tipo = tipoDe(x);
    if (tipo !== 'leccion' && tipo !== 'formulario') return;
    const clave = String(x.f[C.clave]).trim();
    if (!clave) throw new Error('La fila ' + x.fila + ' de Lecciones necesita una Clave.');
    if (!porClave[clave]) {
      const nombre = tipo === 'leccion'
        ? 'Cuestionario ' + tituloDe(x)
        : String(x.f[C.titulo]).trim() + ' · Gestión de personas con IA';
      porClave[clave] = r78CrearForm_(nombre, clave, tipo === 'leccion', preguntas, P);
      log('✓ Formulario creado: ' + nombre);
    }
    if (!x.f[C.formId]) {
      hoja.getRange(x.fila, C.formId + 1).setValue(porClave[clave].id);
      hoja.getRange(x.fila, C.formUrl + 1).setValue(porClave[clave].url);
      x.f[C.formId] = porClave[clave].id;
      x.f[C.formUrl] = porClave[clave].url;
    }
  });
  SpreadsheetApp.flush();

  // 3) Clase y temas
  const props = PropertiesService.getScriptProperties();
  let courseId = props.getProperty('courseId');
  if (!courseId) {
    const lista = (Classroom.Courses.list({ teacherId: 'me', pageSize: 100 }).courses || [])
      .filter(c => c.name === R78_CLASE && c.courseState === 'ACTIVE');
    if (!lista.length) throw new Error('No encontré la clase activa «' + R78_CLASE + '». Ejecutá primero EJECUTAR_TODO.');
    courseId = lista[0].id;
  }
  const temas = {};
  r78Todos_(t => Classroom.Courses.Topics.list(courseId, r78Opc_(t)), 'topic')
    .forEach(t => { temas[t.name] = t.topicId; });
  const rutas = [];
  filas.forEach(x => { const r = String(x.f[C.ruta]).trim(); if (rutas.indexOf(r) < 0) rutas.push(r); });
  rutas.slice().reverse().forEach(r => {
    if (temas[r]) return;
    temas[r] = Classroom.Courses.Topics.create({ name: r }, courseId).topicId;
    log('✓ Tema creado: ' + r);
  });

  // 4) Publicación (en orden inverso para que queden ordenadas en pantalla)
  const ya = {};
  r78Todos_(t => Classroom.Courses.CourseWork.list(courseId, r78Opc_(t)), 'courseWork')
    .forEach(w => { ya[w.title] = true; });
  r78Todos_(t => Classroom.Courses.CourseWorkMaterials.list(courseId, r78Opc_(t)), 'courseWorkMaterial')
    .forEach(w => { ya[w.title] = true; });

  let sinLink = 0;
  filas.slice().reverse().forEach(x => {
    const f = x.f;
    const tipo = tipoDe(x);
    const topicId = temas[String(f[C.ruta]).trim()];
    const titulo = tituloDe(x);
    const desc = String(f[C.desc] || '').trim();
    const pts = Number(f[C.pts]) || 0;

    if (tipo === 'leccion') {
      r78Crear_(ya, 'Cuestionario ' + titulo, t => Classroom.Courses.CourseWork.create({
        title: t, workType: 'ASSIGNMENT', state: 'PUBLISHED', topicId: topicId, maxPoints: pts || 10,
        description: 'Respondé después de leer la lección. Completá nombre y apellido y empresa.',
        materials: [{ link: { url: String(f[C.formUrl]), title: 'Cuestionario: ' + String(f[C.titulo]).trim() } }]
      }, courseId));
      r78Crear_(ya, titulo, t => Classroom.Courses.CourseWorkMaterials.create({
        title: t, topicId: topicId, state: 'PUBLISHED',
        description: String(f[C.curso]).trim() + ' · ' + f[C.min] + ' min de lectura',
        materials: [{ driveFile: { driveFile: { id: String(f[C.doc]).trim() }, shareMode: 'VIEW' } }]
      }, courseId));

    } else if (tipo === 'formulario') {
      r78Crear_(ya, titulo, t => Classroom.Courses.CourseWork.create({
        title: t, workType: 'ASSIGNMENT', state: 'PUBLISHED', topicId: topicId, description: desc,
        materials: [{ link: { url: String(f[C.formUrl]), title: String(f[C.titulo]).trim() } }]
      }, courseId));

    } else if (tipo === 'kit') {
      const trabajo = {
        title: titulo, workType: 'ASSIGNMENT', state: 'PUBLISHED', topicId: topicId, description: desc,
        materials: [{ driveFile: { driveFile: { id: String(f[C.doc]).trim() }, shareMode: 'STUDENT_COPY' } }]
      };
      if (pts) trabajo.maxPoints = pts;
      r78Crear_(ya, titulo, () => Classroom.Courses.CourseWork.create(trabajo, courseId));

    } else if (tipo === 'encuentro') {
      const link = String(f[C.link] || '').trim();
      if (!link) { sinLink++; log('… Sin link todavía, no se publica: ' + titulo); return; }
      r78Crear_(ya, titulo, t => Classroom.Courses.CourseWorkMaterials.create({
        title: t, topicId: topicId, state: 'PUBLISHED', description: desc,
        materials: [{ link: { url: link, title: 'Datos del encuentro' } }]
      }, courseId));

    } else {
      log('Aviso: tipo desconocido en la fila ' + x.fila + ' («' + tipo + '»). Se saltea.');
    }
  });

  const curso = Classroom.Courses.get(courseId);
  log('🎉 LISTO. Rutas 7 y 8 en ' + curso.alternateLink +
    (sinLink ? ' · Faltan ' + sinLink + ' encuentro(s): completá Link y Descripción y volvé a ejecutar.' : ''));
}

function r78CrearForm_(nombre, clave, esQuiz, preguntas, P) {
  const filasP = preguntas.slice(1)
    .filter(p => String(p[P.clave]).trim() === clave)
    .sort((a, b) => Number(a[P.orden]) - Number(b[P.orden]));
  if (!filasP.length) throw new Error('No hay preguntas con la clave «' + clave + '» en la planilla Preguntas.');

  const form = FormApp.create(nombre);
  if (esQuiz) form.setIsQuiz(true);
  try { form.setEmailCollectionType(FormApp.EmailCollectionType.VERIFIED); }
  catch (e) { try { form.setCollectEmail(true); } catch (e2) {} }
  form.setDescription(esQuiz
    ? 'Respondé después de leer la lección. Gestión de personas con IA · Campus Panal.'
    : 'Gestión de personas con IA · Campus Panal.');
  form.addTextItem().setTitle('Nombre y apellido').setRequired(true);
  form.addTextItem().setTitle('Empresa o emprendimiento').setRequired(true);

  filasP.forEach(p => {
    const tipo = String(p[P.tipo]).trim().toLowerCase();
    const titulo = String(p[P.preg]).trim();
    const oblig = String(p[P.obl]).trim().toLowerCase() === 'si';
    const opciones = String(p[P.opc]).split('|').map(s => s.trim()).filter(s => s);
    const correcta = String(p[P.ok]).trim();
    const puntos = Number(p[P.pts]) || 0;
    if (tipo === 'opcion') {
      const it = form.addMultipleChoiceItem().setTitle(titulo).setRequired(oblig);
      it.setChoices(opciones.map(o => (esQuiz && correcta) ? it.createChoice(o, o === correcta) : it.createChoice(o)));
      if (esQuiz && puntos) it.setPoints(puntos);
    } else if (tipo === 'casillas') {
      const it = form.addCheckboxItem().setTitle(titulo).setRequired(oblig);
      it.setChoices(opciones.map(o => it.createChoice(o)));
    } else if (tipo === 'escala') {
      form.addScaleItem().setTitle(titulo)
        .setBounds(Number(opciones[0]) || 0, Number(opciones[1]) || 5).setRequired(oblig);
    } else {
      form.addParagraphTextItem().setTitle(titulo).setRequired(oblig);
    }
  });

  form.setAcceptingResponses(true);
  try { if (typeof form.setPublished === 'function') form.setPublished(true); } catch (e) {}
  form.setDestination(FormApp.DestinationType.SPREADSHEET, R78_RESPUESTAS_ID);
  try {
    SpreadsheetApp.flush();
    const ss = SpreadsheetApp.openById(R78_RESPUESTAS_ID);
    const pestaña = ss.getSheets().filter(s => {
      const u = s.getFormUrl();
      return u && u.indexOf(form.getId()) >= 0;
    })[0];
    if (pestaña) pestaña.setName(nombre.replace(/[\[\]\*\?\/\\:]/g, '').slice(0, 95));
  } catch (e) { console.log('Aviso: no pude renombrar la pestaña de respuestas de ' + nombre); }

  return { id: form.getId(), url: form.getPublishedUrl() };
}

function r78Crear_(ya, titulo, crear) {
  if (ya[titulo]) { console.log('= Ya estaba publicado: ' + titulo); return; }
  crear(titulo);
  ya[titulo] = true;
  console.log('✓ Publicado: ' + titulo);
}

function r78Opc_(token) {
  const o = { pageSize: 100 };
  if (token) o.pageToken = token;
  return o;
}

function r78Todos_(pedir, campo) {
  let todos = [];
  let token = null;
  do {
    const r = pedir(token) || {};
    todos = todos.concat(r[campo] || []);
    token = r.nextPageToken;
  } while (token);
  return todos;
}

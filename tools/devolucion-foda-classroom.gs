/**
 * ============================================================================
 *  CAMPUS PANAL · AUTOEVALUACIÓN POR RUTA Y DEVOLUCIÓN FODA EN CLASSROOM
 *  Pegalo como archivo nuevo en el proyecto «Campus Panal → Classroom (script)».
 * ============================================================================
 *
 *  1) CREAR_AUTOEVALUACIONES: crea un formulario por ruta de Habilidades (5 afirmaciones,
 *     aviso de datos y consentimiento), los conecta a la planilla «Campus Panal · Autoevaluaciones»
 *     y los publica como tarea en la clase «Campus Panal», dentro del tema de cada ruta.
 *     Se ejecuta una vez. Si lo volvés a ejecutar, no duplica nada.
 *
 *  2) GENERAR_DEVOLUCIONES: lee las respuestas y arma un Google Doc por persona con su FODA
 *     (todas las rutas que autoevaluó) y las áreas a trabajar. Lo comparte solo con su mail.
 *     Si la persona responde otra ruta, al volver a ejecutarlo se actualiza el mismo documento.
 *
 *  ANTES DE EJECUTAR: completá RESPONSABLE. Sin eso no crea los formularios,
 *  porque la Ley 25.326 pide informar quién es responsable de los datos.
 * ============================================================================ */

const FODA_CFG = {
  RESPONSABLE: '',          // nombre o razón social, CUIT y domicilio del responsable de los datos
  CONTACTO: 'proyectopanalarg@gmail.com',
  CONSERVACION: '24 meses desde la última respuesta',
  PLANILLA: 'Campus Panal · Autoevaluaciones',
  CARPETA: 'Campus Panal · Devoluciones'
};
const FODA_ESCALA = [[4, "Casi siempre"], [3, "Seguido"], [2, "A veces"], [1, "Casi nunca"]];
const FODA_RUTAS = [{"id": "cultura", "titulo": "Cultura y onboarding", "items": [{"id": "cu1", "lec": "c2", "txt": "Las decisiones difíciles de mi equipo se toman según los valores que decimos tener.", "F": "Tus valores se notan en las decisiones, no solo en la pared.", "D": "Los valores que nombrás no siempre se ven en las decisiones.", "O": "El equipo puede decidir solo en situaciones nuevas, porque sabe qué se prioriza.", "A": "El equipo aprende de lo que ve hacer, no de lo que se dice: los valores pierden peso.", "leccion": "Valores que se viven, no se cuelgan", "curso": "Cultura que se nota", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-cultura-nota"}, {"id": "cu2", "lec": "c3", "txt": "Tenemos al menos un ritual de equipo que se cumple todas las semanas.", "F": "Sostenés un ritual que ordena y une al equipo.", "D": "Al equipo le faltan momentos fijos para encontrarse.", "O": "Los problemas chicos aparecen en el ritual antes de crecer.", "A": "Sin un momento fijo, la información circula por pasillo y cada uno queda con una versión distinta.", "leccion": "Rituales que unen al equipo", "curso": "Cultura que se nota", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-cultura-nota"}, {"id": "cu3", "lec": "o1", "txt": "Quien entra sabe qué se espera de él o ella en los primeros 90 días.", "F": "Le das a quien entra un rumbo claro desde el principio.", "D": "Quien entra tiene que adivinar qué se espera.", "O": "Las personas nuevas rinden antes y se quedan más.", "A": "Las primeras semanas dependen de la buena voluntad del resto, y algunos se van antes de arrancar.", "leccion": "Los primeros 90 días", "curso": "Onboarding que retiene", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-onboarding"}, {"id": "cu4", "lec": "o2", "txt": "El primer día de alguien nuevo está preparado antes de que llegue.", "F": "Preparás la llegada de cada persona nueva.", "D": "Los primeros días se improvisan.", "O": "La primera impresión trabaja a favor: la persona siente que la esperaban.", "A": "La primera impresión es de desorden, y es difícil de revertir.", "leccion": "Un primer día memorable", "curso": "Onboarding que retiene", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-onboarding"}, {"id": "cu5", "lec": "o3", "txt": "Cada persona nueva tiene a alguien del equipo de referencia para preguntar.", "F": "Hay un compañero de referencia para quien entra.", "D": "Quien entra no sabe a quién preguntar.", "O": "El equipo comparte el conocimiento y no todo pasa por vos.", "A": "Las preguntas se acumulan en vos o no se hacen, y los errores aparecen tarde.", "leccion": "El rol del buddy", "curso": "Onboarding que retiene", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-onboarding"}]}, {"id": "comunicacion", "titulo": "Comunicación efectiva", "items": [{"id": "co1", "lec": "m1", "txt": "Cuando pido algo, digo qué, para cuándo y para qué, en pocas palabras.", "F": "Tus pedidos son claros y completos.", "D": "Tus pedidos dejan partes para que el otro adivine.", "O": "Hay menos idas y vueltas, y el trabajo sale bien la primera vez.", "A": "Se pierde tiempo en repreguntar o en rehacer lo que se entendió mal.", "leccion": "Mensajes que se entienden", "curso": "Comunicar con claridad", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-claridad"}, {"id": "co2", "lec": "m2", "txt": "En las conversaciones, devuelvo lo que entendí antes de responder.", "F": "Escuchás para entender, no solo para contestar.", "D": "Muchas veces respondés antes de terminar de escuchar.", "O": "La gente se siente escuchada y cuenta más.", "A": "Los malentendidos se descubren tarde y algunos dejan de plantear temas.", "leccion": "Escucha activa", "curso": "Comunicar con claridad", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-claridad"}, {"id": "co3", "lec": "m3", "txt": "Los temas delicados los hablo en persona o por llamada, no por WhatsApp.", "F": "Elegís bien el canal para cada tema.", "D": "Temas delicados se resuelven por mensaje.", "O": "Los conflictos se apagan antes de escalar.", "A": "Un tono mal leído en un mensaje puede convertir un tema chico en un conflicto.", "leccion": "WhatsApp y mail sin malentendidos", "curso": "Comunicar con claridad", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-claridad"}, {"id": "co4", "lec": "f1", "txt": "Cuando algo sale mal, doy una devolución concreta en el momento: qué pasó, qué efecto tuvo y qué espero.", "F": "Das devoluciones concretas y a tiempo.", "D": "Las devoluciones llegan tarde, son generales o no llegan.", "O": "El equipo corrige rápido y sabe qué repetir.", "A": "Los errores se repiten y el equipo se entera de lo que salió mal por otros.", "leccion": "Dar feedback con el modelo SCI", "curso": "Feedback que suma", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-feedback"}, {"id": "co5", "lec": "f2", "txt": "Cuando me hacen una crítica, pregunto para entender antes de defenderme.", "F": "Recibís críticas sin ponerte a la defensiva.", "D": "Ante una crítica, tu primera reacción es defenderte.", "O": "El equipo se anima a decirte lo que ve, aunque sea incómodo.", "A": "El equipo deja de decirte lo que no funciona: te enterás tarde.", "leccion": "Recibir feedback sin ponerse a la defensiva", "curso": "Feedback que suma", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-feedback"}]}, {"id": "liderazgo", "titulo": "Liderazgo y equipo", "items": [{"id": "li1", "lec": "l2", "txt": "Cuando delego, digo el resultado que espero y la fecha, y dejo que la persona decida cómo.", "F": "Delegás resultados, no solo tareas.", "D": "Delegás tareas paso a paso, o retomás el control a mitad de camino.", "O": "El equipo gana autonomía y vos ganás tiempo para lo que solo vos podés hacer.", "A": "Todo vuelve a tu escritorio y el equipo aprende a esperar instrucciones.", "leccion": "Delegar sin perder el control", "curso": "Liderar en una pyme", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-liderar"}, {"id": "li2", "lec": "l3", "txt": "Tengo charlas uno a uno con cada persona de mi equipo al menos una vez por mes.", "F": "Tenés un espacio regular con cada persona.", "D": "Hablás con cada persona solo cuando hay un problema.", "O": "Te enterás de cansancios y dudas antes de que sean renuncias.", "A": "Lo que no se dice en las reuniones generales no se dice en ningún lado.", "leccion": "Reuniones 1:1 que sirven", "curso": "Liderar en una pyme", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-liderar"}, {"id": "li3", "lec": "e1", "txt": "En mi equipo, alguien puede decir «me equivoqué» o «no estoy de acuerdo» sin que le cueste caro.", "F": "En tu equipo se puede hablar de errores y desacuerdos.", "D": "En tu equipo cuesta reconocer errores o discrepar.", "O": "Los problemas aparecen a tiempo y las ideas circulan.", "A": "Los errores se esconden hasta que los descubre un cliente.", "leccion": "Confianza y seguridad psicológica", "curso": "Equipos que funcionan", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-equipos"}, {"id": "li4", "lec": "e2", "txt": "Cuando dos personas chocan, intervengo en la misma semana: primero escucho a cada una y después a las dos juntas.", "F": "Atendés los conflictos a tiempo.", "D": "Los conflictos se dejan pasar esperando que se resuelvan solos.", "O": "Los desacuerdos sobre el trabajo no se vuelven personales.", "A": "Un desacuerdo de trabajo se vuelve un problema entre personas y enfría el clima.", "leccion": "Resolver conflictos", "curso": "Equipos que funcionan", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-equipos"}, {"id": "li5", "lec": "l1", "txt": "Dedico tiempo cada semana a pensar cómo mejorar el trabajo del equipo, no solo a hacer el mío.", "F": "Dedicás tiempo a liderar, no solo a hacer.", "D": "El hacer te come el tiempo de liderar.", "O": "El equipo mejora con el tiempo, no solo cumple.", "A": "El equipo funciona igual que hace un año y depende de que vos estés.", "leccion": "De hacer a liderar", "curso": "Liderar en una pyme", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-liderar"}]}, {"id": "autogestion", "titulo": "Autogestión y productividad", "items": [{"id": "au1", "lec": "a1", "txt": "Reservo tiempo fijo en la semana para lo importante que no es urgente.", "F": "Lo importante tiene lugar en tu semana.", "D": "Lo urgente se come lo importante.", "O": "El equipo ve avanzar los proyectos de fondo.", "A": "Los proyectos se postergan y el equipo deja de creer en los planes nuevos.", "leccion": "Urgente vs. importante", "curso": "Tu tiempo, tus prioridades", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-tiempo"}, {"id": "au2", "lec": "a2", "txt": "Tengo momentos del día sin notificaciones para trabajar en una sola cosa.", "F": "Protegés tiempo de foco.", "D": "Las interrupciones marcan tu día.", "O": "Tu respuesta a los demás es más pensada, aunque sea un poco más lenta.", "A": "El equipo aprende que todo es para ya, y las interrupciones se multiplican.", "leccion": "Foco en un mundo de interrupciones", "curso": "Tu tiempo, tus prioridades", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-tiempo"}, {"id": "au3", "lec": "a3", "txt": "Planifico mi semana antes de que empiece, con tres prioridades claras.", "F": "Empezás la semana con prioridades claras.", "D": "La semana arranca sin prioridades definidas.", "O": "El equipo sabe en qué estás y qué esperar de vos.", "A": "El equipo se entera de tus prioridades cuando cambian.", "leccion": "Planificar tu semana", "curso": "Tu tiempo, tus prioridades", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-tiempo"}, {"id": "au4", "lec": "a1", "txt": "Delego las tareas urgentes que otra persona puede hacer.", "F": "Delegás lo urgente que otros pueden resolver.", "D": "Absorbés urgencias que podrían resolver otros.", "O": "El equipo gana experiencia resolviendo.", "A": "Te convertís en el cuello de botella del equipo.", "leccion": "Urgente vs. importante", "curso": "Tu tiempo, tus prioridades", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-tiempo"}, {"id": "au5", "lec": "a3", "txt": "Al final de la semana reviso qué cumplí y qué no, y por qué.", "F": "Revisás tu semana y aprendés de ella.", "D": "Las semanas pasan sin revisión.", "O": "Tus planes son cada vez más realistas, y el equipo confía en ellos.", "A": "Se repiten los mismos atrasos y nadie sabe bien por qué.", "leccion": "Planificar tu semana", "curso": "Tu tiempo, tus prioridades", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-tiempo"}]}, {"id": "at", "titulo": "Análisis transaccional en la empresa familiar", "items": [{"id": "at1", "lec": "t2", "txt": "Antes de una decisión de negocio con un familiar, me pregunto si estoy mirando datos o reaccionando por la historia familiar.", "F": "Separás los datos de la historia familiar al decidir.", "D": "La historia familiar se mete en las decisiones de negocio.", "O": "Las discusiones de negocio se resuelven con datos y duran menos.", "A": "Las decisiones se vuelven peleas viejas con otro tema.", "leccion": "Padre, Adulto y Niño en la empresa", "curso": "El AT en la empresa familiar · Parte 1", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-at1"}, {"id": "at2", "lec": "t3", "txt": "Cuando una conversación se corta, pongo en palabras lo que no se está diciendo.", "F": "Nombrás lo que no se dice y reencauzás la conversación.", "D": "Los mensajes ocultos quedan sin hablar.", "O": "Las conversaciones difíciles terminan en acuerdos.", "A": "Los tonos y los silencios se acumulan y estallan después.", "leccion": "Transacciones: cómo nos hablamos", "curso": "El AT en la empresa familiar · Parte 1", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-at1"}, {"id": "at3", "lec": "t4", "txt": "Reconozco en voz alta el esfuerzo de los familiares que trabajan conmigo, no solo el del personal.", "F": "Reconocés también a la familia que trabaja con vos.", "D": "El esfuerzo de los familiares se da por sentado.", "O": "Los familiares se sienten parte de la empresa y no solo de la familia.", "A": "Los familiares buscan reconocimiento por otros caminos, a veces en forma de conflicto.", "leccion": "Caricias: el reconocimiento que motiva", "curso": "El AT en la empresa familiar · Parte 1", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-at1"}, {"id": "at4", "lec": "t6", "txt": "Cuando aparece la escena de siempre, salgo del rol de salvador, perseguidor o víctima.", "F": "Reconocés los juegos repetidos y salís de ellos.", "D": "Las mismas escenas se repiten con los mismos roles.", "O": "Las peleas viejas pierden fuerza en la empresa.", "A": "Los juegos familiares se heredan junto con el negocio.", "leccion": "Juegos psicológicos y el triángulo dramático", "curso": "El AT en la empresa familiar · Parte 2", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-at2"}, {"id": "at5", "lec": "t8", "txt": "En las discusiones familiares sobre la empresa, propongo qué hacer hacia adelante en vez de reprochar lo que pasó.", "F": "Proponés hacia adelante en lugar de reprochar.", "D": "Las discusiones se quedan en reproches.", "O": "Las discusiones terminan en acuerdos de cambio.", "A": "Cada discusión agrega un reproche nuevo a la lista.", "leccion": "Conversaciones que construyen", "curso": "El AT en la empresa familiar · Parte 2", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-at2"}]}, {"id": "profesionalizar", "titulo": "Profesionalizar la empresa familiar", "items": [{"id": "pr1", "lec": "p2", "txt": "Los sueldos y retiros de los familiares se definen por su función, no por el parentesco.", "F": "Separás lo que se cobra por trabajar de lo que corresponde por ser dueño.", "D": "Los retiros de la familia se mezclan con los sueldos.", "O": "El personal no familiar ve reglas claras y confía.", "A": "El personal no familiar percibe privilegios y se desmotiva.", "leccion": "Separar la familia del negocio", "curso": "Familia, propiedad y gestión", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-pro-sistemas"}, {"id": "pr2", "lec": "p4", "txt": "Hay reglas escritas y acordadas para que un familiar entre a trabajar en la empresa.", "F": "La entrada de familiares tiene reglas claras.", "D": "Los familiares entran sin criterios acordados.", "O": "Quien entra lo hace con legitimidad frente al equipo.", "A": "Cada ingreso familiar se vive como un favor y genera tensiones.", "leccion": "El protocolo familiar", "curso": "Gobierno de la familia empresaria", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-pro-gobierno"}, {"id": "pr3", "lec": "p7", "txt": "Tengo un plan anual y miro los números del negocio al menos una vez por mes.", "F": "Tenés plan y números bajo control.", "D": "Los números se miran cuando hay problemas.", "O": "Las decisiones se discuten con datos, no con opiniones.", "A": "Las sorpresas aparecen cuando ya es tarde para corregir.", "leccion": "Plan y números bajo control", "curso": "Gestión profesional y continuidad", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-pro-gestion"}, {"id": "pr4", "lec": "p8", "txt": "Cada puesto clave tiene una responsabilidad clara, sea de un familiar o no.", "F": "Los roles están claros para todos.", "D": "Hay roles superpuestos o que dependen del apellido.", "O": "Un gerente no familiar puede trabajar sin chocar con la familia.", "A": "Las órdenes cruzadas confunden al equipo.", "leccion": "Roles claros y gerentes no familiares", "curso": "Gestión profesional y continuidad", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-pro-gestion"}, {"id": "pr5", "lec": "p9", "txt": "Hay un plan de sucesión conversado, aunque falten años.", "F": "La sucesión está en la conversación con tiempo.", "D": "La sucesión se deja para más adelante.", "O": "El equipo y los clientes ven continuidad.", "A": "Una salida imprevista del fundador deja a la empresa sin rumbo.", "leccion": "Planificar la sucesión", "curso": "Gestión profesional y continuidad", "url": "https://proyectopanalarg-glitch.github.io/Panal/campus/habilidades/#curso-pro-gestion"}]}];

function CREAR_AUTOEVALUACIONES() {
  if (!FODA_CFG.RESPONSABLE) throw new Error('Completá FODA_CFG.RESPONSABLE (nombre o razón social, CUIT y domicilio) antes de crear los formularios.');
  const P = PropertiesService.getScriptProperties();
  const ss = fodaPlanilla_(P);
  const courseId = P.getProperty('courseId');
  FODA_RUTAS.forEach(r => {
    let formId = P.getProperty('foda_form_' + r.id);
    if (!formId) {
      const f = FormApp.create('Autoevaluación · ' + r.titulo);
      f.setDescription('Cinco afirmaciones sobre cómo trabajás hoy, unos 2 minutos. Pensá en las últimas semanas, no en cómo te gustaría ser. Con tus respuestas te armamos una devolución personal: fortalezas, debilidades, oportunidades y amenazas en tu equipo, y qué lecciones conviene repasar.\n\n' + fodaAviso_());
      f.setCollectEmail(true);
      f.addTextItem().setTitle('Nombre y apellido').setRequired(true);
      f.addTextItem().setTitle('Empresa').setRequired(true);
      r.items.forEach(it => {
        f.addMultipleChoiceItem().setTitle(it.txt).setChoiceValues(FODA_ESCALA.map(e => e[1])).setRequired(true);
      });
      f.addCheckboxItem().setTitle('Consentimiento').setChoiceValues(['Acepto que Panal guarde estas respuestas para armar mi devolución, en las condiciones del aviso de arriba.']).setRequired(true);
      f.setDestination(FormApp.DestinationType.SPREADSHEET, ss.getId());
      formId = f.getId();
      P.setProperty('foda_form_' + r.id, formId);
      Utilities.sleep(1500);
      fodaNombrarHoja_(ss, formId, r);
      console.log('✓ Formulario creado: ' + r.titulo);
    }
    if (courseId && !P.getProperty('foda_tarea_' + r.id) && typeof Classroom !== 'undefined') {
      const f = FormApp.openById(formId);
      const tarea = {
        title: 'Autoevaluación · ' + r.titulo, workType: 'ASSIGNMENT', state: 'PUBLISHED',
        description: 'Al terminar la ruta, respondé estas cinco afirmaciones. Con tus respuestas armamos tu devolución personal en un documento que te compartimos.',
        materials: [{ link: { url: f.getPublishedUrl(), title: 'Autoevaluación · ' + r.titulo } }]
      };
      const tema = P.getProperty('tema_' + r.id);
      if (tema) tarea.topicId = tema;
      Classroom.Courses.CourseWork.create(tarea, courseId);
      P.setProperty('foda_tarea_' + r.id, '1');
      console.log('✓ Publicada en Classroom: ' + r.titulo + (tema ? '' : ' (sin tema: revisá en qué tema quedó)'));
    }
  });
  console.log('Listo. Planilla de respuestas: ' + ss.getUrl());
}

function GENERAR_DEVOLUCIONES() {
  const P = PropertiesService.getScriptProperties();
  const ss = fodaPlanilla_(P);
  const personas = {};
  FODA_RUTAS.forEach(r => {
    const formId = P.getProperty('foda_form_' + r.id);
    if (!formId) return;
    const sh = fodaHoja_(ss, formId);
    if (!sh || sh.getLastRow() < 2) return;
    const filas = sh.getDataRange().getValues();
    const enc = filas[0].map(String);
    const col = t => enc.indexOf(t);
    const cMail = enc.findIndex(h => /correo|email/i.test(h));
    filas.slice(1).forEach(f => {
      const mail = String(f[cMail] || '').trim().toLowerCase();
      if (!mail) return;
      const p = personas[mail] || (personas[mail] = { mail, nombre: '', empresa: '', rutas: {} });
      p.nombre = String(f[col('Nombre y apellido')] || p.nombre);
      p.empresa = String(f[col('Empresa')] || p.empresa);
      const resp = {};
      r.items.forEach(it => {
        const v = String(f[col(it.txt)] || '');
        const e = FODA_ESCALA.find(x => x[1] === v);
        if (e) resp[it.id] = e[0];
      });
      p.rutas[r.id] = { r: resp, fecha: f[0] };   // la última respuesta de cada ruta pisa a las anteriores
    });
  });
  const carpeta = fodaCarpeta_();
  let n = 0;
  Object.values(personas).forEach(p => {
    const huella = Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.MD5, JSON.stringify(p.rutas)));
    const clave = 'foda_doc_' + p.mail;
    const prev = JSON.parse(P.getProperty(clave) || '{}');
    if (prev.huella === huella) return;
    const doc = prev.id ? DocumentApp.openById(prev.id) : DocumentApp.create('Devolución Campus Panal · ' + (p.nombre || p.mail));
    fodaEscribir_(doc, p);
    if (!prev.id) {
      const file = DriveApp.getFileById(doc.getId());
      file.moveTo(carpeta);
      file.addViewer(p.mail);
    }
    P.setProperty(clave, JSON.stringify({ id: doc.getId(), huella }));
    n++;
    console.log('✓ ' + (p.nombre || p.mail) + ': ' + doc.getUrl());
  });
  console.log(n ? 'Listo: ' + n + ' devoluciones nuevas o actualizadas.' : 'No hay respuestas nuevas.');
}

function fodaCalc_(p) {
  const F = [], D = [], O = [], A = [], bajos = [], rutas = [];
  FODA_RUTAS.forEach(r => {
    const a = p.rutas[r.id]; if (!a) return; rutas.push(r);
    r.items.forEach(it => {
      const v = a.r[it.id]; if (v == null) return;
      if (v >= 3) { F.push([it.F, r.titulo]); O.push([it.O, r.titulo]); }
      else { D.push([it.D, r.titulo]); A.push([it.A, r.titulo]); bajos.push({ v, it, r }); }
    });
  });
  bajos.sort((a, b) => a.v - b.v);
  const vistos = {}, areas = [];
  bajos.forEach(b => { if (areas.length < 3 && !vistos[b.it.lec]) { vistos[b.it.lec] = 1; areas.push(b); } });
  return { F, D, O, A, areas, rutas };
}

function fodaEscribir_(doc, p) {
  const c = fodaCalc_(p);
  const MIEL = '#B87503', TINTA = '#1D1F1C', GRIS = '#5B6159';
  const b = doc.getBody();
  b.clear();
  b.setMarginTop(48).setMarginBottom(48).setMarginLeft(56).setMarginRight(56);
  const estilo = (el, size, color, bold) => { el.editAsText().setFontFamily('Atkinson Hyperlegible').setFontSize(size).setForegroundColor(color).setBold(!!bold); return el; };
  estilo(b.getChild(0).asParagraph().setText('CAMPUS PANAL · DEVOLUCIÓN · ' + c.rutas.length + ' DE ' + FODA_RUTAS.length + ' RUTAS'), 9, MIEL, true);
  const nombre = (p.nombre || '').split(' ')[0];
  estilo(b.appendParagraph(nombre ? nombre + ', esta es tu devolución' : 'Tu devolución').setHeading(DocumentApp.ParagraphHeading.TITLE), 26, TINTA, true);
  if (p.empresa) estilo(b.appendParagraph(p.empresa), 11, GRIS, false);
  const lectura = c.F.length >= c.D.length
    ? 'Tenés más fortalezas que debilidades en lo que autoevaluaste. El trabajo está en sostenerlas y en ocuparte de ' + (c.D.length === 1 ? 'la que falta.' : 'las que faltan.')
    : 'Hoy aparecen más debilidades que fortalezas. Es un punto de partida honesto: elegí una de las áreas a trabajar y dedicale un mes antes de pasar a otra.';
  estilo(b.appendParagraph(lectura), 12, TINTA, false);
  estilo(b.appendParagraph('Sale de cómo te describiste. Las fortalezas y debilidades son tuyas; las oportunidades y amenazas, lo que eso genera en tu equipo.'), 10, GRIS, false);
  const tabla = b.appendTable([['', ''], ['', '']]);
  const celdas = [[0, 0, 'Fortalezas', '#3F7D4E', c.F, 'Todavía ninguna marcada como hábito.'], [0, 1, 'Debilidades', '#B3261E', c.D, 'No marcaste ninguna.'],
                  [1, 0, 'Oportunidades en tu equipo', '#2F6DB0', c.O, 'Aparecen a medida que se consolidan tus fortalezas.'], [1, 1, 'Amenazas en tu equipo', MIEL, c.A, 'Sin amenazas a la vista en lo que autoevaluaste.']];
  celdas.forEach(([f, k, titulo, color, lista, vacio]) => {
    const cel = tabla.getCell(f, k);
    cel.setPaddingTop(10).setPaddingBottom(10).setPaddingLeft(12).setPaddingRight(12);
    estilo(cel.getChild(0).asParagraph().setText(titulo), 12, color, true);
    if (!lista.length) estilo(cel.appendParagraph(vacio), 10, GRIS, false);
    lista.forEach(([t, ruta]) => {
      const li = cel.appendListItem(t + ' (' + ruta + ')').setGlyphType(DocumentApp.GlyphType.BULLET);
      estilo(li, 10, TINTA, false);
      li.editAsText().setForegroundColor(t.length + 1, t.length + ruta.length + 2, GRIS);
    });
  });
  tabla.setBorderColor('#D9DDD5');
  estilo(b.appendParagraph('Áreas a trabajar').setHeading(DocumentApp.ParagraphHeading.HEADING2), 16, TINTA, true);
  if (!c.areas.length) estilo(b.appendParagraph('No marcaste áreas débiles. Para contrastar, pedile a alguien de tu equipo que responda las mismas preguntas pensando en vos.'), 11, GRIS, false);
  c.areas.forEach((a, k) => {
    estilo(b.appendParagraph((k + 1) + '. ' + a.it.D), 12, TINTA, true);
    const pr = b.appendParagraph('Repasá «' + a.it.leccion + '», del curso ' + a.it.curso + ' (' + a.r.titulo + ').');
    estilo(pr, 11, TINTA, false);
    const ini = pr.getText().indexOf('«') + 1;
    pr.editAsText().setLinkUrl(ini, ini + a.it.leccion.length - 1, a.it.url);
  });
  estilo(b.appendParagraph('Rutas incluidas').setHeading(DocumentApp.ParagraphHeading.HEADING2), 16, TINTA, true);
  FODA_RUTAS.forEach(r => {
    const a = p.rutas[r.id];
    estilo(b.appendParagraph(r.titulo + ' · ' + (a ? 'autoevaluada el ' + Utilities.formatDate(new Date(a.fecha), 'America/Argentina/Buenos_Aires', 'dd/MM/yyyy') : 'todavía sin autoevaluar')), 10, a ? TINTA : GRIS, false);
  });
  estilo(b.appendParagraph('Equipo Panal · Si querés que borremos tus respuestas, escribinos a ' + FODA_CFG.CONTACTO + '.'), 9, GRIS, false);
  doc.saveAndClose();
}

function fodaAviso_() {
  return 'Tus datos: guardamos tu mail, nombre, empresa y respuestas para armar tu devolución y no los usamos para otra cosa. ' +
    'Se guardan en Google, en servidores fuera de Argentina. Se conservan ' + FODA_CFG.CONSERVACION + '. ' +
    'Responsable: ' + FODA_CFG.RESPONSABLE + '. Podés pedir verlos, corregirlos o borrarlos escribiendo a ' + FODA_CFG.CONTACTO + ' (Ley 25.326). ' +
    'La Agencia de Acceso a la Información Pública es el órgano de control.';
}
function fodaPlanilla_(P) {
  const id = P.getProperty('foda_planilla');
  if (id) { try { return SpreadsheetApp.openById(id); } catch (e) {} }
  const ss = SpreadsheetApp.create(FODA_CFG.PLANILLA);
  P.setProperty('foda_planilla', ss.getId());
  return ss;
}
function fodaHoja_(ss, formId) {
  return ss.getSheets().find(sh => { const u = sh.getFormUrl(); return u && u.indexOf(formId) >= 0; }) || null;
}
function fodaNombrarHoja_(ss, formId, r) {
  SpreadsheetApp.flush();
  const sh = fodaHoja_(ss, formId);
  if (sh) sh.setName(r.titulo.slice(0, 90));
  const vacia = ss.getSheetByName('Hoja 1') || ss.getSheetByName('Sheet1');
  if (vacia && ss.getSheets().length > 1 && vacia.getLastRow() === 0) ss.deleteSheet(vacia);
}
function fodaCarpeta_() {
  const it = DriveApp.getFoldersByName(FODA_CFG.CARPETA);
  return it.hasNext() ? it.next() : DriveApp.createFolder(FODA_CFG.CARPETA);
}

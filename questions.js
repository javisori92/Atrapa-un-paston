/* Redacción adaptada de preguntas emitidas; el tema editorial se usa cuando
   el rótulo emitido no consta. La URL permite cotejar la ficha. */
const run24='https://www.diariodesevilla.es/television/Premio-gordisimo-Atrapa-Juanmi-Alex_0_1878713112.html';
const a3='https://www.antena3.com/programas/millon/';
// Índice del distractor editorial más plausible de cada ficha, no se revela al jugar.
const nearMiss=[2,3,3,2,0,2,1,2,0,2,1,1,1,0,0,1,1,1,1];
window.TV=[
[1,'Cocina','¿Cuál de estos platos se prepara con sepia?',['Chocos fritos','Patatas bravas','Arroz con costra','Cañas'],0,a3+'concursantes-mas-breves-historia-laura-itziar-pierden-millon-primera-pregunta_2024030265e3a27fb7621f0001e65035.html'],
[1,'Protocolo','Según las reglas de etiqueta, ¿cuál de estos platos se come de un solo bocado?',['Bistec','Huevo duro','Sushi','Bocadillo de calamares'],2,run24],
[2,'Música','¿Cuál de estos nombres artísticos corresponde a un rapero español?',['Fray Luis de León','Quevedo','Santa Teresa de Jesús','Cervantes'],1,run24],
[2,'Colores','¿Cuál de estas cosas es de color amarillo?',['Pista de esquí de principiantes','Piel de Shrek','Ojos de un gato siamés','Plasma sanguíneo'],3,a3+'carmen-ruben-salvan-extremis-participacion-pierden-750000-euros-segunda-pregunta_20250201679e9d6ae95c060001841300.html'],
[3,'Libros','¿Qué título pertenece a un libro de terror?',['La casa de los espíritus','El diablo de los números','El bazar de los malos sueños','El mal trago de Obélix'],2,run24],
[3,'Naturaleza','¿Cuál de estos nombres corresponde a un árbol tropical?',['Pagafantas','Miérder','Huevón','Mamón'],3,a3+'asi-mamon-elimina-dos-ana-perder-950000-euros_2026041169dac3b59e87c91dbff13b92.html'],
[4,'Cuerpo humano','¿De cuál de estos elementos hay más de 600 en el cuerpo humano?',['Cuerdas vocales','Huesos','Músculos','Fosas nasales'],2,run24],
[4,'Música','¿Qué instrumento da normalmente la nota de referencia para afinar una orquesta sinfónica?',['Guitarra eléctrica','Oboe','Violín','Pandereta'],1,a3+'parejas-atrapa-millon-pierden-oboe-pure-patatas-copos_20121005571e2ba94beb287a2919f628.html'],
[4,'Historia','¿Quiénes utilizaban gafas de cristales tintados mientras trabajaban?',['Gladiadores del Imperio romano','Hombres de Neandertal','Jueces de la China medieval','Relojeros del Big Ben'],2,a3+'sorpresa-jose-alba-descubrir-que-siguen-adelante-gracias-leer-bien-pregunta_2025021567b109aab1a8db0001ca17f7.html'],
[5,'Tecnología','¿A qué palabra inglesa corresponde la e de «e-mail»?',['Enigma','Electronic','Express'],1,a3+'increible-alex-juanmi-mantienen-millon-quinta-pregunta_2024022465da632f4129260001d5807c.html'],
[5,'Alimentación','¿Dónde se recomienda descongelar la comida?',['En la encimera','En la nevera','En el balcón al sol'],1,a3+'alba-lleva-contraria-jose-esta-pregunta-dice-madre-siempre_2025021567b10abd417ec20001fafc51.html'],
[6,'Etimología','¿Cuál de estas expresiones procede del nombre de un personaje histórico?',['Camión de mudanza','Trastos','Bártulos'],2,run24],
[6,'Cómic','¿En qué revista debutaron Mortadelo y Filemón?',['Pulgarcito','TBO','El Jueves'],0,a3+'dos-parejas-pierden-todo-sexta-pregunta-atrapa-millon_20121211571df7026584a8abb582301f.html'],
[7,'Cuentos','¿Qué detalle aparece en el relato original de Aladino y la lámpara maravillosa?',['Aladino nace en la Luna','La alfombra voladora habla','Aparecen dos genios'],2,a3+'bancarrota-noelia-reyes-pierden-todo-dinero-este-detalle-cuento-original-aladdin_20250118678c2f296b777a00017895bd.html'],
[7,'Mitología','¿Cuál de estos nombres se aplicaba al inframundo en la mitología romana?',['Gollum','Tolkien','Orco'],2,a3+'muy-friki-senor-anillos-pero-desconocia-este-dato-mari-pili-bea-pierden-todo-dinero_2025020867a7d338797cbb0001454384.html'],
[7,'Gastronomía','¿Cuál de estos platos es un desayuno típico mexicano?',['Cruasanes poliamorosos','Salchichas casadas','Huevos divorciados'],2,a3+'perdemos-pasta-cruasanes-poliamorosos-desayuno-tipico-mexicano-desespera-andres-javi_2025012567955d2d691a460001ee1e2d.html'],
[8,'Navegación','¿En qué barco culminó Elcano la primera vuelta al mundo?',['Victoria','Cristina'],0,a3+'mejores-momentos/ictoria-alicia-juan-llevan-75000-euros-final-epico_2023012663d1b4b5f0501d00013f6ad4.html'],
[8,'Historia','¿Cuál fue el nombre en clave de una operación de la Segunda Guerra Mundial?',['Cobra','Anaconda'],0,a3+'alex-juanmi-ganan-550000-euros-mayor-premio-historia-programa_2024022465da6741344c980001bc6d50.html'],
[8,'Alimentación','¿Cuál de estos nombres corresponde a una variedad de uva?',['Moza fresca','Doncella seca'],0,a3+'que-mala-uva-pregunta-alimentacion-que-deja-ana-maria-premio-atrapa-millon_20260131697e7cfc1817b41eb62baeb7.html']
].map(([r,t,q,a,c,s],i)=>({id:'tv'+i,r,t,q,a,c,s,near:nearMiss[i]}));

// Altas de emisión: identificadores estables para que el historial no dependa del orden del fichero.
window.TV.push(
 ...[
  ['a20110509-vanessa-1',1,'Animales','¿Qué tipo de conchas decoran la fachada de la Casa de las Conchas de Salamanca?',['Berberechos','Navajas','Vieiras','Ostras'],2,'pierden-todo-jodie-foster_20110509574701674beb287180b92b65.html',1],
  ['a20250215-isa-2',2,'Fenómenos naturales','¿Qué fenómeno pudo observarse desde España en 2024?',['Auroras boreales','Un eclipse solar total','Una lluvia de ranas','Una invasión alienígena'],0,'fenomeno-natural-muy-raro-que-paso-espana-2024-casi-provoca-bancarrota-isa-noelia-pierden-750000-euros-plumazo_2025021567b111c8417ec20001fb009d.html',1,true],
  ['a20260131-agus-2',2,'Animales','¿Cuánto tarda una gallina en formar un huevo?',['Una hora','Un día','Una semana','Un año'],1,'manda-huevos-casi-medio-millon-esfuma-cambio-opinion-agus-david_20260131697e80be2f00a04688f09335.html',2,true],
  ['a20260321-celi-4',4,'Cómics','¿Qué sirvió de inspiración en el diseño original de Batman?',['Partitura de Bizarrap','Boceto de Leonardo da Vinci','Gárgola de Notre Dame','Busto de la Dama de Elche'],1,'jose-mueve-dinero-ultimo-segundo-hubiese-hecho_2026032169bf1b70219e1f762b700ebc.html',2],
  ['a20240316-miguel-4',4,'Música','¿Qué costumbre de la ópera se atribuye al compositor Richard Wagner?',['Silenciar el móvil','Apagar las luces','Ir elegantes','Aplaudir al final'],1,'decision-mas-dificil-miguel-sara-ven-obligados-decir-adios-gran-parte-dinero_2024031665f612219e2a440001267039.html',3,true],
  ['a20250104-blanca-4',4,'Televisión','¿Qué se emitió en directo el día que se inauguró la televisión en España?',['Misa de domingo','Reality show','Película en color','Desfile militar'],0,'arranque-complicado-alex-blanca-superan-mitad-programa-solo-200000-euros_202501046779aae8bc785b0001717c07.html',3,true],
  ['a20121005-alicia-5',5,'Alimentación','¿Cuál de estos productos llegó primero a las cocinas españolas?',['Puré de patatas en copos','Sopa de sobre','Palomitas para microondas'],1,'parejas-atrapa-millon-pierden-oboe-pure-patatas-copos_20121005571e2ba94beb287a2919f628.html',0],
  ['a20240203-carolina-3',3,'Inventos','¿Cuál de estos inventos se desarrolló gracias a tecnología de la NASA?',['Bolígrafo multicolor','Imprenta','Brackets transparentes','Zapatos con cordones'],2,'pero-que-invento-esto-pregunta-que-deja-carolina-martin-450000-euros_2024020365beb1edc3cb300001227cc7.html',1],
  ['a20121011-luisa-6',6,'Pintura','¿Qué objeto lleva el protagonista de El caballero de la mano en el pecho, de El Greco?',['Un libro','Una espada','Una guitarra'],1,'senal-trafico-caballero-mano-pecho-les-atraganta-concursantes-atrapa-millon_20121011571e26f16584a8abb58261a8.html',0,true],
  ['a20260411-emerito-5',5,'Bailes tradicionales','¿Cuál de estos bailes es tradicional de Cantabria?',['Danza del patatús','Twerking furioso','Jota a lo pesao'],2,'juan-emerito-cuerda-floja-cambio-fajos-ultima-hora-jugar_2026041169dab3049e87c91dbff12e04.html',0,true],
  ['a20230201-joaquin-7',7,'Picante','¿Qué ayuda a aliviar el picante de una guindilla?',['Vino','Queso','Jamón'],1,'mejores-momentos/pregunta-mas-picante-guindilla-joaquin-carla-pierden-125000-euros_2023020263daef6bfa7e600001bc12bc.html',0,true],
  ['a20240127-juani-7',7,'Supersticiones','¿Qué se usaba en la Edad Media como amuleto para proteger a los niños?',['Moco verde','Diente de caballo','Coral rojo'],2,'victimas-supersticion-juani-paqui-pierden-todo-dinero_2024012865b58b18b8340700014381b4.html',1],
  ['a20110701-laura-8',8,'Emociones','¿Cuál de estos nombres corresponde a un río de Álava?',['Tristeza','Alegría'],1,'laura-nono-lloran-alegria-175000-conseguidos_20110701571f65214beb287a291b91d6.html',0],
  ['a20240203-carolina-8',8,'Millones','¿Qué costó más millones de dólares: construir el Titanic o rodar la película de 1997?',['El barco','La película de 1997'],1,'carolina-martin-sobreviven-titanic-ganan-50000-euros_2024020365beb936c3cb300001228fdc.html',0],
  ['a20250104-blanca-8',8,'Flamenco','¿Con qué nombre artístico se conocía a una histórica bailaora flamenca?',['La Raviolina','La Macarrona'],1,'viva-flamenco-alex-blanca-ganan-125000-euros-gracias-historica-bailaora_202501046779affe4f1fb700017ee555.html',0]
 ].map(([id,r,t,q,a,c,path,near,editorial=false])=>({id,r,t,q,a,c,s:a3+path,near,editorial}))
);

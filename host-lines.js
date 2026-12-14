'use strict';
// Citas breves literales. No utilizar una cantidad real en una situación distinta.
(()=>{
 const base='https://www.antena3.com/programas/millon/';
 const sources=Object.fromEntries(Object.entries({
  firstConchita:['Conchita y Carmen · 2023','mejores-momentos/quien-manda-primera-discusion-dos-concursantes-edicion-especial_2023011163bf335f8db6350001eeb34c.html'],
  newSeason:['Estreno de temporada · 2024','guino-manel-fuentes-sal-azucar-asi-comienza-nueva-temporada_2024012765b4e2bfb83407000141a02c.html'],
  joseMaite:['Jose y Maite · 2025','vuestro-solo-podeis-perder-dos-nuevas-parejas-dispuestas-llevarse-gordo_20250111678248394f1fb7000185505e.html'],
  agustin:['Agustín y Emilio · 2026','manel-fuentes-flipa-sorprendente-motivo-que-agustin-llama-gata-calva_202602076987afcc2f00a04688fdf3f4.html'],
  mari:['Mari Pili y Bea · 2025','record-insolito-mari-pili-bea-colocan-todo-dinero-respuesta-correcta-antes-que-empiece-correr-tiempo_2025020867a7d1ebe95c0600018b2580.html'],
  incident:['Bea y Kiko · 2026 · fin de tiempo','pequeno-incidente-dinero-bea-kiko-ultimo-segundo-obliga-manel-fuentes-intervenir_202608096a77b4fda5690f04736f403a.html'],
  bea:['Bea y Kiko · 2026 · tercera pregunta','mision-imposible-bea-kiko-quedan-solo-50000-euros-tercera-pregunta_20260221699a2f8f1817b41eb65bebda.html'],
  laura:['Laura e Itziar · 2024','concursantes-mas-breves-historia-laura-itziar-pierden-millon-primera-pregunta_2024030265e3a27fb7621f0001e65035.html'],
  carmen:['Carmen y Rubén · 2025','carmen-ruben-salvan-extremis-participacion-pierden-750000-euros-segunda-pregunta_20250201679e9d6ae95c060001841300.html'],
  ana:['Ana y María · 2025 · final','llevan-25000-euros-maria-consigue-dinero-doctorado-tendra-que-cumplir-esta-promesa-manel-fuentes_202501116782f3bbbc785b00017844c7.html'],
  omar:['Omar y Miriam · 2026','matiz-pregunta-puede-costarles-25000-euros-omar-miriam-tension-ultima-pregunta_2026012469754ee7f21351044da7c32d.html'],
  paula:['Paula y Carla · 2026','fugaz-experiencia-paula-como-frutera-supermercado-estuve-dia-error-pero-aprendi-mucho_202602146990e7081817b41eb6485298.html'],
  joseFive:['Jose y Maite · 2025 · quinta pregunta','presion-puede-jose-maite-tardan-20-segundos-pedirle-manel-fuentes-que-pare-tiempo_202501116782e5ea4f1fb7000185bfaf.html'],
  alicia:['Alicia y Juan · 2023 · final','mejores-momentos/ictoria-alicia-juan-llevan-75000-euros-final-epico_2023012663d1b4b5f0501d00013f6ad4.html'],
  angel:['Ángel y Esperanza · 2025','respuesta-mas-rapida-angel-esperanza-piden-parar-tiempo-9-segundos_20250125679564ff1236b6000166fd12.html'],
  marcos:['Juan y Marcos · 2026 · quinta pregunta','gran-error-juan-marcos-500000-euros-nada-quinta-ronda_2026032869c84ebdbfc2456bae1764a1.html'],
  alexFour:['Álex y Blanca · 2025 · cuarta pregunta','arranque-complicado-alex-blanca-superan-mitad-programa-solo-200000-euros_202501046779aae8bc785b0001717c07.html'],
  alexFinal:['Álex y Blanca · 2025 · final','viva-flamenco-alex-blanca-ganan-125000-euros-gracias-historica-bailaora_202501046779affe4f1fb700017ee555.html'],
  titanicSos:['Juan y Emérito · 2026 · final','comentario-manel-fuentes-determina-juan-emerito-ganan-25000-euros-sabian-antes-escucharlo_2026041169dab6a69e87c91dbff13078.html'],
  mariSeven:['Mari Pili y Bea · 2025 · séptima pregunta','muy-friki-senor-anillos-pero-desconocia-este-dato-mari-pili-bea-pierden-todo-dinero_2025020867a7d338797cbb0001454384.html']
 }).map(([id,[title,path]])=>[id,{title,url:base+path}]));
 const titles={welcome:'Bienvenida y primera elección',choose:'Elegir tema',fourth:'Última con cuatro opciones',middle:'Con tres opciones',listen:'Antes de leer el enunciado',stackCare:'Al colocar muchos fajos en una trampilla',questionReminder:'Recordatorio durante la final del Titanic y el SOS',fiveSeconds:'Cuando quedan cinco segundos',first:'Cuando se agota el tiempo',earlyLock:'Al cerrar antes de tiempo',endPair:'Antes de abrir la trampilla',finalPair:'Antes del desenlace final',survive:'Al salvar dinero',lose:'Al perder la partida',win:'Al ganar la final',archiveOnly:'Otros momentos de emisión (solo en el archivo)'};
 const raw={
  welcome:[
   ['Vuestros dos primeros temas a elegir son estos.','firstConchita','0:21–0:27'],
   ['Ese millón ya es vuestro.','joseMaite','cita del artículo'],
   ['La primera parte es muy sencilla, hay dos temas y tenéis que elegir uno.','paula','0:00–0:05']
  ],
  choose:[['Hay que elegir un tema de estos dos.','agustin','0:06–0:11']],
  fourth:[['Cuarta pregunta. Última para vosotros con cuatro opciones.','agustin','0:00–0:06']],
  middle:[['Tenemos tres opciones de respuesta.','angel','0:24–0:27']],
  listen:[
   ['La pregunta es esta.','mari','0:18–0:22'],
   ['Vamos a la pregunta.','joseFive','0:07–0:10']
  ],
  stackCare:[['Colocadlos bien.','incident','cita del artículo · recordatorio tras el incidente de los fajos']],
  questionReminder:[['La pregunta es qué sucedió más tarde.','titanicSos','cita del artículo · durante la apuesta']],
  fiveSeconds:[['Cinco segundos.','ana','0:20']],
  first:[
   ['¡Tiempo!','incident','cita del artículo'],
   ['Ya no hay movimientos.','bea','0:50–0:52'],
  ],
  earlyLock:[
   ['Ya no hay movimientos.','bea','0:50–0:52'],
  ],
  endPair:[
   ['¿Resolvemos?','bea','1:02–1:04'],
   ['Resolvemos.','carmen','1:32–1:35'],
   ['Resolvemos.','mariSeven','1:47–1:48'],
   ['Por favor, resolvemos.','alicia','2:07–2:09'],
   ['Vamos a resolver.','angel','2:54–3:01']
  ],
  finalPair:[
   ['Mucha suerte.','ana','2:38–2:40'],
   ['Y la respuesta correcta…','ana','2:41–2:44'],
  ],
  survive:[
   ['¡Recuperamos 250.000 euros!','carmen','2:15–2:19',10],
   ['Recogemos el dinero.','alexFour','2:35–2:41']
  ],
  lose:[
   ['Lo habéis hecho muy bien.','marcos','3:52–3:58'],
   ['Ha sido un placer.','marcos','4:08'],
   ['Que vaya muy bien.','marcos','4:33'],
   ['Nos vemos pronto.','marcos','4:36']
  ],
  win:[['El dinero es vuestro.','alexFinal','1:59–2:09']],
  archiveOnly:[
   ['Bienvenidos a Atrapa un millón, el único programa donde todos los concursantes son millonarios, por lo menos al principio.','newSeason','0:19–0:28'],
   ['¿Habéis dudado al final?','laura','1:24–1:26'],
   ['Es muy importante leer la pregunta.','omar','cita del artículo'],
   ['¡Quiero ver ese doctorado!','ana','cita del artículo']
  ]
 };
 const byMoment=Object.fromEntries(Object.entries(raw).map(([k,rows])=>[k,rows.map(([quote,source,at,units])=>({quote,source,at,units}))]));
 window.HOST_ARCHIVE=Object.freeze({sources,titles,byMoment});
})();

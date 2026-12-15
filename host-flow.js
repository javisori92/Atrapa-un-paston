'use strict';
// Cifras y acciones de esta partida, no citas atribuidas al presentador de TV.
window.HOST_FLOW=(()=>{
 const recent=new Map(), bags=new Map();
 function variant(moment,lines,random=Math.random){
  let queue=bags.get(moment);
  if(!queue?.length){
   queue=lines.map((_,i)=>i);
   for(let i=queue.length-1;i>0;i--){const j=Math.floor(random()*(i+1));[queue[i],queue[j]]=[queue[j],queue[i]];}
   if(queue.length>1&&queue[0]===recent.get(moment)) [queue[0],queue[1]]=[queue[1],queue[0]];
   bags.set(moment,queue);
  }
  const i=queue.shift();recent.set(moment,i);return lines[i];
 }
 function revealOptions(){
  return variant('revealOptions',[
   'Vamos a comprobar las opciones de respuesta.',
   'Vamos a ver qué respuestas tenemos.',
   'Vamos a ver cuáles son las respuestas posibles.',
   'Veamos las respuestas.'
  ]);
 }
 function questionIntro(answerCount){
  const count=({2:'dos',3:'tres',4:'cuatro'})[answerCount];
  return variant('questionIntro',[
   'Y la pregunta es esta. ¿Estáis preparados?',
   '¿Estáis preparados? Vamos a conocer la pregunta.',
   'Una de estas '+count+' respuestas es la correcta. Vamos con la pregunta.'
  ]);
 }
 function intro(r){
  const turn=['Primera pregunta.', 'Segunda pregunta.', 'Tercera pregunta.', 'Cuarta pregunta.', 'Quinta pregunta.', 'Sexta pregunta.', 'Séptima pregunta.', 'Octava y última pregunta.'][r-1];
  const rule=r===5?' A partir de ahora, tres opciones.':r===7?' Si acertáis esta, estáis en la final.':r===8?' Dos opciones. Todo o nada.':'';
  return turn+rule;
 }
 function resolveCue(){
  return variant('resolveCue',['Resolvemos.','Vamos a ver qué opción es la correcta.','Vamos a salir de dudas.','A ver qué pasa.']);
 }
 function closed({r,alloc,answers,missed,moved,early},cash,quote){
  const bets=answers.flatMap((answer,i)=>alloc[i]>0?[{name:answer.text,units:alloc[i]}]:[]);
  const list=bets.map(({name,units})=>cash(units)+' en «'+name+'»');
  const join=list.length<2?list[0]:list.slice(0,-1).join(', ')+' y '+list.at(-1);
  const stake=bets.length===0?'No habéis apostado en ninguna opción.':
   r===8&&!missed?'Os lo jugáis todo: '+join+'.':
   'Habéis apostado '+join+'.';
  const swap=moved&&!early&&bets.length>0?'Habéis cambiado la apuesta al final.':'';
  const unplaced=missed?cash(missed)+' se han quedado sin apostar.':'';
  return [quote,swap,stake,unplaced,resolveCue()].filter(Boolean).join(' ');
 }
 // Hechos verificados en los cortes oficiales asociados al enunciado.
 // Se usan solo tras mostrar la respuesta; las demás preguntas no se rellenan.
 const why={
  'em-41ef767a98581bb5':['Aspirador eléctrico','El aspirador eléctrico ya se usaba en los años veinte, antes de que llegara la nevera con congelador.'],
  'em-cc9b7a0ae51aa3be':['Por favor, por favor','Es una expresión de cortesía china; no procede del sonido de las copas.'],
  'em-261474ed71505455':['El hundimiento del Titanic','La señal SOS se adoptó en 1906. El Titanic se hundió en 1912.']
 };
 function explanation(question,correct){
  if(!question||!Object.hasOwn(why,question.id))return '';
  const [answer,text]=why[question.id];
  return correct===answer?text:'';
 }
 function fallen(n,cash){
  return n>0?variant('fallen',['Se van '+cash(n)+'.',cash(n)+' perdidos.']):'';
 }
 function outcome({r,initial,keep,announced},cash,quote=''){
  const lost=initial-keep,unspoken=lost-announced;
  if(!keep)return [unspoken>0?'Se pierden '+cash(unspoken)+'.':'','No queda dinero. Aquí termina la partida.',quote].filter(Boolean).join(' ');
  if(r===8)return [unspoken>0?'Se van '+cash(unspoken)+'.':'','¡Os lleváis '+cash(keep)+'!',quote].filter(Boolean).join(' ');
  const reaction=lost===0?variant('intact',['¡Todo intacto!','No perdéis ni un fajo.']):keep===1?'Os queda un fajo.':lost>=keep*2?'Vaya golpe, pero seguís en juego.':'';
  const keepLine=keep===1?'Seguís con '+cash(keep)+'.':variant('carry',['Seguís en juego con '+cash(keep)+'.','Pasáis a la siguiente pregunta con '+cash(keep)+'.']);
  return [unspoken>0?'Se van '+cash(unspoken)+'.':'',reaction,keepLine,quote].filter(Boolean).join(' ');
 }
 return {intro,revealOptions,questionIntro,closed,fallen,outcome,explanation};
})();

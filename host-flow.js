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
   'Y la pregunta es esta.',
   'Vamos a conocer la pregunta.',
   'Veamos la pregunta que tiene una de estas '+count+' respuestas.'
  ]);
 }
 function intro(r){
  const turn=['Primera pregunta.', 'Segunda pregunta.', 'Tercera pregunta.', 'Cuarta pregunta.', 'Quinta pregunta.', 'Sexta pregunta.', 'Séptima pregunta.', 'Octava y última pregunta.'][r-1];
  const rule=r===5?' A partir de ahora, tres opciones.':r===8?' Dos opciones. Todo o nada.':'';
  return turn+rule;
 }
 function closed({r,alloc,missed,moved,early},cash,quote){
  const occupied=alloc.filter(n=>n>0).length,placed=alloc.reduce((a,b)=>a+b,0);
  let line='';
  if(missed)line=cash(missed)+' se han quedado sin apostar.';
  if(!occupied)return [quote,line].filter(Boolean).join(' ');
  let strategy='';
  if(r===8&&!missed)strategy=variant('finalBet',[cash(placed)+' a una sola respuesta.','Os lo jugáis todo: '+cash(placed)+'.']);
  else if(occupied===1&&!missed)strategy=variant('allIn',['Todo a una respuesta: '+cash(placed)+'.','Os habéis jugado los '+cash(placed)+' a una sola opción.']);
  else if(occupied>1)strategy=variant('split',['Habéis repartido el dinero entre '+(occupied===2?'dos':'tres')+' respuestas.','La apuesta queda repartida en '+(occupied===2?'dos':'tres')+' trampillas.']);
  else strategy=cash(placed)+' en una sola respuesta.';
  // Never infer hesitancy from a static split; comment on an observed move instead.
  if(moved&&!early&&occupied>1&&!missed)strategy='Habéis movido dinero al final. '+strategy;
  return [quote,line,strategy].filter(Boolean).join(' ');
 }
 function during({alloc,reserve,moved},cash){
  const occupied=alloc.filter(n=>n>0);
  if(!occupied.length&&reserve)return 'Quedan por colocar '+cash(reserve)+'.';
  if(moved&&occupied.length>1)return 'Habéis cambiado el reparto.';
  if(occupied.length>1)return variant('liveSplit',['Repartís el dinero.','Tenéis dinero en varias respuestas.']);
  return '';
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
 return {intro,revealOptions,questionIntro,closed,during,fallen,outcome};
})();

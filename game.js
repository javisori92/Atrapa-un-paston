'use strict';
const $=s=>document.querySelector(s), root=$('#app');
const key='atrapa-millon-javi-v1';
let db={profiles:[],current:'',custom:[],records:[],rotation:{},voice:false}, storageOK=true, S=null, ticker=0, selected=null, selectedUnit=null, voiceToken=0;
try {db={...db,...JSON.parse(localStorage.getItem(key)||'{}')};} catch {storageOK=false;}
function save(){try{localStorage.setItem(key,JSON.stringify(db));}catch{storageOK=false;}}
const id=()=>globalThis.crypto?.randomUUID?.()||Date.now().toString(36)+Math.random().toString(36).slice(2);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const money=n=>new Intl.NumberFormat('es-ES',{style:'currency',currency:'EUR',maximumFractionDigits:0,useGrouping:'always'}).format(n*25000);
const count=r=>r<=4?4:r<=7?3:2;
const rotation=window.QUESTION_ROTATION, hostFlow=window.HOST_FLOW;
const bank=()=>rotation.unique([...window.TV,...db.custom].filter(q=>Number.isInteger(q.r)&&q.r>=1&&q.r<=8&&
 rotation.canonical(q.t)&&Array.isArray(q.a)&&q.a.length===count(q.r)&&Number.isInteger(q.c)&&q.c>=0&&q.c<q.a.length));
const roundKey=(player,round)=>JSON.stringify([player,round]);
function saveUsedQuestion(round){
 const k=roundKey(round.rotationPlayer,round.round);
 db.rotation={...db.rotation,[k]:rotation.played(round.topicDraw,round.q.id)};
 save();
}
const shuffle=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const profile=()=>db.profiles.find(p=>p.id===db.current);
// Catálogo compartido con la ficha de fuentes. No se fabrican variantes de las citas.
const hostQueues=new Map(),lastByMoment=new Map();
let lastHostQuote='';
function hostLine(k,allowContextual=true){
 const eligible=(window.HOST_ARCHIVE.byMoment[k]??[]).filter(x=>(x.units==null||(allowContextual&&x.units===S?.total)));
 const bank=[...new Set(eligible.map(x=>x.quote))];
 if(!bank.length)return '';
 const key=JSON.stringify([k,...bank]);
 let queue=hostQueues.get(key);
 if(!queue?.length){queue=shuffle(bank);hostQueues.set(key,queue);}
 let next=queue.findIndex(q=>q!==lastByMoment.get(k)&&q!==lastHostQuote);
 if(next<0)next=queue.findIndex(q=>q!==lastByMoment.get(k));
 const [line]=queue.splice(Math.max(0,next),1);
 lastByMoment.set(k,line);lastHostQuote=line;
 return line;
}
function hush(){voiceToken++;if('speechSynthesis' in window) speechSynthesis.cancel();}
function speak(t,done=()=>{},started=()=>{}){
  hush();const token=voiceToken;
  if(!db.voice||!('speechSynthesis' in window)){done();return;}
  let timeout;function finish(){if(token!==voiceToken)return;voiceToken++;clearTimeout(timeout);done();}
  try{const u=new SpeechSynthesisUtterance(t);u.lang='es-ES';const voices=speechSynthesis.getVoices();u.voice=voices.find(v=>v.lang.toLowerCase()==='es-es')||voices.find(v=>v.lang.startsWith('es'))||null;u.onstart=started;u.onend=finish;u.onerror=finish;timeout=setTimeout(finish,Math.min(19000,4500+t.length*100));speechSynthesis.speak(u);}catch{finish();}
}
let advanceDialogue=null;
function closeDialogue(){
 advanceDialogue=null;
 const card=$('#host-dialog .dialog-card');
 if(card){card.classList.remove('speaking','timed-notice');card.removeAttribute('tabindex');card.disabled=true;card.replaceChildren();}
 const live=$('#host-dialog-live');if(live)live.textContent='';
}
function dialogue(text,onAdvance=()=>{},required=true,visualOnly=false){
 closeDialogue();
 const card=$('#host-dialog .dialog-card');
 if(!card||!text){onAdvance();return;}
 const tag=document.createElement('span'), words=document.createElement('span'), cue=document.createElement('span');
 tag.className='dialog-label';tag.textContent='Presentador';
 words.className='dialog-words';words.textContent=text;
 cue.className=required?'dialog-next dialog-next--advance':'dialog-next';cue.textContent=required?'▸':'✕';cue.setAttribute('aria-hidden','true');
 if(visualOnly)card.replaceChildren(words,cue);else card.replaceChildren(tag,words,cue);
 card.setAttribute('aria-label',(required?'Continuar: ':'Cerrar aviso: ')+text);
 card.disabled=false;card.classList.add('speaking');
 const live=$('#host-dialog-live');if(live&&!visualOnly)live.textContent=text;
 advanceDialogue=()=>{hush();closeDialogue();onAdvance();};
 if(!visualOnly)speak(text);
}
$('#host-dialog .dialog-card')?.addEventListener('click',()=>advanceDialogue?.());
function voiceButton(){const b=$('#voice');b.textContent='Locución: '+(db.voice?'sí':'no');b.setAttribute('aria-pressed',String(db.voice));}
function home(){clearInterval(ticker);S?.skipSpeech?.();cleanupDrag();hush();closeDialogue();S=null;selected=null;selectedUnit=null;root.replaceChildren($('#home').content.cloneNode(true));const sel=$('#profile');sel.innerHTML=db.profiles.length?db.profiles.map(p=>'<option value="'+esc(p.id)+'">'+esc(p.name)+'</option>').join(''):'<option value="">Crea un perfil para jugar</option>';if(profile())sel.value=db.current;
if(!storageOK)root.insertAdjacentHTML('beforeend','<p class="feedback">El navegador no permite guardar los datos de esta sesión.</p>');}
function profiles(){root.innerHTML='<section class="sheet"><p class="eyebrow">JUGADORES</p><h2>Perfiles</h2><p class="muted">Tus récords se guardan en este navegador.</p><form id="new-profile"><label>Nombre <input name="name" required maxlength="32" autocomplete="off"></label><label>Color del perfil <input name="color" type="color" value="#ffda82"></label><div><button class="gold">Crear perfil</button> <button type="button" class="quiet" data-act="home">Volver</button></div><p class="feedback" aria-live="polite"></p></form><ul>'+db.profiles.map(p=>'<li>'+esc(p.name)+'</li>').join('')+'</ul></section>';}
function records(){root.innerHTML='<section class="sheet"><p class="eyebrow">CLASIFICACIÓN LOCAL</p><h2>Récords por jugador</h2>'+(!db.profiles.length?'<p>Crea un perfil para registrar tus partidas.</p>':db.profiles.map(p=>{const rows=db.records.filter(r=>r.p===p.id);const best=Math.max(0,...rows.map(r=>r.cash)),round=Math.max(0,...rows.map(r=>r.round));return {p,rows,best,round};}).sort((a,b)=>b.best-a.best||b.round-a.round).map(({p,rows,best,round})=>'<div class="record"><b style="color:'+(/^#[\da-f]{6}$/i.test(p.color)?p.color:'#ffda82')+'">'+esc(p.name)+'</b><p>Mejor premio: '+money(best)+' · Pregunta más alta: '+(round||'—')+' · Partidas: '+rows.length+' · Victorias: '+rows.filter(r=>r.cash>0).length+'</p></div>').join(''))+'<p><button class="quiet" data-act="home">Volver</button></p></section>';}
function editor(editId){const q=db.custom.find(q=>q.id===editId);root.innerHTML='<section class="sheet"><p class="eyebrow">BANCO LOCAL</p><h2>Temas y preguntas</h2><p class="muted">Tus preguntas pueden salir junto a las de emisión en las mismas rondas. No modifican el banco oficial.</p><form id="edit" data-id="'+esc(q?.id||'')+'"><label>Ronda <select name="round">'+Array.from({length:8},(_,i)=>'<option '+(q?.r===i+1?'selected':'')+'>'+(i+1)+'</option>').join('')+'</select></label><label>Tema <input name="topic" list="topics" maxlength="60" required value="'+esc(q?.t)+'"></label><datalist id="topics">'+[...new Set(bank().map(q=>q.t))].map(t=>'<option value="'+esc(t)+'"></option>').join('')+'</datalist><label>Pregunta <input name="question" maxlength="220" required value="'+esc(q?.q)+'"></label><div id="options" class="grid"></div><label>Respuesta correcta <select name="correct"></select></label><div><button class="gold">Guardar pregunta</button> <button type="button" class="quiet" data-act="home">Volver</button></div><p class="feedback" aria-live="polite"></p></form><h3>Mis preguntas</h3>'+(!db.custom.length?'<p>Aún no has añadido preguntas.</p>':'<ul>'+db.custom.map(q=>'<li>Ronda '+q.r+' · '+esc(q.t)+': '+esc(q.q)+' <button class="quiet" data-act="edit" data-id="'+esc(q.id)+'">Editar</button></li>').join('')+'</ul>')+sourcePanel()+'</section>';options(q?.a,q?.c);}
function sourcePanel(){
 return '<details><summary>Fuentes de emisión ('+window.TV.length+')</summary>'+
  Array.from({length:8},(_,i)=>{
   const list=window.TV.filter(q=>q.r===i+1);
   return '<h3>Ronda '+(i+1)+' · '+list.length+'</h3><ul>'+list.map(q=>'<li>'+esc(q.t)+(q.editorial?' <small>(tema asignado)</small>':'')+
    ' · <a target="_blank" rel="noopener" href="'+esc(q.s)+'">Ver fuente</a></li>').join('')+'</ul>';
  }).join('')+'</details>';
}
function options(a=[],c=0){const f=$('#edit'),n=count(+f.elements.round.value);$('#options').innerHTML=Array.from({length:n},(_,i)=>'<label>Opción '+String.fromCharCode(65+i)+' <input name="a'+i+'" maxlength="100" required value="'+esc(a[i])+'"></label>').join('');f.elements.correct.innerHTML=Array.from({length:n},(_,i)=>'<option value="'+i+'" '+(i===c?'selected':'')+'>'+String.fromCharCode(65+i)+'</option>').join('');}
function shell(content,live=false){
 const active=S.state==='bet',closed=S.state==='reveal'||S.state==='shown';
 const recent=closed&&Date.now()-(S.closedAt??0)<950;
 const resultReady=S.state==='shown',nextRound=resultReady&&S.total>0&&S.round<8;
 const hudAction=active?'<button class="gold" data-act="lock">Cerrar apuesta</button>':resultReady?
  '<button class="gold" data-act="next" '+(S.canContinue&&!canCollect()?'':'disabled')+'>'+(nextRound?'Siguiente ronda':'Ver resultado')+'</button>':'';
 const status='<div class="hud hud-play"><div class="hud-slot hud-time"><span id="clock" role="timer" class="tv-clock '+(active?'ticking':recent?'clock-close':'clock-hidden')+'">'+(closed?'00':'—')+'</span></div><div class="hud-status"><div><small>Pregunta</small><strong>'+S.round+' / 8</strong></div><div><small>En juego</small><strong>'+money(S.total)+'</strong></div></div><div class="hud-slot hud-action">'+hudAction+'</div></div>';
 root.innerHTML='<section class="stage'+(live?' game-view':'')+'">'+status+'<progress id="progress" max="60" value="60" aria-label="Tiempo restante"></progress>'+content+'</section>';
}
function stageCash(){
 return '<div class="desk standby" aria-hidden="true"><div class="standby-cash">'+bundles(S.total,0,[],false,true)+'</div><span class="desk-edge"></span></div>';
}
function themeStage(chosen=null){
 const label=q=>' style="--label-size:'+(q.t.length>33?2.45:q.t.length>22?3.2:4.35)+'cqi"';
 const row=chosen?'<span class="theme-picked"'+label(chosen)+'>'+esc(chosen.t)+'</span>':S.choices.map((q,i)=>'<button type="button" class="theme-awaiting" aria-hidden="true" data-act="topic" data-i="'+i+'"'+label(q)+' disabled>'+esc(q.t)+'</button>').join('');
 shell('<div class="studio theme-studio"><section class="video-wall theme-wall broadcast-topics" data-picked="'+(chosen?'true':'false')+'"><h2 class="sr-only">'+(chosen?'Tema elegido':'Elige un tema')+'</h2><div class="wall-answers theme-options">'+row+'</div></section>'+stageCash()+'</div>',true);
}
function scoreMonitor(round,finished=false){
 const rounds=Array.from({length:8},(_,i)=>{
  const n=i+1,done=n<round.round||(finished&&n===round.round&&round.total>0);
  const state=done?'done':n===round.round?'current':'pending';
  const label=done?'<span class="sr-only">Pregunta '+n+' superada</span><img class="progress-fajo" src="round-fajo.svg" alt="" aria-hidden="true">':'<span>'+n+'</span>';
  return '<li class="progress-tile '+state+'"'+(n===round.round?' aria-current="step"':'')+'>'+label+'</li>';
 }).join('');
 const heading=finished?'Llegaste a la ronda '+round.round+' de 8':'Pregunta '+round.round+' de 8';
 return '<section class="video-wall theme-wall broadcast-topics round-scoreboard" aria-label="'+(finished?'Marcador final':'Marcador de avance')+'">'+
  '<div class="round-score-face"'+(finished?'':' role="status"')+'><h2 class="sr-only">'+heading+'</h2>'+
  '<ol class="round-score-steps" aria-label="Preguntas">'+rounds+'</ol>'+
  '<p class="round-score-cash"><span class="sr-only">'+(finished?'Premio final: ':'Dinero en juego: ')+'</span>'+money(round.total)+'</p></div></section>';
}
function roundScoreboard(round){
 shell('<div class="studio theme-studio">'+scoreMonitor(round)+stageCash()+'</div>',true);
}
async function resizeStage(round,from,to){
 const stage=$('.game-view'),table=stage?.querySelector('.question-studio .desk'),grid=table?.querySelector('.traps'),retiring=grid?.lastElementChild;
 if(from<=to||!retiring||!retiring.animate||window.matchMedia('(prefers-reduced-motion: reduce)').matches){choose();return;}
 round.state='transition';
 hush();closeDialogue();clearInterval(ticker);
 stage.classList.add('phase-on-table');
 const seats=[...grid.children], survivors=seats.slice(0,to);
 const before=survivors.map(e=>e.getBoundingClientRect()),gridStyle=getComputedStyle(grid);
 const width=before[0].width, gridHeight=grid.getBoundingClientRect().height, tableRect=table.getBoundingClientRect();
 const trackCount=gridStyle.gridTemplateColumns.trim().split(/\s+/).length;
 table.style.height=tableRect.height+'px';grid.style.minHeight=gridHeight+'px';
 const next=stage.querySelector('[data-act=next]');if(next)next.disabled=true;
 retiring.classList.add('retiring');
 const alive=()=>S===round&&round.state==='transition'&&grid.isConnected;
 await sleep(halfWait(650));if(!alive())return;
 retiring.remove();
 grid.style.gridTemplateColumns='repeat('+Math.min(trackCount,to)+','+width+'px)';
 grid.style.justifyContent='center';grid.style.alignContent='start';
 survivors.forEach((seat,i)=>{
  seat.style.width=width+'px';seat.style.height=before[i].height+'px';
  if(trackCount===2&&to===3&&i===2){seat.style.gridColumn='1 / -1';seat.style.justifySelf='center';}
  else seat.style.gridColumn='auto';
 });
 const flights=survivors.map((seat,i)=>{
  const finish=seat.getBoundingClientRect(),start=before[i];
  return seat.animate([
   {transform:'translate('+(start.left-finish.left)+'px,'+(start.top-finish.top)+'px)'},
   {transform:'translate(0,0)'}
  ],{duration:halfWait(480),easing:'cubic-bezier(.22,.74,.24,1)'}).finished.catch(()=>{});
 });
 await Promise.race([Promise.all(flights),sleep(halfWait(620))]);if(!alive())return;
 await sleep(halfWait(160));if(alive())choose();
}
function choose(){
 root.scrollTop=0;selected=null;selectedUnit=null;S.state='round-score';S.themeReady=false;
 const incoming=S,roundNo=S.round;
 roundScoreboard(incoming);
 dialogue(roundNo===1?'¡Bienvenidos a Atrapa un pastón! ¿Hasta dónde seréis capaces de llegar?':'Continuar',()=>{
  if(S===incoming&&S.state==='round-score'&&S.round===roundNo)showRoundTopics();
 },true,roundNo!==1);
}
function showRoundTopics(){
 S.state='choose';
 S.rotationPlayer=db.current;
 const k=roundKey(S.rotationPlayer,S.round);
 const next=rotation.draw(bank().filter(q=>q.r===S.round),db.rotation?.[k],shuffle);
 S.choices=next.choices;S.topicDraw=next;
 const roundNumber=S.round;
 const quote=roundNumber===4?hostLine('fourth'):'';
 const intro=roundNumber===1?'Este millón ya es vuestro.':quote||hostFlow.intro(roundNumber);
 themeStage();
 const round=S;
 dialogue(intro+' Vamos a ver cuáles son los temas.',()=>revealTopics(round));
}
const reducedMotion=()=>window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const TOPIC_GAP_MS=1000, TOPIC_ENTER_MS=370;
async function revealTopics(round){
 const still=()=>S===round&&round.state==='choose';
 if(!still())return;
 const buttons=[...root.querySelectorAll('[data-act=topic]')];
 const reduce=reducedMotion();
 for(let i=0;i<buttons.length;i++){
  if(i)await sleep(TOPIC_GAP_MS);
  if(!still()||!buttons[i].isConnected)return;
  buttons[i].classList.remove('theme-awaiting');
  buttons[i].classList.add('theme-revealed');
  buttons[i].removeAttribute('aria-hidden');
 }
 if(!reduce)await sleep(TOPIC_ENTER_MS);
 if(!still())return;
 round.themeReady=true;
 buttons.forEach(b=>b.disabled=false);
 dialogue('Escoge un tema.',()=>{},false);
}
const halfWait=ms=>Math.round(ms/2);
const ANSWER_OLD_MS=520; // Mantiene las pausas de inicio a inicio.
const ANSWER_OUT_MS=300,ANSWER_IN_MS=420; // Coinciden con studio.css.
function sceneWait(ms,protectedMs=0){
 const previous=Math.round(ms*2/3);
 return protectedMs+halfWait(Math.max(0,previous-protectedMs));
}
const optionScenes={
 early:{first:3000,between:4400,last:1800},
 middle:{first:5200,between:5000,last:2100},
 final:{first:4100,between:5800,last:2400}
};
const canBet=()=>S?.state==='bet'||(S?.state==='reading'&&S.showPrompt);
function openQuestion(i){
 if(S?.state!=='choose'||!S.themeReady||!S.choices[i])return;
 root.scrollTop=0;
 const round=S;round.q=S.choices[i];round.state='topic-intro';
 themeStage(round.q);
 const lead=round.round===1?'Primera pregunta. ':'';
 dialogue(lead+hostFlow.revealOptions(),()=>{
  if(S!==round||round.state!=='topic-intro')return;
  round.answers=shuffle(round.q.a.map((text,i)=>({text,correct:i===round.q.c,original:i})));
  round.alloc=round.answers.map(()=>0);round.reserve=round.total;round.placements={};round.padRatios={};round.focusDoors=null;
  round.fajos={[-1]:round.carry??Array.from({length:round.total},(_,k)=>k),...Object.fromEntries(round.alloc.map((_,k)=>[k,[]]))};
  round.doors=null;round.landing=null;round.lastRedistribution=null;round.feedback='';round.qty=1;round.closedAt=null;round.end=null;
  showOptions(round);
 });
}
async function showOptions(round){
 round.state='options';round.visibleOptions=0;round.showPrompt=false;
 paintQuestion();
 const timing=optionScenes[round.round===8?'final':round.round>=5?'middle':'early'];
 const still=()=>S===round&&round.state==='options';
 const reduce=reducedMotion();
 const duration=reduce?0:ANSWER_OUT_MS+ANSWER_IN_MS;
 await sleep(sceneWait(timing.first));
 for(let i=0;i<round.answers.length;i++){
  if(!still()||!await turnAnswer(round,i,still,reduce))return;
  const wait=sceneWait(i===round.answers.length-1?timing.last:timing.between,ANSWER_OLD_MS);
  await sleep(Math.max(0,wait-duration));
 }
 if(!still())return;
 const stillShowingOptions=()=>S===round&&round.state==='options';
 const prepare=()=>{
  if(!stillShowingOptions())return;
  dialogue(hostFlow.questionIntro(round.answers.length),()=>{
   if(stillShowingOptions())readQuestion(round);
  });
 };
 if(round.round===1)dialogue('Dejad siempre una trampilla vacía.',prepare);
 else prepare();
}
async function turnAnswer(round,i,still,reduce){
 const find=()=>$('.tray[data-drop="'+i+'"] .answer');
 const panel=find();
 if(!panel)return false;
 if(!reduce){panel.classList.add('answer-turn-out');await sleep(ANSWER_OUT_MS);}
 if(!still())return false;
 // Re-query in case device rotation rebuilt the stage during the flip.
 const target=find();
 if(!target)return false;
 round.visibleOptions=i+1;
 const text=target.lastElementChild;
 text.textContent=round.answers[i].text;text.removeAttribute('aria-hidden');
 target.classList.remove('answer-covered','answer-turn-out');
 if(!reduce){
  target.classList.add('answer-flip');await sleep(ANSWER_IN_MS);
  if(!still())return false;
  target.classList.remove('answer-flip');
 }
 return still();
}
const questionSegmenter=typeof Intl.Segmenter==='function'?new Intl.Segmenter('es',{granularity:'grapheme'}):null;
function questionHeading(round){
 if(round.state==='options')return '<h2 class="question"></h2>';
 if(!round.questionLetters)return '<h2 class="question">'+esc(round.q.q)+'</h2>';
 // All graphemes occupy their final line from the start; only visibility changes.
 return '<h2 class="question" aria-label="'+esc(round.q.q)+'"><span aria-hidden="true">'+
  round.questionLetters.map((letter,i)=>'<span class="question-glyph'+(i<round.questionTyped?'':' question-ink-wait')+'">'+esc(letter)+'</span>').join('')+
  '</span></h2>';
}
function questionTypingTimeline(letters){
 // Un tecleo irregular, con pequeñas pausas entre ideas, no una velocidad fija.
 const cadence=[33,46,30,39,28,44,35,48,31,42,37];
 let elapsed=55;
 const moments=letters.map((letter,i)=>{
  const previous=letters[i-1]??'';
  const base=/\s/u.test(letter)?24:cadence[(i+(i>>2))%cadence.length];
  const pause=/[,;:]/u.test(previous)?115:/[.!?…]/u.test(previous)?165:0;
  elapsed+=base+pause;
  return elapsed;
 });
 // Las preguntas largas tampoco deben frenar demasiado el ritmo del juego.
 const scale=Math.min(1,4200/elapsed);
 return moments.map(ms=>ms*scale);
}
function typeQuestion(round){
 const full=round.questionLetters.length;
 if(!full||round.questionTyped===full)return;
 const timeline=questionTypingTimeline(round.questionLetters);
 const start=performance.now();
 function frame(now){
  if(S!==round||round.state!=='reading')return;
  let count=round.questionTyped;
  while(count<full&&now-start>=timeline[count])count++;
  if(count>round.questionTyped){
   const glyphs=$('.question')?.querySelectorAll('.question-glyph');
   for(let i=round.questionTyped;i<count;i++)glyphs?.[i]?.classList.remove('question-ink-wait');
   round.questionTyped=count;
  }
  if(round.questionTyped<full)requestAnimationFrame(frame);
  else startClock();
 }
 requestAnimationFrame(frame);
}
function readQuestion(round){
 round.state='reading';round.showPrompt=true;
 saveUsedQuestion(round);
 const q=round.q.q;
 round.questionLetters=questionSegmenter?Array.from(questionSegmenter.segment(q),x=>x.segment):Array.from(q.normalize('NFC'));
 round.questionTyped=window.matchMedia('(prefers-reduced-motion: reduce)').matches?round.questionLetters.length:0;
 paintQuestion();
 if(db.voice)speak(q);
 if(round.questionTyped===round.questionLetters.length)startClock();
 else typeQuestion(round);
}
function startClock(){
 if(S?.state!=='reading'||!S.showPrompt||S.questionTyped!==S.questionLetters.length)return;
 // La locución de la pregunta puede acabar por sí sola; no condiciona el reloj.
 closeDialogue();S.state='bet';S.end=Date.now()+60000;syncOrientation();
 const stage=$('.stage'),clock=$('#clock');
 stage.classList.remove('opening-options');stage.classList.add('bet-lit');
 clock.classList.remove('clock-hidden');clock.classList.add('ticking');
 $('.hud-action').innerHTML='<button class="gold" data-act="lock">Cerrar apuesta</button>';
 setTvClock(60000);$('#progress').value=60;updateClock();ticker=setInterval(updateClock,100);
}
function setTvClock(left){
 const out=$('#clock'),seconds=Math.ceil(left/1000);
 if(!out)return;
 const t=String(seconds).padStart(2,'0');
 if(out.textContent!==t){out.textContent=t;out.setAttribute('aria-label','Tiempo restante: '+seconds+' segundos');}
}
function updateClock(){if(S?.state!=='bet'||S.rotatedAt!==undefined)return;const left=Math.max(0,S.end-(S.rotatedAt??Date.now()));setTvClock(left);$('#progress').value=left/1000;$('.stage').classList.toggle('last-seconds',left>0&&left<=10000);
 if(left===0)resolve();
}

function canCollect(){return S?.state==='shown'&&S.canContinue&&S.round<8&&S.total>0&&S.reserve<S.total;}
function stashWinnings(from,unit=null,all=false){
 if(!canCollect()||S.doors[from]!=='saved'||!S.alloc[from])return;
 const origin=S.fajos[from],free=origin.filter(id=>!inHand(id));
 if(!free.length||(unit!==null&&!free.includes(unit)))return;
 const taking=all?free:unit===null?free.slice(-1):[unit],n=taking.length;
 S.fajos[from]=origin.filter(id=>!taking.includes(id));S.fajos[-1]=S.fajos[-1].concat(taking);
 placeBills(S,-1,taking);S.alloc[from]-=n;S.reserve+=n;S.landing={to:-1,n};selected=null;selectedUnit=null;
 paintQuestion();
 ($('#collect-cash')||$('[data-act=next]'))?.focus({preventScroll:true});
}
function paintQuestion(){
 const collecting=canCollect(),transfer=S.state==='shown'&&S.total>0&&S.round<8;
 const active=canBet(),results=S.state==='shown',revealed=S.state==='shown',closed=S.state==='reveal'||revealed;
 const n=S.answers.length;
 shell('<div class="studio question-studio"><section class="video-wall"><p class="eyebrow">'+esc(S.q.t)+(S.round===8?' · TODO O NADA':'')+'</p>'+questionHeading(S)+'</section><div class="desk"><div class="traps n'+n+'">'+S.answers.map((x,i)=>{
 const covered=S.state==='options'&&i>=S.visibleOptions;
 const state=S.doors?.[i]||'', focus=S.focusDoors?.includes(i)?' last-pair':'';
 const label=String.fromCharCode(65+i);
 const fallen=state==='fallen',amount=money(S.alloc[i]);
 const loss=fallen?'<div class="trap-loss"><strong>'+amount+'</strong><span>SE VAN</span></div>':'';
 const meta=fallen?'':'<span class="money">'+amount+'</span>'+
  (active?'<button class="place" data-act="drop" data-i="'+i+'" aria-label="Colocar en '+esc(x.text)+'">Colocar</button>':
   closed?'<span class="trap-state">'+(state==='saved'?'Correcta':state==='opening'?'Abriendo':'Cerrada')+'</span>':'');
 return '<article class="tray '+state+focus+'" data-drop="'+i+'"><div class="answer'+(covered?' answer-covered':'')+'"><span class="letter" aria-hidden="true">'+label+'</span><span'+(covered?' aria-hidden="true"':'')+'>'+(covered?'◆ ATRAPA <b>UN PASTÓN</b>':esc(x.text))+'</span></div><div class="pad"><div class="well"></div><div class="shutter"></div><div class="lip"></div><div class="floor-money">'+stack(i,S.alloc[i],!active&&!(collecting&&state==='saved'),fallen)+'</div><span class="pad-letter" aria-hidden="true">'+label+'</span>'+loss+'</div><div class="tray-meta">'+meta+'</div></article>';
 }).join('')+'</div>'+
 ('<div class="reserve money-shelf'+(transfer?' between-rounds':'')+(revealed&&!transfer?' shelf-ended':'')+'" data-drop="-1"><span class="reserve-label">'+(transfer?'Para la próxima pregunta':'Reserva')+' <b>'+money(S.reserve)+'</b></span><div class="shelf-cash"><span class="upright-piles cash-sizer" style="--pile-count:4" aria-hidden="true"><span class="pile"></span></span>'+stack(-1,S.reserve,!active)+'</div><div class="shelf-actions">'+(active?'<button data-act="drop" data-i="-1">Devolver aquí</button><label class="quick">Mover <select id="qty"><option value="1">1 fajo</option><option value="5">5 fajos</option><option value="all">Todos</option></select></label>'+(selectedUnit!==null?'<button type="button" data-act="rotate">Girar fajo</button>':''):collecting?'<button type="button" class="quiet" id="collect-cash" data-act="collect" data-i="'+S.doors.indexOf('saved')+'">Recoger fajos</button>':transfer&&S.reserve===S.total?'<span class="collected-note">Listo para la siguiente pregunta</span>':'')+'</div></div>')+'<span class="desk-edge" aria-hidden="true"></span></div></div>'+
 '<p class="feedback'+(revealed?' sr-only':'')+'" aria-live="polite">'+esc(S.feedback)+'</p>',true);
 const stage=$('.stage');
 for(const [i,pad] of [...stage.querySelectorAll('.tray .pad')].entries()){
  if(pad.clientWidth)(S.padRatios??={})[i]=pad.clientHeight/pad.clientWidth;
 }
 stage.classList.toggle('final-pair',Boolean(S.focusDoors));
 stage.classList.toggle('round-ended',results);
 stage.classList.toggle('opening-options',S.state==='options'||S.state==='reading');
 refreshDrags();
 if(S.state==='reading')$('#qty').value=S.qty;
 if(S.state==='bet'){$('#qty').value=S.qty;const left=Math.max(0,S.end-(S.rotatedAt??Date.now()));setTvClock(left);$('#progress').value=left/1000;stage.classList.add('bet-lit');stage.classList.toggle('last-seconds',left<=10000);}
 else if(closed){setTvClock(S.lockRemaining??0);$('#progress').value=(S.lockRemaining??0)/1000;stage.classList.add('locked');}
}
function billAngle(id){return S?.turns?.[id]??0;}
const billArt='<span class="bill-block"><img class="bill-print" src="eur50-specimen-ecb.jpg" alt="" draggable="false" width="397" height="218"><span class="bill-strap"><span>25.000 €</span></span></span>';
const compactBoard = matchMedia('(max-width:680px) and (orientation:portrait)');
function padSize(){return compactBoard.matches?{columns:5,width:.192,height:.40}:{columns:7,width:.132,height:.24};}
function padSlots(){
 const {columns}=padSize(),compact=compactBoard.matches,edge=compact?.1:.075;
 return Array.from({length:columns*2},(_,k)=>({
  x:edge+(k%columns)*(1-2*edge)/(columns-1),
  y:k<columns?(compact?.595:.26):(compact?.405:.73),
  row:compact?+(k<columns):null
 }));
}
function billFootprint(point,angle,ratio){
 const {width,height}=padSize();
 const a=angle*Math.PI/180,short=Math.min(width,height/ratio),long=short*140/77;
 return {x:point.x,y:point.y*ratio,u:[Math.cos(a),Math.sin(a)],v:[-Math.sin(a),Math.cos(a)],w:short/2,h:long/2};
}
function overlapsBills(a,b){
 const dot=(u,v)=>u[0]*v[0]+u[1]*v[1];
 const extent=(p,axis)=>p.w*Math.abs(dot(p.u,axis))+p.h*Math.abs(dot(p.v,axis));
 const delta=[b.x-a.x,b.y-a.y];
 return [a.u,a.v,b.u,b.v].every(axis=>Math.abs(dot(delta,axis))<extent(a,axis)+extent(b,axis)-.006);
}
function padPlacements(round,to,ratio){
 const compact=compactBoard.matches,slots=padSlots(),placed=[],result=[];
 const entries=(round.fajos[to]||[]).map((id,k)=>{
  const p=round.placements?.[id]??slots[k%slots.length];
  return {id,k,p,plane:p.row??2};
 });
 // Las filas delante/detrás se solapan por perspectiva, no como una pila física.
 if(compact)entries.sort((a,b)=>a.plane-b.plane||a.k-b.k);
 for(const {id,k,p,plane} of entries){
  const pose=billFootprint(p,round.turns?.[id]??0,ratio);
  const height=placed.reduce((top,b)=>{
   if(compact&&plane<2&&b.plane<2&&b.plane!==plane)return top;
   return overlapsBills(b.pose,pose)?Math.max(top,b.height+1):top;
  },0);
  placed.push({pose,height,plane});
  result[k]={...p,height,order:placed.length};
 }
 return result;
}

function placeBills(round,to,ids,drop=null){
 const placements=round.placements??={};
 if(to<0){for(const id of ids)delete placements[id];return;}
 const slots=padSlots(),moved=new Set(ids),levels=Array(slots.length).fill(0);
 const nearest=point=>slots.reduce((best,p,i)=>{
  const distance=q=>(q.x-point.x)**2+(q.y-point.y)**2;
  return distance(p)<distance(slots[best])?i:best;
 },0);
 for(const id of round.fajos[to])if(!moved.has(id)){
  const point=placements[id];
  if(point)levels[nearest(point)]++;
 }
 for(const [k,id] of ids.entries()){
  const pointed=k===0&&drop;
  const slot=pointed?nearest(drop):levels.indexOf(Math.min(...levels));
  levels[slot]++;
  placements[id]=pointed?{slot,x:drop.x,y:drop.y}:{slot,...slots[slot]};
 }
}
function padBills(i,n,landing,interactive){
 const ids=S.fajos[i]||[],layout=padPlacements(S,i,S.padRatios?.[i]??.57);
 return '<span class="pad-bundles" aria-hidden="true">'+ids.slice(0,n).map((id,k)=>{
  const p=layout[k],lift=Math.min(4,p.height);
  const arriving=landing>0&&k>=n-landing;
  return '<span class="note'+(arriving?' arriving':'')+(interactive&&selectedUnit===id?' singled':'')+'"'+(interactive?' data-fajo="'+id+'"':'')+
    ' style="--px:'+(p.x*100)+'%;--py:'+(p.y*100)+'%;--order:'+p.order+';--lift:'+lift+';--y:'+p.height+';--turn:'+billAngle(id)+'deg">'+billArt+'</span>';
 }).join('')+'</span>';
}
function bundles(n,landing=0,unitIds=[],interactive=false,upright=false){
 const piles=Math.min(4,Math.ceil(n/10));
 return (upright?'<span class="upright-piles" style="--pile-count:'+piles+'">':'')+Array.from({length:piles},(_,pile)=>{
  const layers=Math.min(10,n-pile*10),hits=Math.max(0,layers-Math.max(0,n-landing-pile*10));
  return '<span class="pile '+(hits?'settle':'')+'" style="--rise:'+layers+'">'+Array.from({length:layers},(_,layer)=>{
   const jitter=(layer*7+pile*3)%5-2, angle=(layer*11+pile*5)%9-4;
   const unit=unitIds[pile*10+layer],turn=billAngle(unit);
   return '<span class="note '+(layer>=layers-hits?'arriving':'')+(interactive&&selectedUnit===unit?' singled':'')+'"'+(interactive?' data-fajo="'+unit+'"':'')+' style="--y:'+layer+';--dx:'+jitter+'px;--spin:'+angle+'deg;--delay:'+(layer*27+pile*37)+'ms;--turn:'+turn+'deg">'+billArt+'</span>';
  }).join('')+'</span>';
 }).join('')+(upright?'</span>':'');
}
function stack(i,n,disabled=false,fallen=false){
 if(!n||fallen)return '<span class="no-cash" aria-hidden="true"></span>';
 const label=n+' '+(n===1?'fajo':'fajos');
 const hits=S.landing?.to===i?S.landing.n:0;
 const view=(i===-1?'<span class="bundles" aria-hidden="true">'+bundles(n,hits,S.fajos?.[i]||[],!disabled,true)+'</span>':padBills(i,n,hits,!disabled))+'<span class="stack-count">'+label+'</span>';
 if(disabled)return '<div class="cash-stack fixed-cash" data-bundles="'+n+'">'+view+'</div>';
 return '<button class="cash-stack" data-stack="'+i+'" data-bundles="'+n+'" data-act="pick" data-i="'+i+'" aria-label="'+label+(i===-1?' en reserva':' en la trampilla '+String.fromCharCode(65+i))+'" aria-pressed="'+(selected===i)+'">'+view+'</button>';
}
const available=i=>i===-1?S.reserve:S.alloc[i];
function move(from,to,unit=selectedUnit,one=false,drop=null,quantity=S.qty){if(!canBet()||S.rotatedAt!==undefined||!available(from))return; if(S.state==='bet'&&Date.now()>=S.end){resolve();return;}
 if(from===to){
  if(to<0||!drop||inHand(unit)||!S.fajos[to].includes(unit))return;
  S.fajos[to]=S.fajos[to].filter(id=>id!==unit).concat(unit);
  placeBills(S,to,[unit],drop);S.landing=null;selected=null;selectedUnit=null;paintQuestion();return;
 }
 const origin=S.fajos[from],dest=S.fajos[to],free=origin.filter(id=>!inHand(id));
 if(!free.length||(one&&!free.includes(unit)))return;
 const n=one?1:quantity==='all'?free.length:Math.min(free.length,+quantity);
 const a=[...S.alloc];let res=S.reserve;
 if(from<0)res-=n;else a[from]-=n;
 if(to<0)res+=n;else a[to]+=n;
 if(a.every(x=>x>0)){S.feedback='Deja al menos una trampilla vacía.';paintQuestion();return;}
 const at=free.indexOf(unit), taking=at<0?free.slice(-n):[unit,...(n>1?free.filter(x=>x!==unit).slice(1-n):[])];
 if(from>=0&&to>=0)S.lastRedistribution=Date.now();
 S.fajos[from]=origin.filter(x=>!taking.includes(x));S.fajos[to]=dest.concat(taking);placeBills(S,to,taking,drop);
 const focus=`[data-act="drop"][data-i="${to}"]`;const wasKeyboard=document.activeElement?.matches(':focus-visible'); S.alloc=a;S.reserve=res;S.landing={to,n};S.feedback='';selected=null;selectedUnit=null;paintQuestion(); if(wasKeyboard)$(focus)?.focus();}
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
async function beat(round,t){
 if(S!==round)return false;
 round.description=t;paintQuestion();
 await new Promise(done=>{round.skipSpeech=done;dialogue(t,done);});
 round.skipSpeech=null;return S===round;
}
const doorTilt=t=>{
 if(t<.11)return Math.sin(Math.PI*t/.11)*1.5;
 const p=Math.min(1,(t-.11)/.48);
 const base=105*p*p*(2.45-1.45*p);
 const rebound=t>.59?5*Math.exp(-(t-.59)*12)*Math.sin((t-.59)*28):0;
 return base+rebound;
};
function flightAt(t,body,w,h){
 const delay=body.delay, pre=Math.min(t,delay);
 const theta=doorTilt(pre)*Math.PI/180;
 const supportY=u=>{const a=doorTilt(u)*Math.PI/180;return h*body.lever*(.63*Math.sin(a)+.21*(1-Math.cos(a)));};
 const slide=p=>body.sway*w*.105*(1-Math.cos(p));
 const x0=slide(theta), y0=supportY(pre);
 const roll0=theta*body.twist*.12, pitch0=-theta*.84;
 if(t<delay)return {x:x0,y:y0,z:-h*.11*(1-Math.cos(theta)),roll:roll0,pitch:pitch0,shadow:1};
 const f=t-delay, v=Math.max(h*.22,(supportY(delay)-supportY(delay-.008))/.008);
 const y=y0+v*f+h*3.4*f*f, depth=Math.max(0,y/h);
 return {x:x0+body.sway*w*(.37*f+.25*f*f),y,z:-h*(.11*(1-Math.cos(theta))+.31*f+.43*f*f),
  roll:roll0+f*body.twist*(2.25+1.85*f),pitch:pitch0+body.tumble*(2.1*f+2.7*f*f),shadow:Math.max(.49,1-(depth-.1)*.39)};
}
function animateTrap(door,cash){
 const pad=door?.querySelector('.pad'), lid=pad?.querySelector('.shutter');
 if(!pad||!lid||window.matchMedia('(prefers-reduced-motion: reduce)').matches)return sleep(halfWait(350));
 const rect=pad.getBoundingClientRect(),w=rect.width,h=rect.height;
 const notes=[...pad.querySelectorAll('.note')];
 const bodies=notes.map((node,k)=>{
  const pile=Math.floor(k/10), layer=k%10, size=node.getBoundingClientRect();
  const sway=(pile%2===0?-1:1)*(.18+(k*11%9)/14), twist=(k%3===0?-1:1)*(.65+(k*7%8)/9);
  const mid=(size.top+size.height/2-rect.top)/h;
  return {node,delay:.345+pile*.029+(9-layer)*.011+(k%4)*.009,
   lever:Math.min(.6,Math.max(.18,mid*.78)),
   sway,twist,tumble:(k%4<2?-1:1)*(.66+(k*3%7)/12),spin:(layer*11+pile*5)%9-4,top:size.top-rect.top};
 });
 return new Promise(done=>{
  let frame=0,ended=false,first=performance.now();
  const finish=()=>{if(ended)return;ended=true;cancelAnimationFrame(frame);clearTimeout(guard);done();};
  const duration=2000,guard=setTimeout(finish,duration+85);
  function paint(now){
   if(!pad.isConnected){finish();return;}
   const elapsed=Math.max(0,now-first),t=elapsed*(cash ? .00064 : .00051),tilt=doorTilt(t);
   lid.style.setProperty('--tilt',tilt+'deg');
   pad.style.setProperty('--well-open',Math.min(1,tilt/82));
   if(t>.31)pad.classList.add('deep-open');
   for(const body of bodies){
    if(body.gone)continue;
    const pos=flightAt(t,body,w,h);
    if(body.top+pos.y>h*1.1){body.node.hidden=true;body.gone=true;continue;}
    const size=Math.max(.56,1+pos.z/(h*2.35));
    body.node.style.transform='translate3d('+pos.x+'px,'+pos.y+'px,'+pos.z+'px) rotateZ('+((pos.roll*180/Math.PI)+body.spin)+'deg) rotateX('+(pos.pitch*180/Math.PI)+'deg) scale('+size+')';
    body.node.style.setProperty('--shade',pos.shadow);
   }
   if(elapsed>=duration){finish();return;}
   frame=requestAnimationFrame(paint);
  }
  frame=requestAnimationFrame(paint);
 });
}
function revealOrder(round,wrong){
 const total=Math.max(1,round.total);
 const plausibility=i=>round.answers[i].original===round.q?.near?1:0;
 const suspense=i=>2.6*(round.alloc[i]/total)+(round.alloc[i]>0?.28:0)+plausibility(i)*.56;
 return [...wrong].sort((a,b)=>suspense(a)-suspense(b)||round.alloc[a]-round.alloc[b]||a-b);
}
// Escenas contrastadas con los cortes oficiales: distintas pausas para cada acción.
const revealScenes=[
 {first:18000,last:19000}, {first:18000,middle:12000,last:6000},
 {first:12000,last:14000}, {first:16000,last:11000},
 {first:15000,last:10000}, {first:15000,last:9000},
 {first:18000,last:10000,quick:2200}, {first:0,last:24000}
];
async function revealNotice(round,line){
 const until=Date.now()+Math.max(2400,line.length*72);
 dialogue(line,()=>{},false);
 const marker=advanceDialogue;
 const card=$('#host-dialog .dialog-card');
 card?.classList.add('timed-notice');card?.setAttribute('tabindex','-1');
 await sleep(Math.max(0,until-Date.now()));
 if(S!==round||round.state!=='reveal')return false;
 if(advanceDialogue===marker){hush();closeDialogue();}
 return true;
}
function suspenseHold(round,ms){
 return window.matchMedia('(prefers-reduced-motion: reduce)').matches?Promise.resolve(S===round):
  sleep(sceneWait(ms)).then(()=>S===round&&round.state==='reveal');
}
async function resolve(manual=false){
 if(S?.state!=='bet')return;
 const round=S;clearInterval(ticker);cleanupDrag();selected=null;selectedUnit=null;closeDialogue();hush();
 round.lockRemaining=manual?Math.max(0,round.end-Date.now()):0;
 round.state='reveal';round.canContinue=false;round.closedAt=Date.now();round.landing=null;round.doors=round.answers.map(()=>'');round.feedback='';
 const correct=round.answers.findIndex(x=>x.correct), initial=round.total, keep=round.alloc[correct]||0, missed=round.reserve;
 const moved=round.closedAt-(round.lastRedistribution??-Infinity)<8000;
 const closeLine=manual?'Paramos el tiempo.':hostLine('first',false);
 if(!await beat(round,hostFlow.closed({r:round.round,alloc:round.alloc,answers:round.answers,missed,moved,early:manual},money,closeLine)))return;
 if(missed){round.reserve=0;paintQuestion();}
 const wrong=round.answers.map((_,i)=>i).filter(i=>i!==correct);
 const order=revealOrder(round,wrong), scene=revealScenes[round.round-1];
 const early=order.slice(0,-1), rival=order.at(-1);
 const together=early.length>=2&&(early.slice(0,2).every(i=>!round.alloc[i])||Math.random()<.54);
 let lostAnnounced=missed;
 const groups=together?[early.slice(0,2),...early.slice(2).map(i=>[i])]:early.map(i=>[i]);
 for(const [index,g] of groups.entries()){
  if(!await suspenseHold(round,index===0?scene.first:scene.middle??8500))return;
  for(const i of g)round.doors[i]='opening';
  paintQuestion();
  await Promise.all(g.map(i=>animateTrap($('.tray[data-drop="'+i+'"]'),round.alloc[i])));if(S!==round)return;
  for(const i of g)round.doors[i]='fallen';
  paintQuestion();
  const dropped=g.reduce((n,i)=>n+round.alloc[i],0);
  if(dropped){
   lostAnnounced+=dropped;
   // The on-screen reaction comes after the label and money fall. It never names the winner.
   // The next suspense hold starts after this short, non-blocking-in-the-UI reaction.
   if(!await revealNotice(round,hostFlow.fallen(dropped,money)))return;
  }
 }
 round.focusDoors=[correct,rival].sort((a,b)=>a-b);
 paintQuestion();
 // El silencio deja ver la mesa antes del golpe, sin otra frase que delate el resultado.
 if(!await suspenseHold(round,scene.quick&&round.alloc[rival]>=keep*2?scene.quick:scene.last))return;
 round.doors[rival]='opening';paintQuestion();
 await animateTrap($('.tray[data-drop="'+rival+'"]'),round.alloc[rival]);if(S!==round)return;
 if(!window.matchMedia('(prefers-reduced-motion: reduce)').matches){await sleep(sceneWait(550));if(S!==round)return;}
 round.focusDoors=null;round.doors[rival]='fallen';
 (round.history??=[]).push({number:round.round,topic:round.q.t,keep});
 round.doors[correct]='saved';round.state='shown';round.total=keep;round.reserve=0;round.fajos[-1]=[];
 const outro=hostLine(keep?(round.round===8?'win':'survive'):'lose',false);
 round.description=[hostFlow.outcome({r:round.round,initial,keep,announced:lostAnnounced},money,outro),hostFlow.explanation(round.q,round.answers[correct].text)].filter(Boolean).join(' ');
 round.feedback=(initial>keep?'Dinero perdido: '+money(initial-keep)+'. ':'')+'Respuesta correcta: '+round.answers[correct].text+'.';
 if(!keep||round.round===8)recordGame();
 paintQuestion();dialogue(round.description,()=>{if(S===round&&round.state==='shown'){round.canContinue=true;paintQuestion();}});
}
function recordGame(){if(S.recorded)return;S.recorded=true;db.records.push({p:db.current,cash:S.round===8?S.total:0,round:S.round,at:Date.now()});save();}
function result(){
 hush();closeDialogue();cleanupDrag();
 S.state='finished';
 const won=S.total>0&&S.round===8;
 const prize=won?S.total:0;
 const line=won?'¡Enhorabuena! Has superado las ocho rondas.':'Esta vez no te llevas dinero. ¡Mucha suerte en la próxima partida!';
 const recap=S.history?.length?'<details class="finish-history"><summary>Ver resumen de las rondas</summary>'+
  '<ol>'+S.history.map(h=>'<li><span><b>Ronda '+h.number+'</b><small>'+esc(h.topic)+'</small></span><strong aria-label="'+money(h.keep)+' salvados">'+money(h.keep)+'</strong></li>').join('')+'</ol></details>':'';
 root.innerHTML='<section class="stage game-view result result-stage" aria-labelledby="final-title"><div class="finish-content">'+
  '<p class="eyebrow">'+(won?'PREMIO FINAL':'FIN DE PARTIDA')+'</p>'+
  '<h1 id="final-title" tabindex="-1">'+(won?'¡Has llegado al final!':'Ronda '+S.round+' de 8')+'</h1>'+
  scoreMonitor({...S,total:prize},true)+
  '<p class="finish-message">'+line+'</p>'+
  '<div class="bottom finish-actions"><button class="gold" data-act="again">Jugar otra vez</button><button class="quiet" data-act="records">Ver récords</button><button class="quiet" data-act="home">Menú principal</button></div>'+
  recap+'</div></section>';
 root.scrollTop=0;$('#final-title')?.focus({preventScroll:true});
}
function start(){if(!profile()){profiles();return;}const questions=bank();if(Array.from({length:8},(_,i)=>i+1).some(r=>new Set(questions.filter(q=>q.r===r).map(q=>rotation.canonical(q.t))).size<2)){root.insertAdjacentHTML('beforeend','<p class="feedback">El banco necesita al menos dos temas distintos con preguntas válidas en cada ronda.</p>');return;}S={round:1,total:40,state:'choose'};choose();}
// Capture on the persistent root: painting a wager replaces its child buttons.
const carries=new Map(), contacts=new Map(), handledClicks=new Map();
const inHand=unit=>[...carries.values()].some(d=>d.unit===unit);
const canCarry=()=>canBet()||canCollect();
function dragGhost(d){
 d.ghost?.remove();
 d.fromNote?.classList.remove("lifted");
 const g=document.createElement('span');g.className='cash-ghost';
 const count=S.fajos[d.from].filter(id=>id===d.unit||!inHand(id)).length;
 const n=d.one?1:d.quantity==='all'?count:Math.min(count,+d.quantity);
 if(n===1&&d.fromNote){
  g.classList.add('single-carry');
  g.style.setProperty('--carry-w',d.fromNote.offsetWidth+'px');g.style.setProperty('--carry-h',d.fromNote.offsetHeight+'px');
  g.innerHTML='<span class="note" style="--turn:'+billAngle(d.unit)+'deg">'+billArt+'</span>';
  d.fromNote.classList.add('lifted');
 }else g.innerHTML='<span class="bundles" aria-hidden="true">'+bundles(n,0,n===1?[d.unit]:[])+'</span><span class="stack-count">'+n+' × 25.000 €</span>';
 document.body.append(g);d.ghost=g;
}
function dragCenter(d){
 const delta=(billAngle(d.unit)-d.gripTurn)*Math.PI/180;
 const c=Math.cos(delta),s=Math.sin(delta);
 return {x:d.px-(d.gripX*c-d.gripY*s),y:d.py-(d.gripX*s+d.gripY*c)};
}
function trackGhost(d){
 const p=d.ghost.classList.contains('single-carry')?dragCenter(d):{x:d.px,y:d.py};
 d.ghost.style.left=p.x+'px';d.ghost.style.top=p.y+'px';
}
function dropPoint(target,x,y,angle){
 const pad=target?.querySelector('.pad');if(!pad)return null;
 const r=pad.getBoundingClientRect();const w=r.width-4,h=r.height-4;
 if(w<=0||h<=0||x<r.left||x>r.right||y<r.top||y>r.bottom)return null;
 const {width,height}=padSize();
 const short=Math.min(w*width,h*height),long=short*140/77;
 const a=angle*Math.PI/180,c=Math.abs(Math.cos(a)),s=Math.abs(Math.sin(a));
 const dx=(short*c+long*s)/2+1,dy=(short*s+long*c)/2+1;
 const clamp=(n,lo,hi)=>lo>hi?(lo+hi)/2:Math.min(hi,Math.max(lo,n));
 return {x:clamp(x-r.left-2,dx,w-dx)/w,y:clamp(y-r.top-2,dy,h-dy)/h};
}
const contactAngle=(d)=>Math.atan2(d.second.y-d.py,d.second.x-d.px)*180/Math.PI;
function setHot(d,area){
 const old=d.hot;
 d.hot=area;
 if(old&&old!==area&&![...carries.values()].some(other=>other.hot===old))old.classList.remove('hot');
 area?.classList.add('hot');
}
function refreshDrags(){
 for(const d of carries.values()){
  d.fromNote=$('[data-stack="'+d.from+'"] [data-fajo="'+d.unit+'"]');
  if(d.ghost?.classList.contains('single-carry'))d.fromNote?.classList.add('lifted');
  if(d.ghost)setHot(d,document.elementFromPoint(d.px,d.py)?.closest('[data-drop]'));
 }
}
function releaseContact(id){
 contacts.delete(id);
 if(root.hasPointerCapture?.(id))root.releasePointerCapture(id);
}
function removeCarry(d){
 carries.delete(d.p);
 d.ghost?.remove();
 d.fromNote?.classList.remove('lifted');
 setHot(d,null);
 releaseContact(d.p);
 if(d.second)releaseContact(d.second.id);
}
function cleanupDrag(){for(const d of carries.values())removeCarry(d);}
function suppressPick(id){handledClicks.set(id,Date.now()+500);}
function pickWasHandled(e){
 const now=Date.now();
 for(const [id,until] of handledClicks)if(until<now)handledClicks.delete(id);
 return e.detail>0&&(handledClicks.has(e.pointerId)||(e.pointerId===undefined&&handledClicks.size>0));
}
function pickStack(i,unit){
 if(!canCarry()||inHand(unit))return;
 if(canCollect()){stashWinnings(i,unit);return;}
 if(selected===i&&selectedUnit===unit){selected=null;selectedUnit=null;}else{selected=i;selectedUnit=unit;}
 S.landing=null;paintQuestion();$(`button[data-stack="${i}"]`)?.focus({preventScroll:true});
}
root.addEventListener('pointerdown',e=>{
 if(!canCarry()||e.button!==0||contacts.has(e.pointerId))return;
 const b=e.target.closest('button[data-stack]'),hit=e.target.closest('[data-fajo]');
 const hitUnit=hit?Number(hit.dataset.fajo):null;
 if(e.pointerType==='touch'&&canBet()){
  // Different visible bills are independent. A second finger on the same
  // bill (or immediately beside its floating copy) still rotates it.
  const twist=[...carries.values()].find(d=>d.touch&&d.one&&!d.second&&
   (hitUnit===d.unit||(!b&&!e.target.closest('button,input,select,label')&&Math.hypot(e.clientX-d.px,e.clientY-d.py)<=42)));
  if(twist){
   twist.second={id:e.pointerId,x:e.clientX,y:e.clientY};
   twist.startAngle=contactAngle(twist);twist.startTurn=billAngle(twist.unit);
   contacts.set(e.pointerId,twist);root.setPointerCapture?.(e.pointerId);
   if(!twist.ghost)dragGhost(twist);
   trackGhost(twist);e.preventDefault();return;
  }
 }
 if(!b||b.disabled||(hitUnit!==null&&inHand(hitUnit)))return;
 const note=hit||[...b.querySelectorAll('[data-fajo]')].reverse().find(el=>!inHand(Number(el.dataset.fajo)));
 if(!note)return;
 const rect=hit?.getBoundingClientRect(),unit=Number(note.dataset.fajo),touch=e.pointerType==='touch';
 if(!Number.isFinite(unit))return;
 // Read the quantity for every pointer type and keep it fixed until drop.
 // Only single-fajo carries can overlap, so a group cannot share its bills
 // with a second finger or change underneath it while it is being dragged.
 const quantity=S.qty,one=canCollect()||Number(quantity)===1;
 if([...carries.values()].some(d=>!one||!d.one))return;
 const d={fromNote:note,gripX:rect?e.clientX-rect.left-rect.width/2:0,gripY:rect?e.clientY-rect.top-rect.height/2:0,
  gripTurn:billAngle(unit),from:+b.dataset.stack,x:e.clientX,y:e.clientY,px:e.clientX,py:e.clientY,
  p:e.pointerId,touch,one,quantity,unit,tapUnit:hitUnit};
 carries.set(d.p,d);contacts.set(d.p,d);root.setPointerCapture?.(d.p);
 e.preventDefault();
});
root.addEventListener('pointermove',e=>{
 const d=contacts.get(e.pointerId);if(!d||!canCarry())return;
 if(d.second?.id===e.pointerId){d.second.x=e.clientX;d.second.y=e.clientY;}
 else {d.px=e.clientX;d.py=e.clientY;}
 if(d.second&&Math.hypot(d.second.x-d.px,d.second.y-d.py)>=12){
  const turn=Math.round(((d.startTurn+contactAngle(d)-d.startAngle)%360+360)%360);
  (S.turns??={})[d.unit]=turn;
  d.ghost?.querySelector('.note')?.style.setProperty('--turn',turn+'deg');
  d.fromNote?.style.setProperty('--turn',turn+'deg');
 }
 if(!d.ghost&&Math.hypot(d.px-d.x,d.py-d.y)<7)return;
 if(!d.ghost)dragGhost(d);
 trackGhost(d);
 setHot(d,document.elementFromPoint(d.px,d.py)?.closest('[data-drop]'));
});
root.addEventListener('pointerup',e=>{
 const d=contacts.get(e.pointerId);if(!d)return;
 suppressPick(e.pointerId);
 if(e.pointerId===d.second?.id){d.second=null;releaseContact(e.pointerId);return;}
 d.px=e.clientX;d.py=e.clientY;
 const {from,ghost,unit,one,quantity,tapUnit}=d,center=dragCenter(d);
 const target=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-drop]');
 const drop=ghost?.classList.contains('single-carry')?dropPoint(target,center.x,center.y,billAngle(unit)):null;
 removeCarry(d);
 if(!ghost){pickStack(from,tapUnit);return;}
 if(!target)return;
 if(canCollect()){if(+target.dataset.drop===-1)stashWinnings(from,unit);}
 else move(from,+target.dataset.drop,unit,one,drop,quantity);
});
function cancelContact(e){
 const d=contacts.get(e.pointerId);if(!d)return;
 if(e.pointerId===d.second?.id){d.second=null;releaseContact(e.pointerId);}
 else removeCarry(d);
}
root.addEventListener('pointercancel',cancelContact);
root.addEventListener('lostpointercapture',e=>{if(e.target===root)cancelContact(e);});
document.addEventListener('click',e=>{const b=e.target.closest('button[data-act]');if(!b)return;const k=b.dataset.act,i=+b.dataset.i;
if(k==='home'){if(S&&['round-score','choose','topic-intro','options','reading','bet','reveal','transition'].includes(S.state)&&!confirm('¿Salir de esta partida? No se guardará el resultado.'))return;home();}
else if(k==='voice'){if(!('speechSynthesis' in window))return;db.voice=!db.voice;save();voiceButton();if(!db.voice)hush();}
else if(k==='profiles')profiles();else if(k==='records')records();else if(k==='editor')editor();else if(k==='edit')editor(b.dataset.id);
else if(k==='topic')openQuestion(i);else if(k==='again')start();
else if(k==='rotate'&&canBet()&&selectedUnit!==null){
 (S.turns??={})[selectedUnit]=(billAngle(selectedUnit)+90)%360;
 paintQuestion();$('[data-act=rotate]')?.focus({preventScroll:true});
}
else if(k==='collect')stashWinnings(i,null,true);
else if(k==='pick'&&!pickWasHandled(e)){
 const picked=Number(e.target.closest('[data-fajo]')?.dataset.fajo??NaN);
 pickStack(i,Number.isFinite(picked)?picked:null);
}
else if(k==='drop')move(selected??-1,i);
else if(k==='lock'&&S?.state==='bet'&&S.rotatedAt===undefined){if(S.reserve){S.feedback='Aún tienes '+money(S.reserve)+' en la reserva. Colócalos o espera a que acabe el tiempo.';paintQuestion();}else resolve(true);}
else if(k==='next'&&S?.state==='shown'&&S.canContinue){if(S.total&&S.round<8){if(canCollect())return;S.carry=S.fajos[-1].slice();const from=count(S.round);S.round++;const to=count(S.round);if(to<from)resizeStage(S,from,to);else choose();}else result();}
});
root.addEventListener('change',e=>{if(e.target.id==='qty')S.qty=e.target.value;if(e.target.name==='round'&&e.target.form.id==='edit'){const f=e.target.form;options([0,1,2,3].map(i=>f.elements['a'+i]?.value||''),+f.elements.correct.value);}});
root.addEventListener('submit',e=>{e.preventDefault();const f=e.target, d=new FormData(f);
if(f.id==='start'){db.current=d.get('profile');save();start();return;}
if(f.id==='new-profile'){const name=d.get('name').trim();if(!name)return;if(db.profiles.some(p=>p.name.toLocaleLowerCase('es')===name.toLocaleLowerCase('es'))){f.querySelector('.feedback').textContent='Ese nombre ya existe.';return;}db.current=id();db.profiles.push({id:db.current,name,color:d.get('color')});save();home();}
if(f.id==='edit'){const r=+d.get('round'),t=d.get('topic').trim(),q=d.get('question').trim(),a=Array.from({length:count(r)},(_,i)=>d.get('a'+i).trim());if(!t||!q||a.some(x=>!x)||new Set(a.map(x=>x.toLocaleLowerCase('es'))).size!==a.length){f.querySelector('.feedback').textContent='Rellena todos los campos y usa respuestas distintas.';return;}
 const k=f.dataset.id||id();
 if([...window.TV,...db.custom].some(item=>item.id!==k&&rotation.canonical(item.q)===rotation.canonical(q))){
  f.querySelector('.feedback').textContent='Esa pregunta ya está en el banco. Puedes reutilizar el tema, pero no la pregunta.';return;
 }
 const entry={id:k,r,t,q,a,c:+d.get('correct')};db.custom=[...db.custom.filter(q=>q.id!==k),entry];save();editor();$('#edit .feedback').textContent='Pregunta guardada.';}
});
if(/iPad/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1)){
 document.documentElement.classList.add('ipad-layout');
}
const isPhone=/iPhone|iPod|Android.*Mobile/i.test(navigator.userAgent)||navigator.userAgentData?.mobile===true;
const landscape=matchMedia('(orientation: landscape)');
const shortTouch=matchMedia('(orientation: landscape) and (max-height: 540px) and (max-width: 1000px) and (pointer: coarse)');
function syncOrientation(){
 const rotated=(isPhone&&landscape.matches)||shortTouch.matches;
 $('#turn-phone').hidden=!rotated;
 root.inert=rotated;$('#host-dialog').inert=rotated;document.querySelector('body > header').inert=rotated;
 if(S?.state!=='bet')return;
 if(rotated&&S.rotatedAt===undefined){S.rotatedAt=Date.now();cleanupDrag();}
 else if(!rotated&&S.rotatedAt!==undefined){S.end+=Date.now()-S.rotatedAt;delete S.rotatedAt;updateClock();}
}
// Safari's gesture event is separate from Pointer Events. Cancel only the
// native gesture, so independent bill drags and one-finger scroll still work.
function preventPagePinch(e){
 if(e.cancelable&&(navigator.maxTouchPoints>0||matchMedia('(any-pointer: coarse)').matches))e.preventDefault();
}
for(const type of ['gesturestart','gesturechange'])document.addEventListener(type,preventPagePinch,{capture:true,passive:false});
// A long press is still a normal game gesture, not a request to select text.
function preventGameSelection(e){
 const target=e.target;
 if(!e.cancelable||target?.isContentEditable||target?.closest?.('input,textarea'))return;
 const nativeTouchMenu=e.type==='contextmenu'&&(e.pointerType==='touch'||e.pointerType==='pen'||
   (!e.pointerType&&(navigator.maxTouchPoints>0||matchMedia('(any-pointer: coarse)').matches)));
 if(e.type==='selectstart'||nativeTouchMenu)e.preventDefault();
}
for(const type of ['selectstart','contextmenu'])document.addEventListener(type,preventGameSelection,{capture:true,passive:false});
landscape.addEventListener('change',syncOrientation);shortTouch.addEventListener('change',syncOrientation);
home();voiceButton();syncOrientation();

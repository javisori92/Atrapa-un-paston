'use strict';
(()=>{
 const key='atrapa-paston-install-seen-v1',dialog=document.getElementById('install-dialog');
 const openButton=document.getElementById('install-open'),nativeButton=document.getElementById('install-native');
 const hint=document.getElementById('install-hint');
 const standalone=()=>window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true;
 let request=null, seen=false;
 try{seen=localStorage.getItem(key)==='yes';}catch{}
 function guide(){
  const apple=/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  hint.textContent=request?'Instálalo para abrir el juego desde su propio icono.':apple?
   (/CriOS|FxiOS|EdgiOS|OPiOS/i.test(navigator.userAgent)?'Si no aparece esta opción en tu navegador, abre el juego en Safari. ':'')+'Toca Compartir, elige «Añadir a pantalla de inicio», activa «Abrir como app web» si aparece y toca «Añadir».':
   'En el menú del navegador, busca «Instalar aplicación» o «Añadir a pantalla de inicio».';
  nativeButton.hidden=!request;
 }
 function show(){
  if(standalone())return;
  seen=true;
  try{localStorage.setItem(key,'yes');}catch{}
  guide();if(!dialog.open)dialog.showModal();
 }
 window.addEventListener('beforeinstallprompt',event=>{
  event.preventDefault();request=event;guide();
 });
 window.addEventListener('appinstalled',()=>{request=null;openButton.hidden=true;if(dialog.open)dialog.close();});
 nativeButton.onclick=async()=>{
  if(!request){guide();return;}
  const ready=request;request=null;nativeButton.disabled=true;
  try{await ready.prompt();if((await ready.userChoice).outcome==='accepted')dialog.close();}
  catch{/* A browser menu remains available. */}
  finally{nativeButton.disabled=false;guide();}
 };
 openButton.hidden=standalone();
 openButton.onclick=show;
 if(!standalone()&&!seen)show();
 if('serviceWorker' in navigator)navigator.serviceWorker.register('./sw.js').catch(()=>{});
})();

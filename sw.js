'use strict';
const ROOT=new URL(self.registration.scope);
const PREFIX='atrapa-paston-'+ROOT.pathname+'-';
const CACHE=PREFIX+'078';
const privateSite=ROOT.hostname.endsWith('.chatgpt.site');
const assets=['style.css?v=052','studio.css?v=074','questions.js?v=030','questions-ampliacion.js?v=078',
 'question-rotation.js?v=048','host-lines.js?v=040','host-flow.js?v=056','game.js?v=076','install.js?v=050','install.css?v=050',
 'studio.svg','theme-monitor.svg','round-fajo.svg','eur50-specimen-ecb.jpg','paston-emoji-v2.svg','paston-emoji-v2-180.png',
 'paston-emoji-v2-192.png','paston-emoji-v2-512.png','paston-emoji-v2-maskable-512.png','manifest.webmanifest'];
const allowed=new Set(assets.map(file=>new URL(file,ROOT).href));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(CACHE);
 if(!privateSite)await cache.add(ROOT.href);
 if(!privateSite)await Promise.allSettled([...allowed].map(url=>cache.add(url)));
 await self.skipWaiting();
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(PREFIX)&&key!==CACHE)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const req=event.request;
 if(req.method!=='GET')return;
 if(req.mode==='navigate'){
  const url=new URL(req.url);
  if(!privateSite&&url.origin===ROOT.origin&&(url.pathname===ROOT.pathname||url.pathname===ROOT.pathname+'index.html'))
   event.respondWith(fetch(req).catch(async()=>await caches.match(ROOT.href,{cacheName:CACHE})||Response.error()));
  return;
 }
 if(privateSite||!allowed.has(req.url))return;
 event.respondWith((async()=>{
  const cache=await caches.open(CACHE);
  return await cache.match(req)||fetch(req);
 })());
});

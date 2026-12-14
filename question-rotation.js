'use strict';
(()=>{
 const canonical=value=>String(value??'').normalize('NFD').replace(/\p{M}/gu,'')
  .toLocaleLowerCase('es').replace(/[^\p{L}\p{N}]+/gu,' ').trim();
 function unique(rows){
  const seen=new Set();
  return rows.filter(item=>{
   const k=canonical(item.q);
   if(!k||seen.has(k))return false;
   seen.add(k);return true;
  });
 }
 const topic=q=>canonical(q.t);
 const pairKey=(a,b)=>JSON.stringify([topic(a),topic(b)].sort());
 function pickPair(left,right,lastPair){
  let fallback=[];
  for(const a of left)for(const b of right){
   if(topic(a)===topic(b))continue;
   if(pairKey(a,b)!==lastPair)return [a,b];
   if(!fallback.length)fallback=[a,b];
  }
  return fallback;
 }
 function draw(rows,history,shuffle){
  const present=new Set(rows.map(q=>q.id));
  const valid=ids=>[...new Set(Array.isArray(ids)?ids:[])].filter(id=>present.has(id));
  let used=valid(Array.isArray(history)?history:history?.used);
  let upcoming=valid(history?.upcoming);
  const lastPair=history?.lastPair;
  let rest=rows.filter(q=>!used.includes(q.id));
  if(!rest.length){
   // Questions already played across the boundary count in the new cycle.
   used=upcoming;
   upcoming=[];
   rest=rows.filter(q=>!used.includes(q.id));
   if(!rest.length){used=[];rest=rows;}
  }
  const unseen=shuffle(rest);
  let choices=pickPair(unseen,unseen,lastPair),borrowed=null;
  if(!choices.length&&unseen.length){
   const freshNext=shuffle(rows.filter(q=>!upcoming.includes(q.id)));
   choices=pickPair(unseen,freshNext,lastPair);
   if(!choices.length)choices=pickPair(unseen,shuffle(rows),lastPair);
   if(choices.length)borrowed=choices[1].id;
  }
  if(choices.length===2)choices=shuffle(choices);
  return {choices,used,upcoming,borrowed};
 }
 function played(draw,id){
  const {choices,used,upcoming,borrowed}=draw;
  const keep=id===borrowed;
  return {used:keep?used:[...new Set([...used,id])],
   upcoming:keep?[...new Set([...upcoming,id])]:upcoming,
   lastPair:pairKey(...choices)};
 }
 window.QUESTION_ROTATION=Object.freeze({canonical,unique,draw,played});
})();

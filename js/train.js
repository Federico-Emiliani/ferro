// Schermata "Allena": scelta della scheda, allenamento attivo, serie, fine allenamento.
import { esc, uid, num, fmt, fmtInt, e1rm, dur, clock, rel, toast } from './util.js';
import { S, save, exName, vol, prevSets, bestE1, lastDone } from './store.js';
import { ui, render, openSheet, closeSheet, openPicker } from './ui.js';
import { startTimer, wake, unwake } from './timer.js';
import { sessCard } from './history.js';

export function vTrain(){
  if(S.active)return vSession();
  let h='';
  if(!S.templates.length)h+=`<div class="empty"><div class="big">🏋️</div><p>Non hai ancora nessuna scheda.<br>Creane una oppure inizia un allenamento libero.</p><button class="btn acc" data-a="newTpl">Crea la prima scheda</button></div>`;
  else h+=`<h2 class="sec">Scegli la scheda</h2>`+S.templates.map(t=>{const l=lastDone(t.id);return `<div class="card tpl row"><div class="grow"><b>${esc(t.name)}</b><div class="mut sm">${t.items.length} ${t.items.length===1?'esercizio':'esercizi'} · ${l?'ultima volta '+rel(l):'mai eseguita'}</div><div class="mut sm clip">${t.items.map(i=>esc(exName(i.exId))).join(' · ')||'—'}</div></div><button class="btn acc" data-a="start" data-id="${t.id}">Inizia</button></div>`}).join('');
  h+=`<button class="btn wide ghost" data-a="start" data-id="">+ Allenamento libero</button>`;
  const last=S.sessions[S.sessions.length-1];
  if(last)h+=`<h2 class="sec">Ultimo allenamento</h2>`+sessCard(last);
  return h;
}
function startSession(tplId){
  const t=S.templates.find(x=>x.id===tplId);
  const entries=t?t.items.map(it=>({exId:it.exId,rest:it.rest||S.settings.rest,target:it.reps||'',sets:Array.from({length:Math.max(1,it.sets||3)},()=>({kg:'',reps:'',done:false}))})):[];
  S.active={id:uid(),templateId:t?t.id:null,name:t?t.name:'Allenamento libero',start:Date.now(),entries};
  save();wake();ui.tab='train';render();scrollTo(0,0);
  if(!t)openPicker(id=>addEntry(id));
}
function addEntry(exId){S.active.entries.push({exId,rest:S.settings.rest,target:'',sets:[0,1,2].map(()=>({kg:'',reps:'',done:false}))});save();render();setTimeout(()=>scrollTo(0,document.body.scrollHeight),50)}
function placeholder(i,j){
  const en=S.active.entries[i];
  const p=j>0?en.sets[j-1]:null;
  if(p&&p.done)return{kg:num(p.kg),reps:num(p.reps)};
  const prev=prevSets(en.exId), q=prev[j]||prev[prev.length-1];
  if(q)return{kg:q.kg,reps:q.reps};
  if(p&&(num(p.kg)!=null||num(p.reps)!=null))return{kg:num(p.kg),reps:num(p.reps)};
  return{kg:null,reps:null};
}
function vSession(){
  const a=S.active;
  let h=`<div class="sesshead"><span class="mut">Durata</span><b id="elapsed">${clock(Date.now()-a.start)}</b></div>`;
  if(!a.entries.length)h+=`<div class="empty">Nessun esercizio. Aggiungine uno qui sotto.</div>`;
  a.entries.forEach((en,i)=>{
    const prev=prevSets(en.exId);
    h+=`<div class="card"><div class="exhead"><div class="grow"><b>${esc(exName(en.exId))}</b><div class="mut sm">${en.target?'Obiettivo '+esc(en.target)+' rip · ':''}<button class="link" data-a="restPick" data-i="${i}">⏱ recupero ${en.rest}s</button></div></div><button class="icon" data-a="exMenu" data-i="${i}" aria-label="Opzioni esercizio">⋯</button></div>
    <div class="sg sh"><span>#</span><span>Precedente</span><span>kg</span><span>Rip</span><span></span></div>`;
    en.sets.forEach((s,j)=>{const p=prev[j],ph=placeholder(i,j);
      h+=`<div class="sg${s.done?' done':''}"><span class="sn">${j+1}</span><span class="prev">${p?(p.kg!=null?fmt(p.kg)+' kg':'corpo')+' × '+p.reps:'—'}</span><input data-i="${i}" data-j="${j}" data-f="kg" inputmode="decimal" enterkeyhint="next" autocomplete="off" value="${esc(s.kg)}" placeholder="${esc(fmt(ph.kg))}"><input data-i="${i}" data-j="${j}" data-f="reps" inputmode="numeric" enterkeyhint="done" autocomplete="off" value="${esc(s.reps)}" placeholder="${ph.reps??''}"><button class="chk" data-a="toggle" data-i="${i}" data-j="${j}" aria-label="Serie completata">✓</button></div>`});
    h+=`<div class="exfoot"><button class="btn sm ghost" data-a="addSet" data-i="${i}">+ Serie</button>${en.sets.length>1?`<button class="btn sm ghost" data-a="delSet" data-i="${i}">− Serie</button>`:''}</div></div>`;
  });
  h+=`<button class="btn wide ghost" data-a="addEx">+ Aggiungi esercizio</button><button class="btn wide acc" data-a="finish">Termina allenamento</button><button class="btn wide danger" data-a="cancel">Annulla allenamento</button>`;
  return h;
}
function toggleSet(i,j){
  const en=S.active.entries[i],s=en.sets[j];
  if(s.done){s.done=false;save();render();return}
  const ph=placeholder(i,j);
  if(num(s.kg)==null&&ph.kg!=null)s.kg=fmt(ph.kg);
  if(num(s.reps)==null&&ph.reps!=null)s.reps=String(ph.reps);
  if(num(s.reps)==null){toast('Inserisci le ripetizioni');return}
  s.done=true;save();startTimer(en.rest);render();
}
function finish(){
  const a=S.active,cnt=f=>a.entries.reduce((n,e)=>n+e.sets.filter(f).length,0);
  const done=cnt(s=>s.done),undone=cnt(s=>!s.done);
  if(!done){if(confirm('Nessuna serie completata. Vuoi scartare questo allenamento?'))endActive();return}
  if(!confirm(undone?`${undone} serie non spuntate verranno scartate. Terminare l'allenamento?`:'Terminare l\'allenamento?'))return;
  const sess={id:a.id,templateId:a.templateId,name:a.name,start:a.start,end:Date.now(),
    entries:a.entries.map(e=>({exId:e.exId,sets:e.sets.filter(s=>s.done).map(s=>({kg:num(s.kg),reps:num(s.reps)}))})).filter(e=>e.sets.length)};
  sess.prs=sess.entries.filter(e=>{const b=bestE1(e.exId),n=Math.max(...e.sets.map(x=>e1rm(x.kg,x.reps)));return b>0&&n>b+1e-9}).map(e=>e.exId);
  S.sessions.push(sess);endActive();
  const sets=sess.entries.reduce((n,e)=>n+e.sets.length,0);
  openSheet(`<div class="center" style="padding:10px 0 4px"><div style="font-size:46px">💪</div><b style="font-size:20px">Allenamento completato!</b></div>
   <div class="stats" style="margin-top:14px"><div class="stat"><b>${dur(sess.end-sess.start)}</b><span>durata</span></div><div class="stat"><b>${sets}</b><span>serie</span></div><div class="stat"><b>${fmtInt(vol(sess))}</b><span>kg volume</span></div></div>
   ${sess.prs.length?`<h3>🏆 Nuovi record</h3>${sess.prs.map(id=>`<div class="prrow"><span>${esc(exName(id))}</span></div>`).join('')}`:''}
   <button class="btn acc wide" style="margin-top:14px" data-a="closeSheet">Chiudi</button>`);
}
export function endActive(){S.active=null;S.timer=null;save();unwake();render()}

export const actions = {
  start:d=>{if(S.active){ui.tab='train';render();return}startSession(d.id)},
  toggle:d=>toggleSet(+d.i,+d.j),
  addSet:d=>{const en=S.active.entries[+d.i];en.sets.push({kg:'',reps:'',done:false});save();render()},
  delSet:d=>{const en=S.active.entries[+d.i];if(en.sets.length>1){en.sets.pop();save();render()}},
  addEx:()=>openPicker(id=>addEntry(id)),
  restPick:d=>openSheet(`<div class="sheet-h"><b>Recupero: ${esc(exName(S.active.entries[+d.i].exId))}</b><button class="icon" data-a="closeSheet">✕</button></div><div class="restgrid">${[0,30,45,60,75,90,120,150,180,210,240,300].map(v=>`<button class="btn${v===S.active.entries[+d.i].rest?' acc':''}" data-a="setRest" data-i="${d.i}" data-v="${v}">${v?v+'s':'off'}</button>`).join('')}</div>`),
  setRest:d=>{S.active.entries[+d.i].rest=+d.v;save();closeSheet();render()},
  exMenu:d=>{const i=+d.i,n=S.active.entries.length;openSheet(`<div class="sheet-h"><b>${esc(exName(S.active.entries[i].exId))}</b><button class="icon" data-a="closeSheet">✕</button></div><div class="menu">
    ${i>0?`<button class="btn" data-a="exMove" data-i="${i}" data-v="-1">↑ Sposta su</button>`:''}${i<n-1?`<button class="btn" data-a="exMove" data-i="${i}" data-v="1">↓ Sposta giù</button>`:''}
    <button class="btn" data-a="exReplace" data-i="${i}">⇄ Sostituisci esercizio</button><button class="btn danger" data-a="exRemove" data-i="${i}">✕ Rimuovi esercizio</button></div>`)},
  exMove:d=>{const e=S.active.entries,i=+d.i,j=i+ +d.v;[e[i],e[j]]=[e[j],e[i]];save();closeSheet();render()},
  exReplace:d=>{const i=+d.i;openPicker(id=>{S.active.entries[i].exId=id;save();render()},'Sostituisci con…')},
  exRemove:d=>{const en=S.active.entries[+d.i];if(en.sets.some(s=>s.done)&&!confirm('Rimuovere l\'esercizio e le serie già fatte?'))return;S.active.entries.splice(+d.i,1);save();closeSheet();render()},
  finish:()=>finish(),
  cancel:()=>{if(confirm('Annullare l\'allenamento? Le serie inserite andranno perse.'))endActive()}
};

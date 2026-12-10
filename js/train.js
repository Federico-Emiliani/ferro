// Schermata "Allena": barra dei giorni, card degli esercizi a scorrimento orizzontale,
// serie registrate con "+", spunta per esercizio completato, timer dal badge del recupero.
import { $, esc, uid, num, fmt, e1rm, dF, mmss, toast } from './util.js';
import { S, FREE, save, exObj, exName, dayById, setCount, todaySession, prevSets, bestE1, logged } from './store.js';
import { ui, render, openSheet, closeSheet, openPicker } from './ui.js';
import { startTimer } from './timer.js';

export const GROUP_COLORS = {Petto:'#e8735a',Schiena:'#4fa3e0',Gambe:'#8bc34a',Spalle:'#f2b134',Braccia:'#b07de8',Core:'#3fc1b0',Altro:'#8b93a3'};
const setTxt = x => `${x.reps} rip × ${x.kg!=null?fmt(x.kg)+' kg':'corpo libero'}`;
const ord = j => `${j+1}ª serie`;

/** Giorno da aprire: quello allenato oggi, altrimenti il successivo all'ultimo svolto. */
export function defaultDay(){
  const days=S.program.days;if(!days.length)return FREE;
  const rev=[...S.sessions].reverse().filter(s=>s.dayId&&dayById(s.dayId)&&setCount(s));
  if(!rev.length)return days[0].id;
  if(new Date(rev[0].start).toDateString()===new Date().toDateString())return rev[0].dayId;
  const i=days.findIndex(d=>d.id===rev[0].dayId);return days[(i+1)%days.length].id;
}

/** Card del giorno: esercizi del programma (con le serie di oggi) + esercizi extra di oggi. */
function cardsFor(key){
  const s=todaySession(key,false),entries=s?s.entries:[],used=new Set(),cards=[];
  const day=key===FREE?null:dayById(key);
  if(day)day.items.forEach(it=>{
    const e=entries.find(e=>!used.has(e)&&e.itemId===it.id)||entries.find(e=>!used.has(e)&&!e.itemId&&!e.extra&&e.exId===it.exId);
    if(e)used.add(e);
    cards.push({key:it.id,exId:it.exId,item:it,entry:e||null,rest:it.rest,target:it.target,note:it.note});
  });
  entries.forEach(e=>{if(!used.has(e))cards.push({key:'e'+e.id,exId:e.exId,item:null,entry:e,rest:e.rest??S.settings.rest,target:'',note:'',extra:true})});
  return cards;
}
const findCard = k => cardsFor(ui.day).find(c=>c.key===k);
function entryFor(c){
  if(c.entry)return c.entry;
  const e={id:uid(),exId:c.exId,itemId:c.item?c.item.id:undefined,sets:[],done:false};
  todaySession(ui.day,true).entries.push(e);c.entry=e;return e;
}
/** Elimina gli esercizi del programma rimasti senza serie e le sessioni vuote. */
function tidy(){const s=todaySession(ui.day,false);if(!s)return;
  s.entries=s.entries.filter(e=>e.sets.length||e.done||e.extra);
  if(!s.entries.length)S.sessions=S.sessions.filter(x=>x!==s);
}
/** Valori proposti per la prossima serie: serie corrispondente dell'ultima sessione, altrimenti l'ultima di oggi. */
function prefill(c){
  const s=todaySession(ui.day,false),n=c.entry?c.entry.sets.length:0;
  const q=prevSets(c.exId,s&&s.id)[n]||(n?c.entry.sets[n-1]:null);
  return q?{reps:q.reps==null?'':String(q.reps),kg:fmt(q.kg)}:{reps:'',kg:''};
}
function refreshPRs(s,e){
  const n=Math.max(0,...e.sets.map(x=>e1rm(x.kg,x.reps))),b=bestE1(e.exId,s.id),pr=e.done&&b>0&&n>b+1e-9;
  s.prs=s.prs.filter(id=>id!==e.exId);if(pr)s.prs.push(e.exId);return pr;
}

export function vTrain(){
  const days=S.program.days;
  if(!ui.day||(ui.day!==FREE&&!dayById(ui.day)))ui.day=defaultDay();
  let h=`<div class="daybar">${days.map(d=>`<button class="daytab${d.id===ui.day?' on':''}" data-a="day" data-id="${d.id}">${esc(d.name)}</button>`).join('')}<button class="daytab${ui.day===FREE?' on':''}" data-a="day" data-id="${FREE}">Libero</button></div>`;
  const cards=cardsFor(ui.day);
  if(!cards.length){
    if(!days.length&&ui.day===FREE)h+=`<div class="empty"><div class="big">🏋️</div><p>Non hai ancora un programma.<br>Crealo, oppure fai un allenamento libero aggiungendo gli esercizi qui sotto.</p><button class="btn acc" data-a="newDay">Crea il programma</button></div>`;
    else if(ui.day===FREE)h+=`<div class="empty"><p>Allenamento libero: scegli gli esercizi sul momento. Il programma non cambia.</p></div>`;
    else h+=`<div class="empty"><p>Questo giorno non ha esercizi.</p><button class="btn" data-a="editDay" data-id="${ui.day}">Modifica il giorno</button></div>`;
  }else{
    h+=`<div class="deck" id="deck">${cards.map((c,i)=>card(c,i,cards.length)).join('')}</div>`;
    h+=`<div class="dots">${cards.map((c,i)=>`<button class="dot${c.entry&&c.entry.done?' ok':''}" data-a="dot" data-i="${i}" aria-label="Esercizio ${i+1}"><i></i></button>`).join('')}</div>`;
  }
  h+=`<button class="btn wide ghost" data-a="extraAdd">${ui.day===FREE?'+ Aggiungi esercizio':'+ Esercizio extra'}</button>`;
  return h;
}
function card(c,i,n){
  const e=c.entry,sets=e?e.sets:[],done=!!(e&&e.done),ex=exObj(c.exId)||{name:exName(c.exId),group:'Altro'};
  const s=todaySession(ui.day,false),prev=prevSets(c.exId,s&&s.id);
  const k=esc(c.key);
  let h=`<article class="xcard${done?' done':''}" data-k="${k}">
  <div class="xhead"><button class="thumb" data-a="info" data-k="${k}" style="--g:${GROUP_COLORS[ex.group]||GROUP_COLORS.Altro}" aria-label="Dettaglio esercizio">${esc(ex.name.charAt(0))}</button>
   <div class="grow"><div class="mut sm">${i+1} di ${n}${c.extra?' · extra':''}</div><b class="xname">${i+1}. ${esc(ex.name)}</b><div class="mut sm">${esc(ex.group)}</div></div>
   <button class="tick${done?' on':''}" data-a="done" data-k="${k}" aria-label="${done?'Togli la spunta':'Esercizio completato'}">✓</button></div>
  <div class="badges">${c.target?`<span class="pill">🎯 ${esc(c.target)}</span>`:''}<button class="pill acc" data-a="rest" data-k="${k}" aria-label="Avvia il recupero">⏱ ${mmss(c.rest)}</button><button class="pill info" data-a="info" data-k="${k}" aria-label="Dettaglio">ⓘ</button></div>`;
  if(c.item)h+=`<button class="note${c.note?'':' empty'}" data-a="note" data-k="${k}">${c.note?esc(c.note):'+ Aggiungi una nota'}</button>`;
  h+=`<ol class="sets">${sets.map((x,j)=>`<li><button class="setline" data-a="editSet" data-k="${k}" data-j="${j}"><span class="mut">${ord(j)}</span><b>${setTxt(x)}</b><span class="mut">✎</span></button></li>`).join('')}</ol>`;
  if(prev.length)h+=`<div class="mut sm last">Ultima volta: ${prev.map(x=>`${x.reps}×${x.kg!=null?fmt(x.kg):'c.l.'}`).join(' · ')}</div>`;
  if(ui.adding===c.key)h+=`<div class="addform"><label>Rip<input data-add="reps" inputmode="numeric" enterkeyhint="next" autocomplete="off" value="${esc(ui.addDraft.reps)}"></label><label>kg<input data-add="kg" inputmode="decimal" enterkeyhint="done" autocomplete="off" value="${esc(ui.addDraft.kg)}"></label><button class="btn acc" data-a="addSave" data-k="${k}">Aggiungi</button><button class="icon" data-a="addCancel" aria-label="Annulla">✕</button></div>`;
  else h+=`<button class="btn wide addset" data-a="addOpen" data-k="${k}">+ Serie</button>`;
  return h+`</article>`;
}

/* ============ scorrimento delle card ============ */
const PAD=14;
function cardsEl(){const d=$('#deck');return d?[...d.children]:[]}
function goTo(i,smooth){const d=$('#deck'),cs=cardsEl();if(!d||!cs[i])return;d.scrollTo({left:cs[i].offsetLeft-PAD,behavior:smooth?'smooth':'instant'})}
function setDots(i){document.querySelectorAll('.dots .dot').forEach((b,k)=>b.classList.toggle('on',k===i))}
/** Da chiamare dopo ogni render della schermata: ripristina la card visibile e aggiorna i pallini. */
export function mountTrain(){
  const t=document.querySelector('.daytab.on');if(t)t.scrollIntoView({block:'nearest',inline:'center'});
  const d=$('#deck');if(!d)return;
  const cs=cardsEl(),i=Math.min(ui.card[ui.day]||0,cs.length-1);ui.card[ui.day]=i;
  goTo(i,false);setDots(i);
  d.addEventListener('scroll',()=>{const w=cs.length>1?cs[1].offsetLeft-cs[0].offsetLeft:1,k=Math.max(0,Math.min(cs.length-1,Math.round(d.scrollLeft/w)));
    if(k!==ui.card[ui.day]){ui.card[ui.day]=k;setDots(k)}},{passive:true});
}

/* ============ azioni ============ */
function addSave(c){
  const reps=num(ui.addDraft.reps),kg=num(ui.addDraft.kg);
  if(reps==null){toast('Inserisci le ripetizioni');return}
  const e=entryFor(c),s=todaySession(ui.day,true),now=Date.now();
  e.sets.push({kg,reps,t:now});s.end=Math.max(s.end,now);if(e.done)refreshPRs(s,e);
  ui.adding=null;save();render();
}
function toggleDone(c){
  if(!c.entry||!c.entry.sets.length){toast('Aggiungi almeno una serie');return}
  const e=c.entry,s=todaySession(ui.day,false);
  if(e.done){e.done=false;delete e.doneAt;refreshPRs(s,e);save();render();return}
  e.done=true;e.doneAt=Date.now();
  toast(refreshPRs(s,e)?'🏆 Nuovo record!':'Esercizio completato ✓');
  save();render();
  // passa da solo al prossimo esercizio non completato
  const cards=cardsFor(ui.day),cur=cards.findIndex(x=>x.key===c.key),next=cards.findIndex((x,k)=>k>cur&&!(x.entry&&x.entry.done));
  if(next>=0)setTimeout(()=>goTo(next,true),350);
}
function openInfo(c){
  const ex=exObj(c.exId)||{name:exName(c.exId),group:'Altro'};
  const hist=logged().filter(s=>s.entries.some(e=>e.exId===c.exId)).slice(-5).reverse();
  openSheet(`<div class="sheet-h"><b>${esc(ex.name)}</b><button class="icon" data-a="closeSheet" aria-label="Chiudi">✕</button></div>
  <div class="mut sm">${esc(ex.group)}${c.target?' · obiettivo '+esc(c.target):''} · recupero ${mmss(c.rest)}</div>
  ${c.note?`<p class="notebox">${esc(c.note)}</p>`:''}
  <h3>Ultime sessioni</h3>${hist.length?hist.map(s=>`<div class="hsess"><div class="mut sm">${dF(s.start,{weekday:'short',day:'numeric',month:'short'})} · ${esc(s.name)}</div><ul class="setlist">${s.entries.filter(e=>e.exId===c.exId).flatMap(e=>e.sets).map((x,j)=>`<li><span class="mut">${ord(j)}:</span> ${setTxt(x)}</li>`).join('')}</ul></div>`).join(''):'<p class="mut">Nessuna sessione registrata.</p>'}
  ${c.extra?`<button class="btn wide danger" style="margin-top:14px" data-a="extraDel" data-k="${esc(c.key)}">Rimuovi dall'allenamento di oggi</button>`:''}
  <p class="mut sm">Immagini, muscoli e istruzioni arriveranno nelle prossime versioni.</p>`);
}

export const actions = {
  day:d=>{ui.day=d.id;ui.adding=null;render();scrollTo(0,0)},
  dot:d=>goTo(+d.i,true),
  addOpen:d=>{const c=findCard(d.k);if(!c)return;ui.adding=c.key;ui.addDraft=prefill(c);render()},
  addCancel:()=>{ui.adding=null;render()},
  addSave:d=>{const c=findCard(d.k);if(c)addSave(c)},
  done:d=>{const c=findCard(d.k);if(c)toggleDone(c)},
  rest:d=>{const c=findCard(d.k);if(!c)return;if(!c.rest){toast('Recupero non impostato');return}startTimer(c.rest)},
  info:d=>{const c=findCard(d.k);if(c)openInfo(c)},
  note:d=>{const c=findCard(d.k);if(!c||!c.item)return;
    openSheet(`<div class="sheet-h"><b>Nota: ${esc(exName(c.exId))}</b><button class="icon" data-a="closeSheet" aria-label="Chiudi">✕</button></div>
    <textarea id="noteTxt" class="inp" rows="4" placeholder="es. panca a 15°, spalle basse, aria dentro in negativa">${esc(c.note)}</textarea>
    <button class="btn wide acc" style="margin-top:10px" data-a="noteSave" data-k="${esc(c.key)}">Salva nota</button>`)},
  noteSave:d=>{const c=findCard(d.k);if(!c||!c.item)return;c.item.note=$('#noteTxt').value.trim();save();closeSheet();render()},
  editSet:d=>{const c=findCard(d.k);if(!c||!c.entry)return;const j=+d.j,x=c.entry.sets[j];if(!x)return;
    openSheet(`<div class="sheet-h"><b>${ord(j)} · ${esc(exName(c.exId))}</b><button class="icon" data-a="closeSheet" aria-label="Chiudi">✕</button></div>
    <div class="addform big"><label>Rip<input id="esReps" inputmode="numeric" autocomplete="off" value="${x.reps??''}"></label><label>kg<input id="esKg" inputmode="decimal" autocomplete="off" value="${esc(fmt(x.kg))}"></label></div>
    <button class="btn wide acc" data-a="setSave" data-k="${esc(c.key)}" data-j="${j}">Salva</button><button class="btn wide danger" data-a="setDel" data-k="${esc(c.key)}" data-j="${j}">Elimina serie</button>`)},
  setSave:d=>{const c=findCard(d.k);if(!c||!c.entry)return;const x=c.entry.sets[+d.j],reps=num($('#esReps').value);
    if(reps==null){toast('Inserisci le ripetizioni');return}
    x.reps=reps;x.kg=num($('#esKg').value);if(c.entry.done)refreshPRs(todaySession(ui.day,false),c.entry);save();closeSheet();render()},
  setDel:d=>{const c=findCard(d.k);if(!c||!c.entry)return;const e=c.entry,s=todaySession(ui.day,false);
    e.sets.splice(+d.j,1);if(!e.sets.length&&e.done){e.done=false;delete e.doneAt}refreshPRs(s,e);tidy();save();closeSheet();render()},
  extraAdd:()=>openPicker(id=>{const s=todaySession(ui.day,true);s.entries.push({id:uid(),exId:id,extra:true,sets:[],done:false});
    ui.card[ui.day]=cardsFor(ui.day).length-1;save();render()},ui.day===FREE?'Aggiungi esercizio':'Esercizio extra'),
  extraDel:d=>{const c=findCard(d.k);if(!c||!c.entry)return;if(c.entry.sets.length&&!confirm('Rimuovere l\'esercizio e le serie di oggi?'))return;
    const s=todaySession(ui.day,false);s.entries=s.entries.filter(e=>e!==c.entry);s.prs=s.prs.filter(id=>s.entries.some(e=>e.exId===id));tidy();save();closeSheet();render()}
};

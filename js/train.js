// Schermata "Allena": barra dei giorni, card degli esercizi a scorrimento orizzontale,
// serie registrate con "+", spunta per esercizio completato, timer dal badge del recupero.
import { $, esc, uid, num, fmt, mmss, toast, dF, dayStart } from './util.js';
import { S, FREE, P0, P0_NAME, save, exObj, exName, dayById, anyDay, isCheck, setCount, todaySession, prevSets, recomputePRs, muscleNames, ssGroups, SS_LETTERS, activePending, entryForItem, newPending, scanPending } from './store.js';
import { openExercise, thumbIn } from './exercise.js';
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

/** Card del giorno: esercizi del programma (o in sospeso, per Palestra 0) con le serie di oggi + esercizi extra di oggi.
 *  I superset (lettera del programma o cambiata per oggi) hanno le card accostate, nell'ordine della scheda. */
function cardsFor(key){
  const s=todaySession(key,false),entries=s?s.entries:[],used=new Set(),cards=[];
  if(key===P0)activePending().forEach(p=>{
    const e=entries.find(e=>!used.has(e)&&e.pendId===p.id)||null;if(e)used.add(e);
    cards.push({key:'p'+p.id,exId:p.exId,item:null,pend:p,entry:e,rest:p.rest,target:p.target,note:p.note,ssDef:''});
  });
  else{const day=key===FREE?null:dayById(key);
    if(day)day.items.forEach(it=>{const e=entryForItem({entries},it,used);
      cards.push({key:it.id,exId:it.exId,item:it,entry:e,rest:it.rest,target:it.target,note:it.note,ssDef:it.ss||''})});
  }
  entries.forEach(e=>{if(!used.has(e))cards.push({key:'e'+e.id,exId:e.exId,item:null,entry:e,rest:e.rest??S.settings.rest,target:'',note:'',extra:true,ssDef:''})});
  const ov=(s&&s.ss)||{},letters=cards.map(c=>c.key in ov?ov[c.key]:c.ssDef),groups=ssGroups(letters);
  cards.forEach((c,i)=>{c.ssL=letters[i];c.ss=groups[i]});
  const out=[];
  cards.forEach(c=>{if(out.includes(c))return;if(c.ss)cards.forEach(x=>{if(x.ss&&x.ss.label===c.ss.label)out.push(x)});else out.push(c)});
  return out;
}
const findCard = k => cardsFor(ui.day).find(c=>c.key===k);
function entryFor(c){
  if(c.entry)return c.entry;
  const e={id:uid(),exId:c.exId,itemId:c.item?c.item.id:undefined,pendId:c.pend?c.pend.id:undefined,sets:[],done:false};
  todaySession(ui.day,true).entries.push(e);c.entry=e;return e;
}
/** Elimina gli esercizi del programma rimasti senza serie e le sessioni vuote. */
function tidy(){const s=todaySession(ui.day,false);if(!s)return;
  s.entries=s.entries.filter(e=>e.sets.length||e.done||e.extra||e.postponed);
  if(!s.entries.length&&!(s.ss&&Object.keys(s.ss).length))S.sessions=S.sessions.filter(x=>x!==s);
}
/** Valori proposti per la prossima serie: serie corrispondente dell'ultima sessione, altrimenti l'ultima di oggi. */
function prefill(c){
  const s=todaySession(ui.day,false),n=c.entry?c.entry.sets.length:0;
  const q=prevSets(c.exId,s&&s.id)[n]||(n?c.entry.sets[n-1]:null);
  return q?{reps:q.reps==null?'':String(q.reps),kg:fmt(q.kg)}:{reps:'',kg:''};
}

export function vTrain(){
  const days=S.program.days;scanPending();
  if(!ui.day||(ui.day!==FREE&&ui.day!==P0&&!dayById(ui.day)))ui.day=defaultDay();
  // Palestra 0: visibile se ci sono esercizi in sospeso (o se è già stata aperta oggi)
  const p0=cardsFor(P0),p0n=p0.filter(c=>!(c.entry&&c.entry.done)).length,showP0=p0.length||ui.day===P0;
  let h=`<div class="daybar">${showP0?`<button class="daytab p0${ui.day===P0?' on':''}" data-a="day" data-id="${P0}">${P0_NAME}${p0n?` <span class="cnt">${p0n}</span>`:''}</button>`:''}${days.map(d=>`<button class="daytab${d.id===ui.day?' on':''}" data-a="day" data-id="${d.id}">${esc(d.name)}</button>`).join('')}<button class="daytab${ui.day===FREE?' on':''}" data-a="day" data-id="${FREE}">Libero</button></div>`;
  const cards=cardsFor(ui.day);
  if(!cards.length){
    if(!days.length&&ui.day===FREE)h+=`<div class="empty"><div class="big">🏋️</div><p>Non hai ancora un programma.<br>Crealo, oppure fai un allenamento libero aggiungendo gli esercizi qui sotto.</p><button class="btn acc" data-a="newDay">Crea il programma</button></div>`;
    else if(ui.day===FREE)h+=`<div class="empty"><p>Allenamento libero: scegli gli esercizi sul momento. Il programma non cambia.</p></div>`;
    else if(ui.day===P0)h+=`<div class="empty"><p>Nessun esercizio da recuperare. 💪</p></div>`;
    else h+=`<div class="empty"><p>Questo giorno non ha esercizi.</p><button class="btn" data-a="editDay" data-id="${ui.day}">Modifica il giorno</button></div>`;
  }else{
    h+=`<div class="deck" id="deck">${cards.map((c,i)=>card(c,i,cards.length)).join('')}</div>`;
    // pallini: quelli di un superset sono raggruppati sotto una barra
    const dot=(c,i)=>`<button class="dot${c.entry&&c.entry.done?' ok':''}" data-a="dot" data-i="${i}" aria-label="Esercizio ${i+1}"><i></i></button>`;
    h+=`<div class="dots">${cards.map((c,i)=>(c.ss&&c.ss.pos===0?'<span class="dgrp">':'')+dot(c,i)+(c.ss&&c.ss.pos===c.ss.size-1?'</span>':'')).join('')}</div>`;
  }
  h+=`<button class="btn wide ghost" data-a="extraAdd">${ui.day===FREE?'+ Aggiungi esercizio':'+ Esercizio extra'}</button>`;
  return h;
}
function card(c,i,n){
  const e=c.entry,sets=e?e.sets:[],done=!!(e&&e.done),ex=exObj(c.exId)||{name:exName(c.exId),group:'Altro'};
  const s=todaySession(ui.day,false),prev=prevSets(c.exId,s&&s.id);
  const k=esc(c.key);
  const ss=c.ss,mid=ss&&ss.pos<ss.size-1,nextC=mid?cardsFor(ui.day)[i+1]:null,post=!!(e&&e.postponed),p=c.pend,chk=isCheck(c.exId);
  let h=`<article class="xcard${done?' done':''}${ss?' ss':''}${post?' post':''}" data-k="${k}">
  <div class="xhead"><button class="thumb" data-a="info" data-k="${k}" style="--g:${GROUP_COLORS[ex.group]||GROUP_COLORS.Altro}" aria-label="Dettaglio esercizio">${thumbIn(ex)}</button>
   <div class="grow"><div class="mut sm">${i+1} di ${n}${c.extra?' · extra':''}${ss?` · <button class="sstag" data-a="ssOpen" data-k="${k}">Superset ${ss.label} · ${ss.pos+1} di ${ss.size}</button>`:''}</div><b class="xname">${i+1}. ${esc(ex.name)}</b><div class="mut sm">${esc([ex.group,...muscleNames(ex,'p')].join(' · '))}</div></div>
   <button class="tick${done?' on':''}" data-a="done" data-k="${k}" aria-label="${done?'Togli la spunta':'Esercizio completato'}">✓</button></div>
  <div class="badges">${c.target?`<span class="pill">🎯 ${esc(c.target)}</span>`:''}${c.rest||!(mid||chk)?`<button class="pill acc" data-a="rest" data-k="${k}" aria-label="Avvia il recupero">⏱ ${mmss(c.rest)}</button>`:''}${ss||chk||n<2?'':`<button class="pill ssbtn" data-a="ssOpen" data-k="${k}" aria-label="Superset per oggi">🔗</button>`}${mid?`<button class="pill ssnext${c.rest?' row2':''}" data-a="dot" data-i="${i+1}" aria-label="Esercizio successivo del superset">🔗 poi ${esc(exName(nextC.exId))}</button>`:''}<button class="pill info" data-a="info" data-k="${k}" aria-label="Dettaglio">ⓘ</button></div>`;
  if(p)h+=`<div class="mut sm pfrom">da ${esc((anyDay(p.dayId)||S.sessions.find(x=>x.dayId===p.dayId)||{name:'?'}).name)} · ${dF(p.date,{weekday:'short',day:'numeric',month:'numeric'})}${p.sets?` · ${p.sets} ${p.sets>1?'serie fatte':'serie fatta'}`:''}</div>${c.note?`<p class="notebox">${esc(c.note)}</p>`:''}`;
  if(post)h+=`<div class="postbox">⏭ Rimandato a ${P0_NAME}</div>`;
  if(c.item)h+=`<button class="note${c.note?'':' empty'}" data-a="note" data-k="${k}">${c.note?esc(c.note):'+ Aggiungi una nota'}</button>`;
  h+=`<ol class="sets">${sets.map((x,j)=>`<li><button class="setline" data-a="editSet" data-k="${k}" data-j="${j}"><span class="mut">${ord(j)}</span><b>${setTxt(x)}</b><span class="mut">✎</span></button></li>`).join('')}</ol>`;
  if(prev.length)h+=`<div class="mut sm last">Ultima volta: ${prev.map(x=>`${x.reps}×${x.kg!=null?fmt(x.kg):'c.l.'}`).join(' · ')}</div>`;
  if(chk)return h+`</article>`; // solo spunta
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
  e.sets.push({kg,reps,t:now});s.end=Math.max(s.end,now);recomputePRs();
  ui.adding=null;save();render();
  // superset: si passa da solo all'esercizio successivo del gruppo non ancora completato (in giro)
  if(c.ss&&c.ss.size>1){const cards=cardsFor(ui.day),cur=cards.findIndex(x=>x.key===c.key),first=cur-c.ss.pos;
    for(let s=1;s<c.ss.size;s++){const j=first+(c.ss.pos+s)%c.ss.size,x=cards[j];if(x&&!(x.entry&&x.entry.done)){setTimeout(()=>goTo(j,true),300);break}}}
}
function toggleDone(c){
  const chk=isCheck(c.exId);
  if(!chk&&(!c.entry||!c.entry.sets.length)){toast('Aggiungi almeno una serie');return}
  const e=entryFor(c),s=todaySession(ui.day,false);
  if(e.done){e.done=false;delete e.doneAt;tidy();recomputePRs();save();render();return}
  e.done=true;e.doneAt=Date.now();recomputePRs();
  toast(s.prs.includes(e.exId)?'🏆 Nuovo record!':'Esercizio completato ✓');
  save();render();
  // passa da solo al prossimo esercizio non completato
  const cards=cardsFor(ui.day),cur=cards.findIndex(x=>x.key===c.key),next=cards.findIndex((x,k)=>k>cur&&!(x.entry&&x.entry.done));
  if(next>=0)setTimeout(()=>goTo(next,true),350);
}
function openInfo(c){
  openExercise(c.exId,{
    head:`<div class="mut sm">${c.target?'Obiettivo '+esc(c.target)+(isCheck(c.exId)?'':' · '):''}${isCheck(c.exId)?'':`recupero ${mmss(c.rest)}`}</div>${c.note?`<p class="notebox">${esc(c.note)}</p>`:''}`,
    foot:c.extra?`<button class="btn wide danger" style="margin-top:14px" data-a="extraDel" data-k="${esc(c.key)}">Rimuovi dall'allenamento di oggi</button>`
      :c.pend?`<button class="btn wide danger" style="margin-top:14px" data-a="pendDrop" data-k="${esc(c.key)}">Togli da ${P0_NAME}</button>`
      :c.item&&!isCheck(c.exId)?(c.entry&&c.entry.postponed?`<button class="btn wide" style="margin-top:14px" data-a="postpone" data-k="${esc(c.key)}">↩ Annulla il rinvio</button>`
        :`<button class="btn wide" style="margin-top:14px" data-a="postpone" data-k="${esc(c.key)}">⏭ Rimanda a ${P0_NAME}</button>`):''});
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
    x.reps=reps;x.kg=num($('#esKg').value);recomputePRs();save();closeSheet();render()},
  setDel:d=>{const c=findCard(d.k);if(!c||!c.entry)return;const e=c.entry;
    e.sets.splice(+d.j,1);if(!e.sets.length&&e.done){e.done=false;delete e.doneAt}tidy();recomputePRs();save();closeSheet();render()},
  postpone:d=>{const c=findCard(d.k);if(!c||!c.item)return;const s=todaySession(ui.day,true),e=entryFor(c);
    if(e.postponed){e.postponed=false;S.pending=S.pending.filter(p=>!(p.itemId===c.item.id&&dayStart(p.date)===dayStart(s.start)));tidy();toast('Rinvio annullato')}
    else{e.postponed=true;S.pending.push(newPending(s,c.item,e));toast('Rimandato a '+P0_NAME)}
    save();closeSheet();render()},
  pendDrop:d=>{const c=findCard(d.k);if(!c||!c.pend||!confirm(`Togliere "${exName(c.exId)}" da ${P0_NAME}?`))return;
    S.pending=S.pending.filter(p=>p!==c.pend);if(c.entry&&!c.entry.sets.length){const s=todaySession(ui.day,false);s.entries=s.entries.filter(e=>e!==c.entry);tidy()}
    save();closeSheet();render()},
  ssOpen:d=>{const cards=cardsFor(ui.day),c=cards.find(x=>x.key===d.k);if(!c)return;
    const inG=x=>x===c||(c.ss&&x.ss&&x.ss.label===c.ss.label);
    openSheet(`<div class="sheet-h"><b class="grow">🔗 Superset per oggi</b><button class="icon" data-a="closeSheet" aria-label="Chiudi">✕</button></div>
    <p class="mut sm">Scegli gli esercizi da fare in serie con <b>${esc(exName(c.exId))}</b>, nell'ordine della scheda. Vale solo per l'allenamento di oggi: il programma non cambia.</p>
    <div class="sspick">${cards.filter(x=>!isCheck(x.exId)).map(x=>`<label><input type="checkbox" data-ssk="${esc(x.key)}"${inG(x)?' checked':''}${x===c?' disabled':''}><span class="grow">${esc(exName(x.exId))}</span>${x.ss&&!inG(x)?`<span class="sstag">${x.ss.label}</span>`:''}</label>`).join('')}</div>
    <button class="btn wide acc" data-a="ssSave" data-k="${esc(c.key)}">Salva</button>`)},
  ssSave:d=>{const cards=cardsFor(ui.day),c=cards.find(x=>x.key===d.k);if(!c)return;
    const sel=[c.key,...[...document.querySelectorAll('[data-ssk]:checked')].map(i=>i.dataset.ssk).filter(k=>k!==c.key)];
    const L=c.ss?c.ss.label:SS_LETTERS.find(l=>!cards.some(x=>x.ssL===l));if(!L){toast('Troppi superset');return}
    const s=todaySession(ui.day,true);s.ss=s.ss||{};
    // da solo: esce dal gruppo (gli altri restano insieme); altrimenti il gruppo diventa esattamente la selezione
    if(sel.length<2)s.ss[c.key]='';
    else{cards.forEach(x=>{if(x.ssL===L&&!sel.includes(x.key))s.ss[x.key]=''});sel.forEach(k=>{s.ss[k]=L})}
    save();closeSheet();ui.card[ui.day]=Math.max(0,cardsFor(ui.day).findIndex(x=>x.key===c.key));render()},
  extraAdd:()=>openPicker(id=>{const s=todaySession(ui.day,true);s.entries.push({id:uid(),exId:id,extra:true,sets:[],done:false});
    ui.card[ui.day]=cardsFor(ui.day).length-1;save();render()},ui.day===FREE?'Aggiungi esercizio':'Esercizio extra'),
  extraDel:d=>{const c=findCard(d.k);if(!c||!c.entry)return;if(c.entry.sets.length&&!confirm('Rimuovere l\'esercizio e le serie di oggi?'))return;
    const s=todaySession(ui.day,false);s.entries=s.entries.filter(e=>e!==c.entry);tidy();recomputePRs();save();closeSheet();render()}
};

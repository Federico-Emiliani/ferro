// Schermata "Diario": calendario (settimana o mese) ed esercizi svolti nel giorno selezionato.
// Dal diario si modificano le serie dei giorni passati e si recuperano allenamenti non registrati.
import { DAY, $, esc, uid, num, fmt, dF, cap, rel, dayStart, weekStart, addDays, toast } from './util.js';
import { S, FREE, save, exObj, exName, dayById, isCheck, sessionOn, sessionsOn, prevSets, recomputePRs, logged } from './store.js';
import { ui, render, openSheet, closeSheet, openPicker } from './ui.js';
import { GROUP_COLORS } from './train.js';
import { thumbIn } from './exercise.js';

const WD = ['L','M','M','G','V','S','D'];
const setTxt = x => `${x.reps} rip × ${x.kg!=null?fmt(x.kg)+' kg':'corpo libero'}`;
const ord = j => `${j+1}ª serie`;
const today = () => dayStart(Date.now());
const sel = () => {if(!ui.diaryDate||ui.diaryDate>today())ui.diaryDate=today();return ui.diaryDate};
const findSess = id => S.sessions.find(s=>s.id===id);
const findEntry = (sid,eid) => {const s=findSess(sid);return s?[s,s.entries.find(e=>e.id===eid)]:[null,null]};

/* ============ calendario ============ */
function dayBtn(t,{dim=false}={}){
  const has=ui._has.has(t),fut=t>today(),cls=['cday',t===sel()?'sel':'',t===today()?'today':'',has?'has':'',dim?'dim':''].filter(Boolean).join(' ');
  return `<button class="${cls}" data-a="dPick" data-t="${t}"${fut?' disabled':''} aria-label="${dF(t,{weekday:'long',day:'numeric',month:'long'})}${has?', con allenamento':''}"><b>${new Date(t).getDate()}</b><i></i></button>`;
}
function calendar(){
  const t=sel(),month=ui.diaryMonth;
  ui._has=new Set(logged().map(s=>dayStart(s.start)));
  const title=cap(dF(t,{month:'long',year:'numeric'}));
  const nextOff=month?(()=>{const d=new Date(t);return new Date(d.getFullYear(),d.getMonth()+1,1).getTime()>today()})():addDays(weekStart(t),7)>today();
  let h=`<div class="cal"><div class="calhead"><button class="icon" data-a="dMove" data-v="-1" aria-label="${month?'Mese precedente':'Settimana precedente'}">‹</button>
    <b class="grow center">${title}</b><button class="icon" data-a="dMove" data-v="1" aria-label="${month?'Mese successivo':'Settimana successiva'}"${nextOff?' disabled':''}>›</button></div>
    <div class="cgrid wd">${WD.map(w=>`<span>${w}</span>`).join('')}</div>`;
  if(!month){const w0=weekStart(t);h+=`<div class="cgrid">${[0,1,2,3,4,5,6].map(k=>dayBtn(addDays(w0,k))).join('')}</div>`}
  else{const d=new Date(t),m=d.getMonth(),first=new Date(d.getFullYear(),m,1).getTime();
    let c=weekStart(first);const cells=[];
    do{for(let k=0;k<7;k++){cells.push(dayBtn(c,{dim:new Date(c).getMonth()!==m}));c=addDays(c,1)}}while(new Date(c).getMonth()===m);
    h+=`<div class="cgrid">${cells.join('')}</div>`}
  h+=`<div class="calfoot"><button class="btn sm ghost" data-a="dToggle">${month?'▴ Settimana':'▾ Mese'}</button>${t!==today()?'<button class="btn sm ghost" data-a="dToday">Oggi</button>':''}</div></div>`;
  return h;
}

/* ============ elenco del giorno ============ */
function backupBanner(){const st=S.settings;if(logged().length<3||Date.now()-st.lastExport<30*DAY)return'';
  return `<div class="banner"><span class="grow">Ultimo backup: <b>${st.lastExport?rel(st.lastExport):'mai'}</b>. I dati sono solo su questo telefono.</span><button class="btn sm acc" data-a="export">Esporta</button></div>`}
function thumb(exId){const ex=exObj(exId)||{name:exName(exId),group:'Altro'};
  return `<span class="thumb sm" style="--g:${GROUP_COLORS[ex.group]||GROUP_COLORS.Altro}">${thumbIn(ex)}</span>`}
export function vDiary(){
  const t=sel(),ss=sessionsOn(t).filter(s=>s.entries.length);
  let h=backupBanner()+calendar();
  h+=`<h2 class="sec">${cap(dF(t,{weekday:'long',day:'numeric',month:'long'}))}${t===today()?' · oggi':''}</h2>`;
  if(!ss.length)h+=`<div class="empty sm">Nessun allenamento registrato in questo giorno.</div>`;
  ss.forEach(s=>{
    h+=`<div class="dsess"><div class="row"><b class="grow">${esc(s.name)}</b>${s.prs.length?`<span class="badge">🏆 ${s.prs.length}</span>`:''}<button class="icon red" data-a="dSessDel" data-s="${s.id}" aria-label="Elimina allenamento">🗑</button></div>`;
    h+=s.entries.map(e=>`<button class="card drow" data-a="dEntry" data-s="${s.id}" data-e="${e.id}">${thumb(e.exId)}
      <span class="grow"><span class="row" style="gap:6px;flex-wrap:wrap">${e.done?'<span class="ok-badge">Completato</span>':''}${s.prs.includes(e.exId)&&e.done?'<span class="badge" style="margin:0">RECORD</span>':''}</span>
      <b class="dname">${esc(exName(e.exId))}</b>
      <span class="dsets">${e.sets.length?e.sets.map((x,j)=>`<span>${ord(j)}: ${setTxt(x)}</span>`).join(''):isCheck(e.exId)?'':'<span class="mut">Nessuna serie: tocca per compilare</span>'}</span></span>
      <span class="chev" aria-hidden="true">›</span></button>`).join('');
    h+=`</div>`;
  });
  h+=`<button class="btn wide acc" data-a="dAdd">+ Aggiungi a questo giorno</button>`;
  return h;
}

/* ============ dettaglio di un esercizio in un giorno ============ */
function openEntry(sid,eid){
  const [s,e]=findEntry(sid,eid);if(!e)return;
  const n=e.sets.length,q=prevSets(e.exId,s.id,s.start)[n]||(n?e.sets[n-1]:null);
  ui.dDraft={reps:q&&q.reps!=null?String(q.reps):'',kg:q?fmt(q.kg):''};
  openSheet(`<div class="sheet-h">${thumb(e.exId)}<b>${esc(exName(e.exId))}</b><button class="icon" data-a="exOpen" data-id="${e.exId}" aria-label="Scheda esercizio">ⓘ</button><button class="icon" data-a="closeSheet" aria-label="Chiudi">✕</button></div>
  <div class="mut sm">${cap(dF(s.start,{weekday:'long',day:'numeric',month:'long',year:'numeric'}))} · ${esc(s.name)}</div>
  <ol class="sets">${e.sets.map((x,j)=>`<li><button class="setline" data-a="dSet" data-s="${s.id}" data-e="${e.id}" data-j="${j}"><span class="mut">${ord(j)}</span><b>${setTxt(x)}</b><span class="mut">✎</span></button></li>`).join('')}</ol>
  ${isCheck(e.exId)?'':`<div class="addform"><label>Rip<input id="dReps" inputmode="numeric" autocomplete="off" value="${esc(ui.dDraft.reps)}"></label><label>kg<input id="dKg" inputmode="decimal" autocomplete="off" value="${esc(ui.dDraft.kg)}"></label><button class="btn acc" data-a="dAddSet" data-s="${s.id}" data-e="${e.id}">+ Serie</button></div>`}
  <button class="btn wide${e.done?'':' acc'}" style="margin-top:14px" data-a="dDone" data-s="${s.id}" data-e="${e.id}">${e.done?'Togli la spunta':'✓ Segna come completato'}</button>
  <button class="btn wide danger" data-a="dDel" data-s="${s.id}" data-e="${e.id}">Elimina l'esercizio da questo giorno</button>`);
}
function refresh(sid,eid){recomputePRs();save();render();if(eid&&findEntry(sid,eid)[1])openEntry(sid,eid);else closeSheet()}
function dropIfEmpty(s){if(!s.entries.length)S.sessions=S.sessions.filter(x=>x!==s)}

/* ============ aggiunta a un giorno ============ */
function openAdd(){
  const t=sel(),days=S.program.days,ex=sessionsOn(t).find(s=>s.entries.length);
  const def=ex?(ex.dayId&&dayById(ex.dayId)?ex.dayId:FREE):(days[0]?days[0].id:FREE);
  openSheet(`<div class="sheet-h"><b>Aggiungi a ${dF(t,{weekday:'long',day:'numeric',month:'long'})}</b><button class="icon" data-a="closeSheet" aria-label="Chiudi">✕</button></div>
  <label class="lbl" for="dTarget">Registra nell'allenamento</label>
  <select id="dTarget" class="inp">${days.map(d=>`<option value="${d.id}"${d.id===def?' selected':''}>${esc(d.name)}</option>`).join('')}<option value="${FREE}"${def===FREE?' selected':''}>Libero</option></select>
  <button class="btn wide acc" style="margin-top:12px" data-a="dAddEx">+ Un esercizio</button>
  <button class="btn wide" data-a="dAddDay">+ Tutti gli esercizi del giorno scelto</button>`);
}
function addExercise(key,exId){
  const s=sessionOn(sel(),key,true),day=key===FREE?null:dayById(key);
  const used=new Set(s.entries.map(e=>e.itemId)),it=day&&day.items.find(i=>i.exId===exId&&!used.has(i.id));
  const e={id:uid(),exId,sets:[],done:false};if(it)e.itemId=it.id;else e.extra=true;
  s.entries.push(e);return [s,e];
}

export const actions = {
  dPick:d=>{ui.diaryDate=+d.t;if(ui.diaryMonth)ui.diaryMonth=false;render()},
  dMove:d=>{const t=sel(),v=+d.v;let n;
    if(ui.diaryMonth){const x=new Date(t);n=new Date(x.getFullYear(),x.getMonth()+v,1).getTime()}else n=addDays(t,7*v);
    ui.diaryDate=Math.min(n,today());render()},
  dToggle:()=>{ui.diaryMonth=!ui.diaryMonth;render()},
  dToday:()=>{ui.diaryDate=today();render()},
  dEntry:d=>openEntry(d.s,d.e),
  dSet:d=>{const [s,e]=findEntry(d.s,d.e);if(!e)return;const j=+d.j,x=e.sets[j];
    openSheet(`<div class="sheet-h"><b>${ord(j)} · ${esc(exName(e.exId))}</b><button class="icon" data-a="dEntry" data-s="${s.id}" data-e="${e.id}" aria-label="Indietro">✕</button></div>
    <div class="addform big"><label>Rip<input id="esReps" inputmode="numeric" autocomplete="off" value="${x.reps??''}"></label><label>kg<input id="esKg" inputmode="decimal" autocomplete="off" value="${esc(fmt(x.kg))}"></label></div>
    <button class="btn wide acc" data-a="dSetSave" data-s="${s.id}" data-e="${e.id}" data-j="${j}">Salva</button><button class="btn wide danger" data-a="dSetDel" data-s="${s.id}" data-e="${e.id}" data-j="${j}">Elimina serie</button>`)},
  dSetSave:d=>{const [,e]=findEntry(d.s,d.e);if(!e)return;const reps=num($('#esReps').value);if(reps==null){toast('Inserisci le ripetizioni');return}
    const x=e.sets[+d.j];x.reps=reps;x.kg=num($('#esKg').value);refresh(d.s,d.e)},
  dSetDel:d=>{const [,e]=findEntry(d.s,d.e);if(!e)return;e.sets.splice(+d.j,1);if(!e.sets.length){e.done=false;delete e.doneAt}refresh(d.s,d.e)},
  dAddSet:d=>{const [,e]=findEntry(d.s,d.e);if(!e)return;const reps=num($('#dReps').value),kg=num($('#dKg').value);
    if(reps==null){toast('Inserisci le ripetizioni');return}
    e.sets.push({kg,reps});refresh(d.s,d.e)},
  dDone:d=>{const [s,e]=findEntry(d.s,d.e);if(!e)return;
    if(e.done){e.done=false;delete e.doneAt;refresh(d.s,d.e);return}
    if(!e.sets.length&&!isCheck(e.exId)){toast('Aggiungi almeno una serie');return}
    e.done=true;e.doneAt=Date.now();recomputePRs();toast(s.prs.includes(e.exId)?'🏆 Nuovo record!':'Esercizio completato ✓');refresh(d.s,d.e)},
  dDel:d=>{const [s,e]=findEntry(d.s,d.e);if(!e)return;if(e.sets.length&&!confirm(`Eliminare ${exName(e.exId)} e le sue serie da questo giorno?`))return;
    s.entries=s.entries.filter(x=>x!==e);dropIfEmpty(s);refresh()},
  dSessDel:d=>{const s=findSess(d.s);if(!s||!confirm(`Eliminare definitivamente l'allenamento "${s.name}" di questo giorno?`))return;
    S.sessions=S.sessions.filter(x=>x!==s);refresh()},
  dAdd:()=>openAdd(),
  dAddEx:()=>{const key=$('#dTarget').value;openPicker(id=>{const [s,e]=addExercise(key,id);save();render();openEntry(s.id,e.id)},'Esercizio da aggiungere')},
  dAddDay:()=>{const key=$('#dTarget').value,day=dayById(key);if(!day){toast('Scegli un giorno del programma');return}
    if(!day.items.length){toast('Questo giorno del programma non ha esercizi');return}
    const s=sessionOn(sel(),key,true),used=new Set(s.entries.map(e=>e.itemId));let n=0;
    day.items.forEach(it=>{if(!used.has(it.id)){s.entries.push({id:uid(),exId:it.exId,itemId:it.id,sets:[],done:false});n++}});
    save();closeSheet();render();toast(n?`Aggiunti ${n} esercizi: tocca per compilare le serie`:'Gli esercizi sono già presenti')}
};

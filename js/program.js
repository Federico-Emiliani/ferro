// Schermata "Programma": giorni del programma unico, con esercizi, obiettivo, recupero e nota, più l'archivio delle schede.
import { $, esc, uid, mmss, dF, toast } from './util.js';
import { S, save, exName, isCheck, supersets, SS_LETTERS } from './store.js';
import { ui, render, openPicker, openSheet, closeSheet } from './ui.js';

const REST_OPTIONS = [0,15,30,45,60,75,90,105,120,150,180,210,240,300];
const clone = o => JSON.parse(JSON.stringify(o));

const progName = () => S.program.name||'Scheda attuale';
const plDays = n => `${n} ${n===1?'giorno':'giorni'}`;
/** Elenco degli esercizi di un giorno, in sola lettura. */
function itemList(d){
  const ss=supersets(d.items);
  return `<ul class="setlist" style="margin-top:8px">${d.items.map((it,i)=>{const g=ss[i],mid=g&&g.pos<g.size-1;
    const info=isCheck(it.exId)?esc(it.target||''):`${esc(it.target||'—')} · ${mid&&!it.rest?'superset':mmss(it.rest)}`;
    return `<li${g?' class="ssli"':''}>${g?`<span class="sstag">${g.label}${g.pos+1}</span> `:''}${info?`<span class="mut">${info}</span> &nbsp;`:''}${esc(exName(it.exId))}</li>`}).join('')||'<li class="mut">Nessun esercizio</li>'}</ul>`;
}
export function vProgram(){
  if(ui.editDay)return vDayEdit();
  const days=S.program.days;
  let h='';
  if(!days.length)h+=`<div class="empty"><div class="big">📋</div><p>Il programma è diviso in giorni (es. "Giorno 1 – Petto/Spalle").<br>Ogni giorno ha i suoi esercizi, con obiettivo, recupero e nota.</p></div>`;
  else h+=`<div class="row" style="margin:0 2px 10px"><b class="grow">${esc(progName())}</b><button class="btn sm" data-a="progMenu">Gestisci scheda</button></div>`;
  h+=days.map((d,k)=>`<div class="card"><div class="row"><b class="grow">${esc(d.name)}</b>
    ${k>0?`<button class="icon" data-a="dayMove" data-k="${k}" data-v="-1" aria-label="Sposta su">↑</button>`:''}${k<days.length-1?`<button class="icon" data-a="dayMove" data-k="${k}" data-v="1" aria-label="Sposta giù">↓</button>`:''}
    <button class="btn sm" data-a="editDay" data-id="${d.id}">Modifica</button></div>
    ${itemList(d)}</div>`).join('');
  h+=`<button class="btn wide acc" data-a="newDay">+ Nuovo giorno</button>`;
  if(S.archive.length)h+=`<h2 class="sec">Archivio schede</h2>`+[...S.archive].sort((a,b)=>b.date-a.date).map(a=>`<button class="card row" style="display:flex" data-a="archOpen" data-id="${a.id}"><span class="grow"><b>${esc(a.name)}</b><br><span class="mut sm">${plDays(a.days.length)} · archiviata il ${dF(a.date,{day:'numeric',month:'short',year:'numeric'})}</span></span><span class="chev" aria-hidden="true">›</span></button>`).join('');
  return h;
}
function vDayEdit(){
  const d=ui.editDay,ss=supersets(d.items);
  let h=`<div class="card"><label class="lbl" for="dayname">Nome del giorno</label><input id="dayname" class="inp" data-df="name" value="${esc(d.name)}" placeholder="es. Giorno 1 – Petto/Spalle"></div>`;
  d.items.forEach((it,k)=>{
    const opts=REST_OPTIONS.includes(+it.rest)?REST_OPTIONS:[...REST_OPTIONS,+it.rest].sort((a,b)=>a-b);
    const inSS=ss[k],chk=isCheck(it.exId);
    h+=`<div class="card${inSS?' ssedit':''}"><div class="exhead">${inSS?`<span class="sstag">${inSS.label}${inSS.pos+1}</span>`:''}<b class="grow">${k+1}. ${esc(exName(it.exId))}</b>
    <button class="icon" data-a="itemMove" data-k="${k}" data-v="-1" aria-label="Su">↑</button><button class="icon" data-a="itemMove" data-k="${k}" data-v="1" aria-label="Giù">↓</button><button class="icon red" data-a="itemDel" data-k="${k}" aria-label="Rimuovi">✕</button></div>
    <div class="dgrid"><label>Obiettivo<input class="inp" data-df="target" data-k="${k}" value="${esc(it.target)}" placeholder="4x6-8" autocomplete="off"></label>
    ${chk?'':`<label>Recupero<select class="inp" data-df="rest" data-k="${k}">${opts.map(v=>`<option value="${v}"${v===+it.rest?' selected':''}>${v?mmss(v):'nessuno'}</option>`).join('')}</select></label>`}</div>
    ${chk?'':`<div class="ssrow"><span class="lbl">🔗 Superset</span>${['',...SS_LETTERS].map(l=>`<button class="sschip${(it.ss||'')===l?' on':''}" data-a="itemSS" data-k="${k}" data-v="${l}" aria-pressed="${(it.ss||'')===l}">${l||'–'}</button>`).join('')}</div>`}
    <label class="lbl" style="margin-top:10px">Nota<textarea class="inp" data-df="note" data-k="${k}" rows="2" placeholder="es. panca a 15°, spalle basse">${esc(it.note)}</textarea></label></div>`;
  });
  h+=`<button class="btn wide ghost" data-a="dayAddEx">+ Aggiungi esercizio</button><button class="btn wide acc" data-a="saveDay">Salva giorno</button><button class="btn wide ghost" data-a="cancelDay">Annulla</button>`;
  if(d.id)h+=`<button class="btn wide ghost" data-a="dupDay">Duplica giorno</button><button class="btn wide danger" data-a="delDay">Elimina giorno</button>`;
  return h;
}
function saveDay(){
  const d=ui.editDay,days=S.program.days;
  d.name=(d.name||'').trim()||('Giorno '+(days.length+(d.id?0:1)));
  d.items=d.items.map(it=>({id:it.id||uid(),exId:it.exId,target:String(it.target||'').trim(),rest:Math.max(0,parseInt(it.rest)||0),note:String(it.note||'').trim(),...(it.ss?{ss:it.ss}:{})}));
  // una lettera usata da un solo esercizio non forma un superset: si toglie
  const ss=supersets(d.items);d.items.forEach((it,i)=>{if(!ss[i])delete it.ss});
  if(d.id){const k=days.findIndex(x=>x.id===d.id);days[k]=d}else{d.id=uid();days.push(d);if(days.length===1)ui.day=null} // col primo giorno creato, Allena lo apre
  ui.editDay=null;save();render();toast('Giorno salvato');
}

/* ============ archivio delle schede ============ */
/** Sposta la scheda attuale in archivio (se ha dei giorni) e mette al suo posto quella indicata. */
function swapProgram(next){
  if(S.program.days.length)S.archive.push({id:uid(),name:S.program.name||'Scheda del '+dF(Date.now(),{day:'numeric',month:'long',year:'numeric'}),date:Date.now(),days:S.program.days});
  S.program=next;ui.day=null;ui.card={};ui.adding=null;ui.editDay=null;save();closeSheet();render();scrollTo(0,0);
}
const archById = id => S.archive.find(a=>a.id===id);
const moveTxt = () => S.program.days.length?`\nLa scheda in uso (${progName()}) passa in archivio.`:'';

export const actions = {
  progMenu:()=>openSheet(`<div class="sheet-h"><b>Gestisci scheda</b><button class="icon" data-a="closeSheet" aria-label="Chiudi">✕</button></div>
    <label class="lbl" for="progName">Nome della scheda</label><input id="progName" class="inp" value="${esc(S.program.name)}" placeholder="es. Jump set – gennaio" autocomplete="off">
    <button class="btn wide acc" style="margin-top:10px" data-a="progRename">Salva nome</button>
    <button class="btn wide" data-a="progArchive">🗄 Archivia e inizia una scheda vuota</button>
    <p class="mut sm">La scheda archiviata resta qui sotto, in "Archivio schede": puoi riprenderla o usarla come base. Diario, progressi e Palestra 0 non cambiano.</p>`),
  progRename:()=>{S.program.name=$('#progName').value.trim();save();closeSheet();render()},
  progArchive:()=>{const n=$('#progName').value.trim();if(!confirm('Archiviare la scheda attuale e iniziarne una vuota?'))return;S.program.name=n;swapProgram({name:'',days:[]});toast('Scheda archiviata')},
  archOpen:d=>{const a=archById(d.id);if(!a)return;
    openSheet(`<div class="sheet-h"><b>${esc(a.name)}</b><button class="icon" data-a="closeSheet" aria-label="Chiudi">✕</button></div>
    ${a.days.map(x=>`<h3>${esc(x.name)}</h3>${itemList(x)}`).join('')}
    <button class="btn wide acc" style="margin-top:16px" data-a="archUse" data-id="${a.id}">↩ Riprendi questa scheda</button>
    <button class="btn wide" data-a="archCopy" data-id="${a.id}">Nuova scheda partendo da questa</button>
    <button class="btn wide danger" data-a="archDel" data-id="${a.id}">Elimina dall'archivio</button>`)},
  archUse:d=>{const a=archById(d.id);if(!a||!confirm(`Riprendere "${a.name}"?${moveTxt()}`))return;
    S.archive=S.archive.filter(x=>x!==a);swapProgram({name:a.name,days:a.days});toast('Scheda ripresa')},
  archCopy:d=>{const a=archById(d.id);if(!a||!confirm(`Creare una nuova scheda partendo da "${a.name}"?${moveTxt()}`))return;
    // copia con id nuovi: l'originale in archivio e il suo storico restano separati
    swapProgram({name:a.name+' (nuova)',days:clone(a.days).map(x=>({...x,id:uid(),items:x.items.map(it=>({...it,id:uid()}))}))});toast('Nuova scheda creata')},
  archDel:d=>{const a=archById(d.id);if(!a||!confirm(`Eliminare "${a.name}" dall'archivio? Lo storico degli allenamenti resta.`))return;
    S.archive=S.archive.filter(x=>x!==a);save();closeSheet();render()},
  newDay:()=>{ui.tab='program';ui.editDay={id:null,name:'Giorno '+(S.program.days.length+1),items:[]};render();scrollTo(0,0)},
  editDay:d=>{const day=S.program.days.find(x=>x.id===d.id);if(!day)return;ui.tab='program';ui.editDay=clone(day);render();scrollTo(0,0)},
  saveDay:()=>saveDay(),
  cancelDay:()=>{ui.editDay=null;render()},
  dupDay:()=>{const days=S.program.days,k=days.findIndex(x=>x.id===ui.editDay.id),c=clone(days[k]);
    c.id=uid();c.name+=' (copia)';c.items.forEach(it=>{it.id=uid()});days.splice(k+1,0,c);ui.editDay=null;save();render();toast('Giorno duplicato')},
  delDay:()=>{if(!confirm('Eliminare questo giorno? Lo storico degli allenamenti resta.'))return;
    S.program.days=S.program.days.filter(x=>x.id!==ui.editDay.id);ui.editDay=null;save();render()},
  dayMove:d=>{const a=S.program.days,i=+d.k,j=i+ +d.v;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];save();render()},
  dayAddEx:()=>openPicker(id=>{ui.editDay.items.push({id:uid(),exId:id,target:isCheck(id)?'':'3x8-10',rest:isCheck(id)?0:S.settings.rest,note:''});render();setTimeout(()=>scrollTo(0,document.body.scrollHeight),50)}),
  itemMove:d=>{const it=ui.editDay.items,i=+d.k,j=i+ +d.v;if(j<0||j>=it.length)return;[it[i],it[j]]=[it[j],it[i]];render()},
  itemDel:d=>{ui.editDay.items.splice(+d.k,1);render()},
  itemSS:d=>{const it=ui.editDay.items[+d.k];if(!it)return;if(d.v)it.ss=d.v;else delete it.ss;render()}
};

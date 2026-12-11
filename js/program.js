// Schermata "Programma": giorni del programma unico, con esercizi, obiettivo, recupero e nota.
import { esc, uid, mmss, toast } from './util.js';
import { S, save, exName, supersets } from './store.js';
import { ui, render, openPicker } from './ui.js';

const REST_OPTIONS = [0,15,30,45,60,75,90,105,120,150,180,210,240,300];
const clone = o => JSON.parse(JSON.stringify(o));

export function vProgram(){
  if(ui.editDay)return vDayEdit();
  const days=S.program.days;
  let h='';
  if(!days.length)h+=`<div class="empty"><div class="big">📋</div><p>Il programma è diviso in giorni (es. "Giorno 1 – Petto/Spalle").<br>Ogni giorno ha i suoi esercizi, con obiettivo, recupero e nota.</p></div>`;
  h+=days.map((d,k)=>`<div class="card"><div class="row"><b class="grow">${esc(d.name)}</b>
    ${k>0?`<button class="icon" data-a="dayMove" data-k="${k}" data-v="-1" aria-label="Sposta su">↑</button>`:''}${k<days.length-1?`<button class="icon" data-a="dayMove" data-k="${k}" data-v="1" aria-label="Sposta giù">↓</button>`:''}
    <button class="btn sm" data-a="editDay" data-id="${d.id}">Modifica</button></div>
    <ul class="setlist" style="margin-top:8px">${(ss=>d.items.map((it,i)=>`<li${ss[i]?' class="ssli"':''}>${ss[i]?`<span class="sstag">${ss[i].label}${ss[i].pos+1}</span> `:''}<span class="mut">${esc(it.target||'—')} · ${ss[i]&&ss[i].pos<ss[i].size-1?'superset':mmss(it.rest)}</span> &nbsp;${esc(exName(it.exId))}</li>`).join(''))(supersets(d.items))||'<li class="mut">Nessun esercizio</li>'}</ul></div>`).join('');
  return h+`<button class="btn wide acc" data-a="newDay">+ Nuovo giorno</button>`;
}
function vDayEdit(){
  const d=ui.editDay,ss=supersets(d.items);
  let h=`<div class="card"><label class="lbl" for="dayname">Nome del giorno</label><input id="dayname" class="inp" data-df="name" value="${esc(d.name)}" placeholder="es. Giorno 1 – Petto/Spalle"></div>`;
  d.items.forEach((it,k)=>{
    const opts=REST_OPTIONS.includes(+it.rest)?REST_OPTIONS:[...REST_OPTIONS,+it.rest].sort((a,b)=>a-b);
    const inSS=ss[k],mid=inSS&&inSS.pos<inSS.size-1;
    h+=`<div class="card${inSS?' ssedit':''}"><div class="exhead">${inSS?`<span class="sstag">${inSS.label}${inSS.pos+1}</span>`:''}<b class="grow">${k+1}. ${esc(exName(it.exId))}</b>
    <button class="icon" data-a="itemMove" data-k="${k}" data-v="-1" aria-label="Su">↑</button><button class="icon" data-a="itemMove" data-k="${k}" data-v="1" aria-label="Giù">↓</button><button class="icon red" data-a="itemDel" data-k="${k}" aria-label="Rimuovi">✕</button></div>
    <div class="dgrid"><label>Obiettivo<input class="inp" data-df="target" data-k="${k}" value="${esc(it.target)}" placeholder="4x6-8" autocomplete="off"></label>
    <label>Recupero${mid?'<select class="inp" disabled><option>nessuno (superset)</option></select>':`<select class="inp" data-df="rest" data-k="${k}">${opts.map(v=>`<option value="${v}"${v===+it.rest?' selected':''}>${v?mmss(v):'nessuno'}</option>`).join('')}</select>`}</label></div>
    <label class="lbl" style="margin-top:10px">Nota<textarea class="inp" data-df="note" data-k="${k}" rows="2" placeholder="es. panca a 15°, spalle basse">${esc(it.note)}</textarea></label></div>`;
    if(k<d.items.length-1)h+=`<button class="sslink${it.link?' on':''}" data-a="itemLink" data-k="${k}" aria-pressed="${!!it.link}">🔗 ${it.link?'In superset con il successivo · tocca per separare':'Unisci in superset con il successivo'}</button>`;
  });
  h+=`<button class="btn wide ghost" data-a="dayAddEx">+ Aggiungi esercizio</button><button class="btn wide acc" data-a="saveDay">Salva giorno</button><button class="btn wide ghost" data-a="cancelDay">Annulla</button>`;
  if(d.id)h+=`<button class="btn wide ghost" data-a="dupDay">Duplica giorno</button><button class="btn wide danger" data-a="delDay">Elimina giorno</button>`;
  return h;
}
const unlink=(items,i)=>{if(items[i])delete items[i].link;if(items[i-1])delete items[i-1].link};
function saveDay(){
  const d=ui.editDay,days=S.program.days;
  d.name=(d.name||'').trim()||('Giorno '+(days.length+(d.id?0:1)));
  d.items=d.items.map(it=>({id:it.id||uid(),exId:it.exId,target:String(it.target||'').trim(),rest:Math.max(0,parseInt(it.rest)||0),note:String(it.note||'').trim(),...(it.link?{link:true}:{})}));
  if(d.items.length)delete d.items[d.items.length-1].link;
  if(d.id){const k=days.findIndex(x=>x.id===d.id);days[k]=d}else{d.id=uid();days.push(d);if(days.length===1)ui.day=null} // col primo giorno creato, Allena lo apre
  ui.editDay=null;save();render();toast('Giorno salvato');
}

export const actions = {
  newDay:()=>{ui.tab='program';ui.editDay={id:null,name:'Giorno '+(S.program.days.length+1),items:[]};render();scrollTo(0,0)},
  editDay:d=>{const day=S.program.days.find(x=>x.id===d.id);if(!day)return;ui.tab='program';ui.editDay=clone(day);render();scrollTo(0,0)},
  saveDay:()=>saveDay(),
  cancelDay:()=>{ui.editDay=null;render()},
  dupDay:()=>{const days=S.program.days,k=days.findIndex(x=>x.id===ui.editDay.id),c=clone(days[k]);
    c.id=uid();c.name+=' (copia)';c.items.forEach(it=>{it.id=uid()});days.splice(k+1,0,c);ui.editDay=null;save();render();toast('Giorno duplicato')},
  delDay:()=>{if(!confirm('Eliminare questo giorno? Lo storico degli allenamenti resta.'))return;
    S.program.days=S.program.days.filter(x=>x.id!==ui.editDay.id);ui.editDay=null;save();render()},
  dayMove:d=>{const a=S.program.days,i=+d.k,j=i+ +d.v;if(j<0||j>=a.length)return;[a[i],a[j]]=[a[j],a[i]];save();render()},
  dayAddEx:()=>openPicker(id=>{ui.editDay.items.push({id:uid(),exId:id,target:'3x8-10',rest:S.settings.rest,note:''});render();setTimeout(()=>scrollTo(0,document.body.scrollHeight),50)}),
  // spostando o togliendo un esercizio, i suoi collegamenti superset si sciolgono
  itemMove:d=>{const it=ui.editDay.items,i=+d.k,j=i+ +d.v;if(j<0||j>=it.length)return;unlink(it,i);unlink(it,j);[it[i],it[j]]=[it[j],it[i]];render()},
  itemDel:d=>{const it=ui.editDay.items,i=+d.k;unlink(it,i);it.splice(i,1);render()},
  itemLink:d=>{const it=ui.editDay.items[+d.k];if(!it)return;it.link=!it.link;render()}
};

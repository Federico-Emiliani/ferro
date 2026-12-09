// Schermata "Schede": elenco, creazione e modifica delle schede.
import { esc, uid, toast } from './util.js';
import { S, save, exName } from './store.js';
import { ui, render, openPicker } from './ui.js';

export function vPlans(){
  if(ui.editTpl)return vTplEdit();
  let h=`<button class="btn wide acc" data-a="newTpl">+ Nuova scheda</button>`;
  if(!S.templates.length)return h+`<div class="empty"><p>Le schede sono gli allenamenti tipo (es. A / B / C) con esercizi, serie, ripetizioni e recupero.</p></div>`;
  return h+S.templates.map(t=>`<div class="card"><div class="row"><b class="grow">${esc(t.name)}</b><button class="btn sm ghost" data-a="dupTpl" data-id="${t.id}">Duplica</button><button class="btn sm" data-a="editTpl" data-id="${t.id}">Modifica</button></div>
    <ul class="setlist" style="margin-top:8px">${t.items.map(it=>`<li><span class="mut">${it.sets}×${esc(it.reps||'?')}</span> &nbsp;${esc(exName(it.exId))}</li>`).join('')||'<li class="mut">Nessun esercizio</li>'}</ul></div>`).join('');
}
function vTplEdit(){
  const t=ui.editTpl;
  let h=`<div class="card"><label class="lbl" for="tplname">Nome scheda</label><input id="tplname" class="inp" data-tf="name" value="${esc(t.name)}" placeholder="es. Scheda A – Petto e tricipiti"></div>`;
  t.items.forEach((it,k)=>{h+=`<div class="card"><div class="exhead"><b class="grow">${k+1}. ${esc(exName(it.exId))}</b><button class="icon" data-a="tplMove" data-k="${k}" data-v="-1" aria-label="Su">↑</button><button class="icon" data-a="tplMove" data-k="${k}" data-v="1" aria-label="Giù">↓</button><button class="icon red" data-a="tplDelItem" data-k="${k}" aria-label="Rimuovi">✕</button></div>
    <div class="tgrid"><label>Serie<input class="inp" data-tf="sets" data-k="${k}" inputmode="numeric" value="${esc(it.sets)}"></label><label>Ripetizioni<input class="inp" data-tf="reps" data-k="${k}" value="${esc(it.reps)}" placeholder="8-10"></label><label>Recupero (s)<input class="inp" data-tf="rest" data-k="${k}" inputmode="numeric" value="${esc(it.rest)}"></label></div></div>`});
  h+=`<button class="btn wide ghost" data-a="tplAddEx">+ Aggiungi esercizio</button><button class="btn wide acc" data-a="saveTpl">Salva scheda</button><button class="btn wide ghost" data-a="cancelTpl">Annulla</button>`;
  if(t.id)h+=`<button class="btn wide danger" data-a="delTpl">Elimina scheda</button>`;
  return h;
}
function saveTpl(){
  const t=ui.editTpl;
  t.name=(t.name||'').trim()||('Scheda '+String.fromCharCode(65+S.templates.length%26));
  t.items=t.items.map(it=>({exId:it.exId,sets:Math.max(1,parseInt(it.sets)||3),reps:String(it.reps||'').trim(),rest:Math.max(0,parseInt(it.rest)||S.settings.rest)}));
  if(t.id){const k=S.templates.findIndex(x=>x.id===t.id);S.templates[k]=t}else{t.id=uid();S.templates.push(t)}
  ui.editTpl=null;save();render();toast('Scheda salvata');
}

export const actions = {
  newTpl:()=>{ui.tab='plans';ui.editTpl={id:null,name:'',items:[]};render();scrollTo(0,0)},
  editTpl:d=>{ui.editTpl=JSON.parse(JSON.stringify(S.templates.find(t=>t.id===d.id)));render();scrollTo(0,0)},
  dupTpl:d=>{const t=JSON.parse(JSON.stringify(S.templates.find(t=>t.id===d.id)));t.id=uid();t.name+=' (copia)';S.templates.push(t);save();render();toast('Scheda duplicata')},
  saveTpl:()=>saveTpl(),
  cancelTpl:()=>{ui.editTpl=null;render()},
  delTpl:()=>{if(!confirm('Eliminare questa scheda? Lo storico degli allenamenti resta.'))return;S.templates=S.templates.filter(t=>t.id!==ui.editTpl.id);ui.editTpl=null;save();render()},
  tplAddEx:()=>openPicker(id=>{ui.editTpl.items.push({exId:id,sets:3,reps:'8-10',rest:S.settings.rest});render();setTimeout(()=>scrollTo(0,document.body.scrollHeight),50)}),
  tplMove:d=>{const it=ui.editTpl.items,i=+d.k,j=i+ +d.v;if(j<0||j>=it.length)return;[it[i],it[j]]=[it[j],it[i]];render()},
  tplDelItem:d=>{ui.editTpl.items.splice(+d.k,1);render()}
};

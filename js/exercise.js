// Scheda esercizio (F6): informazioni con schema muscolare, storico personale ed editor degli esercizi personali.
import { esc, fmt, dF, e1rm, toast } from './util.js';
import { S, save, exObj, allExercises, logged } from './store.js';
import { MUSCLES, GROUPS, EQUIP } from '../data/exercises.js';
import { INFO_FIELDS } from '../data/exercise-info.js';
import { ui, render, openSheet } from './ui.js';
import { lineChart } from './charts.js';

/* ============ schema muscolare ============ */
// Figura stilizzata disegnata per Ferro: metà sinistra, specchiata per la metà destra. viewBox 0 0 120 240.
const SIL = '<path d="M60,36 Q48,37 40,41 L40,62 Q44,90 46,108 L42,122 L60,126Z"/><path d="M40,41 Q30,43 28,56 L25,84 L38,87 L42,62Z"/>'
  + '<path d="M25,84 L20,113 L28,115 L38,87Z"/><ellipse cx="23" cy="121" rx="5" ry="7"/><path d="M42,118 L60,122 L58,170 L46,172 Q40,150 42,118Z"/>'
  + '<path d="M46,170 L58,170 L56,226 L48,226 Q43,200 46,170Z"/><ellipse cx="51" cy="231" rx="7" ry="4"/>';
const HEAD = '<ellipse cx="60" cy="17" rx="10.5" ry="12.5"/><rect x="54" y="27" width="12" height="11" rx="3"/>';
const ARM = [['avb','ellipse','cx="30" cy="99" rx="4.6" ry="13" transform="rotate(18 30 99)"']];
const FRONT = [
  ['trap','path','d="M53,31 L54.5,39 L44,42 Z"'],
  ['dant','ellipse','cx="43" cy="47" rx="5.5" ry="7"'],
  ['dlat','ellipse','cx="36.5" cy="49" rx="3.8" ry="8"'],
  ['pet','path','d="M59,45 L59,64 Q50,68 45,62 Q42.5,54 46,47 Q52,43 59,45Z"'],
  ['bic','ellipse','cx="35" cy="68" rx="4.8" ry="11" transform="rotate(10 35 68)"'],
  ...ARM,
  ['abs','rect','x="52.5" y="67" width="6.5" height="38" rx="3"'],
  ['obl','path','d="M51,68 L51,104 Q46.5,103 46,96 Q44,80 45.5,68Z"'],
  ['qua','path','d="M55,124 Q55,150 53,166 Q47,169 45,162 Q42,140 44,120Z"'],
  ['add','path','d="M59,124 L59,146 Q57,150 55.8,152 Q56.6,138 56.6,124Z"'],
  ['pol','ellipse','cx="48.8" cy="193" rx="3.4" ry="15"']
];
const BACK = [
  ['trap','path','d="M54,30 L60,29 L60,74 L55.5,60 L52,48 L43,43 Z"'],
  ['dpost','ellipse','cx="43" cy="47" rx="5.5" ry="7"'],
  ['dlat','ellipse','cx="36.5" cy="49" rx="3.8" ry="8"'],
  ['rom','path','d="M52,48 L55.5,60 L50.5,63 L47.5,52 Z"'],
  ['dor','path','d="M42,54 L47.5,52 L50.5,63 L55.5,61 L58.5,80 L58.5,89 L48,87 Q43,74 42,54Z"'],
  ['tri','ellipse','cx="35" cy="68" rx="4.8" ry="11" transform="rotate(10 35 68)"'],
  ...ARM,
  ['lom','rect','x="52.5" y="91" width="6.5" height="17" rx="3"'],
  ['glu','ellipse','cx="51" cy="120" rx="9.5" ry="10"'],
  ['fem','path','d="M55,132 Q55,152 53,168 Q47,170 45,163 Q42,146 44,130Z"'],
  ['add','path','d="M59,131 L59,150 Q57,154 55.8,156 Q56.6,142 56.6,131Z"'],
  ['pol','ellipse','cx="50" cy="190" rx="5.6" ry="15"']
];
const roleOf = (m,k) => m.p.includes(k)?'p':m.s.includes(k)?'s':m.a.includes(k)?'a':'';
function view(list,m,tap){
  const half=SIL+list.map(([k,tag,at])=>`<${tag} class="mz ${roleOf(m,k)}" data-m="${k}"${tap?' data-a="mTap"':''} ${at}><title>${MUSCLES[k]}</title></${tag}>`).join('');
  return `<svg class="body" viewBox="0 0 120 240" role="img"><g class="sil">${HEAD}</g><g class="sil">${half}</g><g class="sil" transform="matrix(-1 0 0 1 120 0)">${half}</g></svg>`;
}
/** Schema muscolare fronte/retro. Con tap=true ogni zona cambia ruolo al tocco (editor). */
export function bodySVG(m,tap){
  return `<div class="body2"><figure>${view(FRONT,m,tap)}<figcaption>Fronte</figcaption></figure><figure>${view(BACK,m,tap)}<figcaption>Retro</figcaption></figure></div>`;
}
const ROLES = [['p','Principali'],['s','Secondari'],['a','Accessori']];
function legend(m){
  const rows=ROLES.filter(([r])=>m[r].length).map(([r,l])=>`<div class="mleg"><i class="${r}"></i><b>${l}</b><span>${m[r].map(k=>MUSCLES[k]).join(', ')}</span></div>`);
  return rows.length?rows.join(''):'<p class="mut sm">Muscoli non indicati.</p>';
}

/* ============ scheda esercizio ============ */
/** Apre la scheda. opt.head / opt.foot: HTML aggiuntivo (es. obiettivo e nota del programma, pulsanti). */
export function openExercise(id,opt){
  if(opt!==undefined){ui.exOpt=opt||{};ui.exTab='info'}
  ui.exId=id;
  const ex=exObj(id);if(!ex){toast('Esercizio non trovato');return}
  const o=ui.exOpt||{},tab=ui.exTab;
  let h=`<div class="sheet-h"><b>${esc(ex.name)}</b><button class="icon" data-a="closeSheet" aria-label="Chiudi">✕</button></div>
  <div class="mut sm">${esc(ex.group)}${ex.equip?' · '+esc(ex.equip):''}${ex.custom?' · esercizio personale':''}</div>${o.head||''}
  <div class="seg" role="tablist"><button class="${tab==='info'?'on':''}" data-a="exTab" data-v="info" role="tab">Informazioni</button><button class="${tab==='hist'?'on':''}" data-a="exTab" data-v="hist" role="tab">Storico</button></div>`;
  h+=tab==='info'?infoTab(ex):histTab(ex);
  openSheet(h+(o.foot||''));
}
function infoTab(ex){
  let h=bodySVG(ex.muscles)+legend(ex.muscles);
  const txt=INFO_FIELDS.filter(([k])=>ex.info[k]);
  h+=txt.length?txt.map(([k,l])=>`<h3>${l}</h3><p class="itxt">${esc(ex.info[k])}</p>`).join('')
    :`<p class="mut">Testo non ancora disponibile.${ex.custom?' Puoi scriverlo con "Modifica esercizio".':''}</p>`;
  if(ex.custom)h+=`<button class="btn wide" style="margin-top:14px" data-a="exEdit">✎ Modifica esercizio</button>`;
  return h;
}
function histTab(ex){
  const SS=logged().map(s=>({s,sets:s.entries.filter(e=>e.exId===ex.id).flatMap(e=>e.sets)})).filter(x=>x.sets.length);
  if(!SS.length)return '<p class="mut" style="padding:12px 0">Nessuna serie registrata per questo esercizio.</p>';
  let kg=null,reps=null,best=null;const pts=[];
  SS.forEach(({s,sets})=>{let b=0;sets.forEach(x=>{
    if(x.kg!=null&&(!kg||x.kg>kg.x.kg||(x.kg===kg.x.kg&&x.reps>kg.x.reps)))kg={x,t:s.start};
    if(x.reps!=null&&(!reps||x.reps>reps.x.reps||(x.reps===reps.x.reps&&(x.kg||0)>(reps.x.kg||0))))reps={x,t:s.start};
    const q=e1rm(x.kg,x.reps);if(q>b)b=q;if(q>0&&(!best||q>best.q))best={q,x,t:s.start}});
    if(b>0)pts.push({t:s.start,y:b})});
  const d=t=>dF(t,{day:'numeric',month:'short',year:'numeric'}),kgTxt=x=>x.kg!=null?fmt(x.kg)+' kg':'corpo libero';
  let h=`<h3>I tuoi record</h3><div class="recs">
    ${kg?`<div><b>${fmt(kg.x.kg)} kg</b><span>peso massimo (${kg.x.reps} rip) · ${d(kg.t)}</span></div>`:''}
    ${reps?`<div><b>${reps.x.reps} rip</b><span>ripetizioni massime (${kgTxt(reps.x)}) · ${d(reps.t)}</span></div>`:''}
    ${best?`<div><b>${fmt(Math.round(best.q*10)/10)} kg</b><span>1RM stimato (${fmt(best.x.kg)}×${best.x.reps}) · ${d(best.t)}</span></div>`:''}
    <div><b>${SS.length}</b><span>sessioni</span></div></div>`;
  if(pts.length>1)h+=`<h3>Andamento del 1RM stimato</h3>${lineChart(pts,'kg')}`;
  h+=`<h3>Sessioni</h3>`+SS.slice().reverse().map(({s,sets})=>`<div class="hsess"><div class="mut sm">${dF(s.start,{weekday:'short',day:'numeric',month:'short',year:'numeric'})} · ${esc(s.name)}</div><ul class="setlist">${sets.map((x,j)=>`<li><span class="mut">${j+1}ª serie:</span> ${x.reps} rip × ${kgTxt(x)}</li>`).join('')}</ul></div>`).join('');
  return h;
}

/* ============ editor degli esercizi personali ============ */
function openEditor(){
  const x=ui.exDraft;
  openSheet(`<div class="sheet-h"><b>Modifica esercizio</b><button class="icon" data-a="exCancel" aria-label="Annulla">✕</button></div>
  <label class="lbl" for="xfn">Nome</label><input id="xfn" class="inp" data-xf="name" value="${esc(x.name)}" autocomplete="off">
  <div class="dgrid"><label class="lbl">Gruppo<select class="inp" data-xf="group">${GROUPS.map(g=>`<option${g===x.group?' selected':''}>${g}</option>`).join('')}</select></label>
  <label class="lbl">Attrezzo<select class="inp" data-xf="equip"><option value="">—</option>${Object.values(EQUIP).map(e=>`<option${e===x.equip?' selected':''}>${e}</option>`).join('')}</select></label></div>
  <h3>Muscoli</h3><p class="mut sm">Tocca un muscolo (sullo schema o nell'elenco) per cambiarne il ruolo: principale → secondario → accessorio → nessuno.</p>
  ${bodySVG(x.muscles,true)}
  <div class="mchips">${Object.entries(MUSCLES).map(([k,l])=>`<button class="mchip ${roleOf(x.muscles,k)}" data-a="mTap" data-m="${k}">${l}</button>`).join('')}</div>
  <div class="mleg"><i class="p"></i><b>Principale</b><i class="s"></i><b>Secondario</b><i class="a"></i><b>Accessorio</b></div>
  ${INFO_FIELDS.map(([k,l])=>`<label class="lbl" style="margin-top:12px">${l}<textarea class="inp" rows="3" data-xi="${k}">${esc(x.info[k]||'')}</textarea></label>`).join('')}
  <button class="btn wide acc" style="margin-top:14px" data-a="exSave">Salva</button>`);
}

export const actions = {
  exOpen:d=>openExercise(d.id,{}),
  exTab:d=>{ui.exTab=d.v;openExercise(ui.exId)},
  exEdit:()=>{const x=S.exercises.find(e=>e.id===ui.exId);if(!x||!x.custom)return;const r=exObj(x.id);
    ui.exDraft={name:r.name,group:r.group,equip:r.equip||'',muscles:{p:[...r.muscles.p],s:[...r.muscles.s],a:[...r.muscles.a]},info:{...r.info}};openEditor()},
  exCancel:()=>{ui.exDraft=null;openExercise(ui.exId)},
  mTap:d=>{const m=ui.exDraft&&ui.exDraft.muscles,k=d.m;if(!m)return;
    const next={'':'p',p:'s',s:'a',a:''}[roleOf(m,k)];
    ['p','s','a'].forEach(r=>{m[r]=m[r].filter(x=>x!==k)});if(next)m[next].push(k);
    document.querySelectorAll(`#sheetPanel [data-m="${k}"]`).forEach(el=>{el.classList.remove('p','s','a');if(next)el.classList.add(next)})},
  exSave:()=>{const x=S.exercises.find(e=>e.id===ui.exId),dr=ui.exDraft;if(!x||!dr)return;
    const name=dr.name.trim();if(!name){toast('Scrivi il nome dell\'esercizio');return}
    if(allExercises().some(e=>e.id!==x.id&&e.name.toLowerCase()===name.toLowerCase())){toast('Esiste già un esercizio con questo nome');return}
    const info={};INFO_FIELDS.forEach(([k])=>{const v=(dr.info[k]||'').trim();if(v)info[k]=v});
    Object.assign(x,{name,group:dr.group,equip:dr.equip,muscles:dr.muscles,info});
    ui.exDraft=null;save();render();openExercise(x.id);toast('Esercizio salvato')}
};

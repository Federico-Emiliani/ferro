// Scheda esercizio (F6): informazioni con schema muscolare, storico personale ed editor degli esercizi personali.
import { esc, fmt, dF, e1rm, toast } from './util.js';
import { S, save, exObj, allExercises, logged, recomputePRs, ensureEx } from './store.js';
import { MUSCLES, GROUPS, EQUIP } from '../data/exercises.js';
import { INFO_FIELDS } from '../data/exercise-info.js';
import { ui, render, openSheet, closeSheet } from './ui.js';
import { lineChart } from './charts.js';
import { photoUrl, savePhoto, delPhoto, delPhotosOf } from './photos.js';
import '../data/images.js';

/* ============ schema muscolare ============ */
// Figura disegnata per Ferro: metà sinistra (x 14-60), specchiata per la metà destra. viewBox 0 0 120 244.
// Ogni zona è un path con la chiave del muscolo (MUSCLES); una chiave può avere più path.
const HEAD = '<ellipse cx="60" cy="19" rx="10" ry="12.5"/>';
const SIL = '<path d="M60,30 L55.6,31 C55.4,36 54.6,39 53,41 C47,43 41,43 37,45 C32,47 30,52 30,57 C29,64 28,72 27,80 C26,88 24,96 22,104 C21,110 20,114 19,118 C17,122 17,128 19,131 C21,133 24,132 25,129 C26,124 26,120 27,117 C30,108 32,100 34,92 C35,86 36,80 37,76 C38,72 39,68 40,66 C41,74 42,84 43,92 C43,100 42,106 41,112 C39,120 39,130 40,140 C41,152 42,164 44,172 C44,178 43,186 42,194 C42,206 44,218 46,228 C46,232 43,236 44,238 C48,240 54,240 55,237 C55,232 54,228 54,224 C55,212 56,200 55,190 C55,182 56,176 56,172 C57,160 58,148 58,136 C59,131 60,129 60,129 Z"/>';
const ARM = [['avb','M30.5,86 C28,93 26,100 24,108 C23,112 23.5,115 25.5,115.5 C28,110 31,102 33.5,93.5 C34.5,89.5 33.5,86.5 30.5,86Z']];
const FRONT = [
  ['trap','M55.2,33 C54.5,37 53.5,40 52,41.5 C49,42.8 46,43.5 43,44 C47,41.5 51,38 55.2,33Z'],
  ['dlat','M37.5,45.2 C33.2,47 30.6,51 30.4,56.5 C30.1,61 30.8,64.2 32,66.5 C31.9,60 33.5,53 37.5,45.2Z'],
  ['dant','M44.5,45.6 C41,45.6 38.6,46.4 37.6,48 C34.5,54 33.6,60 33.8,66 C36.5,60.5 40,55.5 45.2,51.2 C44.2,49.4 44.2,47.4 44.5,45.6Z'],
  ['pet','M59.2,47 C59.4,55 59.4,61 58.6,65.8 C53.5,68.2 47.6,67.4 43.6,63.6 C41.6,61 41,57 42.4,53.6 C43.6,50.6 46,48.4 49.6,47.4 C52.8,46.5 56,46.4 59.2,47Z'],
  ['bic','M35.6,66.8 C33.2,71 31.4,76.6 31,82 C31.4,85.6 33.6,86.8 35.2,85 C37,80 38.4,74 39.4,68.2 C38.4,66.2 36.8,65.8 35.6,66.8Z'],
  ...ARM,
  ['abs','M53.8,69 L59.3,69 L59.3,76.6 L53.8,77.4Z'],['abs','M53.8,78.6 L59.3,78.2 L59.3,86 L53.8,86.6Z'],
  ['abs','M53.8,87.8 L59.3,87.4 L59.3,95.2 L53.8,95.8Z'],['abs','M53.8,97 L59.3,96.6 L59.3,112.5 C57,113.2 55,111.5 53.8,106.5Z'],
  ['obl','M52.6,68.6 C49.6,68.4 46.4,69 44.2,70.6 C44.6,80 44.4,91 43.6,99.6 C46.4,103.6 49.8,107.4 52.8,110.2 C52.4,98 52.4,83 52.6,68.6Z'],
  ['qua','M56.2,124.5 C51.6,122.6 46.2,118.8 42.4,114.6 C40.4,124 40.4,138 41.8,150 C42.8,159.6 45,167.6 48.2,172 C51.2,172.6 53.8,171.4 55,168.6 C56.4,158 57.2,141 56.2,124.5Z'],
  ['add','M58.4,131 C57.4,136 56.9,143 56.9,151 C57.8,146.6 58.6,140.6 58.9,134Z'],
  ['pol','M44.8,182 C43.8,190 43.8,200 45.6,210 C47,204 47.8,194 47.8,184.5Z'],['pol','M55,182 C53.8,190 53,198 53.2,206.5 C55,200.5 55.8,190.5 55,182Z']
];
const BACK = [
  ['trap','M60,31.5 L55.8,32.8 C53.2,37.6 48.6,42 43.2,45.2 C47.4,46 51.4,47 55.2,48.4 C56.2,58.6 58,70 60,80.5Z'],
  ['dlat','M37.5,45.2 C33.2,47 30.6,51 30.4,56.5 C30.1,61 30.8,64.2 32,66.5 C31.9,60 33.5,53 37.5,45.2Z'],
  ['dpost','M43.2,46 C40.4,46.2 38.6,46.8 37.6,48 C34.5,54 33.6,60 33.8,66 C36.6,60.4 40.2,54.6 45.4,50.4 C44.6,48.8 43.8,47.4 43.2,46Z'],
  ['rom','M55.2,48.6 C51.4,49.4 48.4,51.2 46.4,54 C49,59 52.2,63 56,66 C55.6,60 55.4,54.4 55.2,48.6Z'],
  ['dor','M46,55 C44,60.4 42.4,66 42.2,72 C42.8,80 44.2,88 47,96 C51,96.4 55,96 58,94 C59,88 58.6,80 58.2,74 C57.6,70.6 56.8,68.4 56.2,66.6 C52.4,63.6 48.8,59.6 46,55Z'],
  ['tri','M33.2,67 C31.2,72 30.2,78 30.8,83 C32.6,86 35,86.2 36.2,84 C37.2,79 38.2,73 39.2,68 C37.4,66 35,65.8 33.2,67Z'],
  ...ARM,
  ['lom','M59.4,95.8 C56,96.8 53.4,98 52,100.2 C52,105 53,109.6 55,113 L59.4,113Z'],
  ['glu','M59.4,114.2 C53,113.2 47.2,114.2 43.2,118.2 C41,124.6 41.8,132 46,136 C51,138.2 56,137.4 59.4,134.2Z'],
  ['fem','M57.2,138.6 C52.6,139.6 47.2,139.4 43,137.4 C41.8,148 42.8,160 46,170 C49,172.2 53,172 55,170 C56.4,160 57,150 57.2,138.6Z'],
  ['add','M58.8,136.4 C58.2,142.4 57.8,148.4 57.4,154.4 C58.2,150.2 58.8,144 58.8,136.4Z'],
  ['pol','M45,178 C42.4,184 42.2,194 44,202 C45.8,206 48.8,206 50,202 C51,194 51,186 50,178Z'],['pol','M54,178 C52.2,184 52,192 53,200 C55,202 56.2,196 56.2,188 C56.2,184 55.4,180.4 54,178Z']
];
const roleOf = (m,k) => m.p.includes(k)?'p':m.s.includes(k)?'s':m.a.includes(k)?'a':'';
function view(list,m,tap){
  const half=SIL+list.map(([k,d])=>`<path class="mz ${roleOf(m,k)}" data-m="${k}"${tap?' data-a="mTap"':''} d="${d}"><title>${MUSCLES[k]}</title></path>`).join('');
  // contorno disegnato sotto (le due metà con il bordo), poi le metà piene sopra: così non resta la linea centrale
  const M='transform="matrix(-1 0 0 1 120 0)"';
  return `<svg class="body" viewBox="12 0 96 244" role="img"><g class="out">${HEAD}${SIL}<g ${M}>${SIL}</g></g><g class="sil">${HEAD}</g><g class="sil">${half}</g><g class="sil" ${M}>${half}</g></svg>`;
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

/* ============ immagini ============ */
/** Immagini dell'esercizio: [inizio, fine] (una sola per gli isometrici). Personali: le foto dell'utente. */
const drawings = ex => (ex&&!ex.custom&&self.FERRO_IMG&&self.FERRO_IMG[ex.slug||(ex.id||'').replace(/^lib:/,'')])||[];
/** Usa le foto dell'utente: esercizi personali e quelli della libreria senza disegni. */
const usesPhotos = ex => !!ex&&(ex.custom||!drawings(ex).length);
export function exImages(ex){
  if(!ex)return [];
  if(usesPhotos(ex))return [photoUrl(ex.id,0),photoUrl(ex.id,1)].filter(Boolean);
  return drawings(ex);
}
/** Contenuto dell'anteprima: la prima immagine o, se manca, l'iniziale del nome. */
export function thumbIn(ex){const im=exImages(ex)[0];return im?`<img src="${im}" alt="" loading="lazy">`:esc((ex&&ex.name||'?').charAt(0))}
const LABELS = n => n===1?['Posizione']:['Inizio','Fine'];
function execSection(ex){
  if(usesPhotos(ex))return `<h3>Esecuzione</h3><div class="exec">${[0,1].map(i=>{const u=photoUrl(ex.id,i);
    return `<figure>${u?`<button class="ximg" data-a="imgZoom" data-i="${i}"><img src="${u}" alt="${i?'Fine':'Inizio'}"></button><button class="pdel" data-a="photoDel" data-i="${i}" aria-label="Elimina la foto">✕</button>`
      :`<label class="ximg add"><span>📷</span><span>Aggiungi foto</span><input type="file" accept="image/*" data-photo="${i}" hidden></label>`}<figcaption>${i?'Fine':'Inizio'}</figcaption></figure>`}).join('')}</div>`;
  const im=exImages(ex);if(!im.length)return '';const L=LABELS(im.length);
  return `<h3>Esecuzione</h3><div class="exec${im.length===1?' one':''}">${im.map((u,i)=>`<figure><button class="ximg" data-a="imgZoom" data-i="${i}"><img src="${u}" alt="${L[i]}"></button><figcaption>${L[i]}</figcaption></figure>`).join('')}</div>
  <p class="mut xs">Disegni: Workout Guide di Bryl Lim, CC BY-SA 4.0</p>`;
}
function openZoom(i){
  const ex=exObj(ui.exId),ph=usesPhotos(ex),im=ph?[photoUrl(ex.id,0),photoUrl(ex.id,1)]:exImages(ex),L=ph?['Inizio','Fine']:LABELS(im.length);
  const idx=im.map((u,k)=>u?k:-1).filter(k=>k>=0);if(!idx.includes(i))i=idx[0];
  openSheet(`<div class="sheet-h"><button class="icon" data-a="exTab" data-v="info" aria-label="Indietro">‹</button><b class="grow">${esc(ex.name)}</b><button class="icon" data-a="closeSheet" aria-label="Chiudi">✕</button></div>
  ${idx.length>1?`<div class="seg">${idx.map(k=>`<button class="${k===i?'on':''}" data-a="imgZoom" data-i="${k}">${L[k]}</button>`).join('')}</div>`:''}
  <img class="zoomimg${ph?' photo':''}" src="${im[i]}" alt="${L[i]}">`);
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
  let h=ex.check?'':execSection(ex)+'<h3>Muscoli</h3>'+bodySVG(ex.muscles)+legend(ex.muscles);
  const txt=INFO_FIELDS.filter(([k])=>ex.info[k]);
  h+=txt.length?txt.map(([k,l])=>`<h3>${l}</h3><p class="itxt">${esc(ex.info[k])}</p>`).join('')
    :`<p class="mut">Testo non ancora disponibile.${ex.custom?' Puoi scriverlo con "Modifica esercizio".':''}</p>`;
  if(ex.custom)h+=`<button class="btn wide" style="margin-top:14px" data-a="exEdit">✎ Modifica esercizio</button><button class="btn wide danger" data-a="exDel">Elimina esercizio</button>`;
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
  imgZoom:d=>openZoom(+d.i),
  photoDel:async d=>{if(!confirm('Eliminare la foto?'))return;await delPhoto(ui.exId,+d.i);render();openExercise(ui.exId)},
  exTab:d=>{ui.exTab=d.v;openExercise(ui.exId)},
  exEdit:()=>{const x=S.exercises.find(e=>e.id===ui.exId);if(!x||!x.custom)return;const r=exObj(x.id);
    ui.exDraft={name:r.name,group:r.group,equip:r.equip||'',muscles:{p:[...r.muscles.p],s:[...r.muscles.s],a:[...r.muscles.a]},info:{...r.info}};openEditor()},
  exDel:()=>{const x=S.exercises.find(e=>e.id===ui.exId);if(!x||!x.custom)return;
    const allDays=[...S.program.days,...S.archive.flatMap(a=>a.days)];
    const items=allDays.reduce((n,d)=>n+d.items.filter(i=>i.exId===x.id).length,0);
    const ent=S.sessions.flatMap(s=>s.entries.filter(e=>e.exId===x.id)),sets=ent.reduce((n,e)=>n+e.sets.length,0);
    const msg=[`Eliminare definitivamente "${x.name}"?`,items?`Verrà tolto da ${items} ${items>1?'giorni':'giorno'} delle schede (attuale e archiviate).`:'',sets?`${sets>1?'Verranno cancellate':'Verrà cancellata'} ${sets} serie ${sets>1?'registrate':'registrata'} nel diario.`:''].filter(Boolean).join('\n');
    if(!confirm(msg))return;
    allDays.forEach(d=>{d.items=d.items.filter(i=>i.exId!==x.id)});
    S.pending=S.pending.filter(p=>p.exId!==x.id);
    S.sessions.forEach(s=>{s.entries=s.entries.filter(e=>e.exId!==x.id)});
    S.sessions=S.sessions.filter(s=>s.entries.length);
    S.exercises=S.exercises.filter(e=>e!==x);delPhotosOf(x.id).catch(()=>{});
    recomputePRs();ui.adding=null;save();closeSheet();render();toast('Esercizio eliminato')},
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

/** Foto scelta dal telefono per un esercizio personale (chiamata da main.js all'evento change). */
export async function photoPicked(i,file){
  if(!file||!ui.exId)return;
  if(ui.exId.startsWith('lib:')){ui.exId=ensureEx(ui.exId);save()} // esercizio della libreria mai usato: entra nei dati
  try{await savePhoto(ui.exId,i,file)}catch(err){toast('Impossibile leggere la foto');return}
  render();openExercise(ui.exId);toast('Foto salvata');
}

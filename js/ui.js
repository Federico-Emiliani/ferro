// Stato dell'interfaccia, render delle schermate, pannello a scomparsa e selettore esercizi.
import { $, esc, uid, toast } from './util.js';
import { S, save, allExercises, ensureEx, muscleNames } from './store.js';
import { exImages } from './exercise.js';
import { GROUPS } from '../data/exercises.js';
import { vTrain, mountTrain } from './train.js';
import { vProgram } from './program.js';
import { vDiary } from './diary.js';
import { vProgress } from './progress.js';
import { renderTimer } from './timer.js';

/** Stato dell'interfaccia (non salvato). */
export const ui = {tab:'train', day:null, card:{}, adding:null, addDraft:{reps:'',kg:''}, editDay:null, diaryDate:null, diaryMonth:false, _has:new Set(), progEx:null, progMetric:'e1rm', exId:null, exTab:'info', exOpt:{}, exDraft:null, pickCb:null, pickGroup:'', pickQ:'', installEvt:null};
const TITLES = {train:'Allenamento',program:'Programma',diary:'Diario',progress:'Progressi'};

export function render(){
  document.querySelectorAll('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===ui.tab));
  $('#title').textContent=ui.tab==='program'&&ui.editDay?(ui.editDay.id?'Modifica giorno':'Nuovo giorno'):TITLES[ui.tab];
  $('#view').innerHTML={train:vTrain,program:vProgram,diary:vDiary,progress:vProgress}[ui.tab]();
  if(ui.tab==='train')mountTrain();
  renderTimer();
}

/* ============ sheet / picker ============ */
export function openSheet(html){$('#sheetPanel').innerHTML=html;$('#sheet').hidden=false;document.body.classList.add('noscroll');$('#sheetPanel').scrollTop=0}
export function closeSheet(){$('#sheet').hidden=true;document.body.classList.remove('noscroll');ui.pickCb=null}
export function openPicker(cb,title){ui.pickCb=cb;ui.pickQ='';ui.pickGroup='';
  openSheet(`<div class="sheet-h"><b>${title||'Aggiungi esercizio'}</b><button class="icon" data-a="closeSheet" aria-label="Chiudi">✕</button></div>
  <input id="pq" class="inp" placeholder="Cerca per nome, muscolo o attrezzo…" autocomplete="off">
  <div class="chips">${['',...GROUPS].map(g=>`<button class="chip${g===''?' on':''}" data-a="pickGroup" data-g="${g}">${g||'Tutti'}</button>`).join('')}</div>
  <div id="plist" class="plist"></div>
  <details class="newex"><summary>+ Crea nuovo esercizio</summary><input id="nxn" class="inp" placeholder="Nome esercizio"><select id="nxg" class="inp">${GROUPS.map(g=>`<option>${g}</option>`).join('')}</select><button class="btn acc wide" data-a="newEx">Crea e aggiungi</button></details>`);
  renderPick();
}
const norm = s => (s||'').toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'');
/** Testo in cui cercare: nome, attrezzo e muscoli principali e secondari. */
const hay = x => norm([x.name,x.equip,...muscleNames(x,'p'),...muscleNames(x,'s')].join(' '));
export function renderPick(){const words=norm(ui.pickQ).split(/\s+/).filter(Boolean);
  const list=allExercises().filter(x=>{if(ui.pickGroup&&x.group!==ui.pickGroup)return false;const h=hay(x);return words.every(w=>h.includes(w))}).sort((a,b)=>a.name.localeCompare(b.name,'it'));
  $('#plist').innerHTML=list.length?list.map(x=>`<button class="pitem" data-a="pick" data-id="${x.id}"><span class="pthumb">${exImages(x)[0]?`<img src="${exImages(x)[0]}" alt="" loading="lazy">`:''}</span><span class="grow"><span class="pn">${esc(x.name)}</span><span class="mut sm">${esc([x.equip,muscleNames(x,'p').join(', ')].filter(Boolean).join(' · '))}</span></span><span class="mut sm">${esc(x.group)}</span></button>`).join(''):`<p class="mut" style="padding:8px">Nessun esercizio trovato. Puoi crearlo qui sotto.</p>`}
function pick(id){const cb=ui.pickCb;id=ensureEx(id);save();closeSheet();if(cb)cb(id)}

export const actions = {
  tab:d=>{ui.tab=d.tab;ui.editDay=null;ui.adding=null;render();scrollTo(0,0)},
  closeSheet:()=>closeSheet(),
  pickGroup:(d,b)=>{ui.pickGroup=d.g;document.querySelectorAll('#sheetPanel .chip').forEach(c=>c.classList.toggle('on',c===b));renderPick()},
  pick:d=>pick(d.id),
  newEx:()=>{const name=($('#nxn').value||'').trim();if(!name){toast('Scrivi il nome dell\'esercizio');return}
    let x=allExercises().find(e=>e.name.toLowerCase()===name.toLowerCase());
    if(!x){x={id:uid(),custom:true,name,group:$('#nxg').value,equip:'',muscles:{p:[],s:[],a:[]},info:{}};S.exercises.push(x);save()}pick(x.id)}
};

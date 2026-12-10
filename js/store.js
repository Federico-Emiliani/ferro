// Stato dell'app e persistenza in localStorage.
// La chiave resta "ferro.v1"; la versione dello schema è in S.v (attuale: 2).
// Ogni modifica allo schema richiede una migrazione versionata, testata su un backup v1 reale (vedi CLAUDE.md).
//
// Schema v2:
//   exercises: [{id, name, group}]
//   program:   {days: [{id, name, items: [{id, exId, target:'4x6-8', rest: secondi, note}]}]}
//   sessions:  [{id, dayId (null = allenamento libero), name, start, end, prs:[exId],
//                entries: [{id, exId, itemId?, extra?, rest?, done, doneAt?, sets: [{kg, reps, t?}]}]}]
//   timer, settings
import { uid, toast, e1rm, num, dayStart } from './util.js';
import { DEF } from '../data/exercises.js';

export const KEY = 'ferro.v1', BACKUP_V1_KEY = 'ferro.v1.backup', SCHEMA = 2, VERSION = '2.0';
export const FREE = 'free'; // chiave UI della tab "Libero"
export const DEF_SETTINGS = {rest:90,sound:true,vibrate:true,wake:true,notify:false,lastExport:0};
export const fresh = () => ({v:SCHEMA,exercises:DEF.map(([name,group])=>({id:uid(),name,group})),program:{days:[]},sessions:[],timer:null,settings:{...DEF_SETTINGS}});

/** Stato corrente. Gli altri moduli lo leggono e lo modificano; per sostituirlo per intero usare setState(). */
export let S;
export function setState(d){S=d}

/* ============ migrazioni ============ */
const target = (sets,reps) => {reps=String(reps??'').trim();return reps?`${sets||3}x${reps}`:`${sets||3} serie`};

/** v1 (schede + allenamento attivo) → v2 (programma a giorni + registro per data). */
export function v1to2(d){
  const days=(d.templates||[]).map(t=>({id:t.id||uid(),name:t.name||'Giorno',
    items:(t.items||[]).map(it=>({id:uid(),exId:it.exId,target:target(it.sets,it.reps),rest:Number.isFinite(+it.rest)?+it.rest:90,note:''}))}));
  const sessions=(d.sessions||[]).map(s=>({id:s.id||uid(),dayId:s.templateId??null,name:s.name,start:s.start,end:s.end??s.start,
    entries:(s.entries||[]).map(e=>({id:uid(),exId:e.exId,sets:(e.sets||[]).map(x=>({kg:x.kg??null,reps:x.reps??null})),done:true,doneAt:s.end??s.start})),
    prs:s.prs||[]}));
  // allenamento lasciato aperto: si salvano le serie già spuntate, esercizi non ancora completati
  const a=d.active;
  if(a&&Array.isArray(a.entries)){
    const entries=a.entries.map(e=>({id:uid(),exId:e.exId,rest:e.rest,sets:(e.sets||[]).filter(x=>x.done).map(x=>({kg:num(x.kg),reps:num(x.reps)})),done:false})).filter(e=>e.sets.length);
    if(entries.length)sessions.push({id:a.id||uid(),dayId:a.templateId??null,name:a.name,start:a.start,end:Date.now(),entries,prs:[]});
  }
  return {v:2,exercises:d.exercises||[],program:{days},sessions,timer:null,settings:d.settings||{}};
}
/** Porta qualsiasi versione precedente allo schema attuale. */
export function migrate(d){
  if(!d.v||d.v<2)d=v1to2(d);
  return d;
}

export function normalize(){
  S.settings={...DEF_SETTINGS,...(S.settings||{})};
  S.exercises=S.exercises||[];
  S.program=S.program&&Array.isArray(S.program.days)?S.program:{days:[]};
  S.program.days.forEach(d=>{d.items=d.items||[];d.items.forEach(it=>{it.id=it.id||uid()})});
  S.sessions=(S.sessions||[]).sort((a,b)=>a.start-b.start);
  S.sessions.forEach(s=>{s.prs=s.prs||[];s.entries=s.entries||[];s.entries.forEach(e=>{e.id=e.id||uid();e.sets=e.sets||[]})});
  delete S.active;delete S.templates;
}
export function load(){
  let raw=null,d=null;try{raw=localStorage.getItem(KEY);d=JSON.parse(raw||'null')}catch(e){}
  if(d&&d.v&&d.v<SCHEMA){
    // copia di sicurezza dei dati prima della migrazione (non viene mai sovrascritta)
    try{if(!localStorage.getItem(BACKUP_V1_KEY))localStorage.setItem(BACKUP_V1_KEY,raw)}catch(e){}
    S=migrate(d);normalize();save();return;
  }
  S=d&&d.v?d:fresh();normalize();
}
let saveT;
export function save(later){clearTimeout(saveT);const w=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Errore di salvataggio')}};later?saveT=setTimeout(w,300):w()}

/* ============ lettura dei dati ============ */
export const exObj = id => S.exercises.find(x=>x.id===id);
export const exName = id => (exObj(id)||{name:'(esercizio eliminato)'}).name;
export const dayById = id => S.program.days.find(d=>d.id===id);
export const isToday = t => dayStart(t)===dayStart(Date.now());
export const setCount = s => s.entries.reduce((n,e)=>n+e.sets.length,0);
export const vol = s => s.entries.reduce((a,e)=>a+e.sets.reduce((b,x)=>b+(x.kg||0)*(x.reps||0),0),0);

/** Sessioni con almeno una serie, con i soli esercizi che hanno serie (per storico e progressi). */
export const logged = () => S.sessions.filter(s=>setCount(s)>0).map(s=>({...s,entries:s.entries.filter(e=>e.sets.length)}));

/** Sessione di oggi per un giorno del programma (o FREE). Con create=true la crea se manca. */
export function todaySession(key,create){
  const dayId=key===FREE?null:key;
  let s=S.sessions.find(x=>(x.dayId??null)===dayId&&isToday(x.start));
  if(!s&&create){const now=Date.now();
    s={id:uid(),dayId,name:dayId?(dayById(dayId)||{name:'Allenamento'}).name:'Allenamento libero',start:now,end:now,entries:[],prs:[]};
    S.sessions.push(s)}
  return s;
}
/** Serie dell'ultima sessione (esclusa excludeId) in cui l'esercizio ha serie. */
export function prevSets(exId,excludeId){for(let k=S.sessions.length-1;k>=0;k--){const s=S.sessions[k];if(s.id===excludeId)continue;const e=s.entries.find(e=>e.exId===exId&&e.sets.length);if(e)return e.sets}return[]}
export function bestE1(exId,excludeId){let b=0;S.sessions.forEach(s=>{if(s.id!==excludeId)s.entries.forEach(e=>{if(e.exId===exId)e.sets.forEach(x=>{b=Math.max(b,e1rm(x.kg,x.reps))})})});return b}

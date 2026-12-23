// Stato dell'app e persistenza in localStorage.
// La chiave resta "ferro.v1"; la versione dello schema è in S.v (attuale: 5).
// Ogni modifica allo schema richiede una migrazione versionata, testata su un backup v1 reale (vedi CLAUDE.md).
//
// Schema v5:
//   exercises: esercizi usati o creati dall'utente. Gli id non cambiano mai (lo storico vi fa riferimento).
//     - collegati alla libreria: {id, slug, name, group}: nome, gruppo, attrezzo, muscoli e testi arrivano
//       da data/exercises.js e data/exercise-info.js (name e group restano come riserva);
//     - personali: {id, custom:true, name, group, equip, muscles:{p,s,a}, info:{start,move,goal,breath,tips,errors}}.
//     Gli esercizi della libreria mai usati non sono nei dati: vengono aggiunti al primo uso (ensureEx).
//   program:   {name, days: [{id, name, items: [{id, exId, target:'4x6-8', rest: secondi, note, ss?}]}]}
//              ss: lettera del superset ('A', 'B'…): gli esercizi del giorno con la stessa lettera sono in superset
//              (v3 aveva link:true = unito al successivo)
//   sessions:  [{id, dayId (null = allenamento libero), name, start, end, prs:[exId],
//                entries: [{id, exId, itemId?, pendId?, extra?, postponed?, rest?, done, doneAt?, sets: [{kg, reps, t?}]}],
//                ss?: {chiave card: lettera o ''} superset cambiati solo per quell'allenamento,
//                scanned?: true = già esaminata per gli esercizi in sospeso}]
//              dayId P0 ('p0') = Palestra 0. pendId: esercizio in sospeso svolto; postponed: rimandato a Palestra 0.
//   pending:   esercizi in sospeso (Palestra 0): [{id, exId, dayId, itemId, date, target, rest, note, sets: serie già fatte}]
//   archive:   schede archiviate: [{id, name, date, days: come program.days}]. I giorni conservano il loro id,
//              così storico e Palestra 0 li riconoscono anche dopo l'archiviazione
//   timer, settings
import { uid, toast, e1rm, num, dayStart } from './util.js';
import { LIBRARY, LIB, MUSCLES, slugify } from '../data/exercises.js';
import { INFO } from '../data/exercise-info.js';

export const KEY = 'ferro.v1', SCHEMA = 5, VERSION = '5.1';
/** Copia dei dati grezzi presa prima di migrare dalla versione v (ferro.v1.backup, ferro.v2.backup…). */
export const backupKey = v => `ferro.v${v}.backup`;
export const FREE = 'free'; // chiave UI della tab "Libero"
export const P0 = 'p0', P0_NAME = 'Palestra 0'; // esercizi in sospeso da recuperare
export const DEF_SETTINGS = {rest:90,sound:true,vibrate:true,wake:true,notify:false,lastExport:0};
export const fresh = () => ({v:SCHEMA,exercises:[],program:{name:'',days:[]},sessions:[],pending:[],archive:[],timer:null,settings:{...DEF_SETTINGS}});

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
/** v2 → v3: gli esercizi vengono collegati alla libreria per nome; quelli non trovati diventano personali. */
export const libByName = name => LIB[slugify(name||'')];
export function v2to3(d){
  const exercises=(d.exercises||[]).map(x=>{const l=libByName(x.name);
    return l?{...x,slug:l.slug}:{...x,custom:true,equip:x.equip||'',muscles:x.muscles||{p:[],s:[],a:[]},info:x.info||{}}});
  return {...d,v:3,exercises};
}
/** v3 → v4: superset da "unito al successivo" a lettere di gruppo; elenco degli esercizi in sospeso (Palestra 0).
 *  Gli allenamenti già passati non generano esercizi in sospeso. */
export function v3to4(d){
  const days=((d.program&&d.program.days)||[]).map(day=>{let g=0,prev=false;
    const items=(day.items||[]).map(it=>{const {link,...rest}=it;const inGroup=link||prev;
      const out=inGroup?{...rest,ss:String.fromCharCode(65+g%26)}:rest;if(prev&&!link)g++;prev=!!link;return out});
    return {...day,items}});
  const today=dayStart(Date.now());
  const sessions=(d.sessions||[]).map(s=>s.start<today?{...s,scanned:true}:s);
  return {...d,v:4,program:{...(d.program||{}),days},sessions,pending:d.pending||[]};
}
/** v4 → v5: nome della scheda e archivio delle schede. */
export const v4to5 = d => ({...d,v:5,program:{name:'',...(d.program||{days:[]})},archive:d.archive||[]});
/** Porta qualsiasi versione precedente allo schema attuale. */
export function migrate(d){
  if(!d.v||d.v<2)d=v1to2(d);
  if(d.v<3)d=v2to3(d);
  if(d.v<4)d=v3to4(d);
  if(d.v<5)d=v4to5(d);
  return d;
}

export function normalize(){
  S.settings={...DEF_SETTINGS,...(S.settings||{})};
  S.exercises=S.exercises||[];
  S.program=S.program&&Array.isArray(S.program.days)?S.program:{name:'',days:[]};S.program.name=S.program.name||'';
  S.archive=Array.isArray(S.archive)?S.archive:[];
  S.program.days.forEach(d=>{d.items=d.items||[];d.items.forEach(it=>{it.id=it.id||uid()})});
  S.sessions=(S.sessions||[]).sort((a,b)=>a.start-b.start);
  S.sessions.forEach(s=>{s.prs=s.prs||[];s.entries=s.entries||[];s.entries.forEach(e=>{e.id=e.id||uid();e.sets=e.sets||[]})});
  S.pending=Array.isArray(S.pending)?S.pending:[];
  delete S.active;delete S.templates;
  scanPending();
}
export function load(){
  let raw=null,d=null;try{raw=localStorage.getItem(KEY);d=JSON.parse(raw||'null')}catch(e){}
  if(d&&d.v&&d.v<SCHEMA){
    // copia di sicurezza dei dati prima della migrazione (non viene mai sovrascritta)
    try{const k=backupKey(d.v);if(!localStorage.getItem(k))localStorage.setItem(k,raw)}catch(e){}
    S=migrate(d);normalize();save();return;
  }
  S=d&&d.v?d:fresh();normalize();
}
let saveT;
export function save(later){clearTimeout(saveT);const w=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Errore di salvataggio')}};later?saveT=setTimeout(w,300):w()}

/* ============ lettura dei dati ============ */
const NO_M={p:[],s:[],a:[]};
/** Esercizio completo (dati dell'utente + libreria): {id, name, group, equip, muscles, info, custom?, slug?}. */
export function resolveEx(x){
  if(!x)return null;
  const l=x.slug&&LIB[x.slug];
  if(l)return {...x,name:l.name,group:l.group,equip:l.equip,muscles:l.muscles,check:l.check,info:INFO[l.slug]||{}};
  // personali: i campi di testo lasciati vuoti prendono, se c'è, il testo predefinito con lo slug del nome
  const own=Object.fromEntries(Object.entries(x.info||{}).filter(([,v])=>v&&String(v).trim()));
  return {equip:'',...x,info:{...(INFO[slugify(x.name||'')]||{}),...own},muscles:{...NO_M,...(x.muscles||{})}};
}
export const exObj = id => id&&id.startsWith('lib:')?libEx(id.slice(4)):resolveEx(S.exercises.find(x=>x.id===id));
export const exName = id => (exObj(id)||{name:'(esercizio eliminato)'}).name;
const libEx = slug => LIB[slug]?{...LIB[slug],id:'lib:'+slug,info:INFO[slug]||{}}:null;
/** Tutti gli esercizi selezionabili: la libreria (già usati con il loro id, gli altri con id "lib:slug") più quelli personali. */
export function allExercises(){
  const used=new Map(S.exercises.filter(x=>x.slug&&LIB[x.slug]).map(x=>[x.slug,x]));
  return [...LIBRARY.map(l=>used.has(l.slug)?resolveEx(used.get(l.slug)):libEx(l.slug)),...S.exercises.filter(x=>!(x.slug&&LIB[x.slug])).map(resolveEx)];
}
/** Restituisce l'id da salvare: un esercizio della libreria ("lib:slug") viene aggiunto ai dati al primo uso. */
export function ensureEx(id){
  if(!id||!id.startsWith('lib:'))return id;
  const slug=id.slice(4);let x=S.exercises.find(e=>e.slug===slug);
  if(!x){const l=LIB[slug];x={id:uid(),slug,name:l.name,group:l.group};S.exercises.push(x)}
  return x.id;
}
/** Nomi dei muscoli di un ruolo ('p' principali, 's' secondari, 'a' accessori). */
export const muscleNames = (ex,role='p') => ((ex&&ex.muscles&&ex.muscles[role])||[]).map(m=>MUSCLES[m]).filter(Boolean);
export const dayById = id => S.program.days.find(d=>d.id===id);
/** Giorno della scheda attuale o di una archiviata. */
export const anyDay = id => dayById(id)||S.archive.flatMap(a=>a.days).find(d=>d.id===id);
/** Esercizio da sola spunta, senza serie (es. Riscaldamento): non va in Palestra 0 né nei progressi. */
export const isCheck = exId => !!(exObj(exId)||{}).check;
export const isToday = t => dayStart(t)===dayStart(Date.now());
export const setCount = s => s.entries.reduce((n,e)=>n+e.sets.length,0);
export const vol = s => s.entries.reduce((a,e)=>a+e.sets.reduce((b,x)=>b+(x.kg||0)*(x.reps||0),0),0);

/** Gruppi superset da un elenco di lettere (una per esercizio, '' = nessuna): per ogni posizione null oppure
 *  {label: 'A'…, pos: posizione nel gruppo da 0, size: numero di esercizi}. Un gruppo vale solo con almeno 2 esercizi. */
export function ssGroups(letters){
  const cnt={},seen={};letters.forEach(l=>{if(l)cnt[l]=(cnt[l]||0)+1});
  return letters.map(l=>l&&cnt[l]>1?{label:l,pos:(seen[l]=(seen[l]??-1)+1),size:cnt[l]}:null);
}
export const supersets = items => ssGroups(items.map(it=>it.ss||''));
export const SS_LETTERS = 'ABCD'.split('');

/* ============ esercizi in sospeso (Palestra 0) ============ */
/** Serie previste dall'obiettivo: "4x8-10" → 4, "10-8-6-10" → 4; altrimenti 1. */
export function plannedSets(target){
  const t=String(target||'').trim(),m=t.match(/^(\d+)\s*[x×]/i);
  if(m)return +m[1];
  if(/^\d+(\s*-\s*\d+)+$/.test(t))return t.split('-').length;
  return 1;
}
/** Esercizio del programma rimasto da fare: nessuna serie, oppure non spuntato e con meno serie del previsto. */
export const leftover = (item,e) => !isCheck(item.exId)&&(!e||(!e.done&&!e.postponed&&e.sets.length<plannedSets(item.target)));
/** Esercizi in sospeso ancora validi: escono quando lo stesso giorno del programma viene rifatto. */
export const activePending = () => (S.pending||[]).filter(p=>!S.sessions.some(s=>s.dayId===p.dayId&&dayStart(s.start)>dayStart(p.date)&&setCount(s)>0));
/** Voce dell'allenamento per un esercizio del programma (stesso criterio delle card). */
export function entryForItem(s,it,used=new Set()){
  const e=s.entries.find(e=>!used.has(e)&&e.itemId===it.id)||s.entries.find(e=>!used.has(e)&&!e.itemId&&!e.extra&&!e.pendId&&e.exId===it.exId);
  if(e)used.add(e);return e||null;
}
export function newPending(s,it,e){
  return {id:uid(),exId:it.exId,dayId:s.dayId,itemId:it.id,date:s.start,target:it.target,rest:+it.rest||S.settings.rest,note:it.note||'', // da solo, anche se nel superset non aveva recupero
    sets:e?e.sets.length:0};
}
/** Esamina gli allenamenti dei giorni passati non ancora esaminati (una volta sola ciascuno). */
export function scanPending(){
  if(!S||!Array.isArray(S.pending))return;
  const today=dayStart(Date.now());let changed=false;
  for(const s of S.sessions){
    if(s.scanned||s.start>=today)continue;
    s.scanned=true;changed=true;
    if(s.dayId===P0){
      // svolti in Palestra 0: escono se completati o con tutte le serie previste
      s.entries.forEach(e=>{const p=e.pendId&&S.pending.find(p=>p.id===e.pendId);
        if(p&&(e.done||e.sets.length>=plannedSets(p.target)))S.pending=S.pending.filter(x=>x!==p)});
      continue;
    }
    const day=anyDay(s.dayId);if(!day||!setCount(s))continue;
    // rifatto lo stesso giorno: i suoi vecchi esercizi in sospeso escono
    S.pending=S.pending.filter(p=>!(p.dayId===s.dayId&&dayStart(p.date)<dayStart(s.start)));
    const used=new Set();
    day.items.forEach(it=>{const e=entryForItem(s,it,used);
      if(leftover(it,e)&&!S.pending.some(p=>p.itemId===it.id&&dayStart(p.date)===dayStart(s.start)))S.pending.push(newPending(s,it,e))});
  }
  if(changed)save();
}
/** Sessioni con almeno una serie, con i soli esercizi che hanno serie (per storico e progressi). */
export const logged = () => S.sessions.filter(s=>setCount(s)>0).map(s=>({...s,entries:s.entries.filter(e=>e.sets.length)}));

/** Sessione di una data (timestamp qualsiasi di quel giorno) per un giorno del programma o FREE.
 *  Con create=true la crea se manca: oggi con l'ora attuale, nei giorni passati alle 12:00. */
export function sessionOn(t,key,create){
  const dayId=key===FREE?null:key,d0=dayStart(t);
  let s=S.sessions.find(x=>(x.dayId??null)===dayId&&dayStart(x.start)===d0);
  if(!s&&create){const now=Date.now(),start=d0===dayStart(now)?now:d0+12*3600e3;
    s={id:uid(),dayId,name:dayId===P0?P0_NAME:dayId?(dayById(dayId)||{name:'Allenamento'}).name:'Allenamento libero',start,end:start,entries:[],prs:[]};
    S.sessions.push(s);S.sessions.sort((a,b)=>a.start-b.start)}
  return s;
}
/** Sessione di oggi per un giorno del programma (o FREE). */
export const todaySession = (key,create) => sessionOn(Date.now(),key,create);
/** Sessioni (anche senza serie) di una data. */
export const sessionsOn = t => S.sessions.filter(s=>dayStart(s.start)===dayStart(t));
/** Serie dell'ultima sessione precedente a 'before' (esclusa excludeId) in cui l'esercizio ha serie. */
export function prevSets(exId,excludeId,before=Infinity){for(let k=S.sessions.length-1;k>=0;k--){const s=S.sessions[k];if(s.id===excludeId||s.start>=before)continue;const e=s.entries.find(e=>e.exId===exId&&e.sets.length);if(e)return e.sets}return[]}
/** Ricalcola i record di tutte le sessioni in ordine cronologico: un esercizio completato è record
 *  se il suo 1RM stimato supera il migliore delle sessioni precedenti. */
export function recomputePRs(){
  const best={},top=e=>Math.max(0,...e.sets.map(x=>e1rm(x.kg,x.reps)));
  S.sessions.forEach(s=>{
    s.prs=[...new Set(s.entries.filter(e=>{const b=best[e.exId]||0;return e.done&&b>0&&top(e)>b+1e-9}).map(e=>e.exId))];
    s.entries.forEach(e=>{best[e.exId]=Math.max(best[e.exId]||0,top(e))});
  });
}

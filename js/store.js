// Stato dell'app e persistenza in localStorage.
// La chiave resta "ferro.v1"; la versione dello schema è in S.v (attuale: 3).
// Ogni modifica allo schema richiede una migrazione versionata, testata su un backup v1 reale (vedi CLAUDE.md).
//
// Schema v3:
//   exercises: esercizi usati o creati dall'utente. Gli id non cambiano mai (lo storico vi fa riferimento).
//     - collegati alla libreria: {id, slug, name, group}: nome, gruppo, attrezzo, muscoli e testi arrivano
//       da data/exercises.js e data/exercise-info.js (name e group restano come riserva);
//     - personali: {id, custom:true, name, group, equip, muscles:{p,s,a}, info:{start,move,goal,breath,tips,errors}}.
//     Gli esercizi della libreria mai usati non sono nei dati: vengono aggiunti al primo uso (ensureEx).
//   program:   {days: [{id, name, items: [{id, exId, target:'4x6-8', rest: secondi, note, link?}]}]}
//              link: true = in superset con l'esercizio successivo (campo facoltativo, dalla v4.1)
//   sessions:  [{id, dayId (null = allenamento libero), name, start, end, prs:[exId],
//                entries: [{id, exId, itemId?, extra?, rest?, done, doneAt?, sets: [{kg, reps, t?}]}]}]
//   timer, settings
import { uid, toast, e1rm, num, dayStart } from './util.js';
import { LIBRARY, LIB, MUSCLES, slugify } from '../data/exercises.js';
import { INFO } from '../data/exercise-info.js';

export const KEY = 'ferro.v1', SCHEMA = 3, VERSION = '4.2';
/** Copia dei dati grezzi presa prima di migrare dalla versione v (ferro.v1.backup, ferro.v2.backup…). */
export const backupKey = v => `ferro.v${v}.backup`;
export const FREE = 'free'; // chiave UI della tab "Libero"
export const DEF_SETTINGS = {rest:90,sound:true,vibrate:true,wake:true,notify:false,lastExport:0};
export const fresh = () => ({v:SCHEMA,exercises:[],program:{days:[]},sessions:[],timer:null,settings:{...DEF_SETTINGS}});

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
/** Porta qualsiasi versione precedente allo schema attuale. */
export function migrate(d){
  if(!d.v||d.v<2)d=v1to2(d);
  if(d.v<3)d=v2to3(d);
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
  if(l)return {...x,name:l.name,group:l.group,equip:l.equip,muscles:l.muscles,info:INFO[l.slug]||{}};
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
export const isToday = t => dayStart(t)===dayStart(Date.now());
export const setCount = s => s.entries.reduce((n,e)=>n+e.sets.length,0);
export const vol = s => s.entries.reduce((a,e)=>a+e.sets.reduce((b,x)=>b+(x.kg||0)*(x.reps||0),0),0);

/** Gruppi superset di un elenco di esercizi del programma: per ogni posizione null oppure
 *  {g: indice del gruppo, label: 'A'…, pos: posizione nel gruppo da 0, size: numero di esercizi}. */
export function supersets(items){
  const out=items.map(()=>null);let g=0;
  for(let i=0;i<items.length;){let j=i;while(j<items.length-1&&items[j].link)j++;
    if(j>i){for(let k=i;k<=j;k++)out[k]={g,label:String.fromCharCode(65+g%26),pos:k-i,size:j-i+1};g++}
    i=j+1}
  return out;
}
/** Sessioni con almeno una serie, con i soli esercizi che hanno serie (per storico e progressi). */
export const logged = () => S.sessions.filter(s=>setCount(s)>0).map(s=>({...s,entries:s.entries.filter(e=>e.sets.length)}));

/** Sessione di una data (timestamp qualsiasi di quel giorno) per un giorno del programma o FREE.
 *  Con create=true la crea se manca: oggi con l'ora attuale, nei giorni passati alle 12:00. */
export function sessionOn(t,key,create){
  const dayId=key===FREE?null:key,d0=dayStart(t);
  let s=S.sessions.find(x=>(x.dayId??null)===dayId&&dayStart(x.start)===d0);
  if(!s&&create){const now=Date.now(),start=d0===dayStart(now)?now:d0+12*3600e3;
    s={id:uid(),dayId,name:dayId?(dayById(dayId)||{name:'Allenamento'}).name:'Allenamento libero',start,end:start,entries:[],prs:[]};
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

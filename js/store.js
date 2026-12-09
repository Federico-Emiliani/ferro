// Stato dell'app e persistenza in localStorage (chiave ferro.v1, schema S.v = 1).
// Ogni modifica allo schema richiede una migrazione versionata: vedi CLAUDE.md.
import { uid, toast, e1rm } from './util.js';
import { DEF } from '../data/exercises.js';

export const KEY = 'ferro.v1', VERSION = '1.1';
export const DEF_SETTINGS = {rest:90,sound:true,vibrate:true,wake:true,notify:false,lastExport:0};
export const fresh = () => ({v:1,exercises:DEF.map(([name,group])=>({id:uid(),name,group})),templates:[],sessions:[],active:null,timer:null,settings:{...DEF_SETTINGS}});

/** Stato corrente. Gli altri moduli lo leggono e lo modificano; per sostituirlo per intero usare setState(). */
export let S;
export function setState(d){S=d}

export function normalize(){S.settings={...DEF_SETTINGS,...(S.settings||{})};S.templates=S.templates||[];S.sessions=(S.sessions||[]).sort((a,b)=>a.start-b.start);S.exercises=S.exercises||[]}
export function load(){let d=null;try{d=JSON.parse(localStorage.getItem(KEY)||'null')}catch(e){}S=d&&d.v?d:fresh();normalize()}
let saveT;
export function save(later){clearTimeout(saveT);const w=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Errore di salvataggio')}};later?saveT=setTimeout(w,300):w()}

export const exObj = id => S.exercises.find(x=>x.id===id);
export const exName = id => (exObj(id)||{name:'(esercizio eliminato)'}).name;
export const vol = s => s.entries.reduce((a,e)=>a+e.sets.reduce((b,x)=>b+(x.kg||0)*(x.reps||0),0),0);
export function prevSets(exId){for(let k=S.sessions.length-1;k>=0;k--){const e=S.sessions[k].entries.find(e=>e.exId===exId);if(e)return e.sets}return[]}
export function bestE1(exId){let b=0;S.sessions.forEach(s=>s.entries.forEach(e=>{if(e.exId===exId)e.sets.forEach(x=>{b=Math.max(b,e1rm(x.kg,x.reps))})}));return b}
export function lastDone(tplId){for(let k=S.sessions.length-1;k>=0;k--)if(S.sessions[k].templateId===tplId)return S.sessions[k].start;return 0}

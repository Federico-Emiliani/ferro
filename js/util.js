// Funzioni di servizio: selettori, formattazione numeri/date, messaggi a comparsa.
export const DAY = 864e5;
export const $ = s => document.querySelector(s);
export const uid = () => Date.now().toString(36)+Math.random().toString(36).slice(2,7);
export const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const num = v => {if(v===''||v==null)return null;const n=parseFloat(String(v).replace(',','.'));return Number.isFinite(n)?n:null};
export const fmt = n => n==null||n===''?'':String(Math.round(n*100)/100).replace('.',',');
export const fmtInt = n => Math.round(n||0).toLocaleString('it-IT');
export const e1rm = (kg,r) => !kg||!r?0:(r===1?kg:kg*(1+r/30)); // formula di Epley
export const dF = (t,o) => new Date(t).toLocaleDateString('it-IT',o);
export const cap = s => s.charAt(0).toUpperCase()+s.slice(1);
export const dur = ms => {const m=Math.max(1,Math.round(ms/60000));return m<60?m+' min':Math.floor(m/60)+' h '+String(m%60).padStart(2,'0')+' min'};
export const clock = ms => {const s=Math.max(0,Math.ceil(ms/1000)),h=Math.floor(s/3600),m=Math.floor(s%3600/60),x=s%60;return (h?h+':'+String(m).padStart(2,'0'):m)+':'+String(x).padStart(2,'0')};
export const dayStart = t => {const d=new Date(t);d.setHours(0,0,0,0);return d.getTime()};
/** Lunedì della settimana di t (ore 0:00). */
export const weekStart = t => {const d=new Date(dayStart(t));d.setDate(d.getDate()-(d.getDay()+6)%7);return d.getTime()};
/** Sposta una data di n giorni restando a mezzanotte anche al cambio dell'ora legale. */
export const addDays = (t,n) => {const d=new Date(dayStart(t));d.setDate(d.getDate()+n);return d.getTime()};
export const rel = t => {const n=Math.round((dayStart(Date.now())-dayStart(t))/DAY);return n<=0?'oggi':n===1?'ieri':n+' giorni fa'};
export function toast(msg){const t=$('#toast');t.textContent=msg;t.classList.add('show');clearTimeout(toast.h);toast.h=setTimeout(()=>t.classList.remove('show'),2200)}
/** Secondi → "mm:ss" (es. 120 → "02:00"). */
export const mmss = sec => {const s=Math.max(0,Math.round(sec||0));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};

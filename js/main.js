// Punto di ingresso: collega le azioni dei pulsanti (attributo data-a), gli eventi globali e l'avvio.
import { $, clock, toast } from './util.js';
import { S, load, save } from './store.js';
import { ui, render, renderPick, actions as uiActions } from './ui.js';
import { updTimer, unlockAudio, wake, unwake, actions as timerActions } from './timer.js';
import { actions as trainActions } from './train.js';
import { actions as plansActions } from './plans.js';
import { actions as historyActions } from './history.js';
import { actions as progressActions } from './progress.js';
import { doImport, actions as settingsActions } from './settings.js';

/* ============ eventi ============ */
const A = {...uiActions, ...timerActions, ...trainActions, ...plansActions, ...historyActions, ...progressActions, ...settingsActions};

document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const f=A[b.dataset.a];if(f)f(b.dataset,b,e)});
document.addEventListener('pointerdown',unlockAudio,{passive:true});
document.addEventListener('input',e=>{const t=e.target;
  if(t.dataset.f&&S.active){const s=S.active.entries[+t.dataset.i].sets[+t.dataset.j];s[t.dataset.f]=t.value;save(true)}
  else if(t.dataset.tf&&ui.editTpl){if(t.dataset.tf==='name')ui.editTpl.name=t.value;else ui.editTpl.items[+t.dataset.k][t.dataset.tf]=t.value}
  else if(t.id==='pq'){ui.pickQ=t.value;renderPick();const n=$('#nxn');if(n)n.value=t.value}
});
document.addEventListener('change',async e=>{const t=e.target,c=t.dataset.c;
  if(t.id==='impf'){if(t.files[0])doImport(t.files[0]);t.value='';return}
  if(!c)return;
  if(c==='progEx'){ui.progEx=t.value;render();return}
  if(c==='rest'){S.settings.rest=+t.value;save();return}
  if(c==='notify'&&t.checked){if(!('Notification' in window)){t.checked=false;toast('Notifiche non supportate');return}
    const p=await Notification.requestPermission();if(p!=='granted'){t.checked=false;toast('Permesso notifiche negato');return}}
  S.settings[c]=t.checked;save();if(c==='wake'){t.checked?wake():unwake()}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('.sg input')){e.preventDefault();e.target.blur()}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){updTimer();wake()}});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();ui.installEvt=e});
setInterval(()=>{updTimer();const el=$('#elapsed');if(el&&S.active)el.textContent=clock(Date.now()-S.active.start)},250);

/* ============ avvio ============ */
load();render();wake();
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});

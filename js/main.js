// Punto di ingresso: collega le azioni dei pulsanti (attributo data-a), gli eventi globali e l'avvio.
import { $, toast } from './util.js';
import { S, load, save } from './store.js';
import { ui, render, renderPick, actions as uiActions } from './ui.js';
import { updTimer, unlockAudio, wake, unwake, actions as timerActions } from './timer.js';
import { actions as trainActions } from './train.js';
import { actions as programActions } from './program.js';
import { actions as diaryActions } from './diary.js';
import { actions as progressActions } from './progress.js';
import { photoPicked, actions as exerciseActions } from './exercise.js';
import { loadPhotos } from './photos.js';
import { doImport, actions as settingsActions } from './settings.js';

/* ============ eventi ============ */
const A = {...uiActions, ...timerActions, ...trainActions, ...programActions, ...diaryActions, ...progressActions, ...exerciseActions, ...settingsActions};

document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b)return;const f=A[b.dataset.a];if(f)f(b.dataset,b,e)});
document.addEventListener('pointerdown',unlockAudio,{passive:true});
document.addEventListener('input',e=>{const t=e.target;
  if(t.dataset.add){ui.addDraft[t.dataset.add]=t.value}
  else if(t.dataset.df&&ui.editDay){if(t.dataset.df==='name')ui.editDay.name=t.value;else ui.editDay.items[+t.dataset.k][t.dataset.df]=t.value}
  else if(t.dataset.xf&&ui.exDraft){ui.exDraft[t.dataset.xf]=t.value}
  else if(t.dataset.xi&&ui.exDraft){ui.exDraft.info[t.dataset.xi]=t.value}
  else if(t.id==='pq'){ui.pickQ=t.value;renderPick();const n=$('#nxn');if(n)n.value=t.value}
});
document.addEventListener('change',async e=>{const t=e.target,c=t.dataset.c;
  if(t.id==='impf'){if(t.files[0])doImport(t.files[0]);t.value='';return}
  if(t.dataset.photo){photoPicked(+t.dataset.photo,t.files[0]);return}
  if(!c)return;
  if(c==='progEx'){ui.progEx=t.value;render();return}
  if(c==='rest'){S.settings.rest=+t.value;save();return}
  if(c==='notify'&&t.checked){if(!('Notification' in window)){t.checked=false;toast('Notifiche non supportate');return}
    const p=await Notification.requestPermission();if(p!=='granted'){t.checked=false;toast('Permesso notifiche negato');return}}
  S.settings[c]=t.checked;save();if(c==='wake'){t.checked?wake():unwake()}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.matches('.addform input')){e.preventDefault();e.target.blur()}});
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible'){updTimer();wake()}});
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();ui.installEvt=e});
setInterval(updTimer,250);

/* ============ avvio ============ */
load();render();wake();
loadPhotos().then(n=>{if(n)render()});
if('serviceWorker' in navigator&&location.protocol!=='file:')navigator.serviceWorker.register('sw.js').catch(()=>{});
if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});

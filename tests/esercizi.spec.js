// Fase 3: libreria esercizi, migrazione v2 → v3, scheda esercizio (F6), schema muscolare, esercizi personali.
import { test, expect, seed, tab, card } from './helpers.js';
import { readFileSync } from 'node:fs';

const T0 = new Date('2026-12-01T18:00:00+01:00').getTime();
/** Dati v2 come quelli sul telefono prima della Fase 3: due esercizi della libreria e uno creato a mano. */
const V2 = JSON.stringify({
  v: 2,
  exercises: [{ id: 'x1', name: 'Chest press', group: 'Petto' }, { id: 'x2', name: 'Rematore bilanciere', group: 'Schiena' }, { id: 'x3', name: 'Mio esercizio', group: 'Altro' }],
  program: { days: [{ id: 'd1', name: 'Scheda A', items: [{ id: 'i1', exId: 'x1', target: '4x8-10', rest: 90, note: '' }, { id: 'i2', exId: 'x3', target: '3x12', rest: 60, note: '' }] }] },
  sessions: [
    { id: 's1', dayId: 'd1', name: 'Scheda A', start: T0, end: T0, prs: [], entries: [{ id: 'e1', exId: 'x1', itemId: 'i1', done: true, sets: [{ kg: 50, reps: 10 }, { kg: 55, reps: 8 }] }] },
    { id: 's2', dayId: 'd1', name: 'Scheda A', start: T0 + 3 * 864e5, end: T0 + 3 * 864e5, prs: ['x1'], entries: [{ id: 'e2', exId: 'x1', itemId: 'i1', done: true, sets: [{ kg: 60, reps: 6 }, { kg: 50, reps: 12 }] }] }
  ],
  timer: null,
  settings: { rest: 90, lastExport: 0 }
});

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-10T10:00:00+01:00') });
  await seed(page, V2);
  await page.goto('./');
});

test('migrazione v2 → v3: esercizi collegati alla libreria, storico intatto, copia di sicurezza', async ({ page }) => {
  await expect(card(page, 0).locator('.xname')).toHaveText('1. Chest press');
  await expect(card(page, 0)).toContainText('Petto · Pettorali');
  const { d, bak } = await page.evaluate(() => ({ d: JSON.parse(localStorage.getItem('ferro.v1')), bak: localStorage.getItem('ferro.v2.backup') }));
  expect(bak).toBe(V2);
  expect(d.v).toBe(5);
  expect(d.exercises.map(x => [x.id, x.slug ?? null, !!x.custom])).toEqual([['x1', 'chest-press', false], ['x2', 'rematore-bilanciere', false], ['x3', null, true]]);
  const old = JSON.parse(V2);
  expect(d.sessions.map(s => s.entries.map(e => [e.exId, e.sets]))).toEqual(old.sessions.map(s => s.entries.map(e => [e.exId, e.sets])));
  expect(d.program).toEqual({ name: '', ...old.program });
  // un secondo avvio non tocca la copia
  await page.reload();
  expect(await page.evaluate(() => localStorage.getItem('ferro.v2.backup'))).toBe(V2);
});

test('scheda esercizio: muscoli, istruzioni e storico personale', async ({ page }) => {
  await card(page, 0).locator('.badges [data-a="info"]').click();
  const sheet = page.locator('#sheetPanel');
  await expect(sheet.locator('.sheet-h b')).toHaveText('Chest press');
  await expect(sheet).toContainText('Petto · Macchina');
  await expect(sheet).toContainText('Obiettivo 4x8-10 · recupero 01:30');
  // pettorali principali: una zona per lato nella vista frontale
  await expect(sheet.locator('.body .mz.p[data-m="pet"]')).toHaveCount(2);
  await expect(sheet.locator('.body .mz.s[data-m="tri"]')).toHaveCount(2);
  await expect(sheet.locator('.mleg')).toHaveText([/Principali\s*Pettorali/, /Secondari\s*Deltoidi anteriori, Tricipiti/]);
  await expect(sheet.locator('h3')).toHaveText(['Esecuzione', 'Muscoli', 'Posizione iniziale', 'Movimento', 'Scopo', 'Respirazione', 'Consigli', 'Errori comuni']);

  await sheet.locator('[data-a="exTab"][data-v="hist"]').click();
  await expect(sheet.locator('.recs')).toContainText('60 kg');       // peso massimo
  await expect(sheet.locator('.recs')).toContainText('12 rip');      // ripetizioni massime
  await expect(sheet.locator('.recs')).toContainText('72 kg');       // 1RM stimato 60×6 = 72
  await expect(sheet.locator('svg.chart')).toHaveCount(1);
  await expect(sheet.locator('.hsess')).toHaveCount(2);
  await expect(sheet.locator('.hsess').first()).toContainText('1ª serie: 6 rip × 60 kg');

  // anche dal Diario e da Progressi
  await sheet.locator('[data-a="closeSheet"]').click();
  await tab(page, 'progress');
  await page.locator('[data-a="exOpen"]').click();
  await expect(sheet.locator('.sheet-h b')).toHaveText('Chest press');
});

test('selettore: ricerca per muscolo e attrezzo, primo uso di un esercizio della libreria', async ({ page }) => {
  await page.locator('[data-a="extraAdd"]').click();
  await page.locator('#pq').fill('femorali macchina');
  await expect(page.locator('.pitem .pn')).toHaveText(['Hip thrust alla macchina', 'Leg curl', 'Leg curl seduto', 'Leg press']);
  await page.locator('#pq').fill('kettlebell');
  await expect(page.locator('.pitem .pn')).toHaveText(['Kettlebell swing']);
  await page.locator('.pitem').first().click();
  await expect(card(page, 2).locator('.xname')).toHaveText('3. Kettlebell swing');
  const ex = await page.evaluate(() => JSON.parse(localStorage.getItem('ferro.v1')).exercises.filter(x => x.slug === 'kettlebell-swing'));
  expect(ex).toHaveLength(1);
});

test('esercizio personale: muscoli dallo schema e testi', async ({ page }) => {
  await card(page, 1).locator('.badges [data-a="info"]').click();
  const sheet = page.locator('#sheetPanel');
  await expect(sheet).toContainText('Altro · esercizio personale');
  await expect(sheet).toContainText('Testo non ancora disponibile');
  await sheet.locator('[data-a="exEdit"]').click();
  await sheet.locator('[data-xf="equip"]').selectOption('Cavi');
  await sheet.locator('.mchip[data-m="glu"]').click();                   // principale
  await sheet.locator('.body .mz[data-m="fem"]').first().click();        // principale…
  await sheet.locator('.mchip[data-m="fem"]').click();                   // …poi secondario
  await expect(sheet.locator('.body .mz.s[data-m="fem"]')).toHaveCount(2);
  await sheet.locator('[data-xi="move"]').fill('Porta indietro la gamba contro la resistenza del cavo.');
  await sheet.locator('[data-a="exSave"]').click();
  await expect(page.locator('#toast')).toHaveText('Esercizio salvato');
  await expect(sheet).toContainText('Altro · Cavi · esercizio personale');
  await expect(sheet.locator('.mleg')).toHaveText([/Principali\s*Glutei/, /Secondari\s*Femorali/]);
  await expect(sheet.locator('h3')).toHaveText(['Esecuzione', 'Muscoli', 'Movimento']);
  await sheet.locator('[data-a="closeSheet"]').click();
  await expect(card(page, 1)).toContainText('Altro · Glutei');
});

test('eliminazione di un esercizio personale, anche dal programma e dal diario', async ({ page, dialogs }) => {
  // una serie di oggi sull'esercizio personale
  await card(page, 1).locator('[data-a="addOpen"]').click();
  await card(page, 1).locator('[data-add="reps"]').fill('12');
  await card(page, 1).locator('[data-a="addSave"]').click();
  await card(page, 1).locator('.badges [data-a="info"]').click();
  await page.locator('#sheetPanel [data-a="exDel"]').click();
  expect(dialogs.at(-1)).toBe('Eliminare definitivamente "Mio esercizio"?\nVerrà tolto da 1 giorno delle schede (attuale e archiviate).\nVerrà cancellata 1 serie registrata nel diario.');
  await expect(page.locator('#toast')).toHaveText('Esercizio eliminato');
  await expect(page.locator('.xcard')).toHaveCount(1);
  const d = await page.evaluate(() => JSON.parse(localStorage.getItem('ferro.v1')));
  expect(d.exercises.map(x => x.id)).toEqual(['x1', 'x2']);
  expect(d.program.days[0].items.map(i => i.exId)).toEqual(['x1']);
  expect(d.sessions).toHaveLength(2); // la sessione di oggi conteneva solo l'esercizio eliminato
  // gli esercizi della libreria non hanno il pulsante
  await card(page, 0).locator('.badges [data-a="info"]').click();
  await expect(page.locator('#sheetPanel [data-a="exDel"]')).toHaveCount(0);
});

// un'immagine qualsiasi del repository, usata come "foto" scattata col telefono
const PNG = readFileSync(new URL('../icons/apple-180-v2.png', import.meta.url));

test('immagini: posizione iniziale e finale, anteprime e visore', async ({ page }) => {
  // anteprima nella card al posto dell'iniziale
  await expect(card(page, 0).locator('.thumb img')).toHaveAttribute('src', 'img/ex/machine-chest-press-1.png');
  await expect(card(page, 1).locator('.thumb img')).toHaveCount(0); // esercizio personale senza foto
  await card(page, 0).locator('.badges [data-a="info"]').click();
  const sheet = page.locator('#sheetPanel');
  const figs = sheet.locator('.exec figure');
  await expect(figs.locator('figcaption')).toHaveText(['Inizio', 'Fine']);
  await expect(figs.nth(0).locator('img')).toHaveAttribute('src', 'img/ex/machine-chest-press-1.png');
  await expect(figs.nth(1).locator('img')).toHaveAttribute('src', 'img/ex/machine-chest-press-3.png');
  // le immagini si caricano davvero
  expect(await figs.locator('img').evaluateAll(l => l.map(i => i.complete && i.naturalWidth))).toEqual([512, 512]);
  await figs.nth(1).locator('[data-a="imgZoom"]').click();
  await expect(sheet.locator('.zoomimg')).toHaveAttribute('src', 'img/ex/machine-chest-press-3.png');
  await sheet.locator('.seg [data-i="0"]').click();
  await expect(sheet.locator('.zoomimg')).toHaveAttribute('src', 'img/ex/machine-chest-press-1.png');
  await sheet.locator('[data-a="exTab"][data-v="info"]').click();
  await expect(sheet.locator('.exec')).toHaveCount(1);
  // esercizio isometrico: una sola posizione; nel selettore le anteprime
  await sheet.locator('[data-a="closeSheet"]').click();
  await page.locator('[data-a="extraAdd"]').click();
  await page.locator('#pq').fill('plank laterale');
  await expect(page.locator('.pitem .pthumb img')).toHaveAttribute('src', 'img/ex/side-plank-1.png');
  await page.locator('.pitem').first().click();
  await card(page, 2).locator('.badges [data-a="info"]').click();
  await expect(sheet.locator('.exec figcaption')).toHaveText(['Posizione']);
  // crediti
  await sheet.locator('[data-a="closeSheet"]').click();
  await page.locator('header [data-a="settings"]').click();
  await sheet.locator('[data-a="credits"]').click();
  await expect(sheet).toContainText('Bryl Lim');
  await expect(sheet).toContainText('CC BY-SA 4.0');
});

test('foto degli esercizi personali: salvate sul telefono e nel backup', async ({ page, dialogs }) => {
  await card(page, 1).locator('.badges [data-a="info"]').click();
  const sheet = page.locator('#sheetPanel');
  await sheet.locator('input[data-photo="0"]').setInputFiles({ name: 'inizio.png', mimeType: 'image/png', buffer: PNG });
  await expect(page.locator('#toast')).toHaveText('Foto salvata');
  await expect(sheet.locator('.exec figure').first().locator('img')).toHaveAttribute('src', /^blob:/);
  await expect(sheet.locator('input[data-photo="1"]')).toHaveCount(1);
  await expect(card(page, 1).locator('.thumb img')).toHaveAttribute('src', /^blob:/);
  // dopo un riavvio la foto c'è ancora
  await page.reload();
  await expect(card(page, 1).locator('.thumb img')).toHaveAttribute('src', /^blob:/);

  // backup: contiene la foto; cancellando tutto sparisce, importando torna
  await page.locator('header [data-a="settings"]').click();
  const [download] = await Promise.all([page.waitForEvent('download'), sheet.locator('[data-a="export"]').click()]);
  const json = readFileSync(await download.path(), 'utf8');
  const backup = JSON.parse(json);
  expect(Object.keys(backup.photos)).toEqual(['x3:0']);
  expect(backup.photos['x3:0']).toMatch(/^data:image\/jpeg;base64,/);
  await sheet.locator('[data-a="wipe"]').click();
  await expect(page.locator('#toast')).toHaveText('Dati cancellati');
  await page.locator('header [data-a="settings"]').click();
  await page.setInputFiles('#impf', { name: 'b.json', mimeType: 'application/json', buffer: Buffer.from(json) });
  await expect(page.locator('#toast')).toHaveText('Backup importato');
  await expect(card(page, 1).locator('.thumb img')).toHaveAttribute('src', /^blob:/);
  const saved = await page.evaluate(() => JSON.parse(localStorage.getItem('ferro.v1')).photos);
  expect(saved).toBeUndefined(); // le foto non finiscono in localStorage
  // eliminazione della foto
  await card(page, 1).locator('.badges [data-a="info"]').click();
  await sheet.locator('[data-a="photoDel"]').click();
  await expect(sheet.locator('input[data-photo="0"]')).toHaveCount(1);
  expect(dialogs.at(-1)).toBe('Eliminare la foto?');
});

test('foto per gli esercizi della libreria senza disegni; testi predefiniti per i personali', async ({ page }) => {
  const sheet = page.locator('#sheetPanel');
  // esercizio della libreria senza disegni, mai usato: si aggiunge dal selettore
  await page.locator('[data-a="extraAdd"]').click();
  await page.locator('#pq').fill('crunch alla macchina');
  await page.locator('.pitem').first().click();
  await card(page, 2).locator('.badges [data-a="info"]').click();
  await expect(sheet.locator('h3').first()).toHaveText('Esecuzione');
  await expect(sheet).toContainText('Posizione iniziale'); // testo nuovo
  await expect(sheet).not.toContainText('Workout Guide');
  await sheet.locator('input[data-photo="1"]').setInputFiles({ name: 'fine.png', mimeType: 'image/png', buffer: PNG });
  await expect(page.locator('#toast')).toHaveText('Foto salvata');
  await expect(sheet.locator('.exec figure').nth(1).locator('img')).toHaveAttribute('src', /^blob:/);
  await sheet.locator('.exec [data-a="imgZoom"]').click();
  await expect(sheet.locator('.zoomimg')).toHaveAttribute('src', /^blob:/);
  await sheet.locator('[data-a="closeSheet"]').click();
  await expect(card(page, 2).locator('.thumb img')).toHaveAttribute('src', /^blob:/);
  // un esercizio con i disegni non propone le foto
  await card(page, 0).locator('.badges [data-a="info"]').click();
  await expect(sheet.locator('input[data-photo]')).toHaveCount(0);
  await sheet.locator('[data-a="closeSheet"]').click();

  // personale con un nome noto: testi predefiniti, finché non li sostituisce l'utente
  await page.evaluate(() => {
    const d = JSON.parse(localStorage.getItem('ferro.v1'));
    d.exercises.find(e => e.id === 'x3').name = 'Leg raise su panca inclinata';
    d.exercises.find(e => e.id === 'x3').info = { tips: 'Il mio consiglio' };
    localStorage.setItem('ferro.v1', JSON.stringify(d));
  });
  await page.reload();
  await card(page, 1).locator('.badges [data-a="info"]').click();
  await expect(sheet).toContainText('Solleva le gambe');
  await expect(sheet).toContainText('Il mio consiglio');
  await expect(sheet).not.toContainText('Il lavoro vero è il sollevamento');
});

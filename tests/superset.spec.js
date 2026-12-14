// Superset a lettere (anche non consecutivi, anche solo per oggi) e Palestra 0 (esercizi in sospeso). Schema v4.
import { test, expect, seed, tab, card, addSet } from './helpers.js';

const EXERCISES = [{ id: 'x1', slug: 'panca-piana-manubri', name: 'Panca piana manubri', group: 'Petto' }, { id: 'x2', slug: 'rematore-manubrio', name: 'Rematore manubrio', group: 'Schiena' },
  { id: 'x3', slug: 'alzate-laterali', name: 'Alzate laterali', group: 'Spalle' }, { id: 'x4', slug: 'curl-manubri', name: 'Curl manubri', group: 'Braccia' }];
const ITEMS = [{ id: 'i1', exId: 'x1', target: '3x10', rest: 90, note: '' }, { id: 'i2', exId: 'x2', target: '3x10', rest: 90, note: '' },
  { id: 'i3', exId: 'x3', target: '3x15', rest: 60, note: 'busto dritto' }, { id: 'i4', exId: 'x4', target: '3x12', rest: 60, note: '' }];
// dati v3: Panca "unita al successivo" (Rematore)
const V3 = JSON.stringify({
  v: 3, exercises: EXERCISES,
  program: { days: [{ id: 'd1', name: 'Giorno 1', items: ITEMS.map((it, i) => i === 0 ? { ...it, link: true } : it) }] },
  sessions: [], timer: null, settings: { rest: 90, lastExport: Date.now() }
});
const onDot = page => page.locator('.dots .dot').evaluateAll(l => l.findIndex(d => d.classList.contains('on')));
const stored = page => page.evaluate(() => JSON.parse(localStorage.getItem('ferro.v1')));

test('migrazione v3 → v4: superset a lettere, copia di sicurezza', async ({ page }) => {
  await seed(page, V3);
  await page.goto('./');
  await expect(card(page, 0)).toContainText('Superset A · 1 di 2');
  const d = await stored(page);
  expect(d.v).toBe(4);
  expect(d.program.days[0].items.map(i => [i.ss ?? '', 'link' in i])).toEqual([['A', false], ['A', false], ['', false], ['', false]]);
  expect(d.pending).toEqual([]);
  expect(await page.evaluate(() => localStorage.getItem('ferro.v3.backup'))).toBe(V3);
});

test('superset non consecutivi nel programma e superset solo per oggi', async ({ page }) => {
  await seed(page, V3);
  await page.goto('./');
  // programma: Curl (4°) entra nel superset A di Panca e Rematore
  await tab(page, 'program');
  await page.locator('[data-a="editDay"]').click();
  await page.locator('[data-a="itemSS"][data-k="3"][data-v="A"]').click();
  await expect(page.locator('.exhead .sstag')).toHaveText(['A1', 'A2', 'A3']);
  await expect(page.locator('.ssedit select[disabled]')).toHaveCount(2); // recupero solo sull'ultimo del gruppo
  await page.locator('[data-a="saveDay"]').click();
  expect((await stored(page)).program.days[0].items.map(i => i.ss ?? '')).toEqual(['A', 'A', '', 'A']);

  // allenamento: le card del superset sono accostate
  await tab(page, 'train');
  await expect(page.locator('.xcard .xname')).toHaveText(['1. Panca piana manubri', '2. Rematore manubrio', '3. Curl manubri', '4. Alzate laterali']);
  await expect(card(page, 2)).toContainText('Superset A · 3 di 3');
  await expect(card(page, 2).locator('[data-a="rest"]')).toHaveText('⏱ 01:00');
  await addSet(page, 0, 10, 20);
  await expect.poll(() => onDot(page)).toBe(1);
  await addSet(page, 1, 10, 22);
  await expect.poll(() => onDot(page)).toBe(2);
  await addSet(page, 2, 12, 10);
  await expect.poll(() => onDot(page)).toBe(0);
  await expect(page.locator('#timerbar')).toBeHidden(); // timer sempre manuale

  // solo per oggi: Curl esce dal superset A ed entra in un nuovo superset con le Alzate
  await card(page, 2).locator('button.sstag').click();
  const sheet = page.locator('#sheetPanel');
  await sheet.locator('[data-ssk="i1"]').uncheck();
  await sheet.locator('[data-ssk="i2"]').uncheck();
  await sheet.locator('[data-a="ssSave"]').click();
  await expect(page.locator('.xcard.ss')).toHaveCount(2); // restano Panca e Rematore
  await card(page, 2).locator('[data-a="ssOpen"]').click(); // Alzate
  await sheet.locator('[data-ssk="i4"]').check();
  await sheet.locator('[data-a="ssSave"]').click();
  await expect(page.locator('.xcard .xname')).toHaveText(['1. Panca piana manubri', '2. Rematore manubrio', '3. Alzate laterali', '4. Curl manubri']);
  await expect(card(page, 2)).toContainText('Superset B · 1 di 2');
  await expect(card(page, 3)).toContainText('Superset B · 2 di 2');
  const d = await stored(page);
  expect(d.program.days[0].items.map(i => i.ss ?? '')).toEqual(['A', 'A', '', 'A']); // il programma non cambia
  expect(d.sessions[0].ss).toEqual({ i4: 'B', i3: 'B' });
  await expect(card(page, 0)).toContainText('Superset A · 1 di 2');

  // una lettera rimasta su un solo esercizio non forma un superset
  await tab(page, 'program');
  await page.locator('[data-a="editDay"]').click();
  await page.locator('[data-a="itemSS"][data-k="0"][data-v=""]').click();
  await page.locator('[data-a="itemSS"][data-k="1"][data-v=""]').click();
  await expect(page.locator('.exhead .sstag')).toHaveCount(0);
  await page.locator('[data-a="saveDay"]').click();
  expect((await stored(page)).program.days[0].items.map(i => i.ss ?? '')).toEqual(['', '', '', '']);
});

// Palestra 0: allenamento di ieri (13/12) di Giorno 1, non ancora esaminato
const t = (d, h = 18) => new Date(`2026-12-${d}T${String(h).padStart(2, '0')}:00:00+01:00`).getTime();
const set = (reps, kg, d) => ({ reps, kg, t: t(d) });
const V4 = JSON.stringify({
  v: 4, exercises: EXERCISES, program: { days: [{ id: 'd1', name: 'Giorno 1', items: ITEMS }] },
  sessions: [{ id: 's1', dayId: 'd1', name: 'Giorno 1', start: t(13), end: t(13, 19), prs: [], entries: [
    { id: 'e1', exId: 'x1', itemId: 'i1', sets: [set(10, 20, 13), set(10, 20, 13), set(10, 20, 13)], done: true, doneAt: t(13) },
    { id: 'e2', exId: 'x2', itemId: 'i2', sets: [set(10, 22, 13), set(10, 22, 13)], done: false }, // a metà: 2 serie su 3
    { id: 'e4', exId: 'x4', itemId: 'i4', sets: [set(12, 10, 13), set(12, 10, 13), set(12, 10, 13)], done: false } // tutte le serie, spunta dimenticata
  ] }],
  pending: [], timer: null, settings: { rest: 90, lastExport: Date.now() }
});

test('Palestra 0: esercizi lasciati in sospeso, rinvio, recupero e uscita', async ({ page, dialogs }) => {
  await page.clock.install({ time: new Date('2026-12-14T10:00:00+01:00') });
  await seed(page, V4);
  await page.goto('./');
  const sheet = page.locator('#sheetPanel');
  await expect(page.locator('.daytab')).toHaveText(['Palestra 0 2', 'Giorno 1', 'Libero']);
  await page.locator('.daytab.p0').click();
  await expect(page.locator('.xcard .xname')).toHaveText(['1. Rematore manubrio', '2. Alzate laterali']);
  await expect(card(page, 0).locator('.pfrom')).toHaveText('da Giorno 1 · dom 13/12 · 2 serie fatte');
  await expect(card(page, 1)).toContainText('busto dritto'); // nota della scheda
  await expect(card(page, 1)).toContainText('🎯 3x15');

  // recupero le Alzate (serie + spunta), scarto il Rematore
  await addSet(page, 1, 15, 6);
  await card(page, 1).locator('[data-a="done"]').click();
  await expect(page.locator('.daytab.p0')).toHaveText('Palestra 0 1');
  await card(page, 0).locator('.badges [data-a="info"]').click();
  await sheet.locator('[data-a="pendDrop"]').click();
  expect(dialogs.at(-1)).toBe('Togliere "Rematore manubrio" da Palestra 0?');
  await expect(page.locator('.xcard')).toHaveCount(1);
  const d1 = await stored(page);
  expect(d1.sessions.at(-1)).toMatchObject({ dayId: 'p0', name: 'Palestra 0' });
  expect(d1.sessions.at(-1).entries[0].pendId).toBe(d1.pending[0].id);

  // giorno dopo: le Alzate recuperate escono, Palestra 0 sparisce
  await page.clock.setSystemTime(new Date('2026-12-15T10:00:00+01:00'));
  await page.reload();
  await expect(page.locator('.daytab')).toHaveText(['Giorno 1', 'Libero']);
  expect((await stored(page)).pending).toEqual([]);

  // rinvio a mano, annullato e rifatto
  await card(page, 3).locator('.badges [data-a="info"]').click(); // Curl
  await sheet.locator('[data-a="postpone"]').click();
  await expect(card(page, 3).locator('.postbox')).toHaveText('⏭ Rimandato a Palestra 0');
  await expect(page.locator('.daytab.p0')).toHaveText('Palestra 0 1');
  await card(page, 3).locator('.badges [data-a="info"]').click();
  await sheet.locator('[data-a="postpone"]').click(); // annulla
  await expect(page.locator('.daytab.p0')).toHaveCount(0);
  await card(page, 3).locator('.badges [data-a="info"]').click();
  await sheet.locator('[data-a="postpone"]').click();
  await addSet(page, 0, 10, 20); // allenamento di oggi iniziato: gli altri esercizi non fatti finiranno in Palestra 0

  // 16/12: Panca (1 serie su 3), Rematore e Alzate (non fatti) del 15, + Curl rimandato
  await page.clock.setSystemTime(new Date('2026-12-16T10:00:00+01:00'));
  await page.reload();
  await expect(page.locator('.daytab.p0')).toHaveText('Palestra 0 4');
  // rifacendo Giorno 1 quelli del 15 escono
  await page.locator('.daytab', { hasText: 'Giorno 1' }).click();
  await addSet(page, 0, 10, 20);
  await expect(page.locator('.daytab.p0')).toHaveCount(0);
});

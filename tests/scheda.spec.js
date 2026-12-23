// Schema v5: jump set (recupero dopo ogni esercizio del superset), Riscaldamento da sola spunta, archivio delle schede.
import { test, expect, seed, tab, card, addSet } from './helpers.js';

const t = d => new Date(`2026-12-${d}T07:00:00+01:00`).getTime();
const V4 = JSON.stringify({
  v: 4,
  exercises: [{ id: 'x0', slug: 'riscaldamento', name: 'Riscaldamento', group: 'Altro' }, { id: 'x1', slug: 'leg-extension', name: 'Leg extension', group: 'Gambe' },
    { id: 'x2', slug: 'chest-press', name: 'Chest press', group: 'Petto' }, { id: 'x3', slug: 'hack-squat', name: 'Hack squat', group: 'Gambe' }],
  program: { days: [{ id: 'd1', name: 'Seduta A', items: [
    { id: 'i0', exId: 'x0', target: '', rest: 0, note: 'Cat cow 15' },
    { id: 'i1', exId: 'x1', target: '3x12-15', rest: 30, note: '', ss: 'A' }, { id: 'i2', exId: 'x2', target: '3x8-10', rest: 30, note: '', ss: 'A' }] }] },
  sessions: [{ id: 's1', dayId: 'd1', name: 'Seduta A', start: t(22), end: t(22), prs: [], entries: [{ id: 'e1', exId: 'x1', itemId: 'i1', sets: [{ reps: 15, kg: 20 }], done: true }] }],
  pending: [{ id: 'p9', exId: 'x3', dayId: 'd1', itemId: 'i9', date: t(22), target: '4x10', rest: 30, note: '', sets: 0 }],
  timer: null, settings: { rest: 90, lastExport: Date.now() }
});
const stored = page => page.evaluate(() => JSON.parse(localStorage.getItem('ferro.v1')));
const open = async page => { await page.clock.install({ time: new Date('2026-12-23T07:00:00+01:00') }); await seed(page, V4); await page.goto('./'); };

test('migrazione v4 → v5, jump set e riscaldamento', async ({ page }) => {
  await open(page);
  const d = await stored(page);
  expect(d.v).toBe(5); expect(d.archive).toEqual([]); expect(d.program.name).toBe('');
  expect(await page.evaluate(() => localStorage.getItem('ferro.v4.backup'))).toBe(V4);
  expect(d.pending.map(p => p.exId).sort()).toEqual(['x2', 'x3']); // il riscaldamento non fatto non va in Palestra 0

  await page.locator('.daytab', { hasText: 'Seduta A' }).click();
  // riscaldamento: niente serie, basta la spunta
  await expect(card(page, 0)).toContainText('Cat cow 15');
  await expect(card(page, 0).locator('[data-a="addOpen"],[data-a="rest"],[data-a="ssOpen"]')).toHaveCount(0);
  await card(page, 0).locator('[data-a="done"]').click();
  await expect(card(page, 0)).toHaveClass(/done/);
  await card(page, 0).locator('[data-a="done"]').click();
  await expect(card(page, 0)).not.toHaveClass(/done/);
  expect((await stored(page)).sessions).toHaveLength(1); // spunta tolta: nessuna sessione vuota
  await card(page, 0).locator('[data-a="done"]').click();

  // recupero di 30 s anche dopo il primo esercizio della coppia
  await expect(card(page, 1).locator('[data-a="rest"]')).toHaveText('⏱ 00:30');
  await expect(card(page, 1).locator('.ssnext')).toContainText('poi Chest press');
  await expect(card(page, 2).locator('[data-a="rest"]')).toHaveText('⏱ 00:30');
  await addSet(page, 1, 15, 20);
  await card(page, 1).locator('[data-a="rest"]').click();
  await expect(page.locator('#timerbar')).toBeVisible();

  await tab(page, 'diary');
  const row = page.locator('.drow', { hasText: 'Riscaldamento' });
  await expect(row).toContainText('Completato');
  await expect(row).not.toContainText('Nessuna serie');
});

test('archivio: archiviare, copiare, riprendere ed eliminare una scheda', async ({ page, dialogs }) => {
  await open(page);
  const before = (await stored(page)).program.days;
  await tab(page, 'program');
  await page.locator('[data-a="progMenu"]').click();
  await page.locator('#progName').fill('Vecchia');
  await page.locator('[data-a="progArchive"]').click();
  let d = await stored(page);
  expect(d.program).toEqual({ name: '', days: [] });
  expect(d.archive).toHaveLength(1);
  expect(d.archive[0]).toMatchObject({ name: 'Vecchia', days: before });
  expect(d.sessions).toHaveLength(1);
  await tab(page, 'train'); // Palestra 0 resta, con il giorno di origine
  await page.locator('.daytab.p0').click();
  await expect(page.locator('.xcard')).toHaveCount(2);
  await expect(card(page, 0).locator('.pfrom')).toContainText('da Seduta A');

  // nuova scheda partendo da quella archiviata: id nuovi, originale intatto
  await tab(page, 'program');
  await page.locator('[data-a="archOpen"]').click();
  await expect(page.locator('#sheetPanel')).toContainText('Chest press');
  await page.locator('[data-a="archCopy"]').click();
  d = await stored(page);
  expect(d.program.name).toBe('Vecchia (nuova)');
  expect(d.program.days[0].id).not.toBe('d1');
  expect(d.program.days[0].items.map(i => i.exId)).toEqual(['x0', 'x1', 'x2']);
  expect(d.archive[0].days).toEqual(before);

  // riprendere la vecchia: quella in uso va in archivio
  await page.locator('[data-a="archOpen"]').click();
  await page.locator('[data-a="archUse"]').click();
  expect(dialogs.at(-1)).toContain('La scheda in uso (Vecchia (nuova)) passa in archivio.');
  d = await stored(page);
  expect(d.program).toEqual({ name: 'Vecchia', days: before });
  expect(d.archive.map(a => a.name)).toEqual(['Vecchia (nuova)']);
  await page.locator('[data-a="archOpen"]').click();
  await page.locator('[data-a="archDel"]').click();
  await expect(page.locator('[data-a="archOpen"]')).toHaveCount(0);
  expect((await stored(page)).archive).toEqual([]);
});

// Migrazione dei dati v1 (sul telefono e da backup), timer e funzionamento offline.
import { test, expect, seed, tab, card, BACKUP_V1 } from './helpers.js';

test('migrazione v1 → v2 dei dati sul telefono, senza perdite', async ({ page }) => {
  await seed(page);
  await page.goto('./');

  // le schede diventano giorni; si apre il giorno successivo all'ultimo svolto (Scheda A il 3/11)
  await expect(page.locator('.daytab')).toHaveText(['Scheda A – Petto', 'Scheda B – Gambe', 'Libero']);
  await expect(page.locator('.daytab.on')).toHaveText('Scheda B – Gambe');
  await expect(card(page, 0).locator('.xname')).toHaveText('1. Squat bilanciere');
  await expect(card(page, 0).locator('.badges')).toContainText('4x5');
  await expect(card(page, 0).locator('[data-a="rest"]')).toHaveText('⏱ 03:00');
  await expect(card(page, 0).locator('.last')).toHaveText('Ultima volta: 5×100 · 5×100 · 5×100 · 5×100');
  await expect(card(page, 1).locator('.last')).toContainText('10×c.l.');

  // promemoria backup nel diario; record invariati (il calendario è provato in diario.spec.js)
  await tab(page, 'diary');
  await expect(page.locator('.banner')).toContainText('Ultimo backup: mai');

  await tab(page, 'progress');
  await expect(page.locator('.stat').first()).toContainText('3');
  await expect(page.locator('#pex option:checked')).toHaveText('Panca Larsen (2)');
  await expect(page.locator('.recs')).toContainText('83,3 kg');
  await expect(page.locator('.prrow')).toHaveText([/Panca Larsen.*62,5×10.*83/, /Panca piana bilanciere.*85×6.*102/, /Squat bilanciere.*100×5.*117/]);

  await page.locator('header [data-a="settings"]').click();
  await expect(page.locator('#sheetPanel')).toContainText('Acciaio nero v5.1 · 3 allenamenti · 143 esercizi');

  // dati salvati in formato v2 e copia di sicurezza dei dati v1
  const { v2, v1 } = await page.evaluate(() => ({ v2: JSON.parse(localStorage.getItem('ferro.v1')), v1: localStorage.getItem('ferro.v1.backup') }));
  expect(v1).toBe(BACKUP_V1);
  expect(v2.v).toBe(5);
  expect(v2.exercises.map(x => x.slug ?? (x.custom && 'personale'))).toEqual(['panca-piana-bilanciere', 'squat-bilanciere', 'trazioni-alla-sbarra', 'personale']);
  expect(v2.templates).toBeUndefined();
  expect(v2.active).toBeUndefined();
  expect(v2.program.days.map(d => d.items.map(i => [i.target, i.rest]))).toEqual([[['3x6-8', 120], ['2x10', 30]], [['4x5', 180], ['3xmax', 120]]]);
  expect(v2.sessions).toHaveLength(3);
  expect(v2.sessions[1].entries[1].sets[0]).toEqual({ kg: null, reps: 10 });
  expect(v2.sessions.every(s => s.entries.every(e => e.done))).toBe(true);
  expect(v2.sessions[2].prs).toEqual(['e1', 'e4']);

  // un secondo avvio non tocca più la copia di sicurezza
  await page.reload();
  expect(await page.evaluate(() => localStorage.getItem('ferro.v1.backup'))).toBe(BACKUP_V1);
});

test('migrazione di un allenamento v1 lasciato aperto', async ({ page }) => {
  const d = JSON.parse(BACKUP_V1);
  d.active = {
    id: 'a1', templateId: 't1', name: 'Scheda A – Petto', start: Date.now() - 20 * 60e3,
    entries: [
      { exId: 'e1', rest: 120, target: '6-8', sets: [{ kg: '90', reps: '5', done: true }, { kg: '90', reps: '', done: false }] },
      { exId: 'e4', rest: 30, target: '10', sets: [{ kg: '', reps: '', done: false }] }
    ]
  };
  d.timer = { end: Date.now() + 60e3, total: 120 };
  await seed(page, JSON.stringify(d));
  await page.goto('./');

  // il giorno allenato oggi si riapre, con la sola serie spuntata
  await expect(page.locator('.daytab.on')).toHaveText('Scheda A – Petto');
  await expect(card(page, 0).locator('.setline')).toHaveText([/1ª serie\s*5 rip × 90 kg/]);
  await expect(card(page, 0)).not.toHaveClass(/done/);
  await expect(card(page, 1).locator('.setline')).toHaveCount(0);
  await expect(page.locator('#timerbar')).toBeHidden();
  await tab(page, 'diary');
  await expect(page.locator('.dsess', { hasText: 'Scheda A – Petto' })).toContainText('1ª serie: 5 rip × 90 kg');
});

test('import di un backup v1 dal menu', async ({ page, dialogs }) => {
  await page.goto('./');
  await page.locator('header [data-a="settings"]').click();
  await page.setInputFiles('#impf', { name: 'ferro-backup-2026-11-03.json', mimeType: 'application/json', buffer: Buffer.from(BACKUP_V1) });
  await expect.poll(() => dialogs.at(-1)).toContain('3 allenamenti e 2 giorni di programma');
  await expect(page.locator('#toast')).toHaveText('Backup importato');
  await expect(page.locator('.daytab')).toHaveText(['Scheda A – Petto', 'Scheda B – Gambe', 'Libero']);
  const v = await page.evaluate(() => JSON.parse(localStorage.getItem('ferro.v1')).v);
  expect(v).toBe(5);
});

test('il timer di recupero suona alla scadenza', async ({ page }) => {
  await page.clock.install();
  await seed(page);
  await page.goto('./');
  await page.locator('.daytab', { hasText: 'Scheda A' }).click();
  // Panca Larsen ha recupero 30 s
  await card(page, 1).locator('[data-a="rest"]').click();
  await expect(page.locator('#timerbar')).toBeVisible();
  await expect(page.locator('#tlabel')).toHaveText('Recupero');
  await page.clock.runFor(31_000);
  await expect(page.locator('#toast')).toHaveText('Recupero finito! 💪');
  await expect(page.locator('#timerbar')).toBeHidden();
});

test.describe('offline', () => {
  test.use({ serviceWorkers: 'allow' });

  test("l'app funziona senza rete dopo la prima apertura", async ({ page, context }) => {
    await seed(page);
    await page.goto('./');
    await page.evaluate(async () => { await navigator.serviceWorker.ready; });
    await page.reload();
    await expect.poll(() => page.evaluate(() => !!navigator.serviceWorker.controller)).toBe(true);

    await context.setOffline(true);
    await page.reload();
    await expect(page.locator('#title')).toHaveText('Allenamento');
    await expect(page.locator('.xcard')).toHaveCount(2);
    // immagini: quella della card e una mai aperta, già salvate dal service worker
    await expect.poll(() => card(page, 0).locator('.thumb img').evaluate(i => i.complete && i.naturalWidth)).toBe(512);
    expect(await page.evaluate(async () => (await fetch('img/ex/deadlift-3.png')).ok)).toBe(true);
    await tab(page, 'progress');
    await expect(page.locator('.prrow')).toHaveCount(3);
    await context.setOffline(false);
  });
});

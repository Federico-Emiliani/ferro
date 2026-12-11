// Fase 5: superset nel programma e nell'allenamento (passaggio automatico, timer manuale).
import { test, expect, seed, tab, card, addSet } from './helpers.js';

const DATA = JSON.stringify({
  v: 3,
  exercises: [{ id: 'x1', slug: 'panca-piana-manubri', name: 'Panca piana manubri', group: 'Petto' }, { id: 'x2', slug: 'rematore-manubrio', name: 'Rematore manubrio', group: 'Schiena' },
    { id: 'x3', slug: 'alzate-laterali', name: 'Alzate laterali', group: 'Spalle' }, { id: 'x4', slug: 'curl-manubri', name: 'Curl manubri', group: 'Braccia' }],
  program: { days: [{ id: 'd1', name: 'Giorno 1', items: [
    { id: 'i1', exId: 'x1', target: '3x10', rest: 90, note: '' }, { id: 'i2', exId: 'x2', target: '3x10', rest: 90, note: '' },
    { id: 'i3', exId: 'x3', target: '3x15', rest: 60, note: '' }, { id: 'i4', exId: 'x4', target: '3x12', rest: 60, note: '' }] }] },
  sessions: [], timer: null, settings: { rest: 90, lastExport: Date.now() }
});
const onDot = page => page.locator('.dots .dot').evaluateAll(l => l.findIndex(d => d.classList.contains('on')));

test.beforeEach(async ({ page }) => { await seed(page, DATA); await page.goto('./'); });

test('superset: creazione nel programma e alternanza automatica delle card', async ({ page }) => {
  // programma: unisco 1-2 e 2-3 (triset), poi salvo
  await tab(page, 'program');
  await page.locator('[data-a="editDay"]').click();
  await page.locator('[data-a="itemLink"][data-k="0"]').click();
  await page.locator('[data-a="itemLink"][data-k="1"]').click();
  await expect(page.locator('.exhead .sstag')).toHaveText(['A1', 'A2', 'A3']);
  // recupero solo sull'ultimo del gruppo
  await expect(page.locator('.ssedit select[disabled]')).toHaveCount(2);
  await expect(page.locator('[data-a="itemLink"]')).toHaveCount(3); // non dopo l'ultimo esercizio
  await page.locator('[data-a="saveDay"]').click();
  await expect(page.locator('.ssli .sstag')).toHaveText(['A1', 'A2', 'A3']);
  await expect(page.locator('.setlist li').nth(0)).toContainText('superset');
  const items = await page.evaluate(() => JSON.parse(localStorage.getItem('ferro.v1')).program.days[0].items.map(i => !!i.link));
  expect(items).toEqual([true, true, false, false]);

  // allenamento
  await tab(page, 'train');
  await expect(card(page, 0)).toContainText('Superset A · 1 di 3');
  await expect(card(page, 0).locator('.ssnext')).toHaveText('🔗 poi Rematore manubrio');
  await expect(card(page, 0).locator('[data-a="rest"]')).toHaveCount(0);
  await expect(card(page, 2).locator('[data-a="rest"]')).toHaveText('⏱ 01:00'); // ultimo del gruppo: timer manuale
  await expect(card(page, 3)).not.toContainText('Superset');
  await expect(page.locator('.dgrp .dot')).toHaveCount(3);

  await addSet(page, 0, 10, 20);
  await expect.poll(() => onDot(page)).toBe(1);      // → secondo esercizio
  await addSet(page, 1, 10, 22);
  await expect.poll(() => onDot(page)).toBe(2);      // → terzo
  await addSet(page, 2, 15, 8);
  await expect.poll(() => onDot(page)).toBe(0);      // → di nuovo il primo
  await expect(page.locator('#timer')).toBeHidden(); // nessun recupero automatico

  // il primo completato viene saltato
  await card(page, 0).locator('[data-a="done"]').click();
  await expect.poll(() => onDot(page)).toBe(1);
  await addSet(page, 1, 10, 22);
  await expect.poll(() => onDot(page)).toBe(2);
  await addSet(page, 2, 15, 8);
  await expect.poll(() => onDot(page)).toBe(1);

  // spostando un esercizio il superset si scioglie solo dove serve
  await tab(page, 'program');
  await page.locator('[data-a="editDay"]').click();
  await page.locator('[data-a="itemMove"][data-k="2"][data-v="1"]').click();
  await expect(page.locator('.exhead .sstag')).toHaveText(['A1', 'A2']);
  await page.locator('[data-a="itemLink"][data-k="0"]').click();
  await expect(page.locator('.exhead .sstag')).toHaveCount(0);
});

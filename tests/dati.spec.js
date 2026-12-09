// Compatibilità con i dati v1 già presenti sul telefono, timer e funzionamento offline.
import { test, expect, seed, tab, check } from './helpers.js';

test('i dati v1 esistenti vengono letti senza perdite', async ({ page }) => {
  await seed(page);
  await page.goto('./');

  await expect(page.locator('.card.tpl')).toHaveCount(2);
  await expect(page.locator('.card.tpl', { hasText: 'Scheda B – Gambe' })).toContainText('Squat bilanciere · Trazioni alla sbarra');

  await tab(page, 'history');
  await expect(page.locator('.banner')).toContainText('Ultimo backup: mai');
  await expect(page.locator('h2.sec')).toHaveText(['Novembre 2026', 'Ottobre 2026']);
  await expect(page.locator('.sess')).toHaveCount(3);
  await page.locator('.sess', { hasText: 'Scheda B' }).click();
  await expect(page.locator('#sheetPanel')).toContainText('corpo libero × 10');
  await page.locator('#sheetPanel [data-a="closeSheet"]').click();

  await tab(page, 'progress');
  await expect(page.locator('.stat').first()).toContainText('3');
  await expect(page.locator('#pex option:checked')).toHaveText('Panca Larsen (2)');
  await expect(page.locator('.recs')).toContainText('83,3 kg');
  await expect(page.locator('.prrow')).toHaveText([/Panca Larsen.*62,5×10.*83/, /Panca piana bilanciere.*85×6.*102/, /Squat bilanciere.*100×5.*117/]);

  await page.locator('header [data-a="settings"]').click();
  await expect(page.locator('#sheetPanel')).toContainText('3 allenamenti · 4 esercizi');

  // il salvataggio non altera i dati esistenti
  const stored = await page.evaluate(() => JSON.parse(localStorage.getItem('ferro.v1')));
  expect(stored.sessions).toHaveLength(3);
  expect(stored.sessions[1].entries[1].sets[0]).toEqual({ kg: null, reps: 10 });
});

test('il timer di recupero suona alla scadenza', async ({ page }) => {
  await page.clock.install();
  await seed(page);
  await page.goto('./');
  await page.locator('.card.tpl', { hasText: 'Scheda A' }).locator('[data-a="start"]').click();
  // Panca Larsen ha recupero 30 s; la serie si precompila dall'ultima sessione
  await check(page, 1, 0);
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
    await expect(page.locator('.card.tpl')).toHaveCount(2);
    await tab(page, 'progress');
    await expect(page.locator('.prrow')).toHaveCount(3);
    await context.setOffline(false);
  });
});

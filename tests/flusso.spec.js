// Flusso principale: scheda → allenamento → serie → timer → termina → storico → progressi → backup.
import { readFileSync } from 'node:fs';
import { test, expect, tab, setInput, check } from './helpers.js';

test('flusso principale completo', async ({ page, dialogs }) => {
  await page.goto('./');
  await expect(page.locator('#title')).toHaveText('Allenamento');
  await expect(page.getByText('Non hai ancora nessuna scheda')).toBeVisible();

  // --- crea scheda ---
  await page.locator('[data-a="newTpl"]').first().click();
  await expect(page.locator('#title')).toHaveText('Nuova scheda');
  await page.locator('#tplname').fill('Scheda A');

  await page.locator('[data-a="tplAddEx"]').click();
  await page.locator('#pq').fill('panca piana bil');
  await page.locator('.pitem', { hasText: 'Panca piana bilanciere' }).click();
  await page.locator('input[data-tf="sets"][data-k="0"]').fill('2');
  await page.locator('input[data-tf="rest"][data-k="0"]').fill('60');

  await page.locator('[data-a="tplAddEx"]').click();
  await page.locator('[data-a="pickGroup"][data-g="Gambe"]').click();
  await page.locator('.pitem', { hasText: 'Squat bilanciere' }).click();
  await expect(page.locator('input[data-tf="rest"][data-k="0"]')).toHaveValue('60'); // valori mantenuti

  await page.locator('[data-a="saveTpl"]').click();
  await expect(page.locator('#toast')).toHaveText('Scheda salvata');
  await expect(page.locator('#title')).toHaveText('Schede');
  await expect(page.locator('.card', { hasText: 'Scheda A' })).toContainText('2×8-10');

  // --- allenamento ---
  await tab(page, 'train');
  await page.locator('.card.tpl', { hasText: 'Scheda A' }).locator('[data-a="start"]').click();
  await expect(page.locator('#title')).toHaveText('Scheda A');
  await expect(page.locator('.sg:not(.sh)')).toHaveCount(5); // 2 + 3 serie

  await setInput(page, 0, 0, 'kg').fill('80');
  await setInput(page, 0, 0, 'reps').fill('8');
  await check(page, 0, 0);
  await expect(page.locator('#timerbar')).toBeVisible();
  await expect(page.locator('#tclock')).toHaveText(/^(1:00|0:5\d)$/);
  await page.locator('[data-a="timerAdd"][data-v="15"]').click();
  await expect(page.locator('#tclock')).toHaveText(/^1:1\d$/);

  // i dati sopravvivono a un ricaricamento (app chiusa e riaperta)
  await page.reload();
  await expect(setInput(page, 0, 0, 'kg')).toHaveValue('80');
  await expect(page.locator('.sg.done')).toHaveCount(1);
  await expect(page.locator('#timerbar')).toBeVisible();
  await page.locator('[data-a="timerSkip"]').click();
  await expect(page.locator('#timerbar')).toBeHidden();

  // serie vuota spuntata: si precompila con la serie precedente
  await expect(setInput(page, 0, 1, 'kg')).toHaveAttribute('placeholder', '80');
  await check(page, 0, 1);
  await expect(setInput(page, 0, 1, 'kg')).toHaveValue('80');
  await expect(setInput(page, 0, 1, 'reps')).toHaveValue('8');

  await setInput(page, 1, 0, 'kg').fill('100');
  await setInput(page, 1, 0, 'reps').fill('5');
  await check(page, 1, 0);
  await expect(page.locator('.sg.done')).toHaveCount(3);

  // --- termina ---
  await page.locator('[data-a="finish"]').click();
  expect(dialogs.at(-1)).toContain('2 serie non spuntate');
  const sheet = page.locator('#sheetPanel');
  await expect(sheet).toContainText('Allenamento completato!');
  await expect(sheet.locator('.stat').nth(1)).toContainText('3');
  await expect(sheet.locator('.stat').nth(2)).toContainText('1780');
  await sheet.locator('[data-a="closeSheet"]').click();
  await expect(page.locator('#timerbar')).toBeHidden();
  await expect(page.getByText('Ultimo allenamento')).toBeVisible();

  // --- storico ---
  await tab(page, 'history');
  await expect(page.locator('.sess')).toHaveCount(1);
  await page.locator('.sess').click();
  await expect(sheet).toContainText('Panca piana bilanciere');
  await expect(sheet).toContainText('80 kg × 8');
  await expect(sheet).toContainText('100 kg × 5');
  await sheet.locator('[data-a="closeSheet"]').click();

  // --- progressi ---
  await tab(page, 'progress');
  await expect(page.locator('#pex option:checked')).toHaveText('Panca piana bilanciere (1)');
  await expect(page.locator('.recs')).toContainText('101,3 kg');
  await expect(page.locator('.prrow', { hasText: 'Squat bilanciere' })).toContainText('117');
  await page.locator('[data-a="metric"][data-v="max"]').click();
  await expect(page.locator('svg.chart').last()).toContainText('ultimo: 80 kg');
  await page.locator('#pex').selectOption({ label: 'Squat bilanciere (1)' });
  await expect(page.locator('svg.chart').last()).toContainText('ultimo: 100 kg');

  // --- nuova sessione: precompilata dall'ultima, poi annullata ---
  await tab(page, 'train');
  await page.locator('.card.tpl', { hasText: 'Scheda A' }).locator('[data-a="start"]').click();
  await expect(setInput(page, 0, 0, 'kg')).toHaveAttribute('placeholder', '80');
  await expect(page.locator('.sg .prev').first()).toHaveText('80 kg × 8');
  await page.locator('[data-a="cancel"]').click();
  await expect(page.locator('#title')).toHaveText('Allenamento');

  // --- export backup ---
  await page.locator('header [data-a="settings"]').click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('[data-a="export"]').click()]);
  expect(download.suggestedFilename()).toMatch(/^ferro-backup-\d{4}-\d{2}-\d{2}\.json$/);
  const file = await download.path();
  const backup = JSON.parse(readFileSync(file, 'utf8'));
  expect(backup.v).toBe(1);
  expect(backup.sessions).toHaveLength(1);
  expect(backup.templates).toHaveLength(1);
  expect(backup.active).toBeNull();
  await expect(sheet).toContainText('Ultimo: oggi');

  // --- cancella tutto ---
  await page.locator('[data-a="wipe"]').click();
  await expect(page.locator('#toast')).toHaveText('Dati cancellati');
  await expect(page.getByText('Non hai ancora nessuna scheda')).toBeVisible();

  // --- import backup ---
  await page.locator('header [data-a="settings"]').click();
  await page.setInputFiles('#impf', file);
  await expect.poll(() => dialogs.at(-1)).toContain('1 allenamenti e 1 schede');
  await expect(page.locator('#toast')).toHaveText('Backup importato');
  await tab(page, 'history');
  await expect(page.locator('.sess')).toHaveCount(1);
  await tab(page, 'plans');
  await expect(page.locator('.card', { hasText: 'Scheda A' })).toBeVisible();
});

test('allenamento libero, sostituisci ed elimina esercizio', async ({ page }) => {
  await page.goto('./');
  await page.locator('[data-a="start"][data-id=""]').click();
  await expect(page.locator('#title')).toHaveText('Allenamento libero');
  await page.locator('#pq').fill('curl a mart');
  await page.locator('.pitem').first().click();
  await expect(page.locator('.exhead b')).toHaveText('Curl a martello');

  // nuovo esercizio personalizzato
  await page.locator('[data-a="addEx"]').click();
  await page.locator('details.newex summary').click();
  await page.locator('#nxn').fill('Panca Larsen');
  await page.locator('[data-a="newEx"]').click();
  await expect(page.locator('.exhead b')).toHaveText(['Curl a martello', 'Panca Larsen']);

  await page.locator('[data-a="exMenu"][data-i="1"]').click();
  await page.locator('[data-a="exMove"]').click();
  await expect(page.locator('.exhead b')).toHaveText(['Panca Larsen', 'Curl a martello']);

  await page.locator('[data-a="exMenu"][data-i="1"]').click();
  await page.locator('[data-a="exReplace"]').click();
  await page.locator('#pq').fill('french');
  await page.locator('.pitem').first().click();
  await expect(page.locator('.exhead b')).toHaveText(['Panca Larsen', 'French press']);

  await page.locator('[data-a="exMenu"][data-i="0"]').click();
  await page.locator('[data-a="exRemove"]').click();
  await expect(page.locator('.exhead b')).toHaveText(['French press']);

  await page.locator('[data-a="addSet"][data-i="0"]').click();
  await expect(page.locator('.sg:not(.sh)')).toHaveCount(4);
  await page.locator('[data-a="delSet"][data-i="0"]').click();
  await expect(page.locator('.sg:not(.sh)')).toHaveCount(3);

  await page.locator('[data-a="restPick"][data-i="0"]').click();
  await page.locator('[data-a="setRest"][data-v="120"]').click();
  await expect(page.locator('[data-a="restPick"]')).toHaveText('⏱ recupero 120s');
});

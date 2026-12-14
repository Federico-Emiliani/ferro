// Flusso principale v2: programma a giorni → card → serie con "+" → timer dal badge → spunta → storico → progressi → backup.
import { readFileSync } from 'node:fs';
import { test, expect, tab, card, addSet } from './helpers.js';

test('flusso principale completo', async ({ page, dialogs }) => {
  await page.goto('./');
  await expect(page.locator('#title')).toHaveText('Allenamento');
  await expect(page.getByText('Non hai ancora un programma')).toBeVisible();
  await expect(page.locator('.daytab')).toHaveText(['Libero']);

  // --- programma: due giorni ---
  await page.locator('[data-a="newDay"]').first().click();
  await expect(page.locator('#title')).toHaveText('Nuovo giorno');
  await page.locator('#dayname').fill('Giorno 1 – Petto');
  await page.locator('[data-a="dayAddEx"]').click();
  await page.locator('#pq').fill('panca piana bil');
  await page.locator('.pitem', { hasText: 'Panca piana bilanciere' }).click();
  await page.locator('[data-df="target"][data-k="0"]').fill('2x8');
  await page.locator('[data-df="rest"][data-k="0"]').selectOption('60');
  await page.locator('[data-df="note"][data-k="0"]').fill('panca a 15°');
  await page.locator('[data-a="dayAddEx"]').click();
  await page.locator('[data-a="pickGroup"][data-g="Gambe"]').click();
  await page.locator('.pitem', { hasText: 'Squat bilanciere' }).click();
  await expect(page.locator('[data-df="target"][data-k="0"]')).toHaveValue('2x8'); // valori mantenuti
  await page.locator('[data-a="saveDay"]').click();
  await expect(page.locator('#toast')).toHaveText('Giorno salvato');
  await expect(page.locator('#title')).toHaveText('Programma');
  await expect(page.locator('.card', { hasText: 'Giorno 1 – Petto' })).toContainText('2x8 · 01:00');

  await page.locator('[data-a="newDay"]').click();
  await expect(page.locator('#dayname')).toHaveValue('Giorno 2');
  await page.locator('[data-a="dayAddEx"]').click();
  await page.locator('#pq').fill('stacco da');
  await page.locator('.pitem').first().click();
  await page.locator('[data-a="saveDay"]').click();

  // --- allenamento: si apre il primo giorno ---
  await tab(page, 'train');
  await expect(page.locator('.daytab')).toHaveText(['Giorno 1 – Petto', 'Giorno 2', 'Libero']);
  await expect(page.locator('.daytab.on')).toHaveText('Giorno 1 – Petto');
  await expect(page.locator('.xcard')).toHaveCount(2);
  const c0 = card(page, 0);
  await expect(c0.locator('.xname')).toHaveText('1. Panca piana bilanciere');
  await expect(c0.locator('.badges')).toContainText('2x8');
  await expect(c0.locator('[data-a="rest"]')).toHaveText('⏱ 01:00');
  await expect(c0.locator('.note')).toHaveText('panca a 15°');

  // serie con "+": la seconda si precompila con la prima di oggi
  await addSet(page, 0, 8, 80);
  await expect(c0.locator('.setline')).toHaveText([/1ª serie\s*8 rip × 80 kg/]);
  await c0.locator('[data-a="addOpen"]').click();
  await expect(c0.locator('[data-add="reps"]')).toHaveValue('8');
  await expect(c0.locator('[data-add="kg"]')).toHaveValue('80');
  await c0.locator('[data-a="addSave"]').click();
  await expect(c0.locator('.setline')).toHaveCount(2);
  // ripetizioni obbligatorie
  await c0.locator('[data-a="addOpen"]').click();
  await c0.locator('[data-add="reps"]').fill('');
  await c0.locator('[data-a="addSave"]').click();
  await expect(page.locator('#toast')).toHaveText('Inserisci le ripetizioni');
  await c0.locator('[data-a="addCancel"]').click();
  await expect(c0.locator('.addform')).toHaveCount(0);

  // il timer NON parte da solo: parte dal badge del recupero
  await expect(page.locator('#timerbar')).toBeHidden();
  await c0.locator('[data-a="rest"]').click();
  await expect(page.locator('#timerbar')).toBeVisible();
  await expect(page.locator('#tclock')).toHaveText(/^(1:00|0:5\d)$/);
  await page.locator('[data-a="timerAdd"][data-v="15"]').click();
  await expect(page.locator('#tclock')).toHaveText(/^1:1\d$/);

  // i dati sopravvivono a un ricaricamento (app chiusa e riaperta)
  await page.reload();
  await expect(card(page, 0).locator('.setline')).toHaveCount(2);
  await expect(page.locator('#timerbar')).toBeVisible();
  await page.locator('[data-a="timerSkip"]').click();
  await expect(page.locator('#timerbar')).toBeHidden();

  // modifica ed eliminazione di una serie
  await c0.locator('.setline').nth(1).click();
  await page.locator('#esReps').fill('7');
  await page.locator('[data-a="setSave"]').click();
  await expect(c0.locator('.setline').nth(1)).toContainText('7 rip × 80 kg');
  await c0.locator('.setline').nth(1).click();
  await page.locator('[data-a="setDel"]').click();
  await expect(c0.locator('.setline')).toHaveCount(1);
  await addSet(page, 0);
  await expect(c0.locator('.setline').nth(1)).toContainText('8 rip × 80 kg');

  // nota modificata dalla card
  await c0.locator('[data-a="note"]').click();
  await page.locator('#noteTxt').fill('spalle basse');
  await page.locator('[data-a="noteSave"]').click();
  await expect(c0.locator('.note')).toHaveText('spalle basse');

  // spunta: la card diventa completata e si passa al prossimo esercizio
  await c0.locator('[data-a="done"]').click();
  await expect(page.locator('#toast')).toHaveText('Esercizio completato ✓');
  await expect(c0).toHaveClass(/done/);
  await expect(page.locator('.dot').nth(0)).toHaveClass(/ok/);
  await expect(page.locator('.dot').nth(1)).toHaveClass(/on/);
  // la spunta si può togliere e rimettere
  await c0.locator('[data-a="done"]').click();
  await expect(c0).not.toHaveClass(/done/);
  await c0.locator('[data-a="done"]').click();
  await expect(c0).toHaveClass(/done/);

  // senza serie non si può spuntare
  const c1 = card(page, 1);
  await c1.locator('[data-a="done"]').click();
  await expect(page.locator('#toast')).toHaveText('Aggiungi almeno una serie');
  await addSet(page, 1, 5, 100);

  // esercizio extra (non modifica il programma)
  await page.locator('[data-a="extraAdd"]').click();
  await page.locator('#pq').fill('curl a mart');
  await page.locator('.pitem').first().click();
  await expect(page.locator('.xcard')).toHaveCount(3);
  await expect(card(page, 2)).toContainText('extra');
  await addSet(page, 2, 12, 14);

  // allenamento libero
  await page.locator('.daytab', { hasText: 'Libero' }).click();
  await expect(page.getByText('Allenamento libero: scegli gli esercizi')).toBeVisible();
  await page.locator('[data-a="extraAdd"]').click();
  await page.locator('#pq').fill('plank');
  await page.locator('.pitem').first().click();
  await addSet(page, 0, 60);
  await expect(card(page, 0).locator('.setline')).toContainText('60 rip × corpo libero');

  // --- diario: oggi ci sono i due allenamenti ---
  await tab(page, 'diary');
  await expect(page.locator('.dsess > .row b')).toHaveText(['Giorno 1 – Petto', 'Allenamento libero']);
  const g1 = page.locator('.dsess').first();
  await expect(g1.locator('.drow').nth(0)).toContainText('Completato');
  await expect(g1.locator('.drow').nth(0)).toContainText('1ª serie: 8 rip × 80 kg');
  await expect(g1.locator('.drow').nth(1)).toContainText('Squat bilanciere');
  await expect(g1.locator('.drow').nth(1)).not.toContainText('Completato');
  await expect(g1.locator('.drow').nth(2)).toContainText('Curl a martello');
  await expect(page.locator('.cday.sel')).toHaveClass(/has/);
  const sheet = page.locator('#sheetPanel');

  // --- progressi ---
  await tab(page, 'progress');
  await expect(page.locator('.stat').first()).toContainText('2');
  await page.locator('#pex').selectOption({ label: 'Panca piana bilanciere (1)' });
  await expect(page.locator('.recs')).toContainText('101,3 kg');
  await expect(page.locator('.prrow', { hasText: 'Squat bilanciere' })).toContainText('117');

  // --- il programma non contiene l'extra, la nota è aggiornata ---
  await tab(page, 'program');
  await expect(page.locator('.card', { hasText: 'Giorno 1 – Petto' })).not.toContainText('Curl');
  await page.locator('.card', { hasText: 'Giorno 1 – Petto' }).locator('[data-a="editDay"]').click();
  await expect(page.locator('[data-df="note"][data-k="0"]')).toHaveValue('spalle basse');
  await page.locator('[data-a="cancelDay"]').click();

  // --- export backup ---
  await page.locator('header [data-a="settings"]').click();
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('[data-a="export"]').click()]);
  expect(download.suggestedFilename()).toMatch(/^acciaio-nero-backup-\d{4}-\d{2}-\d{2}\.json$/);
  const file = await download.path();
  const backup = JSON.parse(readFileSync(file, 'utf8'));
  expect(backup.v).toBe(4);
  expect(backup.sessions).toHaveLength(2);
  expect(backup.program.days).toHaveLength(2);
  await expect(sheet).toContainText('Ultimo: oggi');

  // --- cancella tutto e reimporta ---
  await page.locator('[data-a="wipe"]').click();
  await expect(page.locator('#toast')).toHaveText('Dati cancellati');
  await expect(page.getByText('Non hai ancora un programma')).toBeVisible();
  await page.locator('header [data-a="settings"]').click();
  await page.setInputFiles('#impf', file);
  await expect.poll(() => dialogs.at(-1)).toContain('2 allenamenti e 2 giorni di programma');
  await expect(page.locator('#toast')).toHaveText('Backup importato');
  await expect(page.locator('.daytab')).toHaveText(['Giorno 1 – Petto', 'Giorno 2', 'Libero']);
  await expect(card(page, 0)).toHaveClass(/done/);
  await tab(page, 'diary');
  await expect(page.locator('.dsess')).toHaveCount(2);
});

test('modifica del programma e rimozione di un extra', async ({ page }) => {
  await page.goto('./');
  for (const name of ['A', 'B']) {
    await page.locator('[data-a="newDay"]').first().click();
    await page.locator('#dayname').fill(name);
    for (const q of ['lat machine', 'pulley']) {
      await page.locator('[data-a="dayAddEx"]').click();
      await page.locator('#pq').fill(q);
      await page.locator('.pitem').first().click();
    }
    await page.locator('[data-a="saveDay"]').click();
  }
  const names = () => page.locator('#view > .card b.grow');
  const edit = name => page.locator('#view > .card').filter({ has: page.locator('b.grow', { hasText: new RegExp(`^${name}$`) }) }).locator('[data-a="editDay"]').click();
  await expect(names()).toHaveText(['A', 'B']);
  await page.locator('[data-a="dayMove"][data-k="1"]').click();
  await expect(names()).toHaveText(['B', 'A']);

  // riordina e rimuovi esercizi, duplica, elimina
  await edit('A');
  await page.locator('[data-a="itemMove"][data-k="0"][data-v="1"]').click();
  await expect(page.locator('#view .exhead b')).toHaveText(['1. Pulley basso', '2. Lat machine']);
  await page.locator('[data-a="itemDel"][data-k="1"]').click();
  await page.locator('[data-a="saveDay"]').click();
  await edit('A');
  await page.locator('[data-a="dupDay"]').click();
  await expect(names()).toHaveText(['B', 'A', 'A (copia)']);
  await edit('B');
  await page.locator('[data-a="delDay"]').click();
  await expect(names()).toHaveText(['A', 'A (copia)']);

  // extra aggiunto e rimosso dal pannello ⓘ
  await tab(page, 'train');
  await expect(page.locator('.xcard')).toHaveCount(1);
  await page.locator('[data-a="extraAdd"]').click();
  await page.locator('#pq').fill('face pull');
  await page.locator('.pitem').first().click();
  await expect(page.locator('.xcard')).toHaveCount(2);
  await card(page, 1).locator('.pill.info').click();
  await expect(page.locator('#sheetPanel')).toContainText('Face pull');
  await page.locator('[data-a="extraDel"]').click();
  await expect(page.locator('.xcard')).toHaveCount(1);

  // una serie eliminata lascia la card vuota e non crea sessioni nello storico
  await addSet(page, 0, 10, 50);
  await card(page, 0).locator('.setline').click();
  await page.locator('[data-a="setDel"]').click();
  await tab(page, 'diary');
  await expect(page.getByText('Nessun allenamento registrato in questo giorno')).toBeVisible();
});

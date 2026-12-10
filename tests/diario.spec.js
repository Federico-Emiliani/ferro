// Diario (F7): calendario settimana/mese, elenco del giorno, modifica dei giorni passati, recupero di allenamenti.
// L'orologio è fissato al 10/12/2026 così le date dei dati di prova (ottobre-novembre 2026) sono stabili.
import { test, expect, seed, tab } from './helpers.js';

const day = (page, label) => page.locator(`.cday[aria-label^="${label}"]`);

test.beforeEach(async ({ page }) => {
  await page.clock.install({ time: new Date('2026-12-10T10:00:00+01:00') });
  await seed(page);
  await page.goto('./');
  await tab(page, 'diary');
});

test('calendario: settimana, mese, pallini e navigazione', async ({ page }) => {
  // si apre su oggi, settimana corrente, nessun allenamento
  await expect(page.locator('.calhead b')).toHaveText('Dicembre 2026');
  await expect(page.locator('.cgrid:not(.wd) .cday')).toHaveCount(7);
  await expect(page.locator('.cday.sel')).toHaveAttribute('aria-label', /^giovedì 10 dicembre/);
  await expect(page.getByText('Nessun allenamento registrato in questo giorno')).toBeVisible();
  await expect(page.locator('[data-a="dMove"][data-v="1"]')).toBeDisabled(); // niente futuro
  await expect(day(page, 'venerdì 11 dicembre')).toBeDisabled();

  // settimana precedente con le frecce
  await page.locator('[data-a="dMove"][data-v="-1"]').click();
  await expect(page.locator('.cday.sel')).toHaveAttribute('aria-label', /^giovedì 3 dicembre/);

  // vista mensile: novembre ha un allenamento il 3, ottobre il 20 e il 23
  await page.locator('[data-a="dToggle"]').click();
  await page.locator('[data-a="dMove"][data-v="-1"]').click();
  await expect(page.locator('.calhead b')).toHaveText('Novembre 2026');
  await expect(page.locator('.cday.has:not(.dim)')).toHaveCount(1);
  await expect(day(page, 'martedì 3 novembre')).toHaveClass(/has/);
  await page.locator('[data-a="dMove"][data-v="-1"]').click();
  await expect(page.locator('.cday.has:not(.dim)')).toHaveCount(2);

  // tocco su un giorno: la vista torna settimanale e compare l'elenco
  await day(page, 'venerdì 23 ottobre').click();
  await expect(page.locator('.cgrid:not(.wd) .cday')).toHaveCount(7);
  await expect(page.locator('h2.sec')).toHaveText('Venerdì 23 ottobre');
  const rows = page.locator('.drow');
  await expect(page.locator('.dsess > .row b')).toHaveText(['Scheda B – Gambe']);
  await expect(rows).toHaveCount(2);
  await expect(rows.nth(0)).toContainText('Completato');
  await expect(rows.nth(0)).toContainText('Squat bilanciere');
  await expect(rows.nth(0).locator('.dsets span')).toHaveCount(4);
  await expect(rows.nth(1)).toContainText('1ª serie: 10 rip × corpo libero');

  await page.locator('[data-a="dToday"]').click();
  await expect(page.locator('.calhead b')).toHaveText('Dicembre 2026');
});

test('modifica di una serie passata e ricalcolo dei record', async ({ page }) => {
  await page.locator('[data-a="dToggle"]').click();
  await page.locator('[data-a="dMove"][data-v="-1"]').click();
  await page.locator('[data-a="dMove"][data-v="-1"]').click();
  await day(page, 'martedì 20 ottobre').click();
  await page.locator('.drow', { hasText: 'Panca piana bilanciere' }).click();
  await page.locator('[data-a="dSet"][data-j="0"]').click();
  await page.locator('#esKg').fill('90');
  await page.locator('[data-a="dSetSave"]').click();
  // si torna al dettaglio dell'esercizio con la serie aggiornata
  await expect(page.locator('#sheetPanel .setline').first()).toContainText('8 rip × 90 kg');
  await page.locator('#sheetPanel [data-a="closeSheet"]').click();

  // il 3 novembre la panca (85×6 = 102) non è più un record rispetto a 90×8 (114)
  await page.locator('[data-a="dMove"][data-v="1"]').click(); // settimana successiva
  await page.locator('[data-a="dToggle"]').click();
  await page.locator('[data-a="dMove"][data-v="1"]').click();
  await day(page, 'martedì 3 novembre').click();
  await expect(page.locator('.drow', { hasText: 'Panca piana bilanciere' })).not.toContainText('RECORD');
  await expect(page.locator('.drow', { hasText: 'Panca Larsen' })).toContainText('RECORD');

  await tab(page, 'progress');
  await expect(page.locator('.prrow', { hasText: 'Panca piana bilanciere' })).toContainText(/90×8.*114/);
});

test('recupero di un allenamento passato: un esercizio o un giorno intero', async ({ page, dialogs }) => {
  await page.locator('[data-a="dToggle"]').click();
  await page.locator('[data-a="dMove"][data-v="-1"]').click();
  await page.locator('[data-a="dMove"][data-v="-1"]').click();

  // un esercizio, registrato nel giorno del programma scelto
  await day(page, 'mercoledì 28 ottobre').click();
  await page.locator('[data-a="dAdd"]').click();
  await page.locator('#dTarget').selectOption({ label: 'Scheda B – Gambe' });
  await page.locator('[data-a="dAddEx"]').click();
  // esercizio non presente nei dati di prova: lo si crea dal selettore
  await page.locator('details.newex summary').click();
  await page.locator('#nxn').fill('Leg press');
  await page.locator('#nxg').selectOption('Gambe');
  await page.locator('[data-a="newEx"]').click();
  const sheet = page.locator('#sheetPanel');
  await expect(sheet).toContainText('Mercoledì 28 ottobre 2026 · Scheda B – Gambe');
  await page.locator('#dReps').fill('10');
  await page.locator('#dKg').fill('150');
  await page.locator('[data-a="dAddSet"]').click();
  await expect(sheet.locator('.setline')).toHaveText([/1ª serie\s*10 rip × 150 kg/]);
  // la serie successiva si precompila con l'ultima
  await expect(page.locator('#dReps')).toHaveValue('10');
  await page.locator('[data-a="dDone"]').click();
  await expect(page.locator('#toast')).toHaveText('Esercizio completato ✓');
  await sheet.locator('[data-a="closeSheet"]').click();
  await expect(page.locator('.drow')).toContainText(['Completato']);
  await expect(page.locator('.cday.sel')).toHaveClass(/has/);

  // un giorno intero del programma: esercizi da compilare, senza pallino finché non ci sono serie
  await day(page, 'martedì 27 ottobre').click();
  await page.locator('[data-a="dAdd"]').click();
  await page.locator('#dTarget').selectOption({ label: 'Scheda A – Petto' });
  await page.locator('[data-a="dAddDay"]').click();
  await expect(page.locator('#toast')).toHaveText('Aggiunti 2 esercizi: tocca per compilare le serie');
  await expect(page.locator('.drow')).toHaveCount(2);
  await expect(page.locator('.drow').first()).toContainText('Nessuna serie: tocca per compilare');
  await expect(page.locator('.cday.sel')).not.toHaveClass(/has/);
  // "Libero" non ha esercizi da aggiungere in blocco
  await page.locator('[data-a="dAdd"]').click();
  await page.locator('#dTarget').selectOption({ label: 'Libero' });
  await page.locator('[data-a="dAddDay"]').click();
  await expect(page.locator('#toast')).toHaveText('Scegli un giorno del programma');
  await sheet.locator('[data-a="closeSheet"]').click();
  // eliminazione di un esercizio e poi dell'intero allenamento
  await page.locator('.drow').first().click();
  await page.locator('[data-a="dDel"]').click();
  await expect(page.locator('.drow')).toHaveCount(1);
  await page.locator('[data-a="dSessDel"]').click();
  expect(dialogs.at(-1)).toContain('Scheda A – Petto');
  await expect(page.getByText('Nessun allenamento registrato in questo giorno')).toBeVisible();

  // il recupero compare nei progressi e conta come ultimo allenamento svolto solo se più recente
  await tab(page, 'progress');
  await expect(page.locator('#pex option', { hasText: 'Leg press (1)' })).toHaveCount(1);
  await expect(page.locator('.stat').first()).toContainText('4');
  await tab(page, 'train');
  await expect(page.locator('.daytab.on')).toHaveText('Scheda B – Gambe'); // l'ultimo resta la Scheda A del 3/11
});

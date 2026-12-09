// Fixture comuni: ogni test fallisce se la pagina scrive errori in console
// o lancia eccezioni non gestite. I dialoghi confirm() vengono accettati e registrati.
import { test as base, expect } from '@playwright/test';
import { readFileSync } from 'node:fs';

export const BACKUP_V1 = readFileSync(new URL('./fixtures/backup-v1.json', import.meta.url), 'utf8');

export const test = base.extend({
  dialogs: async ({ page }, use) => {
    const list = [];
    page.on('dialog', d => { list.push(d.message()); d.accept(); });
    await use(list);
  },
  consoleErrors: [async ({ page }, use) => {
    const errors = [];
    page.on('console', m => { if (m.type() === 'error') errors.push(m.text()); });
    page.on('pageerror', e => errors.push(String(e)));
    await use(errors);
    expect(errors, 'errori in console').toEqual([]);
  }, { auto: true }]
});

export { expect };

/** Carica in localStorage un backup v1 prima che l'app parta (solo al primo caricamento). */
export async function seed(page, json = BACKUP_V1) {
  await page.addInitScript(data => {
    if (!sessionStorage.getItem('seeded')) {
      localStorage.setItem('ferro.v1', data);
      sessionStorage.setItem('seeded', '1');
    }
  }, json);
}

export const tab = (page, name) => page.locator(`#tabs [data-tab="${name}"]`).click();
export const setInput = (page, i, j, f) => page.locator(`.sg input[data-i="${i}"][data-j="${j}"][data-f="${f}"]`);
export const check = (page, i, j) => page.locator(`[data-a="toggle"][data-i="${i}"][data-j="${j}"]`).click();

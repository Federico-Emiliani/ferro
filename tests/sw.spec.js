// Il service worker deve mettere in cache ogni file statico dell'app, altrimenti offline si rompe.
import { test, expect } from '@playwright/test';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = new URL('..', import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, '$1');
const list = dir => readdirSync(join(ROOT, dir)).flatMap(f => {
  const p = `${dir}/${f}`;
  return statSync(join(ROOT, p)).isDirectory() ? list(p) : [p];
});

test('ASSETS in sw.js contiene tutti i file statici', () => {
  const sw = readFileSync(join(ROOT, 'sw.js'), 'utf8');
  const files = ['index.html', 'manifest.webmanifest', ...['css', 'js', 'data', 'icons'].flatMap(list)];
  const missing = files.filter(f => !sw.includes(`'./${f}'`));
  expect(missing, 'file da aggiungere ad ASSETS (e ricordarsi di incrementare CACHE)').toEqual([]);
});

test('le immagini degli esercizi sono tutte nella lista per l\'uso offline, e viceversa', () => {
  const src = readFileSync(join(ROOT, 'data/images.js'), 'utf8');
  const listed = JSON.parse(src.match(/self\.FERRO_IMG_FILES = (\[[\s\S]*?\]);/)[1]);
  const files = list('img/ex').filter(f => f.endsWith('.png'));
  expect(files.filter(f => !listed.includes(f)), 'immagini non elencate in data/images.js').toEqual([]);
  expect(listed.filter(f => !files.includes(f)), 'immagini elencate ma mancanti').toEqual([]);
});

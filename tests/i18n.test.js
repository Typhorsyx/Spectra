import test from 'node:test';
import assert from 'node:assert/strict';
import { dictionaries, setLang, t } from '../src/i18n.js';

test('во всех языках одинаковый набор ключей', () => {
  const base = Object.keys(dictionaries.ru).sort();
  for (const lang of Object.keys(dictionaries)) {
    assert.deepEqual(Object.keys(dictionaries[lang]).sort(), base, lang);
  }
});

test('подстановка параметров', () => {
  setLang('en');
  assert.equal(t('verdict.sharp.title', { khz: '16.0' }), 'Sharp cutoff at 16.0 kHz');
});

test('во всех языках сохранены плейсхолдеры', () => {
  const ph = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const lang of Object.keys(dictionaries)) {
    for (const k of Object.keys(dictionaries.ru)) assert.equal(ph(dictionaries[lang][k]), ph(dictionaries.ru[k]), `${lang}:${k}`);
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { monthCells, daySummary } from '../src/lib/calendar.js';
import { languages, languageInfo, uiLanguage } from '../src/lib/languages.js';
import { money } from '../src/lib/calc.js';
import { readState } from '../src/lib/storage.js';

test('calendar aligns Monday-first and handles leap years and six-week months', () => {
  const february = monthCells(new Date(2024, 1, 1));
  assert.equal(february[3], '2024-02-01');
  assert.equal(february.filter(Boolean).length, 29);
  assert.equal(february.length % 7, 0);
  assert.equal(monthCells(new Date(2026, 2, 1)).length, 42);
  assert.equal(monthCells(new Date(2026, 11, 1)).filter(Boolean).at(-1), '2026-12-31');
});

test('calendar markers and totals use corrected attendance, not superseded records', () => {
  const entries = [
    { id: 'a', house_id: 'one', date: '2026-11-01', status: 'leave', advance_amount: 500 },
    { id: 'b', house_id: 'one', date: '2026-11-01', status: 'worked', advance_amount: 300, corrects_entry_id: 'a' },
    { id: 'c', house_id: 'two', date: '2026-11-01', status: 'leave', advance_amount: 0 },
  ];
  assert.deepEqual(daySummary(entries), { worked: 1, leaves: 1, advances: 300, count: 2 });
});

test('all 27 language preferences format currency and survive storage reload', () => {
  assert.equal(languages.length, 27);
  assert.equal(new Set(languages.map(item => item.code)).size, 27);
  const previous = globalThis.localStorage;
  try {
    for (const language of languages) {
      assert.doesNotThrow(() => money(3000, language.code));
      globalThis.localStorage = { getItem: () => JSON.stringify({ language: language.code, houses: [], entries: [] }) };
      assert.equal(readState().data.language, language.code);
    }
  } finally {
    globalThis.localStorage = previous;
  }
  assert.equal(languageInfo('te-en').locale, 'te-IN');
  assert.equal(languageInfo('en-te').locale, 'en-IN');
  assert.equal(uiLanguage('hi-en'), 'hi');
  assert.equal(uiLanguage('ta'), 'en');
});

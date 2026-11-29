import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTranscript, parseQuestion, parseHouseSetup, confirmation, matchHouse } from '../src/lib/parser.js';
import { calculate, activeEntries } from '../src/lib/calc.js';
import { seedData } from '../src/lib/seed.js';
import { dictionaries } from '../src/lib/i18n.js';

const now = new Date(2026, 10, 29, 12);
const { houses } = seedData(now);
const parse = text => parseTranscript(text, houses, now);

test('multi-house narrative excludes house count and house number from advance', () => {
  const result = parse('Today 3 houses, flat 204 gave 500 advance, took leave at Reddy garu house');
  assert.equal(result.unclear.length, 0);
  assert.equal(result.entries.length, 2);
  assert.equal(result.entries[0].advance_amount, 500);
  assert.equal(result.entries[1].status, 'leave');
});

test('missing advance amount must never use flat number', () => {
  const result = parse('Flat 204 advance');
  assert.equal(result.entries.length, 0);
  assert.equal(result.unclear[0].reason, 'missingAmount');
});

test('English, Hindi and Telugu number words', () => {
  for (const sentence of ['flat two zero four five hundred advance', 'flat rendu sunna naalugu aidu vandalu advance', 'flat 204 paanch sau advance']) {
    const result = parse(sentence);
    assert.equal(result.entries[0]?.advance_amount, 500, sentence);
  }
});

test('native scripts and digits', () => {
  const hindi = parse('फ्लैट २०४ पांच सौ एडवांस, रेड्डी जी छुट्टी');
  assert.equal(hindi.entries[0]?.advance_amount, 500);
  assert.equal(hindi.entries[1]?.status, 'leave');
  const telugu = parse('ఫ్లాట్ ౨౦౪ ఐదు వందలు అడ్వాన్స్, రెడ్డి గారు సెలవు');
  assert.equal(telugu.entries[0]?.advance_amount, 500);
  assert.equal(telugu.entries[1]?.status, 'leave');
});

test('yesterday and month boundary use local calendar dates', () => {
  assert.equal(parse('ninna Reddy garu selavu').entries[0].date, '2026-11-28');
  const result = parseTranscript('kal flat 204 worked', houses, new Date(2026, 10, 1));
  assert.equal(result.entries[0].date, '2026-10-31');
});

test('fuzzy name works but different flat number never guesses', () => {
  assert.equal(parse('Redy garu chutti').entries[0]?.house_id, 'demo-reddy');
  assert.equal(parse('Flat 205 worked').unclear.length, 1);
  assert.equal(matchHouse('Reddy worked', [...houses, { id: 'other', name: 'Reddy ji' }]), null);
});

test('continuation advance belongs to previous named house', () => {
  const result = parse('Flat 204 worked and 500 advance');
  assert.equal(result.entries.length, 1);
  assert.equal(result.entries[0].advance_amount, 500);
});

test('questions and confirmation commands', () => {
  assert.equal(parseQuestion('Flat 204 entha raavali', houses).house_id, 'demo-204');
  assert.equal(parseQuestion('कितना बाकी', houses).house_id, null);
  assert.equal(confirmation('అవును'), 'yes');
  assert.equal(confirmation('नहीं'), 'no');
  assert.equal(confirmation('correct'), 'yes');
});

test('voice house setup uses final number as salary', () => {
  assert.deepEqual(parseHouseSetup('Flat 204 3000'), { name: 'Flat 204', monthly_salary: 3000 });
  assert.equal(parseHouseSetup('Reddy garu two thousand').monthly_salary, 2000);
  assert.equal(parseHouseSetup('Flat 204'), null);
});

test('correction chain and prior-month advance excluded; attendance deduplicated', () => {
  const house = houses[0];
  const base = { house_id: house.id, date: '2026-11-10', status: 'worked', advance_amount: 500 };
  const entries = [
    { ...base, id: 'a' },
    { ...base, id: 'b', advance_amount: 300, corrects_entry_id: 'a' },
    { ...base, id: 'c', advance_amount: 200, corrects_entry_id: 'b' },
    { ...base, id: 'd', advance_amount: 100 },
    { ...base, id: 'e', date: '2026-10-10', advance_amount: 1000 },
    { ...base, id: 'f', date: '2026-11-11', status: 'leave', advance_amount: 0 },
  ];
  const result = calculate(house, entries, now);
  assert.equal(result.worked, 1);
  assert.equal(result.leaves, 1);
  assert.equal(result.advances, 300);
  assert.equal(result.due, 2600);
  assert.equal(activeEntries(entries).length, 4);
});

test('seed has 12 days, two leaves, two advances and all translations have parity', () => {
  const seeded = seedData(now);
  assert.equal(new Set(seeded.entries.map(e => e.date)).size, 12);
  assert.equal(seeded.entries.filter(e => e.status === 'leave').length, 2);
  assert.deepEqual(seeded.entries.filter(e => e.advance_amount).map(e => e.advance_amount), [500, 300]);
  for (const dictionary of Object.values(dictionaries)) {
    assert.deepEqual(Object.keys(dictionary).sort(), Object.keys(dictionaries.en).sort());
  }
});

import test from 'node:test';
import assert from 'node:assert/strict';
import { parseTranscript } from '../src/lib/parser.js';
import { resolveLeaveReversals } from '../src/lib/entries.js';
import { calculate } from '../src/lib/calc.js';
import { readState, writeState } from '../src/lib/storage.js';
import { houseReadback } from '../src/lib/readAloud.js';
import { speak, createRecorder } from '../src/lib/speech.js';

const house = { id: '204', name: 'Flat 204', monthly_salary: 3000 };
const today = new Date(2026, 10, 30);

test('negated leave in English, Hindi and Telugu restores worked attendance', () => {
  for (const text of ["Flat 204 I'm not taking leave", 'Flat 204 no leave', 'Flat 204 leave cancelled', 'Flat 204 chutti nahi', 'Flat 204 छुट्टी नहीं', 'Flat 204 సెలవు లేదు', 'Flat 204 selavu kaadu']) {
    const result = parseTranscript(text, [house], today);
    assert.equal(result.entries[0]?.status, 'worked', text);
    assert.equal(result.entries[0]?.cancels_leave, true, text);
  }
});

test('cancelled leave links to old record, preserves advances, and refunds deduction', () => {
  const original = { id: 'old', house_id: house.id, date: '2026-11-30', status: 'leave', advance_amount: 500 };
  const draft = parseTranscript('Flat 204 not taking leave', [house], today).entries;
  const resolved = resolveLeaveReversals(draft, [original]);
  assert.equal(resolved[0].corrects_entry_id, 'old');
  assert.equal(resolved[0].advance_amount, 500);
  const result = calculate(house, [original, { ...resolved[0], id: 'new' }], today);
  assert.equal(result.leaves, 0);
  assert.equal(result.worked, 1);
  assert.equal(result.due, 2500);
  assert.equal(original.status, 'leave');
});

test('leave cancellation does not change another date or house', () => {
  const original = { id: 'old', house_id: house.id, date: '2026-11-29', status: 'leave', advance_amount: 500 };
  const draft = parseTranscript('Flat 204 no leave', [house], today).entries;
  assert.equal(resolveLeaveReversals(draft, [original])[0].corrects_entry_id, undefined);
});

test('verified accounts and guest records use separate storage keys', () => {
  const values = new Map();
  const previous = globalThis.localStorage;
  globalThis.localStorage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) };
  try {
    writeState({ language: 'en', houses: [house], entries: [] }, 'guest');
    writeState({ language: 'te', houses: [], entries: [] }, 'account-one');
    assert.equal(readState('guest').data.houses.length, 1);
    assert.equal(readState('account-one').data.language, 'te');
    assert.equal(readState('account-two').data.houses.length, 0);
  } finally { globalThis.localStorage = previous; }
});

test('Malayalam summary is translated, not English text spoken in another voice', () => {
  const summary = houseReadback(house, [], 'ml');
  assert.ok(summary.includes('മാസ ശമ്പളം'));
  assert.ok(!summary.includes('Monthly salary'));
  assert.equal(houseReadback(house, [], 'sat'), null);
});

test('read-aloud never silently substitutes English when requested voice is missing', () => {
  const previousWindow = globalThis.window;
  const previousUtterance = globalThis.SpeechSynthesisUtterance;
  let spoken = false;
  let notified = false;
  globalThis.SpeechSynthesisUtterance = class { constructor(text) { this.text = text; } };
  globalThis.window = { speechSynthesis: { cancel() {}, getVoices: () => [{ lang: 'en-IN' }], speak() { spoken = true; } }, dispatchEvent() { notified = true; } };
  try {
    assert.equal(speak('నెల జీతం', 'te'), false);
    assert.equal(spoken, false);
    assert.equal(notified, true);
  } finally { globalThis.window = previousWindow; globalThis.SpeechSynthesisUtterance = previousUtterance; }
});

test('recorder uses selected locale and retains final results delivered after stop', () => {
  const previousWindow = globalThis.window;
  let native;
  class FakeRecognition {
    constructor() { native = this; }
    start() { this.onstart(); }
    stop() { this.onresult({ results: [[{ transcript: 'Flat 204 worked' }]] }); this.onend(); }
    abort() {}
  }
  globalThis.window = { SpeechRecognition: FakeRecognition };
  let result;
  try {
    const recorder = createRecorder('te-en', { onTranscript() {}, onListening() {}, onError() {}, onComplete: text => { result = text; } });
    recorder.start(); recorder.stop();
    assert.equal(native.lang, 'te-IN');
    assert.equal(result, 'Flat 204 worked');
  } finally { globalThis.window = previousWindow; }
});


test('November 1 leave cancellation entered later refunds only that date and keeps advance', () => {
  const original = { id: 'nov1', house_id: house.id, date: '2026-11-01', status: 'leave', advance_amount: 500 };
  const other = { id: 'nov2', house_id: house.id, date: '2026-11-02', status: 'leave', advance_amount: 0 };
  const parsed = parseTranscript("Flat 204 Nov 1st I didn't take leave", [house], today);
  const resolved = resolveLeaveReversals(parsed.entries, [original, other]);
  assert.equal(resolved[0].date, '2026-11-01');
  assert.equal(resolved[0].corrects_entry_id, 'nov1');
  const result = calculate(house, [original, other, { ...resolved[0], id: 'fixed' }], today);
  assert.equal(result.leaves, 1);
  assert.equal(result.advances, 500);
  assert.equal(result.due, 2400);
});

test('owner name and optional flat number both identify the saved house', () => {
  const saved = { ...house, name: 'Shashank', owner_name: 'Shashank', flat_number: '901', address: 'Test street' };
  for (const text of ['Shashank worked', 'Flat 901 worked']) {
    assert.equal(parseTranscript(text, [saved], today).entries[0]?.house_id, house.id);
  }
});

test('flat number wording and punctuation do not cause another house question', () => {
  for (const text of ['flat no 204 worked', 'flat no. 204 worked', 'flat number 204 worked', 'flat #204 worked']) {
    const result = parseTranscript(text, [house], today);
    assert.equal(result.entries[0]?.house_id, house.id, text);
    assert.equal(result.unclear.length, 0, text);
  }
});

test('explicit leave and work quantities add to prior attendance', () => {
 const old = {id:'old', house_id:house.id, date:'2026-11-30', status:'leave', advance_amount:0};
 const parsed = parseTranscript('Flat 204 add 2 days leave', [house], today);
 assert.equal(parsed.unclear.length,0);
 const additions = parsed.entries.map((e,i)=>({...e,id:'new'+i}));
 const result=calculate(house,[old,...additions],today);
 assert.equal(result.leaves,3);
 assert.equal(result.due,2700);
 const work=parseTranscript('Flat 204 worked 5 days',[house],today).entries;
 assert.equal(calculate(house,[...additions,...work],today).worked,5);
});
test('salary credited reduces due without inventing a worked day or double counting advances',()=>{
 const advance={id:'a',house_id:house.id,date:'2026-11-30',status:'worked',advance_amount:500};
 const parsed=parseTranscript('Flat 204 salary credited 1000',[house],today);
 assert.equal(parsed.unclear.length,0);
 const result=calculate(house,[advance,...parsed.entries],today);
 assert.equal(result.worked,1);
 assert.equal(result.salaryReceived,1000);
 assert.equal(result.totalReceived,1500);
 assert.equal(result.due,1500);
});

test('Telugu native-script work, leave counts, salary and cancellation',()=>{
 for(const [text,status,days,received] of [
 ['ఫ్లాట్ నంబర్ 204 రెండు రోజులు సెలవు','leave',2,0],
 ['ఫ్లాట్ 204 ఐదు రోజులు పని చేశాను','worked',5,0],
 ['ఫ్లాట్ 204 జీతం వెయ్యి రూపాయలు వచ్చింది','payment',undefined,1000],
 ['ఫ్లాట్ 204 సెలవు తీసుకోలేదు','worked',undefined,0]]) {
 const result=parseTranscript(text,[house],today);
 assert.equal(result.unclear.length,0,text);
 assert.equal(result.entries[0]?.status,status,text);
 assert.equal(result.entries[0]?.days,days,text);
 assert.equal(result.entries[0]?.salary_received,received,text);
 }
});

test('Telugu spoken flat number and advance amount are separated', () => {
 const result = parseTranscript('ఫ్లాట్ రెండు వందల నాలుగు ఐదు వందల అడ్వాన్స్', [house], today);
 assert.equal(result.unclear.length, 0);
 assert.equal(result.entries[0].house_id, house.id);
 assert.equal(result.entries[0].advance_amount, 500);
});

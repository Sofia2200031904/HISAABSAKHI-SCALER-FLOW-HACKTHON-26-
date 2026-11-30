import CloudVoiceSettings from './components/CloudVoiceSettings.jsx';
import { useEffect, useRef, useState } from 'react';
import LanguagePicker from './components/LanguagePicker.jsx';
import HouseSetup from './components/HouseSetup.jsx';
import MicButton from './components/MicButton.jsx';
import ConfirmCard from './components/ConfirmCard.jsx';
import HouseCard from './components/HouseCard.jsx';
import DiaryCalendar from './components/DiaryCalendar.jsx';
import Sidebar from './components/Sidebar.jsx';
import Activities from './components/Activities.jsx';
import { activityEvent, saveAudio } from './lib/activity.js';
import { resolveLeaveReversals } from './lib/entries.js';
import { syncActivity } from './lib/auditSync.js';
import { speakEntries, speakHouse } from './lib/readAloud.js';
import { readState, writeState, makeId } from './lib/storage.js';
import { seedData } from './lib/seed.js';
import { activeEntries, calculate, money } from './lib/calc.js';
import { confirmation, parseQuestion, matchHouse } from './lib/parser.js';
import { understand } from './lib/aiParser.js';
import { locale, t, languages } from './lib/i18n.js';
import { uiLanguage, languageInfo } from './lib/languages.js';
import { speak, stopSpeaking } from './lib/speech.js';

export default function App({ owner = 'guest', identity = { id: 'guest' }, onLogout }) {
  const [initial] = useState(() => readState(owner));
  const [data, setData] = useState(initial.data);
  const [screen, setScreen] = useState(initial.data.houses.length ? 'home' : 'setup');
  const [menuOpen, setMenuOpen] = useState(false);
  const [error, setError] = useState(initial.error ? 'loadError' : '');
  const [notice, setNotice] = useState('');
  const [savedDetails, setSavedDetails] = useState('');
  const [transcript, setTranscript] = useState('');
  const [pending, setPending] = useState(null);
  const [question, setQuestion] = useState(null);
  const [answer, setAnswer] = useState('');
  const [answerHouse, setAnswerHouse] = useState(null);
  const [correction, setCorrection] = useState(null);
  const [busy, setBusy] = useState(false);
  const [voicesMissing, setVoicesMissing] = useState(false);
  const [contextHouse, setContextHouse] = useState('');
  const [entryDate, setEntryDate] = useState('');
  const [syncError, setSyncError] = useState('');
  const dataRef = useRef(data);
  const commitGuard = useRef(false);
  const language = uiLanguage(data.language || 'en');
  const speechLanguage = data.speechLanguage || data.language || language;

  useEffect(() => {
    if (owner === 'guest') return;
    let cancelled = false;
    const timer = setTimeout(async () => {
      const snapshot = dataRef.current;
      try {
        const synced = await syncActivity(owner, snapshot.activities || [], snapshot.synced_activity_ids || []);
        if (cancelled) return;
        const next = { ...dataRef.current, synced_activity_ids: synced };
        if (writeState(next, owner)) { dataRef.current = next; setData(next); }
        setSyncError('');
      } catch {
        if (!cancelled) setSyncError('Activity backup is pending. Check your connection and Supabase database/storage setup. Original records remain on this device.');
      }
    }, 800);
    return () => { cancelled = true; clearTimeout(timer); };
  }, [owner, data.activities]);

  useEffect(() => {
    const unavailable = () => setError('voiceUnavailable');
    window.addEventListener('hisaab-voice-unavailable', unavailable);
    return () => window.removeEventListener('hisaab-voice-unavailable', unavailable);
  }, []);

  useEffect(() => {
    document.documentElement.lang = uiLanguage(language);
    const checkVoices = () => {
      const voices = window.speechSynthesis?.getVoices() || [];
      setVoicesMissing(!voices.some(voice => voice.lang.toLowerCase().replace('_', '-').split('-')[0] === (languageInfo(speechLanguage).primary || speechLanguage)));
    };
    checkVoices();
    window.speechSynthesis?.addEventListener('voiceschanged', checkVoices);
    return () => {
      window.speechSynthesis?.removeEventListener('voiceschanged', checkVoices);
      stopSpeaking();
    };
  }, [language, speechLanguage]);

  function fail(key) {
    setError(key);
    speak(t(language, key), language);
  }

  function persist(next) {
    if (initial.error) {
      fail('loadError');
      return false;
    }
    if (!writeState(next, owner)) {
      fail('storageError');
      return false;
    }
    setData(next);
    dataRef.current = next;
    setError('');
    return true;
  }

  function chooseLanguage(code) {
    const current = dataRef.current;
    if (persist({ ...current, language: uiLanguage(code), speechLanguage: code, activities: [...(current.activities || []), activityEvent('language', code)] })) speak(t(code, 'tagline'), uiLanguage(code));
  }

  function recordActivity(kind, text, extra = {}) {
    const current = dataRef.current;
    return persist({ ...current, activities: [...(current.activities || []), activityEvent(kind, text, extra)] });
  }

  function chooseSpeech(code) {
    const current = dataRef.current;
    persist({ ...current, speechLanguage: code, activities: [...(current.activities || []), activityEvent('language', `Spoken language: ${code}`)] });
  }

  function navigate(page) {
    setScreen(!data.houses.length && ['home', 'houses'].includes(page) ? 'setup' : page);
    setMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function resetDraft() {
    stopSpeaking();
    setPending(null);
    setQuestion(null);
    setAnswer('');
    setTranscript('');
    setError('');
    setNotice('');
    commitGuard.current = false;
  }

  function retryDraft() {
    recordActivity('retry', transcript);
    resetDraft();
  }

  function showAnswer(houseId) {
    const house = data.houses.find(item => item.id === houseId);
    if (!house) return;
    const value = calculate(house, data.entries);
    const text = t(language, 'answer', { house: house.name, amount: money(value.due, language) });
    setQuestion(null);
    setAnswer(text);
    setAnswerHouse(house);
    speakHouse(house, data.entries, speechLanguage);
  }

  function readPending(result) {
    if (result.unclear.length) {
      speak(t(language, result.unclear[0].reason), language);
    } else {
      speakEntries(result.entries, data.houses, speechLanguage);
    }
  }

  async function processTranscript(text, meta = {}) {
    if (busy) return;
    let audioId = null;
    if (meta.audioBlob?.size) {
      try { audioId = makeId(); await saveAudio(audioId, meta.audioBlob); }
      catch { audioId = null; setError('audioSaveError'); }
    }
    if (!recordActivity('input', text, { input: meta.input || 'typed', audio_id: audioId })) return;
    setError('');
    setNotice('');
    setAnswer('');
    setTranscript(text);
    if (!text.trim() && meta.input === 'voice') {
      setError(audioId ? 'audioOnlySaved' : 'speechError');
      return;
    }
    const command = confirmation(text);
    if (pending && !pending.unclear.length && command === 'yes') return savePending();
    if (command === 'no') { recordActivity('retry', text); return resetDraft(); }
    if (text.trim().split(/\s+/).length < 2) return fail('tooShort');
    const query = parseQuestion(text, data.houses);
    if (query && !correction) {
      setPending(null);
      if (query.house_id) showAnswer(query.house_id);
      else {
        setQuestion(query);
        speak(t(language, 'unclear'), language);
      }
      return;
    }
    setBusy(true);
    try {
      const named = contextHouse && !matchHouse(text, data.houses) ? `${data.houses.find(h => h.id === contextHouse)?.name}, ${text}` : text;
      const result = await understand(named, data.houses);
      // A selected house is explicit context, so attach house-less clauses to it.
      if (contextHouse && result.unclear.every(item => item.reason === 'unclear')) {
        result.unclear.forEach(item => {
          const existing = result.entries.find(entry => entry.house_id === contextHouse);
          if (existing) Object.assign(existing, { ...item, status: item.status, advance_amount: existing.advance_amount + item.advance_amount, cancels_leave: item.cancels_leave });
          else result.entries.push({ ...item, house_id: contextHouse, status: item.status, advance_amount: item.advance_amount, date: item.date, confidence: 1, cancels_leave: item.cancels_leave });
        });
        result.unclear = [];
      }
      if (entryDate) {
        result.entries.forEach(entry => { entry.date = entryDate; });
        result.unclear.forEach(entry => { entry.date = entryDate; });
      }
      result.source = text;
      result.audio_id = audioId;
      if (!result.entries.length && !result.unclear.length) return fail('notUnderstood');
      if (correction) {
        // A correction replaces exactly one record, retaining its attendance date.
        if (result.entries.length !== 1 || result.entries[0].house_id !== correction.house_id || result.unclear.length) {
          return fail('correctionHelp');
        }
        result.entries[0].date = correction.date;
        if (result.entries[0].cancels_leave) result.entries[0].advance_amount = correction.advance_amount;
      }
      result.entries = resolveLeaveReversals(result.entries, dataRef.current.entries);
      commitGuard.current = false;
      setPending(result);
      readPending(result);
    } finally {
      setBusy(false);
    }
  }

  function resolveHouse(houseId) {
    if (question) return showAnswer(houseId);
    if (!pending) return;
    const item = pending.unclear[0];
    if (item.reason !== 'unclear') return;
    const entry = {
      ...item, house_id: houseId, status: item.status, advance_amount: item.advance_amount,
      date: item.date, confidence: 1, cancels_leave: item.cancels_leave,
    };
    const existing = pending.entries.find(e => e.house_id === houseId);
    if (existing && existing.status !== entry.status) return fail('conflict');
    const entries = existing
      ? pending.entries.map(e => e.house_id === houseId ? { ...e, advance_amount: e.advance_amount + entry.advance_amount } : e)
      : [...pending.entries, entry];
    const result = { ...pending, entries: resolveLeaveReversals(entries, dataRef.current.entries), unclear: pending.unclear.slice(1) };
    setPending(result);
    readPending(result);
  }

  function savePending() {
    if (!pending?.entries.length || pending.unclear.length || commitGuard.current) return;
    commitGuard.current = true;
    const additions = pending.entries.map(entry => ({
      ...entry,
      id: makeId(),
      created_at: new Date().toISOString(),
      corrects_entry_id: correction?.id || entry.corrects_entry_id || null,
      source: pending.source,
      audio_id: pending.audio_id,
    }));
    const current = dataRef.current;
    if (!persist({ ...current, entries: [...current.entries, ...additions], activities: [...(current.activities || []), activityEvent('confirmed', pending.source, { entry_ids: additions.map(entry => entry.id), entries: additions, audio_id: pending.audio_id })] })) {
      commitGuard.current = false;
      return;
    }
    resetDraft();
    setCorrection(null);
    setSavedDetails(additions.map(entry => {
      const house = current.houses.find(h => h.id === entry.house_id);
      const totals = calculate(house, [...current.entries, ...additions], new Date(entry.date + 'T12:00:00'));
      return house.name + ': ' + (entry.status !== 'payment' ? t(language, entry.status) + ' ' + (entry.days || 1) + ' · ' : '') + t(language, 'advance') + ' ' + money(entry.advance_amount || 0, language) + ' · ' + t(language, 'salaryReceived') + ' ' + money(entry.salary_received || 0, language) + '. ' + t(language, 'total') + ': ' + t(language, 'days') + ' ' + totals.worked + ', ' + t(language, 'leaves') + ' ' + totals.leaves + ', ' + t(language, 'due') + ' ' + money(totals.due, language);
    }).join(' | '));
    setNotice('saved');
    setEntryDate('');
    speak(t(language, 'saved'), language);
  }

  function beginCorrection(entry) {
    resetDraft();
    setScreen('home');
    setCorrection(entry);
    setContextHouse(entry.house_id);
    const house = data.houses.find(h => h.id === entry.house_id);
    setTranscript(`${house.name} ${entry.status} ${entry.advance_amount} advance`);
    speak(`${house.name}. ${t(language, 'correctionHelp')}`, language);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function loadDemo() {
    if (data.demo) {
      setScreen('home');
      return;
    }
    if (data.houses.length && !window.confirm(t(language, 'demoConfirm'))) return;
    const demo = seedData();
    // Append, never replace personal data.
    if (persist({ ...dataRef.current, demo: true, houses: [...data.houses, ...demo.houses], entries: [...data.entries, ...demo.entries], activities: [...(dataRef.current.activities || []), activityEvent('demo', 'Loaded sample houses and entries')] })) {
      setScreen('home');
    }
  }

  if (!data.language) return <main className="app"><LanguagePicker onSelect={chooseLanguage} />{error && <p className="error" role="alert">{t(language, error)}</p>}</main>;

  const duplicate = pending?.entries.some(entry => activeEntries(data.entries).some(old =>
    old.house_id === entry.house_id && old.date === entry.date && old.id !== correction?.id && old.id !== entry.corrects_entry_id,
  ));
  const clarification = question || pending?.unclear.length > 0;
  const unclearItem = pending?.unclear[0];
  const canChooseHouse = question || unclearItem?.reason === 'unclear';

  return (
    <main className="app">
      <div className="app-layout">
      <Sidebar screen={screen} language={language} open={menuOpen} onClose={() => setMenuOpen(false)} onNavigate={navigate} />
      <div className="page-content">
      <header className="topbar">
        <button className="menu-toggle" aria-label={t(language, 'menu')} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>☰</button>
        <a className="brand" href="#" onClick={event => { event.preventDefault(); if (data.houses.length) setScreen('home'); }}><span className="mini-mark" aria-hidden="true">ह</span> HisaabSakhi</a>
        <select aria-label={t(language, 'changeLanguage')} value={language} onChange={event => { resetDraft(); setCorrection(null); chooseLanguage(event.target.value); }}>
          {languages.filter(item => ['te', 'hi', 'en'].includes(item.code)).map(item => <option key={item.code} value={item.code}>{item.name}</option>)}
        </select>
      </header>
      <CloudVoiceSettings />
      <div className="account-strip"><span>{t(language, identity.id === 'guest' ? 'guest' : 'verified')}</span><button className="text-button" onClick={onLogout}>{t(language, 'logout')}</button></div>
      {syncError && <p className="notice" role="status">{syncError}</p>}
      {error && <div className="error" role="alert">{t(language, error)}<button aria-label={t(language, 'close')} onClick={() => setError('')}>×</button></div>}
      {!['en', 'hi', 'te'].includes(languageInfo(language).primary || language) && <p className="notice">{t(language, 'languageLimit')}</p>}
      {screen === 'languages' && <><p className="notice">{t(language, 'chooseSpeech')}: {languageInfo(speechLanguage).name}</p><LanguagePicker language={language} selected={speechLanguage} onSelect={code => { resetDraft(); setCorrection(null); chooseSpeech(code); }} /></>}
      {screen === 'activities' && <Activities activities={data.activities} language={language} />}
      {screen === 'calendar' && <DiaryCalendar entries={data.entries} houses={data.houses} language={language} onCorrect={beginCorrection} />}
      {screen === 'houses' && <section className="houses-section">
        <div className="section-heading"><h1>{t(language, 'houses')}</h1><button className="primary" onClick={() => navigate('setup')}>＋ {t(language, 'manage')}</button></div>
        {data.houses.map(house => <HouseCard key={house.id} house={house} entries={data.entries} language={language} speechLanguage={speechLanguage} onCorrect={beginCorrection} />)}
      </section>}
      {screen === 'setup' && <HouseSetup
        language={language} speechLanguage={speechLanguage} houses={data.houses}
        onAdd={house => persist({ ...dataRef.current, houses: [...dataRef.current.houses, { ...house, id: makeId() }], activities: [...(dataRef.current.activities || []), activityEvent('house', `${house.name}: ${house.monthly_salary}`)] })}
        onDemo={loadDemo} onDone={() => setScreen('home')} onError={fail}
      />}
      {screen === 'home' && <>
        <section className="day-heading">
          <p className="eyebrow">{new Date().toLocaleDateString(locale(language), { weekday: 'long', day: 'numeric', month: 'long' })}</p>
          <div className="heading-row"><h1>{t(language, 'speakDay')}</h1>{data.demo && <span className="demo-badge">{t(language, 'demoLabel')}</span>}</div>
          <p className="muted">{t(language, 'tagline')}</p>
        </section>
        {notice && <p className="saved-notice" role="status">✓ {t(language, notice)} {savedDetails}</p>}
        {correction && <div className="notice"><strong>{t(language, 'correction')}</strong><p>{data.houses.find(h => h.id === correction.house_id)?.name} · {correction.date}</p><p>{t(language, 'correctionHelp')}</p><button className="text-button" onClick={() => { resetDraft(); setCorrection(null); }}>{t(language, 'cancel')}</button></div>}
        {!pending && !question && <section className="voice-panel">
          <label className="context-house">{t(language, 'contextHouse')}<select value={contextHouse} onChange={event => setContextHouse(event.target.value)}><option value="">{t(language, 'autoHouse')}</option>{data.houses.map(house => <option key={house.id} value={house.id}>{house.name}</option>)}</select></label>
          <label className="context-house">{t(language, 'entryDate')}<input type="date" value={correction?.date || entryDate} disabled={Boolean(correction)} onChange={event => setEntryDate(event.target.value)} /></label>
          <p className="small muted">{t(language, 'chooseSpeech')}: {languageInfo(speechLanguage).name}</p>
          <MicButton houseNames={data.houses.map(h=>h.name)} language={speechLanguage} onComplete={processTranscript} onError={fail} disabled={busy} />
          <p className="voice-example">{t(language, 'example')}</p>
        </section>}
        {busy && <p className="notice" role="status">{t(language, 'working')}</p>}
        {clarification && <section className="surface clarification">
          <h2>{t(language, question ? 'unclear' : unclearItem.reason)}</h2>
          {unclearItem && <blockquote>{unclearItem.text}</blockquote>}
          {canChooseHouse && <><p>{t(language, 'unclearHelp')}</p><div className="house-choices">{data.houses.map(house => <button className="secondary" key={house.id} onClick={() => resolveHouse(house.id)}>{house.name}</button>)}</div></>}
          <MicButton compact language={language} onComplete={text => {
            if (canChooseHouse) {
              // A spoken house name resolves the current clarification.
              const match = matchHouse(text, data.houses);
              if (match) resolveHouse(match.house.id);
              else fail('unclear');
            } else processTranscript(text);
          }} onError={fail} />
          <button className="danger wide" onClick={retryDraft}>{t(language, 'retry')}</button>
        </section>}
        {pending && !pending.unclear.length && <ConfirmCard
          language={language} speechLanguage={speechLanguage} entries={pending.entries} houses={data.houses}
          onConfirm={savePending} onRetry={retryDraft} onVoice={processTranscript} onError={fail}
          onHear={() => readPending(pending)} correction={correction} duplicate={duplicate}
        />}
        {answer && <section className="answer-card" aria-live="polite"><p>{answer}</p><button className="text-button" onClick={() => answerHouse && speakHouse(answerHouse, data.entries, speechLanguage)}>◖)) {t(language, 'hear')}</button><p className="small">{t(language, 'rule')}</p></section>}
        <details className="typing-fallback" open={Boolean(correction) || undefined}>
          <summary>{t(language, 'typeInstead')}</summary>
          <form onSubmit={event => { event.preventDefault(); processTranscript(transcript); }}>
            <label htmlFor="transcript">{t(language, 'transcript')}</label>
            <textarea id="transcript" rows="3" value={transcript} onChange={event => { setTranscript(event.target.value); recordActivity('draft', event.target.value); }} />
            <button className="primary wide" disabled={busy || !transcript.trim()}>{t(language, 'understand')}</button>
          </form>
        </details>
        <section className="houses-section">
          <div className="section-heading"><h2>{t(language, 'houses')}</h2><button className="text-button" onClick={() => { resetDraft(); setCorrection(null); setScreen('setup'); }}>＋ {t(language, 'manage')}</button></div>
          {data.houses.map(house => <HouseCard key={house.id} house={house} entries={data.entries} language={language} speechLanguage={speechLanguage} onCorrect={beginCorrection} />)}
        </section>
        <button className="calendar-shortcut secondary wide" onClick={() => navigate('calendar')}>▦ {t(language, 'viewCalendar')}</button>
      </>}
      <footer>
        <p>© Challa Smile Sofia. All rights reserved.</p>
        {voicesMissing && <p className="small">{t(language, 'noVoice')}</p>}
      </footer>
      </div>
      </div>
    </main>
  );
}

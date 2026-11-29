import { useEffect, useState } from 'react';
import { languages, t } from '../lib/i18n.js';

export default function LanguagePicker({ onSelect, selected, language = 'en' }) {
  const [search, setSearch] = useState('');
  const [voices, setVoices] = useState([]);
  useEffect(() => {
    const synth = window.speechSynthesis;
    const update = () => setVoices(synth?.getVoices() || []);
    update();
    synth?.addEventListener('voiceschanged', update);
    return () => synth?.removeEventListener('voiceschanged', update);
  }, []);
  const visible = languages.filter(item => `${item.name} ${item.subtitle} ${item.code}`.toLowerCase().includes(search.toLowerCase()));
  return (
    <section className="language-screen">
      {!selected && <div className="brand-mark" aria-hidden="true">ह</div>}
      <p className="eyebrow">HISAABSAKHI</p>
      <h1>{t(language, 'chooseLanguage')}</h1>
      <p className="language-intro">{t(language, 'languagesHelp')}</p>
      <label className="language-search">{t(language, 'languageSearch')}<input type="search" value={search} onChange={event => setSearch(event.target.value)} placeholder="తెలుగు, Hindi, Tamil…" /></label>
      <p className="small muted">22 scheduled Indian languages + English · 4 mixed-language choices</p>
      <p className="notice">{t(language, 'mixedHelp')} Read-aloud needs an installed voice for the selected language. Translated summaries are available for 14 languages; no English audio is substituted when a voice or translation is missing.</p>
      <div className="language-options">
        {visible.map(item => (
          <button className={`language-choice ${selected === item.code ? 'selected-language' : ''}`} key={item.code} onClick={() => onSelect(item.code)} aria-pressed={selected === item.code}>
            <strong lang={item.primary || item.code}>{item.name}</strong>
            <span>{item.subtitle}</span>
            <span className="language-support">{t(language, voices.some(voice => voice.lang.toLowerCase().split('-')[0] === (item.primary || item.code)) ? 'voiceDetected' : 'voiceNotDetected')}</span>
            <span className="language-support">{t(language, ['en', 'hi', 'te'].includes(item.primary || item.code) ? 'supported' : 'voicePreference')}</span>
            <span aria-hidden="true" className="choice-circle">{selected === item.code ? '✓' : '○'}</span>
          </button>
        ))}
      </div>
      {!visible.length && <p className="empty-state">{t(language, 'noLanguages')}</p>}
    </section>
  );
}

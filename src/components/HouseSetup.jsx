import { useState } from 'react';
import MicButton from './MicButton.jsx';
import { normalize, parseHouseSetup } from '../lib/parser.js';
import { t } from '../lib/i18n.js';
import { speak } from '../lib/speech.js';
import { money } from '../lib/calc.js';

export default function HouseSetup({ language, speechLanguage = language, houses, onAdd, onDemo, onDone, onError }) {
  const [name, setName] = useState('');
  const [flat, setFlat] = useState('');
  const [address, setAddress] = useState('');
  const [salary, setSalary] = useState('');
  const [review, setReview] = useState(false);
  const [formError, setFormError] = useState('');
  const [savedName, setSavedName] = useState('');

  function fillFromVoice(text) {
    const result = parseHouseSetup(text);
    if (!result) return onError('setupError');
    setName(result.name);
    setSalary(String(result.monthly_salary));
    setReview(true);
    speak(`${result.name}, ${money(result.monthly_salary, language)}. ${t(language, 'setupReview')}`, language);
  }

  function add(event) {
    event.preventDefault();
    setFormError('');
    setSavedName('');
    const amount = Number(salary);
    if (!name.trim() || !Number.isFinite(amount) || amount <= 0 || amount > 10000000) return setFormError('houseRequired');
    if (houses.some(h => normalize(h.name) === normalize(name.trim()) && normalize(h.flat_number || '') === normalize(flat.trim()) && normalize(h.address || '') === normalize(address.trim()))) return setFormError('duplicate');
    if (onAdd({ name: name.trim(), owner_name: name.trim(), flat_number: flat.trim(), address: address.trim(), monthly_salary: amount })) {
      setSavedName(name.trim());
      setName('');
      setFlat('');
      setAddress('');
      setSalary('');
      setReview(false);
    } else setFormError('saveError');
  }

  return (
    <section className="setup-screen">
      <p className="eyebrow">HISAABSAKHI</p>
      <h1>{t(language, 'setupTitle')}</h1>
      <p className="muted">{t(language, 'setupHelp')}</p>
      <MicButton language={speechLanguage} onComplete={fillFromVoice} onError={onError} />
      <form className={`surface setup-form ${review ? 'reviewing' : ''}`} onSubmit={add} noValidate>
        {formError && <p className="error" role="alert">{t(language, formError)}</p>}
        {savedName && <p className="notice" role="status">✓ {savedName} — {t(language, 'houseAdded')}</p>}
        <label>{t(language, 'ownerName')} *<input value={name} onChange={event => setName(event.target.value)} placeholder="Shashank" required /></label>
        <label>{t(language, 'flatNumber')}<input value={flat} onChange={event => setFlat(event.target.value)} /></label>
        <label>{t(language, 'houseAddress')}<textarea value={address} onChange={event => setAddress(event.target.value)} rows="2" /></label>
        <label>{t(language, 'salary')} *<div className="money-input"><span>₹</span><input type="number" min="1" max="10000000" value={salary} onChange={event => setSalary(event.target.value)} inputMode="numeric" required /></div></label>
        <button className="primary" type="submit">＋ {t(language, 'addHouse')}</button>
      </form>
      <div className="setup-houses">
        {houses.map(house => <div key={house.id}><span>⌂ {house.name}</span><strong>{money(house.monthly_salary, language)}</strong></div>)}
      </div>
      {houses.length > 0 && <button className="primary wide" onClick={onDone}>{t(language, 'continue')}</button>}
      <button className="secondary wide" onClick={onDemo}>{t(language, 'demo')}</button>
      <p className="small muted">{t(language, 'rule')}</p>
    </section>
  );
}

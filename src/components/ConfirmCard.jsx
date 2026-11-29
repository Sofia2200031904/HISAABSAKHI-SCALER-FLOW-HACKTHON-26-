import MicButton from './MicButton.jsx';
import { t, locale } from '../lib/i18n.js';
import { money } from '../lib/calc.js';

export function confirmationText(entries, houses, language) {
  return entries.map(entry => {
    const house = houses.find(h => h.id === entry.house_id);
    const amount = entry.advance_amount > house.monthly_salary
      ? String(entry.advance_amount).split('').join(', ')
      : money(entry.advance_amount, language);
    return t(language, 'confirmSpoken', { house: house.name, status: t(language, entry.status), amount });
  }).join(' ') + ' ' + t(language, 'confirmEnd');
}

export default function ConfirmCard({ language, speechLanguage = language, entries, houses, onConfirm, onRetry, onVoice, onError, onHear, correction, duplicate }) {
  return (
    <section className="confirm-card" aria-labelledby="confirm-title">
      <p className="eyebrow">✓ {t(language, 'understand')}</p>
      <h2 id="confirm-title">{t(language, 'confirmTitle')}</h2>
      {(correction || entries.some(entry => entry.corrects_entry_id)) && <p className="notice">{t(language, 'correction')}</p>}
      {entries.map((entry, index) => {
        const house = houses.find(h => h.id === entry.house_id);
        const large = entry.advance_amount > house.monthly_salary;
        return (
          <div className="confirm-entry" key={`${entry.house_id}-${index}`}>
            <span className={`status-icon ${entry.status}`}>{entry.status === 'leave' ? '◷' : '✓'}</span>
            <div>
              <strong>{house.name}</strong>
              <p>{t(language, entry.status)} {entry.additive_days ? '+' + entry.days : ''} · {new Date(`${entry.date}T12:00:00`).toLocaleDateString(locale(language), { day: 'numeric', month: 'short' })}</p>
              {entry.advance_amount > 0 && <p>₹ {t(language, 'advance')}: <b>{money(entry.advance_amount, language)}</b></p>}
              {entry.salary_received > 0 && <p>{t(language, 'salaryReceived')}: {money(entry.salary_received, language)}</p>}
              {large && <p className="warning">{t(language, 'largeAmount')} <strong>{String(entry.advance_amount).split('').join(' · ')}</strong></p>}
            </div>
          </div>
        );
      })}
      {duplicate && <p className="notice">{t(language, 'sameDay')}</p>}
      <button className="text-button" onClick={onHear}>◖)) {t(language, 'hear')}</button>
      <div className="confirm-actions">
        <button className="success" onClick={onConfirm}>✓ {t(language, 'yes')}</button>
        <button className="danger" onClick={onRetry}>{t(language, 'retry')}</button>
      </div>
      <MicButton compact language={speechLanguage} label={t(language, 'confirmVoice')} onComplete={onVoice} onError={onError} />
    </section>
  );
}

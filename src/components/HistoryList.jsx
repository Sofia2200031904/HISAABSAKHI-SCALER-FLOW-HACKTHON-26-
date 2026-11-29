import { locale, t } from '../lib/i18n.js';
import { money } from '../lib/calc.js';
import { Recording } from './Activities.jsx';

export default function HistoryList({ entries, houses, language, onCorrect }) {
  const corrected = new Set(entries.map(entry => entry.corrects_entry_id).filter(Boolean));
  const sorted = [...entries].sort((a, b) => b.date.localeCompare(a.date) || b.created_at.localeCompare(a.created_at));
  return (
    <section className="history-section">
      <h2>{t(language, 'history')}</h2>
      {!entries.length && <p className="empty-state">{t(language, 'empty')}</p>}
      <ol className="history-list">
        {sorted.map(entry => {
          const old = corrected.has(entry.id);
          return (
            <li key={entry.id} className={old ? 'old-entry' : ''}>
              <div className="history-date">{new Date(`${entry.date}T12:00:00`).toLocaleDateString(locale(language), { day: 'numeric', month: 'short' })}</div>
              <div className="history-content">
                <div className={old ? 'struck' : ''}>
                  <strong>{houses.find(house => house.id === entry.house_id)?.name}</strong>
                  <p><span className={`status-dot ${entry.status}`} />{t(language, entry.status)}{entry.additive_days ? ' +' + entry.days : ''}{entry.salary_received > 0 ? ' · ' + t(language, 'salaryReceived') + ' ' + money(entry.salary_received, language) : ''}{entry.advance_amount > 0 ? ` · ${t(language, 'advance')} ${money(entry.advance_amount, language)}` : ''}</p>
                </div>
                {old ? <span className="small">{t(language, 'corrected')}</span> : <button className="text-button" onClick={() => onCorrect(entry)}>{t(language, 'addCorrection')}</button>}
                {entry.source && <blockquote className="original-input">{entry.source}</blockquote>}
                {entry.audio_id && <Recording id={entry.audio_id} />}
                {entry.corrects_entry_id && <span className="small muted">{t(language, 'correction')}</span>}
              </div>
            </li>
          );
        })}
      </ol>
    </section>
  );
}

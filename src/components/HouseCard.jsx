import { useState } from 'react';
import { calculate, money } from '../lib/calc.js';
import { t, locale } from '../lib/i18n.js';
import DiaryCalendar from './DiaryCalendar.jsx';
import { speakHouse } from '../lib/readAloud.js';

export default function HouseCard({ house, entries, language, speechLanguage = language, onCorrect }) {
  const [expanded, setExpanded] = useState(false);
  const result = calculate(house, entries);
  const month = new Date().toLocaleDateString(locale(language), { month: 'long', year: 'numeric' });
  const summary = [
    'HisaabSakhi', house.name, month,
    `${t(language, 'salary')}: ${money(house.monthly_salary, language)}`,
    `${t(language, 'days')}: ${result.worked}`,
    `${t(language, 'leaves')}: ${result.leaves}`,
    `${t(language, 'advances')}: ${money(result.advances, language)}`,
    `${t(language, 'due')}: ${money(result.due, language)}`,
    `${t(language, 'salaryReceived')}: ${money(result.salaryReceived, language)}`,
    `${t(language, 'totalReceived')}: ${money(result.totalReceived, language)}`,
    t(language, 'rule'),
  ].join('\n');

  return (
    <article className="house-card">
      <button className="house-speak" aria-label={`${t(language, 'hear')} ${house.name}`} title={t(language, 'hear')} onClick={() => speakHouse(house, entries, speechLanguage)}>◖))</button>
      <button className="house-summary" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
        <div className="house-heading"><span className="house-icon" aria-hidden="true">⌂</span><span><strong>{house.name}</strong>{house.flat_number && <small>{t(language, 'flatNumber')}: {house.flat_number}</small>}{house.address && <small>{house.address}</small>}<small>{money(house.monthly_salary, language)} / {t(language, 'salary')}</small></span><span className="expand-icon" aria-hidden="true">{expanded ? '−' : '+'}</span></div>
        <div className="house-stats">
          <span><b>{result.worked}</b><small>{t(language, 'days')}</small></span>
          <span><b>{result.leaves}</b><small>{t(language, 'leaves')}</small></span>
          <span><b>{money(result.advances, language)}</b><small>{t(language, 'advances')}</small></span>
        </div>
        <p>{t(language, 'salaryReceived')}: {money(result.salaryReceived, language)} · {t(language, 'totalReceived')}: {money(result.totalReceived, language)}</p>
        <div className="house-due"><span>{t(language, 'due')}</span><strong>{money(result.due, language)}</strong></div>
      </button>
      <a className="share-link" href={`https://wa.me/?text=${encodeURIComponent(summary)}`} target="_blank" rel="noopener noreferrer">◉ {t(language, 'share')}</a>
      {expanded && <div className="house-details">
        <div className="calculation-heading"><h3>{t(language, 'calculation')}</h3><button className="text-button" aria-label={`${t(language, 'hear')} ${t(language, 'calculation')}`} onClick={() => speakHouse(house, entries, speechLanguage)}>◖))</button></div>
        <dl>
          <div><dt>{t(language, 'salary')}</dt><dd>{money(house.monthly_salary, language)}</dd></div>
          <div><dt>{t(language, 'deduction')} ({result.leaves} × {house.monthly_salary} ÷ 30)</dt><dd>− {money(result.deduction, language)}</dd></div>
          <div><dt>{t(language, 'advances')}</dt><dd>− {money(result.advances, language)}</dd></div>
          <div><dt>{t(language, 'salaryReceived')}</dt><dd>− {money(result.salaryReceived, language)}</dd></div>
          <div><dt>{t(language, 'due')}</dt><dd>{money(result.due, language)}</dd></div>
        </dl>
        <p className="small muted">{t(language, 'rule')}</p>
        <DiaryCalendar entries={entries.filter(entry => entry.house_id === house.id)} houses={[house]} language={language} onCorrect={onCorrect} />
      </div>}
    </article>
  );
}

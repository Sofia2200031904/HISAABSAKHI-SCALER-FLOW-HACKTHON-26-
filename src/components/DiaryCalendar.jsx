import { useState } from 'react';
import { dateKey, money } from '../lib/calc.js';
import { daySummary, monthCells } from '../lib/calendar.js';
import { t, locale } from '../lib/i18n.js';
import HistoryList from './HistoryList.jsx';

export default function DiaryCalendar({ entries, houses, language, onCorrect }) {
  const [selected, setSelected] = useState(dateKey());
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [house, setHouse] = useState('all');
  const filtered = entries.filter(entry => house === 'all' || entry.house_id === house);
  const daily = filtered.filter(entry => entry.date === selected);
  const summary = daySummary(filtered.filter(entry => entry.date.startsWith(dateKey(month).slice(0, 7))));
  const weekdays = Array.from({ length: 7 }, (_, i) => new Date(2026, 10, 2 + i).toLocaleDateString(locale(language), { weekday: 'short' }));

  function changeMonth(step) {
    const next = new Date(month.getFullYear(), month.getMonth() + step, 1);
    setMonth(next);
    setSelected(dateKey(next));
  }

  return (
    <section className="calendar-page">
      <div className="page-intro"><p className="eyebrow">HISAABSAKHI</p><h1>{t(language, 'calendar')}</h1><p className="muted">{t(language, 'calendarHelp')}</p></div>
      <div className="calendar-filters">
        <select aria-label={t(language, 'houses')} value={house} onChange={event => setHouse(event.target.value)}>
          <option value="all">{t(language, 'allHouses')}</option>
          {houses.map(item => <option key={item.id} value={item.id}>{item.name}</option>)}
        </select>
        <button className="secondary" onClick={() => { setMonth(new Date(new Date().getFullYear(), new Date().getMonth(), 1)); setSelected(dateKey()); }}>{t(language, 'today')}</button>
      </div>
      <div className="calendar-totals">
        <div><b>{summary.worked}</b><span>{t(language, 'days')}</span></div>
        <div><b>{summary.leaves}</b><span>{t(language, 'leaves')}</span></div>
        <div><b>{money(summary.advances, language)}</b><span>{t(language, 'advances')}</span></div>
      </div>
      <div className="calendar-surface">
        <div className="month-navigation">
          <button onClick={() => changeMonth(-1)} aria-label={t(language, 'previousMonth')}>‹</button>
          <h2 aria-live="polite">{month.toLocaleDateString(locale(language), { month: 'long', year: 'numeric' })}</h2>
          <button onClick={() => changeMonth(1)} aria-label={t(language, 'nextMonth')}>›</button>
        </div>
        <div className="calendar-grid">
          {weekdays.map((day, index) => <span className="weekday" key={index}>{day}</span>)}
          {monthCells(month).map((date, index) => {
            if (!date) return <span key={`empty-${index}`} />;
            const info = daySummary(filtered.filter(entry => entry.date === date));
            return <button key={date} className={`calendar-day ${date === selected ? 'selected-day' : ''} ${date === dateKey() ? 'today-cell' : ''}`}
              aria-pressed={date === selected} aria-label={`${date}, ${info.count} ${t(language, 'records')}`} onClick={() => setSelected(date)}>
              <span>{Number(date.slice(-2))}</span>
              <span className="day-markers" aria-hidden="true">{info.worked > 0 && <i className="work-marker" />}{info.leaves > 0 && <i className="leave-marker" />}{info.advances > 0 && <i className="advance-marker" />}</span>
            </button>;
          })}
        </div>
        <div className="calendar-legend"><span><i className="work-marker" />{t(language, 'worked')}</span><span><i className="leave-marker" />{t(language, 'leave')}</span><span><i className="advance-marker" />{t(language, 'advance')}</span></div>
      </div>
      <div className="selected-day-details">
        <p className="eyebrow">{t(language, 'dayRecords')}</p>
        <h2>{new Date(`${selected}T12:00:00`).toLocaleDateString(locale(language), { weekday: 'long', day: 'numeric', month: 'long' })}</h2>
        {daily.length ? <HistoryList entries={daily} houses={houses} language={language} onCorrect={onCorrect} /> : <p className="empty-state">{t(language, 'noDayEntries')}</p>}
      </div>
    </section>
  );
}

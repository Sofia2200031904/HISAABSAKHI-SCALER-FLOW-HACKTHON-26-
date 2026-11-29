import { speechLocale } from './languages.js';

export function dateKey(date = new Date()) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function activeEntries(entries) {
  const corrected = new Set(entries.map(e => e.corrects_entry_id).filter(Boolean));
  return entries.filter(e => !corrected.has(e.id));
}

export function attendanceTotals(entries) {
  const byDay = new Map();
  let worked = 0, leaves = 0;
  entries.forEach(entry => {
    if (!['worked', 'leave'].includes(entry.status)) return;
    if (entry.additive_days) {
      if (entry.status === 'leave') leaves += Number(entry.days || 1);
      else worked += Number(entry.days || 1);
    } else byDay.set(entry.house_id + ':' + entry.date, entry.status);
  });
  worked += [...byDay.values()].filter(status => status === 'worked').length;
  leaves += [...byDay.values()].filter(status => status === 'leave').length;
  return { worked, leaves };
}

export function calculate(house, entries, today = new Date()) {
  const month = dateKey(today).slice(0, 7);
  const current = activeEntries(entries).filter(e => e.house_id === house.id && e.date.startsWith(month));
  const { worked, leaves } = attendanceTotals(current);
  const salaryReceived = current.reduce((total, e) => total + Number(e.salary_received || 0), 0);
  const advances = current.reduce((total, e) => total + Number(e.advance_amount || 0), 0);
  const deduction = house.monthly_salary / 30 * leaves;
  return {
    worked,
    leaves,
    advances,
    salaryReceived,
    totalReceived: advances + salaryReceived,
    deduction,
    due: Math.round(house.monthly_salary - deduction - advances - salaryReceived),
    month,
    entries: current,
  };
}

export function money(value, language = 'en') {
  return new Intl.NumberFormat(speechLocale(language), {
    style: 'currency', currency: 'INR', maximumFractionDigits: 0,
  }).format(value);
}

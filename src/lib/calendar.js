import { activeEntries, dateKey, attendanceTotals } from './calc.js';

export function monthCells(month) {
  const first = new Date(month.getFullYear(), month.getMonth(), 1);
  const count = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const offset = (first.getDay() + 6) % 7;
  const cells = Array(offset).fill(null);
  for (let day = 1; day <= count; day += 1) {
    cells.push(dateKey(new Date(month.getFullYear(), month.getMonth(), day)));
  }
  while (cells.length % 7) cells.push(null);
  return cells;
}

export function daySummary(entries) {
  const active = activeEntries(entries);
  const attendance = new Map();
  active.forEach(entry => attendance.set(`${entry.house_id}:${entry.date}`, entry.status));
  return {
    worked: attendanceTotals(active).worked,
    leaves: attendanceTotals(active).leaves,
    advances: active.reduce((sum, entry) => sum + Number(entry.advance_amount || 0), 0),
    count: active.length,
  };
}

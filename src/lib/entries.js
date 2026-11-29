import { activeEntries } from './calc.js';

// Attendance-only reversals replace the latest leave, preserving its advance.
export function resolveLeaveReversals(draft, history) {
  const active = activeEntries(history);
  return draft.map(entry => {
    if (!entry.cancels_leave) return entry;
    const previous = active.filter(old => old.house_id === entry.house_id && old.date === entry.date).at(-1);
    if (!previous || previous.status !== 'leave') return entry;
    return {
      ...entry,
      corrects_entry_id: previous.id,
      ...(previous.additive_days ? { additive_days: true, days: previous.days } : {}),
      salary_received: previous.salary_received || 0,
      advance_amount: entry.advance_amount || previous.advance_amount || 0,
    };
  });
}

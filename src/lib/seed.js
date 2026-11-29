import { dateKey } from './calc.js';

export function seedData(now = new Date()) {
  const houses = [
    { id: 'demo-204', name: 'Flat 204', monthly_salary: 3000 },
    { id: 'demo-reddy', name: 'Reddy garu', monthly_salary: 2500 },
    { id: 'demo-sharma', name: 'Sharma ji', monthly_salary: 2000 },
  ];
  const entries = [];
  // Early in a month, never invent work on future dates.
  const days = Math.min(12, now.getDate());
  for (let day = 1; day <= days; day += 1) {
    houses.forEach((house, index) => {
      const date = dateKey(new Date(now.getFullYear(), now.getMonth(), day));
      entries.push({
        id: `demo-${day}-${index}`,
        house_id: house.id,
        date,
        status: (day === 2 && index === 0) || (day === 3 && index === 1) ? 'leave' : 'worked',
        advance_amount: day === 4 && index === 0 ? 500 : day === 6 && index === 2 ? 300 : 0,
        created_at: `${date}T12:00:00`,
        corrects_entry_id: null,
        source: 'demo',
      });
    });
  }
  return { houses, entries, demo: true };
}

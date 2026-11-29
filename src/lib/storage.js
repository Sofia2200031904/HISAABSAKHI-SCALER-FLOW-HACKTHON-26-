import { languages } from './languages.js';
const KEY = 'hisaabsakhi.v1';

export function emptyState() {
  return { language: null, speechLanguage: null, houses: [], entries: [], activities: [], demo: false };
}

export function readState(owner = 'guest') {
  try {
    const raw = localStorage.getItem(owner === 'guest' ? KEY : `${KEY}:${owner}`);
    if (!raw) return { data: emptyState(), error: false };
    const data = JSON.parse(raw);
    if (!Array.isArray(data.houses) || !Array.isArray(data.entries)) throw new Error('Invalid diary');
    if (data.houses.some(h => !h.id || typeof h.name !== 'string' || !Number.isFinite(h.monthly_salary))) {
      throw new Error('Invalid house');
    }
    if (data.entries.some(e => !e.id || !e.house_id || !/^\d{4}-\d{2}-\d{2}$/.test(e.date))) {
      throw new Error('Invalid entry');
    }
    return {
      data: { ...emptyState(), ...data, language: languages.some(item => item.code === data.language) ? data.language : null },
      error: false,
    };
  } catch {
    // Preserve a damaged diary rather than silently replacing it.
    return { data: emptyState(), error: true };
  }
}

export function writeState(data, owner = 'guest') {
  try {
    localStorage.setItem(owner === 'guest' ? KEY : `${KEY}:${owner}`, JSON.stringify(data));
    return true;
  } catch {
    return false;
  }
}

export function makeId() {
  return globalThis.crypto?.randomUUID?.() || `id-${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

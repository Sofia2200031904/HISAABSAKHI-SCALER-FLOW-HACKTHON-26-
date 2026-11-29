import { makeId } from './storage.js';

export function activityEvent(kind, text, extra = {}) {
  return { id: makeId(), kind, text: String(text || ''), created_at: new Date().toISOString(), ...extra };
}

function audioDatabase() {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open('hisaabsakhi-audio', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('recordings');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveAudio(id, blob) {
  const db = await audioDatabase();
  return new Promise((resolve, reject) => {
    const transaction = db.transaction('recordings', 'readwrite');
    transaction.objectStore('recordings').add(blob, id);
    transaction.oncomplete = () => { db.close(); resolve(id); };
    transaction.onerror = () => { db.close(); reject(transaction.error); };
  });
}

export async function readAudio(id) {
  const db = await audioDatabase();
  return new Promise((resolve, reject) => {
    const request = db.transaction('recordings').objectStore('recordings').get(id);
    request.onsuccess = () => { db.close(); resolve(request.result); };
    request.onerror = () => { db.close(); reject(request.error); };
  });
}

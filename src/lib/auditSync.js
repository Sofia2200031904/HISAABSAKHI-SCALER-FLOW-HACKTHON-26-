import { supabase } from './auth.js';
import { readAudio } from './activity.js';

export async function syncActivity(owner, activities, syncedIds = []) {
  if (!supabase || owner === 'guest') return syncedIds;
  const done = new Set(syncedIds);
  for (const event of activities) {
    if (done.has(event.id)) continue;
    if (event.audio_id) {
      const blob = await readAudio(event.audio_id);
      if (!blob) throw new Error('An original recording is missing locally. Activity backup is incomplete.');
      const { error } = await supabase.storage.from('diary-recordings').upload(`${owner}/${event.audio_id}`, blob, { contentType: blob.type, upsert: false });
      if (error && !['Duplicate', '409'].includes(String(error.error || error.statusCode))) throw error;
    }
    const { error } = await supabase.from('activity_log').insert({ id: event.id, owner_id: owner, payload: event });
    if (error && error.code !== '23505') throw error;
    done.add(event.id);
  }
  return [...done];
}

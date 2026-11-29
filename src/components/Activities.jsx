import { useEffect, useState } from 'react';
import { readAudio } from '../lib/activity.js';
import { locale, t } from '../lib/i18n.js';
import { dateKey } from '../lib/calc.js';

export function Recording({ id }) {
  const [url, setUrl] = useState('');
  const [missing, setMissing] = useState(false);
  useEffect(() => {
    let alive = true;
    let objectUrl;
    readAudio(id).then(blob => {
      if (!alive) return;
      if (!blob) { setMissing(true); return; }
      objectUrl = URL.createObjectURL(blob);
      setUrl(objectUrl);
    }).catch(() => { if (alive) setMissing(true); });
    return () => { alive = false; if (objectUrl) URL.revokeObjectURL(objectUrl); };
  }, [id]);
  return url ? <audio controls src={url} preload="metadata" aria-label="Original recording" /> : <span className="small muted">{missing ? 'Recording unavailable on this device' : 'Loading recording…'}</span>;
}

export default function Activities({ activities = [], language }) {
  const [showDrafts, setShowDrafts] = useState(false);
  const [day, setDay] = useState('');
  const events = activities.filter(event => (showDrafts || event.kind !== 'draft') && (!day || dateKey(new Date(event.created_at)) === day)).slice().reverse();
  return <section className="activities-page">
    <div className="page-intro"><p className="eyebrow">HISAABSAKHI</p><h1>{t(language, 'activities')}</h1><p className="muted">{t(language, 'activityHelp')}</p></div>
    <div className="activity-filters"><label>{t(language, 'selectedDate')}<input type="date" value={day} onChange={event => setDay(event.target.value)} /></label><label className="check-label"><input type="checkbox" checked={showDrafts} onChange={event => setShowDrafts(event.target.checked)} />{t(language, 'showDrafts')}</label></div>
    {!events.length && <p className="empty-state">{t(language, 'noActivities')}</p>}
    <ol className="activity-list">{events.map(event => <li key={event.id}>
      <div className="activity-heading"><strong>{t(language, `event_${event.kind}`)}</strong><time>{new Date(event.created_at).toLocaleString(locale(language))}</time></div>
      {event.text && <blockquote>{event.text}</blockquote>}
      {event.audio_id && <Recording id={event.audio_id} />}
      {event.entry_ids && <span className="small muted">{event.entry_ids.length} {t(language, 'records')}</span>}
    </li>)}</ol>
  </section>;
}

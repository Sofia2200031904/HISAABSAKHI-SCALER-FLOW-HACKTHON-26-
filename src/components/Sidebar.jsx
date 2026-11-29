import { t } from '../lib/i18n.js';

const pages = [
  { id: 'home', label: 'home', icon: '⌂' },
  { id: 'calendar', label: 'calendar', icon: '▦' },
  { id: 'activities', label: 'activities', icon: '≡' },
  { id: 'houses', label: 'houses', icon: '▤' },
  { id: 'languages', label: 'languagePage', icon: '文' },
];

export default function Sidebar({ screen, language, open, onClose, onNavigate }) {
  return <>
    {open && <button className="menu-backdrop" aria-label={t(language, 'close')} onClick={onClose} />}
    <aside className={`sidebar ${open ? 'sidebar-open' : ''}`}>
      <div className="sidebar-heading"><span className="mini-mark">ह</span><strong>HisaabSakhi</strong><button className="sidebar-close" onClick={onClose} aria-label={t(language, 'close')}>×</button></div>
      <nav aria-label={t(language, 'menu')}>
        {pages.map(page => <button key={page.id} aria-current={screen === page.id || (screen === 'setup' && page.id === 'houses') ? 'page' : undefined} onClick={() => onNavigate(page.id)}><span aria-hidden="true">{page.icon}</span>{t(language, page.label)}</button>)}
      </nav>
      <p className="sidebar-caption">{t(language, 'tagline')}</p>
      <span className="small muted">© Challa Smile Sofia</span>
    </aside>
  </>;
}

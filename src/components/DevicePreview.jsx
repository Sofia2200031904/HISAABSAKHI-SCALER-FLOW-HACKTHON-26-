import { useState } from 'react';

const devices = [
  { id: 'mobile', label: 'Mobile', width: 390, icon: <rect x="8" y="2" width="10" height="20" rx="2" /> },
  { id: 'tablet', label: 'Tablet', width: 768, icon: <rect x="4" y="2" width="18" height="20" rx="2" /> },
  { id: 'laptop', label: 'Laptop', width: 1200, icon: <><rect x="3" y="3" width="20" height="14" rx="2" /><path d="M1 21h24l-2-4H3z" /></> },
];

export default function DevicePreview({ children }) {
  const [selected, setSelected] = useState('mobile');
  const device = devices.find(item => item.id === selected);
  return (
    <div className="preview-workspace">
      <nav className="device-toolbar" aria-label="Device preview">
        {devices.map(item => (
          <button key={item.id} type="button" aria-pressed={selected === item.id}
            onClick={() => setSelected(item.id)} title={`${item.label} · ${item.width}px (fits your window)`}>
            <svg width="24" height="24" viewBox="0 0 26 24" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">{item.icon}</svg>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
      <div className={`device-frame device-${selected}`} style={{ '--preview-width': `${device.width}px` }}>
        {children}
      </div>
    </div>
  );
}

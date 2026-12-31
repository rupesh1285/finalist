import { useEffect, useRef, useState } from 'react';

const KEYS = [['Run', 'Ctrl Enter'], ['Submit', 'Ctrl Shift Enter'], ['Suggestions', 'Ctrl Space'], ['Comment line', 'Ctrl /'], ['Find', 'Ctrl F'], ['Search problems', 'Ctrl K']];

export default function EditorSettings({ prefs, onChange }) {
  const [open, setOpen] = useState(false), box = useRef(null);
  useEffect(() => {
    if (!open) return;
    const close = (e) => { if (e.key === 'Escape' || (e.type === 'pointerdown' && !box.current.contains(e.target))) setOpen(false); };
    document.addEventListener('pointerdown', close); document.addEventListener('keydown', close);
    return () => { document.removeEventListener('pointerdown', close); document.removeEventListener('keydown', close); };
  }, [open]);
  const Switch = ({ name, text }) => <button type="button" role="switch" aria-checked={prefs[name]} onClick={() => onChange({ [name]: !prefs[name] })}><span>{text}</span><i className="knob" /></button>;
  return (
    <div className="prefs" ref={box}>
      <button type="button" className="tool" aria-label="Editor settings" aria-expanded={open} data-tooltip="Editor settings" onClick={() => setOpen(!open)}><i className="ri-settings-3-line" aria-hidden="true" /></button>
      {open && (
        <div className="menu prefs-menu">
          <div className="pref"><span>Font size</span><span className="stepper"><button type="button" aria-label="Smaller" disabled={prefs.size <= 11} onClick={() => onChange({ size: prefs.size - 1 })}><i className="ri-subtract-line" aria-hidden="true" /></button><b>{prefs.size}</b><button type="button" aria-label="Larger" disabled={prefs.size >= 24} onClick={() => onChange({ size: prefs.size + 1 })}><i className="ri-add-line" aria-hidden="true" /></button></span></div>
          <div className="pref"><span>Spaces per tab</span><span className="stepper">{[2, 4].map((n) => <button key={n} type="button" aria-pressed={prefs.tab === n} onClick={() => onChange({ tab: n })}>{n}</button>)}</span></div>
          {Switch({ name: 'wrap', text: 'Wrap long lines' })}
          {Switch({ name: 'suggest', text: 'Suggest while typing' })}
          <dl>{KEYS.map(([name, keys]) => <div key={name}><dt>{name}</dt><dd>{keys.split(' ').map((k) => <kbd key={k}>{k}</kbd>)}</dd></div>)}</dl>
        </div>
      )}
    </div>
  );
}

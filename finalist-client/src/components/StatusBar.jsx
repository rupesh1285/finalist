import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { LANGUAGES } from './languages';

const SAVED = { saved: ['ri-check-line', 'Saved'], saving: ['ri-loader-4-line ri-spin', 'Saving'], local: ['ri-cloud-off-line', 'Saved on this device only'] };

/** The strip under the workspace. It follows the cursor by itself, so the editor does not redraw. */
export default function StatusBar({ slot, cm, language, saved, prefs, judge }) {
  const [at, setAt] = useState({ line: 1, ch: 1, picked: 0 });
  useEffect(() => {
    if (!cm) return;
    const read = () => { const c = cm.getCursor(); setAt({ line: c.line + 1, ch: c.ch + 1, picked: cm.getSelection().length }); };
    cm.on('cursorActivity', read); cm.on('swapDoc', read);
    return () => { cm.off('cursorActivity', read); cm.off('swapDoc', read); };
  }, [cm]);
  if (!slot) return null;
  const [icon, text] = SAVED[saved];
  return createPortal(
    <>
      <span role="status"><i className={icon} aria-hidden="true" /> {text}</span>
      {judge && <span className="wide"><i className="ri-flask-line" aria-hidden="true" /> {judge.supported ? `${judge.totalTests} judge tests` : 'Run only, no judge yet'}</span>}
      <span className="push">Ln {at.line}, Col {at.ch}{at.picked > 0 && ` (${at.picked} selected)`}</span>
      <span className="wide">Spaces: {prefs.tab}</span>
      <span>{LANGUAGES.find(([mode]) => mode === language)[1]}</span>
    </>, slot);
}

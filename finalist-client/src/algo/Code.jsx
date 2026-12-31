import './algo.css';

const WORDS = {
  python: 'def|return|if|elif|else|for|while|in|not|or|and|None|True|False|break|import|from|class|pass',
  c: 'int|long|void|return|if|else|for|while|break|const|auto|using|namespace|struct|public|static|class|new|import|include|let|var|function|require|of|bool|size_t',
};
const rules = (lang) => new RegExp([
  lang === 'python' ? '(#.*)' : '(\\/\\/.*|^\\s*#\\w+)', '("[^"]*"|\'[^\']*\'|<[a-z/+.]+h?>)',
  `\\b(${lang === 'python' ? WORDS.python : WORDS.c})\\b`, '\\b(\\d+)\\b', '([A-Za-z_]\\w*)(?=\\()',
].join('|'), 'g');
const KIND = ['c-note', 'c-text', 'c-word', 'c-num', 'c-call'];

function paint(line, lang) {
  const out = []; let last = 0;
  for (const m of line.matchAll(rules(lang))) {
    if (m.index > last) out.push(line.slice(last, m.index));
    out.push(<span key={m.index} className={KIND[m.slice(1).findIndex((g) => g !== undefined)]}>{m[0]}</span>);
    last = m.index + m[0].length;
  }
  return [...out, line.slice(last)];
}

/** Read-only code with line numbers. `at` is the line running now; `shown` cuts it off while it is being typed. */
export default function Code({ code, lang = 'python', at = -1, shown }) {
  const typed = shown === undefined ? code : code.slice(0, shown), lines = typed.split('\n'), all = code.split('\n').length;
  return (
    <div className="code" style={{ '--at': at }} data-at={at >= 0 || undefined}>
      {Array.from({ length: all }, (_, i) => (
        <div key={i} className={`code-line ${i === at ? 'now' : ''}`}>
          <span className="code-no">{i + 1}</span>
          <code>{lines[i] !== undefined && paint(lines[i], lang)}{shown !== undefined && i === lines.length - 1 && <span className="caret" />}</code>
        </div>
      ))}
    </div>
  );
}

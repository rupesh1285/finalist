import { memo, useEffect, useRef, useState } from 'react';
import { marked } from 'marked';
import DOMPurify from 'dompurify';
import { stored } from '../utils/problems';
import Logo from './Logo';

const API = import.meta.env.VITE_API_URL;
const headers = () => ({ 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('token')}` });
const STARTERS = ['Give me a small hint', 'What is the complexity of my code?', 'Find the bug in my code'];

// Replies are markdown and are sanitized before rendering. Your own messages are plain text.
const Reply = memo(function Reply({ text }) { return <div className="said md" dangerouslySetInnerHTML={{ __html: DOMPurify.sanitize(marked.parse(text)) }} />; });

export default memo(function AiTutor({ problem, cmInstanceRef }) {
  const { _id: id, title } = problem, localKey = `finalist_ai_${id}`;
  const [chat, setChat] = useState(() => stored(localKey, []));
  const [text, setText] = useState(''), [thinking, setThinking] = useState(false), [asking, setAsking] = useState(false);
  const [typed, setTyped] = useState(null); // how much of the newest reply is showing; null means all
  const list = useRef(null), touched = useRef(false);

  useEffect(() => {
    fetch(`${API}/api/workspace/${id}`, { headers: headers() }).then((res) => (res.ok ? res.json() : {}))
      .then((data) => { if (data.chat?.length && !touched.current) setChat(data.chat.map(({ role, content }) => ({ role, content }))); }).catch(() => {});
  }, [id]);
  useEffect(() => { list.current.scrollTop = list.current.scrollHeight; }, [chat, thinking, typed]);
  const newest = chat.at(-1)?.content.length ?? 0;
  useEffect(() => {
    if (typed === null) return;
    const t = setTimeout(() => setTyped(typed + 3 >= newest ? null : typed + 3), 20);
    return () => clearTimeout(t);
  }, [typed, newest]);

  const save = (messages) => {
    if (messages.length) localStorage.setItem(localKey, JSON.stringify(messages)); else localStorage.removeItem(localKey);
    fetch(`${API}/api/workspace/chat/${id}`, { method: 'POST', headers: headers(), body: JSON.stringify({ chat: messages }) }).catch(() => {});
  };
  const ask = async (message) => {
    message = message.trim();
    if (!message || thinking) return;
    touched.current = true;
    const before = chat.filter((m) => !m.failed), now = [...before, { role: 'user', content: message }];
    setChat(now); setText(''); setTyped(null); setThinking(true);
    let reply, failed = false;
    try {
      const res = await fetch(`${API}/api/ai/ask`, { method: 'POST', headers: headers(), body: JSON.stringify({ message, code: cmInstanceRef.current?.getValue() ?? '', problemTitle: title, chatHistory: before }) });
      const data = await res.json();
      failed = !res.ok;
      reply = res.ok ? data.reply || 'I could not come up with a reply. Try asking in another way.' : data.error || 'The tutor is not available right now. Try again in a minute.';
    } catch { failed = true; reply = "Can't reach the tutor. Check your connection and try again."; }
    setThinking(false); setTyped(0);
    setChat([...now, { role: 'bot', content: reply, ...(failed && { failed }) }]);
    if (!failed) save([...now, { role: 'bot', content: reply }]);
  };

  return (
    <div className="tutor-pane">
      <div className="talk" ref={list} aria-live="polite">
        {!chat.length && (
          <div className="talk-empty">
            <Logo word={false} />
            <h2>Stuck? Ask.</h2>
            <p>The tutor reads the code in your editor before it answers.</p>
            {STARTERS.map((s) => <button key={s} type="button" onClick={() => ask(s)}>{s} <i className="ri-arrow-right-line go" aria-hidden="true" /></button>)}
          </div>
        )}
        {chat.map((m, i) => (m.role === 'user' ? <p key={i} className="said mine">{m.content}</p>
          : <div key={i} className={`theirs ${m.failed ? 'failed' : ''}`}><Logo word={false} /><Reply text={i === chat.length - 1 && typed !== null ? m.content.slice(0, typed) : m.content} /></div>))}
        {thinking && <div className="theirs"><Logo word={false} className="busy" /><p className="said">Reading your code</p></div>}
      </div>
      {asking && <div className="talk-clear"><p>Delete this conversation?</p><button type="button" onClick={() => setAsking(false)}>Keep it</button><button type="button" className="danger" onClick={() => { touched.current = true; setChat([]); save([]); setAsking(false); }}>Delete</button></div>}
      <form className="talk-box" onSubmit={(e) => { e.preventDefault(); ask(text); }}>
        <input value={text} onChange={(e) => setText(e.target.value)} placeholder="Ask for a hint" aria-label="Ask the tutor" autoComplete="off" />
        {chat.length > 0 && <button type="button" className="tool" aria-label="Delete this conversation" onClick={() => setAsking(true)}><i className="ri-delete-bin-7-line" aria-hidden="true" /></button>}
        <button className="tool send" aria-label="Send" disabled={thinking || !text.trim()}><i className="ri-send-plane-fill" aria-hidden="true" /></button>
      </form>
    </div>
  );
});

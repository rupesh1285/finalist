import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Code from './algo/Code';
import Floor from './algo/Floor.jsx';
import { PATH_CODE } from './algo/path';
import AuthShell, { Field } from './components/AuthShell';
import { authRequest } from './utils/authRequest';
import './signin.css';

const OAUTH_ERRORS = {
  oauth_failed: 'That login did not go through. The database may be asleep, so try again in a minute.',
  no_user: 'The login was cancelled, or no account came back.',
  server_error: 'The server had a problem during login. Please try again.',
};

export default function Signin() {
  const [email, setEmail] = useState(''), [password, setPassword] = useState('');
  const [error, setError] = useState(() => {
    const code = new URLSearchParams(window.location.search).get('error');
    return code ? OAUTH_ERRORS[code] || 'Login failed. Please try again.' : '';
  });
  const [busy, setBusy] = useState(false), [run, setRun] = useState({ line: 1, visited: 0, path: 0 });
  const navigate = useNavigate();
  useEffect(() => { if (window.location.search) window.history.replaceState({}, document.title, window.location.pathname); }, []);

  const submit = async (e) => {
    e.preventDefault(); setError(''); setBusy(true);
    try { await authRequest('login', { email, password }); navigate('/problems'); }
    catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <AuthShell title="Welcome back" lead="Your code is where you left it."
      other={{ ask: 'New here?', to: '/signup', text: 'Sign up' }}
      onSubmit={submit} busy={busy} busyText="Signing in" error={error} action="Sign in"
      scene={(
        <div className="auth-floor">
          <Floor onTell={setRun} />
          <div className="auth-run" aria-hidden="true">
            <Code code={PATH_CODE} at={run.line} />
            <p>{run.path ? <><b>{run.path}</b> steps is the shortest way</> : <><b>{run.visited}</b> tiles searched</>}</p>
          </div>
        </div>
      )}>
      <Field label="Email" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} />
      <Field label="Password" secret autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} />
    </AuthShell>
  );
}

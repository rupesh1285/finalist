import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Stage from './algo/Stage';
import AuthShell, { Field } from './components/AuthShell';
import { authRequest } from './utils/authRequest';

export default function Signup() {
  const [form, setForm] = useState({ first: '', last: '', email: '', password: '', again: '' });
  const [error, setError] = useState(''), [busy, setBusy] = useState(false);
  const navigate = useNavigate();
  const bind = (key) => ({ value: form[key], onChange: (e) => setForm({ ...form, [key]: e.target.value }) });

  const submit = async (e) => {
    e.preventDefault(); setError('');
    if (form.password !== form.again) return setError('The two passwords are not the same.');
    setBusy(true);
    try {
      await authRequest('signup', { name: `${form.first} ${form.last}`.trim(), email: form.email, password: form.password });
      navigate('/problems');
    } catch (err) { setError(err.message); setBusy(false); }
  };

  return (
    <AuthShell title="Create your account" lead="Your code, progress and streak are saved to it."
      other={{ ask: 'Have an account?', to: '/signin', text: 'Sign in' }}
      onSubmit={submit} busy={busy} busyText="Creating it" error={error} action="Create account"
      scene={<div className="auth-stage"><h2>This is running, not a video.</h2><Stage slim /></div>}>
      <div className="field-row">
        <Field label="First name" autoComplete="given-name" {...bind('first')} />
        <Field label="Last name" autoComplete="family-name" {...bind('last')} />
      </div>
      <Field label="Email" type="email" autoComplete="email" {...bind('email')} />
      <div className="field-row">
        <Field label="Password" secret autoComplete="new-password" minLength={8} hint="8 characters or more" {...bind('password')} />
        <Field label="Password again" secret autoComplete="new-password" {...bind('again')} />
      </div>
    </AuthShell>
  );
}

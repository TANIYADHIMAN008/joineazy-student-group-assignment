import { useState } from 'react';
import { api } from './api';
import { Err } from './ui.jsx';

export default function Auth({ onAuth }) {
  const [mode, setMode] = useState('login');
  const [f, setF] = useState({ name: '', email: '', password: '', role: 'student', adminCode: '' });
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault(); setErr(''); setBusy(true);
    try {
      const d = await api(`/auth/${mode}`, { method: 'POST', body: f });
      localStorage.setItem('token', d.token); onAuth(d.user);
    } catch (x) { setErr(x.message); } finally { setBusy(false); }
  };

  return (
    <main className="mx-auto grid min-h-screen max-w-4xl items-center gap-10 px-4 md:grid-cols-2">
      <div>
        <h1 className="font-display text-5xl font-extrabold leading-tight">Submit together. Track together.</h1>
        <p className="mt-4 max-w-md text-lg text-ink/70">Form your group, open the OneDrive link, and confirm your submission. Professors see every group's progress in one place.</p>
      </div>
      <form onSubmit={submit} className="panel space-y-3">
        <h2 className="font-display text-2xl font-bold">{mode === 'login' ? 'Log in' : 'Create your account'}</h2>
        {mode === 'register' && (
          <>
            <label className="block">Full name<input className="input" required value={f.name} onChange={set('name')} /></label>
            <label className="block">I am a
              <select className="input" value={f.role} onChange={set('role')}><option value="student">Student</option><option value="admin">Professor</option></select>
            </label>
            {f.role === 'admin' && <label className="block">Professor access code<input className="input" required value={f.adminCode} onChange={set('adminCode')} /></label>}
          </>
        )}
        <label className="block">Email<input type="email" className="input" required value={f.email} onChange={set('email')} /></label>
        <label className="block">Password<input type="password" minLength={6} className="input" required value={f.password} onChange={set('password')} /></label>
        <Err msg={err} />
        <button className="btn-primary w-full" disabled={busy}>{busy ? 'Please wait…' : mode === 'login' ? 'Log in' : 'Create account'}</button>
        <button type="button" className="w-full text-sm underline" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setErr(''); }}>
          {mode === 'login' ? 'New here? Create an account' : 'Have an account? Log in'}
        </button>
      </form>
    </main>
  );
}

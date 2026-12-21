import { useEffect, useState } from 'react';
import { api } from './api';
import Auth from './Auth.jsx';
import Student from './Student.jsx';
import Admin from './Admin.jsx';

export default function App() {
  const [user, setUser] = useState(null);
  const [ready, setReady] = useState(false);

  useEffect(() => {
    if (!localStorage.getItem('token')) return setReady(true);
    api('/auth/me').then((d) => setUser(d.user)).catch(() => localStorage.removeItem('token')).finally(() => setReady(true));
  }, []);

  const logout = () => { localStorage.removeItem('token'); setUser(null); };
  if (!ready) return <p className="p-8">Loading…</p>;
  if (!user) return <Auth onAuth={setUser} />;

  return (
    <div className="mx-auto max-w-5xl px-4 pb-16">
      <header className="flex items-center justify-between py-5">
        <h1 className="font-display text-2xl font-extrabold">Joineazy <span className="font-semibold text-ink/60">Assignments</span></h1>
        <div className="flex items-center gap-3">
          <span className="hidden text-sm sm:block">{user.name} ({user.role === 'admin' ? 'Professor' : 'Student'})</span>
          <button className="btn-ghost" onClick={logout}>Log out</button>
        </div>
      </header>
      {user.role === 'admin' ? <Admin /> : <Student user={user} />}
    </div>
  );
}

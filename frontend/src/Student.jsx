import { useEffect, useState } from 'react';
import { api, fmt } from './api';
import { Progress, Badge, Err } from './ui.jsx';

function GroupPanel({ group, setGroup, reload }) {
  const [name, setName] = useState('');
  const [invites, setInvites] = useState('');
  const [one, setOne] = useState('');
  const [msg, setMsg] = useState('');

  const create = async (e) => {
    e.preventDefault(); setMsg('');
    try {
      const d = await api('/groups', { method: 'POST', body: { name, members: invites.split(/[,\n]/).map((s) => s.trim()) } });
      setGroup(d.group); if (d.warnings.length) setMsg(d.warnings.join('. ')); reload();
    } catch (x) { setMsg(x.message); }
  };
  const add = async (e) => {
    e.preventDefault(); setMsg('');
    try { setGroup((await api(`/groups/${group.id}/members`, { method: 'POST', body: { identifier: one } })).group); setOne(''); }
    catch (x) { setMsg(x.message); }
  };
  const remove = async (id) => { setGroup((await api(`/groups/${group.id}/members/${id}`, { method: 'DELETE' })).group); reload(); };

  if (!group) return (
    <form onSubmit={create} className="panel space-y-3">
      <h2 className="font-display text-xl font-bold">Create your group</h2>
      <p className="text-ink/70">You need a group before you can confirm submissions.</p>
      <label className="block">Group name<input className="input" required value={name} onChange={(e) => setName(e.target.value)} /></label>
      <label className="block">Members (student emails or IDs, separated by commas)
        <textarea className="input" rows={2} value={invites} onChange={(e) => setInvites(e.target.value)} /></label>
      <Err msg={msg} /><button className="btn-primary">Create group</button>
    </form>
  );
  return (
    <section className="panel">
      <h2 className="font-display text-xl font-bold">{group.name}</h2>
      <ul className="my-3 divide-y divide-line">
        {group.members.map((m) => (
          <li key={m.id} className="flex items-center justify-between py-2">
            <span>{m.name} <span className="text-sm text-ink/60">{m.email} · ID {m.id}</span></span>
            <button className="text-sm underline" onClick={() => remove(m.id)}>Remove</button>
          </li>))}
      </ul>
      <form onSubmit={add} className="flex gap-2">
        <input className="input" placeholder="Add a student by email or ID" value={one} onChange={(e) => setOne(e.target.value)} required />
        <button className="btn-primary">Add</button>
      </form>
      <div className="mt-2"><Err msg={msg} /></div>
    </section>
  );
}

function ConfirmModal({ a, onClose, onDone }) {
  const [step, setStep] = useState(1);
  const [err, setErr] = useState('');
  const go = async () => {
    try { await api(`/assignments/${a.id}/confirm`, { method: 'POST', body: { confirm: true } }); onDone(); }
    catch (x) { setErr(x.message); }
  };
  return (
    <div className="fixed inset-0 z-10 grid place-items-center bg-ink/50 p-4" role="dialog" aria-modal="true">
      <div className="panel w-full max-w-md space-y-4">
        {step === 1 ? (
          <>
            <h3 className="font-display text-xl font-bold">Have you submitted?</h3>
            <p>Confirm that your group uploaded its work for <b>{a.title}</b> to the OneDrive link.</p>
            <div className="flex gap-2"><button className="btn-primary" onClick={() => setStep(2)}>Yes, I have submitted</button><button className="btn-ghost" onClick={onClose}>Not yet</button></div>
          </>
        ) : (
          <>
            <h3 className="font-display text-xl font-bold">Confirm for your whole group</h3>
            <p>This marks <b>{a.title}</b> as submitted for every member and can't be undone.</p>
            <Err msg={err} />
            <div className="flex gap-2"><button className="btn-primary" onClick={go}>Confirm submission</button><button className="btn-ghost" onClick={onClose}>Cancel</button></div>
          </>
        )}
      </div>
    </div>
  );
}

export default function Student() {
  const [group, setGroup] = useState(undefined);
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState(null);
  const load = () => api('/assignments').then((d) => setItems(d.assignments));
  useEffect(() => { api('/groups/mine').then((d) => setGroup(d.group)); load(); }, []);
  if (group === undefined) return <p>Loading…</p>;

  const done = items.filter((i) => i.confirmed_at).length;
  return (
    <div className="space-y-6">
      <GroupPanel group={group} setGroup={setGroup} reload={load} />
      <section className="panel"><h2 className="mb-3 font-display text-xl font-bold">Group progress</h2><Progress value={done} total={items.length} /></section>
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold">Assignments</h2>
        {!items.length && <p className="text-ink/70">No assignments yet. Your professor's posts will show up here.</p>}
        {items.map((a) => {
          const late = !a.confirmed_at && new Date(a.due_date) < new Date();
          return (
            <article key={a.id} className="panel flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
              <div>
                <h3 className="font-display text-lg font-bold">{a.title}</h3>
                <p className="text-ink/70">{a.description}</p>
                <p className="mt-1 text-sm">Due {fmt(a.due_date)}</p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                {a.confirmed_at ? <Badge kind="done">Submitted by {a.confirmed_by}</Badge> : <Badge kind={late ? 'late' : 'due'}>{late ? 'Overdue' : 'Pending'}</Badge>}
                <a className="btn-ghost" href={a.onedrive_link} target="_blank" rel="noreferrer">Open OneDrive</a>
                {!a.confirmed_at && <button className="btn-primary" disabled={!group} title={group ? '' : 'Create a group first'} onClick={() => setOpen(a)}>Confirm submission</button>}
              </div>
            </article>);
        })}
      </section>
      {open && <ConfirmModal a={open} onClose={() => setOpen(null)} onDone={() => { setOpen(null); load(); }} />}
    </div>
  );
}

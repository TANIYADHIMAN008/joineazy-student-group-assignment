import { useEffect, useState } from 'react';
import { api, fmt } from './api';
import { Progress, Badge, Err } from './ui.jsx';

const blank = { title: '', description: '', due_date: '', onedrive_link: '', assigned_to_all: true, group_ids: [] };
const toLocal = (d) => { const x = new Date(d); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 16); };

function Form({ initial, groups, onSaved, onCancel }) {
  const [f, setF] = useState(initial);
  const [err, setErr] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });
  const toggle = (id) => setF({ ...f, group_ids: f.group_ids.includes(id) ? f.group_ids.filter((x) => x !== id) : [...f.group_ids, id] });
  const save = async (e) => {
    e.preventDefault();
    try {
      const body = { ...f, due_date: new Date(f.due_date).toISOString() };
      await api(f.id ? `/assignments/${f.id}` : '/assignments', { method: f.id ? 'PUT' : 'POST', body });
      onSaved();
    } catch (x) { setErr(x.message); }
  };
  return (
    <form onSubmit={save} className="panel space-y-3">
      <h2 className="font-display text-xl font-bold">{f.id ? 'Edit assignment' : 'New assignment'}</h2>
      <label className="block">Title<input className="input" required value={f.title} onChange={set('title')} /></label>
      <label className="block">Description<textarea className="input" rows={2} value={f.description} onChange={set('description')} /></label>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="block">Due date<input type="datetime-local" className="input" required value={f.due_date} onChange={set('due_date')} /></label>
        <label className="block">OneDrive link<input type="url" className="input" required value={f.onedrive_link} onChange={set('onedrive_link')} /></label>
      </div>
      <fieldset>
        <legend className="mb-1">Assign to</legend>
        <label className="mr-4"><input type="radio" checked={f.assigned_to_all} onChange={() => setF({ ...f, assigned_to_all: true })} /> All students</label>
        <label><input type="radio" checked={!f.assigned_to_all} onChange={() => setF({ ...f, assigned_to_all: false })} /> Specific groups</label>
        {!f.assigned_to_all && (
          <div className="mt-2 flex flex-wrap gap-3">
            {groups.map((g) => <label key={g.id}><input type="checkbox" checked={f.group_ids.includes(g.id)} onChange={() => toggle(g.id)} /> {g.name}</label>)}
            {!groups.length && <span className="text-ink/70">No groups exist yet.</span>}
          </div>)}
      </fieldset>
      <Err msg={err} />
      <div className="flex gap-2"><button className="btn-primary">Save assignment</button><button type="button" className="btn-ghost" onClick={onCancel}>Cancel</button></div>
    </form>
  );
}

function Status({ id }) {
  const [rows, setRows] = useState(null);
  useEffect(() => { api(`/assignments/${id}/status`).then((d) => setRows(d.groups)); }, [id]);
  if (!rows) return <p>Loading…</p>;
  if (!rows.length) return <p className="text-ink/70">No groups are assigned yet.</p>;
  return (
    <ul className="divide-y divide-line">
      {rows.map((g) => (
        <li key={g.id} className="py-2">
          <div className="flex items-center justify-between">
            <b>{g.name}</b>
            {g.confirmed_at ? <Badge kind="done">Confirmed {fmt(g.confirmed_at)} by {g.confirmed_by}</Badge> : <Badge kind="due">Not confirmed</Badge>}
          </div>
          <p className="text-sm text-ink/70">{g.members.map((m) => `${m.name}${m.confirmed ? ' ✓' : ''}`).join(', ')}</p>
        </li>))}
    </ul>
  );
}

export default function Admin() {
  const [list, setList] = useState([]);
  const [groups, setGroups] = useState([]);
  const [stats, setStats] = useState(null);
  const [form, setForm] = useState(null);
  const [expanded, setExpanded] = useState(null);
  const load = () => {
    api('/assignments').then((d) => setList(d.assignments));
    api('/analytics').then(setStats);
    api('/groups').then((d) => setGroups(d.groups));
  };
  useEffect(load, []);

  const edit = (a) => setForm({ ...a, due_date: toLocal(a.due_date), group_ids: a.group_ids });
  const T = stats?.totals;
  return (
    <div className="space-y-6">
      {T && (
        <section className="grid grid-cols-2 gap-3 md:grid-cols-4">
          {[['Students', T.students], ['Groups', T.groups], ['Assignments', T.assignments], ['Confirmations', T.confirmations]].map(([l, v]) => (
            <div key={l} className="panel"><p className="font-display text-3xl font-extrabold">{v}</p><p className="text-ink/70">{l}</p></div>))}
        </section>)}
      {stats?.ungroupedStudents > 0 && <p className="text-sm text-ink/70">{stats.ungroupedStudents} student(s) haven't joined a group yet.</p>}

      {stats && (
        <section className="panel space-y-3">
          <h2 className="font-display text-xl font-bold">Group performance</h2>
          {!stats.perGroup.length && <p className="text-ink/70">Groups will appear once students create them.</p>}
          {stats.perGroup.map((g) => <div key={g.id}><p className="font-semibold">{g.name}</p><Progress value={g.confirmed} total={g.assigned} /></div>)}
        </section>)}

      {form ? <Form initial={form} groups={groups} onCancel={() => setForm(null)} onSaved={() => { setForm(null); load(); }} />
        : <button className="btn-primary" onClick={() => setForm(blank)}>New assignment</button>}

      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold">Assignments</h2>
        {!list.length && <p className="text-ink/70">Create your first assignment to get started.</p>}
        {list.map((a) => (
          <article key={a.id} className="panel space-y-3">
            <div className="flex flex-wrap items-start justify-between gap-2">
              <div><h3 className="font-display text-lg font-bold">{a.title}</h3><p className="text-sm">Due {fmt(a.due_date)} · {a.assigned_to_all ? 'All students' : 'Selected groups'}</p></div>
              <div className="flex gap-2">
                <button className="btn-ghost" onClick={() => edit(a)}>Edit</button>
                <button className="btn-ghost" onClick={() => setExpanded(expanded === a.id ? null : a.id)}>{expanded === a.id ? 'Hide status' : 'View status'}</button>
              </div>
            </div>
            <Progress value={a.confirmed_groups} total={a.total_groups} />
            {expanded === a.id && <Status id={a.id} />}
          </article>))}
      </section>
    </div>
  );
}

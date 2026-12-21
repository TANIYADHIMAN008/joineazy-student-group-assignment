export const Progress = ({ value, total }) => {
  const pct = total ? Math.round((value / total) * 100) : 0;
  return (
    <div>
      <div className="mb-1 flex justify-between text-sm"><span>{value} of {total} done</span><span className="font-semibold">{pct}%</span></div>
      <div className="h-2.5 overflow-hidden rounded-full bg-line" role="progressbar" aria-valuenow={pct} aria-valuemin="0" aria-valuemax="100">
        <div className="h-full rounded-full bg-done transition-all duration-500" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
};
export const Badge = ({ kind, children }) => {
  const c = { done: 'bg-done/10 text-done', due: 'bg-due/10 text-due', late: 'bg-late/10 text-late' }[kind];
  return <span className={`rounded-full px-2.5 py-0.5 text-sm font-semibold ${c}`}>{children}</span>;
};
export const Err = ({ msg }) => msg ? <p role="alert" className="rounded-md bg-late/10 px-3 py-2 text-sm text-late">{msg}</p> : null;

const router = require('express').Router();
const { pool, query } = require('../db');
const { role } = require('../middleware');

const TARGETED = `(a.assigned_to_all OR EXISTS (SELECT 1 FROM assignment_groups ag WHERE ag.assignment_id=a.id AND ag.group_id=`;

function validate(b) {
  if (!b.title?.trim() || !b.due_date || !b.onedrive_link?.trim()) return 'Title, due date and OneDrive link are required';
  try { new URL(b.onedrive_link); } catch { return 'OneDrive link must be a valid URL'; }
  if (b.assigned_to_all === false && !(b.group_ids || []).length) return 'Select at least one group';
  return null;
}

async function save(id, b, uid) {
  const c = await pool.connect();
  try {
    await c.query('BEGIN');
    const all = b.assigned_to_all !== false;
    const vals = [b.title.trim(), b.description || '', b.due_date, b.onedrive_link.trim(), all];
    if (id) await c.query('UPDATE assignments SET title=$1,description=$2,due_date=$3,onedrive_link=$4,assigned_to_all=$5 WHERE id=$6', [...vals, id]);
    else id = (await c.query('INSERT INTO assignments(title,description,due_date,onedrive_link,assigned_to_all,created_by) VALUES($1,$2,$3,$4,$5,$6) RETURNING id', [...vals, uid])).rows[0].id;
    await c.query('DELETE FROM assignment_groups WHERE assignment_id=$1', [id]);
    if (!all) for (const g of b.group_ids) await c.query('INSERT INTO assignment_groups VALUES($1,$2)', [id, g]);
    await c.query('COMMIT');
    return id;
  } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
}

router.get('/', async (req, res) => {
  if (req.user.role === 'admin') {
    const { rows } = await query(
      `SELECT a.*,
        CASE WHEN a.assigned_to_all THEN (SELECT count(*) FROM groups)
             ELSE (SELECT count(*) FROM assignment_groups WHERE assignment_id=a.id) END::int AS total_groups,
        (SELECT count(*) FROM submissions WHERE assignment_id=a.id)::int AS confirmed_groups,
        COALESCE((SELECT json_agg(group_id) FROM assignment_groups WHERE assignment_id=a.id),'[]') AS group_ids
       FROM assignments a ORDER BY a.due_date`);
    return res.json({ assignments: rows });
  }
  const g = await query('SELECT group_id FROM group_members WHERE user_id=$1', [req.user.id]);
  const gid = g.rows[0]?.group_id || null;
  const { rows } = await query(
    `SELECT a.id,a.title,a.description,a.due_date,a.onedrive_link, s.confirmed_at, u.name AS confirmed_by
     FROM assignments a
     LEFT JOIN submissions s ON s.assignment_id=a.id AND s.group_id=$1
     LEFT JOIN users u ON u.id=s.confirmed_by
     WHERE ${TARGETED}$1)) ORDER BY a.due_date`, [gid]);
  res.json({ assignments: rows, hasGroup: !!gid });
});

router.post('/', role('admin'), async (req, res) => {
  const err = validate(req.body);
  if (err) return res.status(400).json({ error: err });
  res.status(201).json({ id: await save(null, req.body, req.user.id) });
});

router.put('/:id', role('admin'), async (req, res) => {
  const err = validate(req.body);
  if (err) return res.status(400).json({ error: err });
  const ex = await query('SELECT 1 FROM assignments WHERE id=$1', [req.params.id]);
  if (!ex.rowCount) return res.status(404).json({ error: 'Assignment not found' });
  res.json({ id: await save(+req.params.id, req.body, req.user.id) });
});

// Group-wise and student-wise confirmation status
router.get('/:id/status', role('admin'), async (req, res) => {
  const { rows } = await query(
    `SELECT g.id, g.name, s.confirmed_at, cu.name AS confirmed_by,
       COALESCE(json_agg(json_build_object('id',u.id,'name',u.name,'email',u.email,
         'confirmed', u.id = s.confirmed_by) ORDER BY u.name) FILTER (WHERE u.id IS NOT NULL),'[]') AS members
     FROM assignments a
     JOIN groups g ON ${TARGETED}g.id))
     LEFT JOIN submissions s ON s.assignment_id=a.id AND s.group_id=g.id
     LEFT JOIN users cu ON cu.id=s.confirmed_by
     LEFT JOIN group_members gm ON gm.group_id=g.id LEFT JOIN users u ON u.id=gm.user_id
     WHERE a.id=$1 GROUP BY g.id, s.confirmed_at, cu.name ORDER BY g.name`, [req.params.id]);
  res.json({ groups: rows });
});

// Step 2 of the two-step confirmation (step 1 happens in the UI). Requires explicit confirm:true.
router.post('/:id/confirm', role('student'), async (req, res) => {
  if (req.body.confirm !== true) return res.status(400).json({ error: 'Confirmation required' });
  const g = await query('SELECT group_id FROM group_members WHERE user_id=$1', [req.user.id]);
  if (!g.rowCount) return res.status(400).json({ error: 'Join or create a group first' });
  const gid = g.rows[0].group_id;
  const ok = await query(`SELECT 1 FROM assignments a WHERE a.id=$1 AND ${TARGETED}$2))`, [req.params.id, gid]);
  if (!ok.rowCount) return res.status(404).json({ error: 'Assignment not assigned to your group' });
  const r = await query(
    'INSERT INTO submissions(assignment_id,group_id,confirmed_by) VALUES($1,$2,$3) ON CONFLICT DO NOTHING RETURNING confirmed_at',
    [req.params.id, gid, req.user.id]);
  if (!r.rowCount) return res.status(409).json({ error: 'Your group already confirmed this assignment' });
  res.status(201).json({ confirmed_at: r.rows[0].confirmed_at });
});

module.exports = router;

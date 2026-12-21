const router = require('express').Router();
const { pool, query } = require('../db');
const { role } = require('../middleware');

const members = `COALESCE(json_agg(json_build_object('id',u.id,'name',u.name,'email',u.email)
  ORDER BY u.name) FILTER (WHERE u.id IS NOT NULL),'[]') AS members`;

// Add a student by email or numeric ID. Returns an error string or null.
async function addMember(db, groupId, identifier) {
  const id = String(identifier).trim();
  const { rows } = /^\d+$/.test(id)
    ? await db.query('SELECT * FROM users WHERE id=$1', [id])
    : await db.query('SELECT * FROM users WHERE email=$1', [id.toLowerCase()]);
  const u = rows[0];
  if (!u || u.role !== 'student') return `No student found for "${id}"`;
  const taken = await db.query('SELECT 1 FROM group_members WHERE user_id=$1', [u.id]);
  if (taken.rowCount) return `${u.name} is already in a group`;
  await db.query('INSERT INTO group_members(group_id,user_id) VALUES($1,$2)', [groupId, u.id]);
  return null;
}

const myGroup = async (uid) => {
  const { rows } = await query(
    `SELECT g.id, g.name, g.created_by, ${members} FROM groups g
     JOIN group_members me ON me.group_id=g.id AND me.user_id=$1
     LEFT JOIN group_members gm ON gm.group_id=g.id
     LEFT JOIN users u ON u.id=gm.user_id GROUP BY g.id`, [uid]);
  return rows[0] || null;
};

router.get('/mine', role('student'), async (req, res) => res.json({ group: await myGroup(req.user.id) }));

router.post('/', role('student'), async (req, res) => {
  const { name, members: invites = [] } = req.body;
  if (!name?.trim()) return res.status(400).json({ error: 'Group name is required' });
  if (await myGroup(req.user.id)) return res.status(409).json({ error: 'You are already in a group' });
  const c = await pool.connect();
  const errors = [];
  try {
    await c.query('BEGIN');
    const g = await c.query('INSERT INTO groups(name,created_by) VALUES($1,$2) RETURNING id', [name.trim(), req.user.id]);
    await c.query('INSERT INTO group_members(group_id,user_id) VALUES($1,$2)', [g.rows[0].id, req.user.id]);
    for (const m of invites.filter(Boolean)) {
      const e = await addMember(c, g.rows[0].id, m);
      if (e) errors.push(e);
    }
    await c.query('COMMIT');
  } catch (e) { await c.query('ROLLBACK'); throw e; } finally { c.release(); }
  res.status(201).json({ group: await myGroup(req.user.id), warnings: errors });
});

router.post('/:id/members', role('student'), async (req, res) => {
  const g = await myGroup(req.user.id);
  if (!g || g.id !== +req.params.id) return res.status(403).json({ error: 'You can only manage your own group' });
  const err = await addMember({ query }, g.id, req.body.identifier || '');
  if (err) return res.status(400).json({ error: err });
  res.json({ group: await myGroup(req.user.id) });
});

router.delete('/:id/members/:userId', role('student'), async (req, res) => {
  const g = await myGroup(req.user.id);
  if (!g || g.id !== +req.params.id) return res.status(403).json({ error: 'You can only manage your own group' });
  await query('DELETE FROM group_members WHERE group_id=$1 AND user_id=$2', [g.id, req.params.userId]);
  const left = await query('SELECT 1 FROM group_members WHERE group_id=$1', [g.id]);
  if (!left.rowCount) await query('DELETE FROM groups WHERE id=$1', [g.id]);
  res.json({ group: await myGroup(req.user.id) });
});

router.get('/', role('admin'), async (_req, res) => {
  const { rows } = await query(
    `SELECT g.id, g.name, ${members} FROM groups g
     LEFT JOIN group_members gm ON gm.group_id=g.id LEFT JOIN users u ON u.id=gm.user_id
     GROUP BY g.id ORDER BY g.name`);
  res.json({ groups: rows });
});

module.exports = router;

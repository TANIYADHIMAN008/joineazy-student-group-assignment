const router = require('express').Router();
const { query } = require('../db');
const { role } = require('../middleware');

router.get('/', role('admin'), async (_req, res) => {
  const totals = await query(
    `SELECT (SELECT count(*) FROM users WHERE role='student')::int AS students,
            (SELECT count(*) FROM groups)::int AS groups,
            (SELECT count(*) FROM assignments)::int AS assignments,
            (SELECT count(*) FROM submissions)::int AS confirmations`);
  const perGroup = await query(
    `SELECT g.id, g.name,
      (SELECT count(*) FROM assignments a WHERE a.assigned_to_all OR EXISTS
        (SELECT 1 FROM assignment_groups ag WHERE ag.assignment_id=a.id AND ag.group_id=g.id))::int AS assigned,
      (SELECT count(*) FROM submissions s WHERE s.group_id=g.id)::int AS confirmed
     FROM groups g ORDER BY g.name`);
  const ungrouped = await query(
    `SELECT count(*)::int AS n FROM users u WHERE role='student'
     AND NOT EXISTS (SELECT 1 FROM group_members WHERE user_id=u.id)`);
  res.json({ totals: totals.rows[0], perGroup: perGroup.rows, ungroupedStudents: ungrouped.rows[0].n });
});

module.exports = router;

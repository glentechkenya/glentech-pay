const { one } = require('../_lib/db');

module.exports = async (req, res) => {
  const token = req.query.token;
  if (!token) return res.status(400).json({ error: 'token required' });
  const row = await one('SELECT order_ref, amount_ksh, phone, status, expires_at FROM checkout_links WHERE token = $1', [token]);
  if (!row) return res.status(404).json({ error: 'link not found' });
  if (new Date(row.expires_at) < new Date()) return res.status(410).json({ error: 'link expired' });
  if (row.status === 'completed') return res.status(200).json({ error: 'already paid' });
  res.status(200).json({ order_ref: row.order_ref, amount_ksh: row.amount_ksh, phone: row.phone, status: row.status });
};

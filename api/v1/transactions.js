const { requireApiKey } = require('../_lib/auth');
const { query } = require('../_lib/db');

module.exports = async (req, res) => {
  if (req.method !== 'GET') return res.status(405).json({ error: 'GET only' });
  try {
    await requireApiKey(req);
    const limit = Math.min(Number(req.query.limit) || 50, 100);
    const offset = Math.max(Number(req.query.offset) || 0, 0);
    const rows = await query(
      'SELECT reference, phone, amount_ksh, mpesa_receipt, status, created_at, completed_at FROM transactions ORDER BY id DESC LIMIT $1 OFFSET $2',
      [limit, offset]
    );
    res.status(200).json({ transactions: rows.rows });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

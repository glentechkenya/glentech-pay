const { requireAdmin } = require('../../_lib/auth');
const { query } = require('../../_lib/db');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    requireAdmin(req);
    const { id } = req.body || {};
    if (!id) return res.status(400).json({ error: 'id required' });
    await query('UPDATE api_keys SET revoked_at = NOW() WHERE id = $1', [id]);
    res.status(200).json({ ok: true });
  } catch (e) {
    res.status(e.message === 'Not logged in' || e.message === 'Invalid session' ? 401 : 500).json({ error: e.message });
  }
};

const { requireAdmin, generateApiKey } = require('../_lib/auth');
const { query } = require('../_lib/db');

module.exports = async (req, res) => {
  try {
    requireAdmin(req);
    if (req.method === 'GET') {
      const rows = await query('SELECT id, name, key_prefix, created_at, revoked_at FROM api_keys ORDER BY id DESC');
      return res.status(200).json({ keys: rows.rows });
    }
    if (req.method === 'POST') {
      const { name } = req.body || {};
      if (!name) return res.status(400).json({ error: 'name required' });
      const { raw, prefix, hash } = generateApiKey();
      await query('INSERT INTO api_keys (name, key_prefix, key_hash) VALUES ($1,$2,$3)', [name, prefix, hash]);
      return res.status(200).json({ ok: true, key: raw, prefix, note: 'Shown once. Store it now.' });
    }
    res.status(405).json({ error: 'GET or POST only' });
  } catch (e) {
    res.status(e.message === 'Not logged in' || e.message === 'Invalid session' ? 401 : 500).json({ error: e.message });
  }
};

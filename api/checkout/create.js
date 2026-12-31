const { requireApiKey } = require('../_lib/auth');
const { query } = require('../_lib/db');
const crypto = require('crypto');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    await requireApiKey(req);
    const { order_ref, amount_ksh, phone, dashboard_url } = req.body || {};
    if (!order_ref || !amount_ksh) return res.status(400).json({ error: 'order_ref and amount_ksh required' });
    const amt = Number(amount_ksh);
    if (!Number.isInteger(amt) || amt < 1) return res.status(400).json({ error: 'amount_ksh must be integer >= 1' });

    const token = crypto.randomBytes(24).toString('hex');
    const expires = new Date(Date.now() + 30 * 60 * 1000).toISOString();
    await query(
      'INSERT INTO checkout_links (token, order_ref, amount_ksh, phone, expires_at, status) VALUES ($1,$2,$3,$4,$5,$6)',
      [token, String(order_ref), amt, phone || null, expires, 'pending']
    );
    const url = `https://${req.headers.host}/checkout.html?token=${token}`;
    res.status(200).json({ ok: true, checkout_url: url, token, expires_at: expires });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

const { one, query } = require('../_lib/db');
const { stkPush } = require('../_lib/courtney');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { token, phone } = req.body || {};
  if (!token || !phone) return res.status(400).json({ error: 'token and phone required' });
  const link = await one('SELECT * FROM checkout_links WHERE token = $1', [token]);
  if (!link) return res.status(404).json({ error: 'link not found' });
  if (link.status === 'completed') return res.status(409).json({ error: 'already paid' });
  if (new Date(link.expires_at) < new Date()) return res.status(410).json({ error: 'link expired' });

  const ref = 'GT' + Date.now().toString().slice(-9);
  const push = await stkPush({ phone: String(phone), amount: link.amount_ksh, reference: ref, description: 'GlenTech Pay' });
  await query('UPDATE checkout_links SET phone = $1, status = $2 WHERE token = $3', [String(phone), 'pending', token]);
  await query('INSERT INTO transactions (reference, phone, amount_ksh, checkout_request_id, status) VALUES ($1,$2,$3,$4,$5)',
    [ref, String(phone), link.amount_ksh, push.checkoutRequestId, 'pending']);
  res.status(200).json({ ok: true, checkout_request_id: push.checkoutRequestId });
};

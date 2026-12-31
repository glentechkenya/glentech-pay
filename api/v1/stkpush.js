const { requireApiKey } = require('../_lib/auth');
const { stkPush } = require('../_lib/courtney');
const { one, query } = require('../_lib/db');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    await requireApiKey(req);
    const { phone, amount, reference } = req.body || {};
    if (!phone || !amount) return res.status(400).json({ error: 'phone and amount required' });
    if (!/^254[17]\d{8}$/.test(String(phone))) return res.status(400).json({ error: 'phone must be 2547XXXXXXXX or 2541XXXXXXXX' });
    const amt = Number(amount);
    if (!Number.isInteger(amt) || amt < 1) return res.status(400).json({ error: 'amount must be integer >= 1' });

    const ref = reference || ('GT' + Date.now().toString().slice(-9));
    const existing = await one('SELECT id, checkout_request_id FROM transactions WHERE reference = $1', [ref]);
    if (existing) return res.status(409).json({ error: 'reference already used', checkout_request_id: existing.checkout_request_id });

    const push = await stkPush({ phone: String(phone), amount: amt, reference: ref, description: 'GlenTech Pay' });
    await query(
      'INSERT INTO transactions (reference, phone, amount_ksh, checkout_request_id, status) VALUES ($1,$2,$3,$4,$5)',
      [ref, String(phone), amt, push.checkoutRequestId, 'pending']
    );
    res.status(200).json({ ok: true, reference: ref, checkout_request_id: push.checkoutRequestId });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

const { requireApiKey } = require('../_lib/auth');
const { checkStatus } = require('../_lib/courtney');
const { one, query } = require('../_lib/db');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  try {
    await requireApiKey(req);
    const { checkout_request_id } = req.body || {};
    if (!checkout_request_id) return res.status(400).json({ error: 'checkout_request_id required' });

    const tx = await one('SELECT * FROM transactions WHERE checkout_request_id = $1', [checkout_request_id]);
    if (!tx) return res.status(404).json({ error: 'not found' });

    if (tx.status === 'completed' || tx.status === 'failed' || tx.status === 'cancelled') {
      return res.status(200).json({ status: tx.status, mpesa_receipt: tx.mpesa_receipt, amount_ksh: tx.amount_ksh });
    }

    const s = await checkStatus(checkout_request_id);
    const status = s.status || 'pending';

    if (status === 'completed') {
      if (Number(s.amountKes) !== Number(tx.amount_ksh)) {
        await query('UPDATE transactions SET status=$1, result_desc=$2 WHERE id=$3', ['failed', 'amount mismatch', tx.id]);
        return res.status(200).json({ status: 'failed', error: 'amount mismatch' });
      }
      await query('UPDATE transactions SET status=$1, mpesa_receipt=$2, completed_at=NOW() WHERE id=$3', ['completed', s.mpesaReceipt || null, tx.id]);
      return res.status(200).json({ status: 'completed', mpesa_receipt: s.mpesaReceipt, amount_ksh: tx.amount_ksh });
    }

    if (status === 'failed' || status === 'cancelled') {
      await query('UPDATE transactions SET status=$1, result_desc=$2 WHERE id=$3', [status, s.resultDesc || '', tx.id]);
    }
    res.status(200).json({ status, result_desc: s.resultDesc || null });
  } catch (e) {
    res.status(500).json({ error: e.message });
  }
};

const { one, query } = require('../_lib/db');
const { checkStatus } = require('../_lib/courtney');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { token } = req.body || {};
  const link = await one('SELECT * FROM checkout_links WHERE token = $1', [token]);
  if (!link) return res.status(404).json({ error: 'link not found' });
  const tx = await one('SELECT * FROM transactions WHERE phone = $1 AND amount_ksh = $2 ORDER BY id DESC LIMIT 1', [link.phone, link.amount_ksh]);
  if (!tx) return res.status(200).json({ status: 'pending' });
  if (tx.status === 'completed') return res.status(200).json({ status: 'completed', mpesa_receipt: tx.mpesa_receipt });
  if (tx.status === 'failed' || tx.status === 'cancelled') return res.status(200).json({ status: tx.status, result_desc: tx.result_desc });

  const s = await checkStatus(tx.checkout_request_id);
  const status = s.status || 'pending';
  if (status === 'completed') {
    if (Number(s.amountKes) !== Number(tx.amount_ksh)) {
      await query('UPDATE transactions SET status=$1, result_desc=$2 WHERE id=$3', ['failed', 'amount mismatch', tx.id]);
      return res.status(200).json({ status: 'failed', error: 'amount mismatch' });
    }
    await query('UPDATE transactions SET status=$1, mpesa_receipt=$2, completed_at=NOW() WHERE id=$3', ['completed', s.mpesaReceipt || null, tx.id]);
    await query('UPDATE checkout_links SET status=$1 WHERE token=$2', ['completed', token]);
    return res.status(200).json({ status: 'completed', mpesa_receipt: s.mpesaReceipt });
  }
  if (status === 'failed' || status === 'cancelled') {
    await query('UPDATE transactions SET status=$1, result_desc=$2 WHERE id=$3', [status, s.resultDesc || '', tx.id]);
    await query('UPDATE checkout_links SET status=$1 WHERE token=$2', [status, token]);
  }
  res.status(200).json({ status, result_desc: s.resultDesc || null });
};

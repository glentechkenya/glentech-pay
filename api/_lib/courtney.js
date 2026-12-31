const BASE = process.env.COURTNEY_BASE_URL || 'https://courtneytech.xyz/api';

function headers() {
  return {
    'X-API-Key': process.env.COURTNEY_API_KEY,
    'X-API-Secret': process.env.COURTNEY_API_SECRET,
    'Content-Type': 'application/json',
  };
}

function accountId() {
  const n = Number(process.env.COURTNEY_ACCOUNT_ID);
  if (!Number.isInteger(n) || n <= 0) throw new Error('COURTNEY_ACCOUNT_ID must be numeric payment_account_id');
  return n;
}

async function stkPush({ phone, amount, reference, description }) {
  const body = { payment_account_id: accountId(), phone, amount: Number(amount) };
  if (reference) body.reference = String(reference).slice(0, 12);
  if (description) body.description = String(description).slice(0, 13);
  const res = await fetch(BASE + '/v2/stkpush', {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.message || 'stkPush failed');
  return data;
}

async function checkStatus(checkoutRequestId) {
  const res = await fetch(BASE + '/v2/status', {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ checkout_request_id: checkoutRequestId }),
  });
  return res.json();
}

module.exports = { stkPush, checkStatus };

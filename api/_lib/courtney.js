const BASE = process.env.COURTNEY_BASE_URL || 'https://pay.courtneytech.space';

async function stkPush({ phone, amount, reference, description }) {
  const body = { phone, amount: Number(amount) };
  if (reference) body.reference = String(reference).slice(0, 12);
  if (description) body.description = String(description).slice(0, 13);
  const res = await fetch(BASE + '/api/v2/b2c/stk', {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify(body),
  });
  const data = await res.json();
  if (!data.success) throw new Error(data.message || 'stkPush failed');
  return data;
}

async function checkStatus(checkoutRequestId) {
  const res = await fetch(BASE + '/api/v2/b2c/stk/status', {
    method: 'POST',
    headers: headers(),
    body: JSON.stringify({ checkout_request_id: checkoutRequestId }),
  });
  return res.json();
}

const { makeAdminToken } = require('../_lib/auth');

module.exports = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' });
  const { password } = req.body || {};
  if (!password) return res.status(400).json({ error: 'password required' });
  if (password !== process.env.ADMIN_PASSWORD) return res.status(401).json({ error: 'wrong password' });
  const token = makeAdminToken();
  res.setHeader('Set-Cookie', `gtp_admin=${token}; HttpOnly; Secure; SameSite=Lax; Path=/; Max-Age=604800`);
  res.status(200).json({ ok: true });
};

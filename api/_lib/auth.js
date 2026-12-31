const crypto = require('crypto');
const { one } = require('./db');

function hashApiKey(key) {
  return crypto.createHash('sha256').update(key + process.env.API_KEY_PEPPER).digest('hex');
}

function generateApiKey() {
  const raw = 'gtp_' + crypto.randomBytes(24).toString('hex');
  return { raw, prefix: raw.slice(0, 12), hash: hashApiKey(raw) };
}

async function requireApiKey(req) {
  const key = req.headers['x-api-key'];
  if (!key) throw new Error('X-API-Key header required');
  const row = await one('SELECT id FROM api_keys WHERE key_hash = $1 AND revoked_at IS NULL', [hashApiKey(key)]);
  if (!row) throw new Error('Invalid API key');
  return row.id;
}

function makeAdminToken() {
  return crypto.createHmac('sha256', process.env.SESSION_SECRET).update('admin').digest('hex');
}

function requireAdmin(req) {
  const cookie = req.headers.cookie || '';
  const match = cookie.match(/gtp_admin=([^;]+)/);
  if (!match) throw new Error('Not logged in');
  const expected = makeAdminToken();
  if (match[1].length !== expected.length) throw new Error('Invalid session');
  if (!crypto.timingSafeEqual(Buffer.from(match[1]), Buffer.from(expected))) {
    throw new Error('Invalid session');
  }
  return true;
}

function signWebhook(payload) {
  return crypto.createHmac('sha256', process.env.WEBHOOK_SECRET).update(payload).digest('hex');
}

module.exports = { hashApiKey, generateApiKey, requireApiKey, makeAdminToken, requireAdmin, signWebhook };

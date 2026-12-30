CREATE TABLE IF NOT EXISTS api_keys (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  key_prefix TEXT NOT NULL,
  key_hash TEXT NOT NULL UNIQUE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  revoked_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS transactions (
  id SERIAL PRIMARY KEY,
  reference TEXT UNIQUE NOT NULL,
  phone TEXT NOT NULL,
  amount_ksh INTEGER NOT NULL,
  checkout_request_id TEXT,
  mpesa_receipt TEXT,
  status TEXT DEFAULT 'pending',
  result_desc TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  completed_at TIMESTAMPTZ
);

CREATE TABLE IF NOT EXISTS checkout_links (
  id SERIAL PRIMARY KEY,
  token TEXT UNIQUE NOT NULL,
  order_ref TEXT NOT NULL,
  amount_ksh INTEGER NOT NULL,
  phone TEXT,
  status TEXT DEFAULT 'pending',
  expires_at TIMESTAMPTZ NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS webhook_deliveries (
  id SERIAL PRIMARY KEY,
  checkout_token TEXT NOT NULL,
  target_url TEXT NOT NULL,
  payload TEXT NOT NULL,
  attempts INTEGER DEFAULT 0,
  last_status INTEGER,
  last_error TEXT,
  delivered_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

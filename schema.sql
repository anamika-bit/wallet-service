CREATE TABLE users (
    id SERIAL PRIMARY KEY,
    name VARCHAR(100) NOT NULL
);

CREATE TABLE assets (
    id SERIAL PRIMARY KEY,
    name VARCHAR(50) UNIQUE NOT NULL
);

CREATE TABLE wallets (
    id SERIAL PRIMARY KEY,
    user_id INT REFERENCES users(id),
    asset_id INT REFERENCES assets(id),
    type VARCHAR(20) NOT NULL, -- USER or SYSTEM
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE ledger_entries (
    id SERIAL PRIMARY KEY,
    debit_wallet_id INT REFERENCES wallets(id),
    credit_wallet_id INT REFERENCES wallets(id),
    amount NUMERIC(18,2) NOT NULL CHECK (amount > 0),
    reference_type VARCHAR(50),
    reference_id VARCHAR(100),
    created_at TIMESTAMP DEFAULT NOW()
);

CREATE TABLE idempotency_keys (
    id SERIAL PRIMARY KEY,
    idempotency_key VARCHAR(255) UNIQUE NOT NULL,
    response JSONB,
    created_at TIMESTAMP DEFAULT NOW()
);
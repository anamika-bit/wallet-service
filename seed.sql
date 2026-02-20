INSERT INTO assets (name) VALUES
('Gold Coins'),
('Diamonds'),
('Loyalty Points');

INSERT INTO users (name) VALUES
('User A'),
('User B');

-- Treasury Wallet (id=1)
INSERT INTO wallets (user_id, asset_id, type)
VALUES (NULL, 1, 'SYSTEM');

-- User Wallets
INSERT INTO wallets (user_id, asset_id, type)
VALUES
(1, 1, 'USER'),
(2, 1, 'USER');

-- Initial balances via ledger
INSERT INTO ledger_entries
(debit_wallet_id, credit_wallet_id, amount, reference_type)
VALUES
(1, 2, 100, 'INITIAL'),
(1, 3, 100, 'INITIAL');
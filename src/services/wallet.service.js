const pool = require("../config/db");

class WalletService {

  static async getBalance(walletId) {
    const result = await pool.query(
      `
      SELECT
      COALESCE(SUM(CASE WHEN credit_wallet_id=$1 THEN amount END),0) -
      COALESCE(SUM(CASE WHEN debit_wallet_id=$1 THEN amount END),0)
      AS balance
      FROM ledger_entries
      `,
      [walletId]
    );
    return result.rows[0].balance;
  }

  static async transfer(fromWallet, toWallet, amount, referenceType, referenceId, idempotencyKey) {
    const client = await pool.connect();

    try {
      await client.query("BEGIN");

      // Deadlock avoidance: lock in sorted order
      const wallets = [fromWallet, toWallet].sort((a, b) => a - b);

      await client.query(
        `SELECT id FROM wallets WHERE id = ANY($1) FOR UPDATE`,
        [wallets]
      );

      // Check balance
      const balance = await this.getBalance(fromWallet);

      if (Number(balance) < amount) {
        throw new Error("Insufficient balance");
      }

      await client.query(
        `
        INSERT INTO ledger_entries
        (debit_wallet_id, credit_wallet_id, amount, reference_type, reference_id)
        VALUES ($1,$2,$3,$4,$5)
        `,
        [fromWallet, toWallet, amount, referenceType, referenceId]
      );

      const updatedBalance = Number(balance) - amount;

      if (idempotencyKey) {
        await client.query(
          `INSERT INTO idempotency_keys (idempotency_key, response)
           VALUES ($1,$2)`,
          [
            idempotencyKey,
            JSON.stringify({ success: true, balance: updatedBalance }),
          ]
        );
      }

      await client.query("COMMIT");

      return { success: true, balance: updatedBalance };

    } catch (err) {
      await client.query("ROLLBACK");
      throw err;
    } finally {
      client.release();
    }
  }
}

module.exports = WalletService;
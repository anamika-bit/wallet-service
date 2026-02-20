const pool = require("../config/db");

const idempotencyMiddleware = async (req, res, next) => {
  const key = req.headers["idempotency-key"];

  if (!key) return next();

  const existing = await pool.query(
    "SELECT response FROM idempotency_keys WHERE idempotency_key=$1",
    [key]
  );

  if (existing.rows.length > 0) {
    return res.json(existing.rows[0].response);
  }

  req.idempotencyKey = key;
  next();
};

module.exports = idempotencyMiddleware;
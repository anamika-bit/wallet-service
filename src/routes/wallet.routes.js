const express = require("express");
const WalletService = require("../services/wallet.service");
const idempotencyMiddleware = require("../middlewares/idempotency.middleware");

const router = express.Router();

router.get("/:walletId/balance", async (req, res) => {
  const balance = await WalletService.getBalance(req.params.walletId);
  res.json({ balance });
});

router.post("/topup", idempotencyMiddleware, async (req, res) => {
  const { walletId, amount } = req.body;

  const result = await WalletService.transfer(
    1,
    walletId,
    amount,
    "TOPUP",
    Date.now().toString(),
    req.idempotencyKey
  );

  res.json(result);
});

router.post("/bonus", idempotencyMiddleware, async (req, res) => {
  const { walletId, amount } = req.body;

  const result = await WalletService.transfer(
    1,
    walletId,
    amount,
    "BONUS",
    Date.now().toString(),
    req.idempotencyKey
  );

  res.json(result);
});

router.post("/spend", idempotencyMiddleware, async (req, res) => {
  const { walletId, amount } = req.body;

  const result = await WalletService.transfer(
    walletId,
    1,
    amount,
    "SPEND",
    Date.now().toString(),
    req.idempotencyKey
  );

  res.json(result);
});

module.exports = router;
const express = require("express");
const walletRoutes = require("./routes/wallet.routes");

const app = express();

app.use(express.json());
app.use("/wallet", walletRoutes);

module.exports = app;
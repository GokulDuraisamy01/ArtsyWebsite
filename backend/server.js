require("dotenv").config();

const express = require("express");
const path = require('path');
const cookieParser = require("cookie-parser");

require("./config/db");

const apiRouter = require("./routes/api-routes");

const app = express();

app.use(cookieParser());
app.use(express.json());

app.use("/api", apiRouter);

app.use(express.static(path.join(__dirname, 'public')));

app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

const PORT = process.env.PORT || 8080;
app.listen(PORT, () => {
  console.log("Server is running on port 3000");
});

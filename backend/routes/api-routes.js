const express = require("express");
const userRoutes = require("./user-routes");
const artsyRoutes = require("./artsy-routes");

const apiRouter = express.Router();

apiRouter.use(userRoutes);

apiRouter.use(artsyRoutes);

module.exports = apiRouter;

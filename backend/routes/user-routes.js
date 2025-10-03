const express = require("express");
const router = express.Router();

const userController = require("../controllers/user-controller");
const authenticated = require("../middlewares/authenticated");
const unauthenticated = require("../middlewares/unauthenticated");

router.post("/register", unauthenticated, userController.register);
router.post("/login", unauthenticated, userController.login);
router.post("/logout", authenticated, userController.logout);
router.get("/me", authenticated, userController.me);
router.delete("/me", authenticated, userController.deleteUser);

module.exports = router;
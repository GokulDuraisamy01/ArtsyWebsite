const express = require("express");
const router = express.Router();

const artsyController = require("../controllers/artsy-controller");
const authenticated = require("../middlewares/authenticated");

router.post("/auth", artsyController.artsyAuth);
router.get("/search/:query", artsyController.searchArtists);
router.get("/artists/:id", artsyController.fetchArtistData);
router.get("/artworks/:id", artsyController.fetchArtworkData);
router.get("/categories/:artworkId", artsyController.fetchCategories);
router.put("/favorites/:artistId", authenticated, artsyController.updateFavorites);


module.exports = router;
const mongoose = require("mongoose");

const favoriteSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    id: { type: String, required: true },
    name: { type: String },
    nationality: { type: String },
    birthday: { type: String },
    deathday: { type: String },
    img_src: { type: String },
    addedAt: { type: Date, default: Date.now }
});
  
const Favorite = mongoose.model("Favorite", favoriteSchema, "favorites");

module.exports = Favorite;
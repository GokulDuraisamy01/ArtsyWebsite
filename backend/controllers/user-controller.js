const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");
const User = require('../models/userModel');
const Favorite = require('../models/favoriteModel');
const getGravatarUrl = require("../services/gravatar-service");
const { getArtistData } = require("../controllers/artsy-controller");

const register = async (req, res) => {
  try {
    const { fullName, email, password } = req.body;

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User with this email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newUser = new User({
      full_name: fullName,
      email: email,
      password: hashedPassword,
    });
    await newUser.save();

    const token = jwt.sign({ userId: newUser._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 3600000,
      sameSite: "none",
      secure: true
    });

    res.status(201).send({
      message: "User registered Successfully",
      user: {
        fullName: fullName,
        userId: newUser.id,
        userImg: getGravatarUrl(newUser.email),
        favoriteArtists: []
      },
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ message: "Password or email is incorrect." });
    }

    const passMatch = await bcrypt.compare(password, user.password);
    if (!passMatch) {
      return res.status(400).json({ message: "Password or email is incorrect." });
    }

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res.cookie("token", token, {
      httpOnly: true,
      maxAge: 3600000,
      sameSite: "none",
      secure: true
    });

    const favorites = await Favorite.find({ userId: user.id }).select("id addedAt -_id");

    const favArtistWithDate = await Promise.all(favorites.map(async (favorite) => {
      const artistData = await getArtistData(favorite.id);
      
      if(artistData) {
        return { ...artistData, addedAt: favorite.addedAt};
      }
      return null;
    }));

    const filteredArtistDetails = favArtistWithDate.filter((artist) => artist !== null);
    const sortedArtistDetails = filteredArtistDetails.sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt));

    res.status(200).json({
      message: "Login Successful",
      user: { userId: user.id, fullName: user.full_name, userImg: getGravatarUrl(user.email), favoriteArtists: sortedArtistDetails },
    });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

const logout = async (req, res) => {
  res.clearCookie("token", {
    httpOnly: true,
    sameSite: "none",
    secure: true
  });
  res.status(200).json({ message: "Logged out successfully. " });
};

const deleteUser = async (req, res) => {
  try {
    const userId = req.userId;

    const user = await User.findByIdAndDelete(userId);

    if (!user) {
      return res.status(404).json({ message: "User not Found." });
    }

    await Favorite.deleteMany({ userId });

    res.clearCookie("token", {
      httpOnly: true,
      sameSite: "none",
      secure: true
    });

    res.status(200).json({ message: 'User account deleted successfully.' });
  } catch (error) {
    res.status(500).send({ error: error.message });
  }
};

const me = async (req, res) => {
  const user = await User.findById(req.userId);
  if (!user) {
    return res.status(404).json({ message: "User not found" });
  }

  const favorites = await Favorite.find({ userId: user.id }, { _id: 0, __v: 0, userId: 0 })

  const sortedArtistDetails = favorites.sort((a, b) => new Date(b.addedAt) - new Date(a.addedAt));

  res
    .status(200)
    .json({ isAuthorized: true, userId: user.id, fullName: user.full_name, email: user.email, userImg: getGravatarUrl(user.email), favoriteArtists: sortedArtistDetails });
};

module.exports = { register, login, logout, deleteUser, me };

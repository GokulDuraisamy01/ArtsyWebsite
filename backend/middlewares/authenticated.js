const jwt = require("jsonwebtoken");

const authenticated = (req, res, next) => {
    const token = req.cookies.token;

    if(!token) {
        return res.status(200).json({ isAuthorized: false, message: "Unauthorized" })
    }

    try {
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        req.userId = decoded.userId;
        next();
    } catch (error) {
        res.status(200).json({ isAuthorized: false, message: "Invalid token" });
    }
}

module.exports = authenticated;
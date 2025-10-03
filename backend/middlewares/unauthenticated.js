const unauthenticated = (req, res, next) => {
    const token = req.cookies.token;

    if(token) {
        return res.status(403).json({ message: "Already authenticated" });
    }

    next();
};

module.exports = unauthenticated;
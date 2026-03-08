const jwt = require('jsonwebtoken');

const secret = process.env.JWT_SECRET || "swiftmed_default_secret";
const expire = process.env.JWT_EXPIRE || "7d";

const generateToken = (userId, role) => {
  return jwt.sign(
    { id: userId, role },
    secret,
    { expiresIn: expire }
  );
};

const verifyToken = (token) => {
  return jwt.verify(token, secret);
};

module.exports = { generateToken, verifyToken };
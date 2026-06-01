const jwt = require('jsonwebtoken');

const JWT_EXPIRES_IN = '7d';

function getJwtSecret() {
  return process.env.JWT_SECRET || 'agrirent_dev_secret';
}

function generateToken(userId) {
  return jwt.sign({ id: userId }, getJwtSecret(), { expiresIn: JWT_EXPIRES_IN });
}

module.exports = { generateToken, getJwtSecret, JWT_EXPIRES_IN };

const jwt = require('jsonwebtoken');
const authConfig = require('../config/auth');

const generateTokens = (userId, role) => {
  const payload = { userId, role };
  const accessToken = jwt.sign(payload, authConfig.accessSecret, {
    expiresIn: authConfig.accessExpiration
  });
  
  const refreshToken = jwt.sign(payload, authConfig.refreshSecret, {
    expiresIn: authConfig.refreshExpiration
  });

  return { accessToken, refreshToken };
};

module.exports = { generateTokens };

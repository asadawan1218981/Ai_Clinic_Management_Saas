const logger = require('../utils/logger');

const getAuthConfig = () => {
  const {
    JWT_ACCESS_SECRET,
    JWT_REFRESH_SECRET,
    JWT_ACCESS_EXPIRATION,
    JWT_REFRESH_EXPIRATION
  } = process.env;

  if (!JWT_ACCESS_SECRET || !JWT_REFRESH_SECRET) {
    logger.error('CRITICAL ERROR: Missing JWT_ACCESS_SECRET or JWT_REFRESH_SECRET environment variables. Server cannot start securely.');
    process.exit(1);
  }

  return {
    accessSecret: JWT_ACCESS_SECRET,
    refreshSecret: JWT_REFRESH_SECRET,
    accessExpiration: JWT_ACCESS_EXPIRATION || '15m',
    refreshExpiration: JWT_REFRESH_EXPIRATION || '7d'
  };
};

// Validate immediately on module load
const authConfig = getAuthConfig();

module.exports = authConfig;

const crypto = require('crypto');

const algorithm = 'aes-256-cbc';
// Fallback key if env var is missing, should only be used in dev
const key = process.env.ENCRYPTION_KEY || crypto.randomBytes(32).toString('hex');
const keyBuffer = Buffer.from(key, 'hex');

/**
 * Encrypts a string (e.g. PHI)
 * @param {string} text 
 * @returns {string} iv:encryptedData
 */
const encryptPHI = (text) => {
  if (!text) return text;
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv(algorithm, keyBuffer, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return `${iv.toString('hex')}:${encrypted}`;
};

/**
 * Decrypts an encrypted string
 * @param {string} encryptedText 
 * @returns {string}
 */
const decryptPHI = (encryptedText) => {
  if (!encryptedText || !encryptedText.includes(':')) return encryptedText;
  const parts = encryptedText.split(':');
  const iv = Buffer.from(parts.shift(), 'hex');
  const encryptedData = parts.join(':');
  const decipher = crypto.createDecipheriv(algorithm, keyBuffer, iv);
  let decrypted = decipher.update(encryptedData, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
};

module.exports = {
  encryptPHI,
  decryptPHI
};

const crypto = require('crypto')

/**
 * Generate HTTP Signature Token for Cybersource
 * @param {string} method - HTTP method (e.g., GET, POST)
 * @param {string} targetPath - API endpoint path
 * @param {string} host - API host (e.g., apitest.cybersource.com)
 * @param {string} secretKey - Your shared secret key
 * @param {string} keyId - Your API Key ID
 * @returns {string} - Authorization header value
 */
function generateToken(method, targetPath, host, secretKey, keyId) {
  const date = new Date().toUTCString() // RFC 7231 date format
  const stringToSign = `${method} ${targetPath} HTTP/1.1\nhost: ${host}\ndate: ${date}`

  // Generate HMAC-SHA256 signature
  const signature = crypto
    .createHmac('sha256', secretKey)
    .update(stringToSign)
    .digest('base64')

  // Construct the Authorization header
  return `Signature keyid="${keyId}", algorithm="HmacSHA256", headers="host date", signature="${signature}"`
}

// Example usage
const method = 'GET'
const targetPath = '/tss/v2/transactions/7369220967986599303006'
const host = 'apitest.cybersource.com'
const secretKey =
  'Rhr/eLpHg/8x5bTNlYcLXUJ0sZxmk+2p2h80s9cVfo8='
const keyId = '590996d2-9c09-47a2-96da-966d76863881'

const token = generateToken(method, targetPath, host, secretKey, keyId)
console.log('Authorization:', token)

const CustomerAuth = require('../models/customerAuth')
const Customer = require('../models/customer')
const crypto = require('crypto')

async function generateCustomerToken(customerId) {
  const token = crypto.randomBytes(32).toString('hex')
  
  // Remove existing auth for this customer
  await CustomerAuth.deleteOne({ customerId })
  
  // Create new auth
  const auth = new CustomerAuth({
    customerId,
    token
  })
  
  await auth.save()
  return { customerId, token }
}

async function validateCustomerAuth(customerId, token) {
  const auth = await CustomerAuth.findOne({
    customerId,
    token,
    isActive: true
  }).populate('customerId')
  
  return auth
}

async function revokeCustomerToken(customerId) {
  await CustomerAuth.deleteOne({ customerId })
}

module.exports = {
  generateCustomerToken,
  validateCustomerAuth,
  revokeCustomerToken
}
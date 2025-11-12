const CustomerAuth = require('../models/customerAuth')
const Customer = require('../models/customer')

async function authenticateCustomer(req, res, next) {
  try {
    // Express.js converts headers to lowercase
    const customerId = req.headers.customerid || req.headers['customer-id']
    const token = req.headers.token

    // Debug logging
    console.log('Auth headers received:', { customerId, token: token ? 'exists' : 'missing' })
    console.log('All headers:', req.headers)

    if (!customerId || !token) {
      console.log('Missing credentials - customerId:', customerId, 'token:', token ? 'exists' : 'missing')
      return res.status(401).json({ error: 'Missing customer ID or token' })
    }

    const auth = await CustomerAuth.findOne({ 
      customerId, 
      token, 
      isActive: true 
    }).populate('customerId')

    if (!auth) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    // Update last used timestamp
    auth.lastUsed = new Date()
    await auth.save()

    req.customer = auth.customerId
    req.customerAuth = auth
    next()
  } catch (err) {
    console.error('Customer auth error:', err)
    res.status(500).json({ error: 'Authentication failed' })
  }
}

module.exports = { authenticateCustomer }
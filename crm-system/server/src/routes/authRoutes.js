const express = require('express')
const router = express.Router()
const customerAuthService = require('../services/customerAuthService')

// POST /api/auth/customer-login
router.post('/customer-login', async (req, res) => {
  try {
    const { customerId, token } = req.body

    if (!customerId || !token) {
      return res.status(400).json({ error: 'Customer ID and token are required' })
    }

    const auth = await customerAuthService.validateCustomerAuth(customerId, token)
    
    if (!auth) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    res.json({ 
      data: { 
        customer: auth.customerId,
        message: 'Login successful' 
      } 
    })
  } catch (err) {
    console.error('Customer login error:', err)
    res.status(500).json({ error: 'Login failed' })
  }
})

// POST /api/auth/generate-customer-token (admin only)
router.post('/generate-customer-token', async (req, res) => {
  try {
    const { customerId } = req.body

    if (!customerId) {
      return res.status(400).json({ error: 'Customer ID is required' })
    }

    const credentials = await customerAuthService.generateCustomerToken(customerId)
    res.json({ data: credentials })
  } catch (err) {
    console.error('Generate token error:', err)
    res.status(500).json({ error: 'Failed to generate token' })
  }
})

module.exports = router
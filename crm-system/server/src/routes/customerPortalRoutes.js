const express = require('express')
const router = express.Router()
const { authenticateCustomer } = require('../middleware/customerAuth')
const Ticket = require('../models/ticket')

// POST /api/customer-portal/tickets - Create ticket (with credentials in body)
router.post('/tickets', async (req, res) => {
  try {
    const { subject, description, priority = 'low', customerId, token } = req.body
    
    if (!subject || !description) {
      return res.status(400).json({ error: 'Subject and description are required' })
    }

    if (!customerId || !token) {
      return res.status(401).json({ error: 'Missing customer ID or token' })
    }

    // Validate customer authentication
    const CustomerAuth = require('../models/customerAuth')
    const Customer = require('../models/customer')
    
    const auth = await CustomerAuth.findOne({ 
      customerId, 
      token, 
      isActive: true 
    })

    if (!auth) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const customer = await Customer.findById(customerId)
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' })
    }

    const ticket = new Ticket({
      name: customer.name,
      email: customer.email,
      subject,
      description,
      priority,
      status: 'new',
      customerId: customer._id,
      isCustomerCreated: true
    })

    await ticket.save()
    
    // Update last used timestamp
    auth.lastUsed = new Date()
    await auth.save()
    
    res.status(201).json({ data: ticket })
  } catch (err) {
    console.error('Create customer ticket error:', err)
    res.status(500).json({ error: 'Failed to create ticket' })
  }
})

// POST /api/customer-portal/tickets/list - Get customer's tickets
router.post('/tickets/list', async (req, res) => {
  try {
    const { customerId, token } = req.body
    
    if (!customerId || !token) {
      return res.status(401).json({ error: 'Missing customer ID or token' })
    }

    // Validate customer authentication
    const CustomerAuth = require('../models/customerAuth')
    
    const auth = await CustomerAuth.findOne({ 
      customerId, 
      token, 
      isActive: true 
    })

    if (!auth) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const tickets = await Ticket.find({ 
      customerId: customerId 
    }).sort({ createdAt: -1 })

    // Update last used timestamp
    auth.lastUsed = new Date()
    await auth.save()

    res.json({ data: tickets })
  } catch (err) {
    console.error('Get customer tickets error:', err)
    res.status(500).json({ error: 'Failed to fetch tickets' })
  }
})

// POST /api/customer-portal/profile - Get customer profile
router.post('/profile', async (req, res) => {
  try {
    const { customerId, token } = req.body
    
    if (!customerId || !token) {
      return res.status(401).json({ error: 'Missing customer ID or token' })
    }

    // Validate customer authentication
    const CustomerAuth = require('../models/customerAuth')
    const Customer = require('../models/customer')
    
    const auth = await CustomerAuth.findOne({ 
      customerId, 
      token, 
      isActive: true 
    })

    if (!auth) {
      return res.status(401).json({ error: 'Invalid credentials' })
    }

    const customer = await Customer.findById(customerId)
    if (!customer) {
      return res.status(404).json({ error: 'Customer not found' })
    }

    // Update last used timestamp
    auth.lastUsed = new Date()
    await auth.save()
    res.json({ data: customer })
  } catch (err) {
    console.error('Get customer profile error:', err)
    res.status(500).json({ error: 'Failed to fetch profile' })
  }
})

module.exports = router
import api from './api'

// Customer authentication
export async function customerLogin(customerId, token) {
  const res = await api.post('/auth/customer-login', { customerId, token })
  return res.data
}

// Customer ticket operations
export async function createCustomerTicket(subject, description, priority = 'low', customerId, token) {
  const res = await api.post('/customer-portal/tickets', 
    { subject, description, priority, customerId, token }
  )
  return res.data
}

export async function getCustomerTickets(customerId, token) {
  const res = await api.post('/customer-portal/tickets/list', {
    customerId, token
  })
  return res.data
}

export async function getCustomerProfile(customerId, token) {
  const res = await api.post('/customer-portal/profile', {
    customerId, token
  })
  return res.data
}

export default {
  customerLogin,
  createCustomerTicket,
  getCustomerTickets,
  getCustomerProfile
}
"use client"

import React, { useState, useEffect } from 'react'
import { useTheme } from '../theme/ThemeContext'
import api from '../services/api'

export default function CustomerTicketPortal({ customer, onLogout }) {
  const { theme } = useTheme()
  const [tickets, setTickets] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [formError, setFormError] = useState('')
  const [showForm, setShowForm] = useState(false)
  
  const [form, setForm] = useState({
    subject: '',
    description: '',
    priority: 'low'
  })

  const loadTickets = async () => {
    setLoading(true)
    
    try {
      // Load tickets created by this customer
      const response = await api.get(`/tickets?email=${encodeURIComponent(customer.email)}`)
      const allTickets = response.data.data || []
      
      // Filter tickets created by this customer
      const customerTickets = allTickets.filter(ticket => 
        ticket.email === customer.email || ticket.customerId === customer._id
      )
      
      setTickets(customerTickets)
    } catch (err) {
      console.error('Load tickets error:', err)
      setError('Failed to load tickets')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadTickets()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setForm(prev => ({ ...prev, [name]: value }))
    setFormError('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    if (!form.subject.trim() || !form.description.trim()) {
      setFormError('Subject and description are required')
      return
    }

    try {
      // Create ticket using admin tickets API
      const ticketData = {
        name: customer.name,
        email: customer.email,
        subject: form.subject,
        description: form.description,
        priority: form.priority,
        customerId: customer._id,
        isCustomerCreated: true
      }
      
      const response = await api.post('/tickets', ticketData)
      const createdTicket = response.data.data || response.data
      
      setTickets(prev => [createdTicket, ...prev])
      setForm({ subject: '', description: '', priority: 'low' })
      setShowForm(false)
      setFormError('')
    } catch (err) {
      console.error('Create ticket error:', err)
      setFormError('Failed to create ticket')
    }
  }

  const inputStyle = {
    padding: theme.spacing.md,
    borderRadius: theme.radii.medium,
    border: `1px solid ${theme.colors.border}`,
    background: theme.colors.surface,
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text,
    width: '100%'
  }

  const button = {
    padding: `${theme.spacing.sm}px ${theme.spacing.lg}px`,
    borderRadius: theme.radii.medium,
    border: 'none',
    cursor: 'pointer',
    fontWeight: 700,
    background: theme.button.background,
    color: theme.button.color,
    transition: '0.2s'
  }

  const card = {
    padding: theme.spacing.lg,
    borderRadius: theme.radii.large,
    background: theme.glassCard?.background || theme.colors.surface,
    backdropFilter: theme.glassCard?.backdropFilter || 'none',
    border: theme.glassCard?.border || `1px solid ${theme.colors.border}`,
    boxShadow: theme.shadows.card,
    marginBottom: theme.spacing.md
  }

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high': return theme.colors.danger || '#ef4444'
      case 'medium': return theme.colors.warning || '#f59e0b'
      default: return theme.colors.success || '#10b981'
    }
  }

  const getStatusColor = (status) => {
    switch (status) {
      case 'resolved': return theme.colors.success || '#10b981'
      case 'in-progress': return theme.colors.warning || '#f59e0b'
      case 'escalated': return theme.colors.danger || '#ef4444'
      default: return theme.colors.subtleText
    }
  }

  const formatDate = (date) => {
    if (!date) return ''
    try {
      return new Date(date).toLocaleString()
    } catch (e) {
      return ''
    }
  }

  return (
    <div style={{ 
      padding: theme.spacing.lg,
      minHeight: '100vh',
      background: theme.colors.surface,
      color: theme.colors.text
    }}>
      {/* Header */}
      <div style={{ 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center',
        marginBottom: theme.spacing.lg
      }}>
        <div>
          <h1 style={{ 
            margin: 0,
            fontSize: theme.typography.fontSizes.xl,
            color: theme.colors.primary
          }}>
            Support Tickets
          </h1>
          <p style={{ 
            margin: 0,
            marginTop: theme.spacing.xs,
            color: theme.colors.subtleText
          }}>
            Welcome, {customer.name}
          </p>
        </div>
        
        <div style={{ display: 'flex', gap: theme.spacing.sm }}>
          <button
            onClick={() => setShowForm(!showForm)}
            style={{ 
              ...button,
              background: theme.colors.primary
            }}
          >
            {showForm ? 'Cancel' : 'New Ticket'}
          </button>
          
          <button
            onClick={onLogout}
            style={{ 
              ...button,
              background: theme.colors.subtleText,
              color: theme.colors.surface
            }}
          >
            Logout
          </button>
        </div>
      </div>

      {/* New Ticket Form */}
      {showForm && (
        <div style={card}>
          <h3 style={{ 
            marginTop: 0,
            marginBottom: theme.spacing.md,
            color: theme.colors.primary
          }}>
            Create New Ticket
          </h3>
          
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.md }}>
            <input
              type="text"
              name="subject"
              placeholder="Ticket Subject"
              value={form.subject}
              onChange={handleChange}
              style={inputStyle}
            />
            
            <div style={{ display: 'flex', gap: theme.spacing.md, alignItems: 'center' }}>
              <span style={{ color: theme.colors.subtleText, minWidth: 60 }}>Priority:</span>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input type="radio" name="priority" value="low" checked={form.priority === 'low'} onChange={handleChange} />
                Low
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input type="radio" name="priority" value="medium" checked={form.priority === 'medium'} onChange={handleChange} />
                Medium
              </label>
              <label style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                <input type="radio" name="priority" value="high" checked={form.priority === 'high'} onChange={handleChange} />
                High
              </label>
            </div>
            
            <textarea
              name="description"
              placeholder="Describe your issue in detail..."
              value={form.description}
              onChange={handleChange}
              style={{ 
                ...inputStyle,
                minHeight: 120,
                resize: 'vertical'
              }}
            />

            {formError && (
              <div style={{ 
                color: theme.colors.danger,
                fontSize: theme.typography.fontSizes.sm
              }}>
                {formError}
              </div>
            )}

            <div style={{ display: 'flex', gap: theme.spacing.sm }}>
              <button type="submit" style={button}>
                Create Ticket
              </button>
              <button
                type="button"
                onClick={() => {
                  setShowForm(false)
                  setForm({ subject: '', description: '', priority: 'low' })
                }}
                style={{ 
                  ...button,
                  background: theme.colors.subtleText,
                  color: theme.colors.surface
                }}
              >
                Cancel
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Tickets List */}
      {loading && (
        <div style={{ textAlign: 'center', padding: theme.spacing.xl }}>
          Loading tickets...
        </div>
      )}

      {error && (
        <div style={{ 
          color: theme.colors.danger,
          textAlign: 'center',
          padding: theme.spacing.lg
        }}>
          {error}
        </div>
      )}

      {!loading && !error && (
        <div>
          {tickets.length === 0 ? (
            <div style={{ 
              textAlign: 'center',
              padding: theme.spacing.xl,
              color: theme.colors.subtleText
            }}>
              No tickets yet. Create your first support ticket above.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.md }}>
              {tickets.map((ticket) => (
                <div key={ticket._id} style={card}>
                  <div style={{ 
                    display: 'flex', 
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: theme.spacing.sm
                  }}>
                    <div style={{ flex: 1 }}>
                      <h3 style={{ 
                        margin: 0,
                        marginBottom: theme.spacing.xs,
                        fontSize: theme.typography.fontSizes.lg,
                        color: theme.colors.text
                      }}>
                        {ticket.subject}
                      </h3>
                      
                      <div style={{ 
                        display: 'flex',
                        gap: theme.spacing.md,
                        fontSize: theme.typography.fontSizes.sm,
                        color: theme.colors.subtleText
                      }}>
                        <span style={{ 
                          color: getPriorityColor(ticket.priority),
                          fontWeight: 600
                        }}>
                          {ticket.priority.toUpperCase()} PRIORITY
                        </span>
                        
                        <span style={{ 
                          color: getStatusColor(ticket.status),
                          fontWeight: 600
                        }}>
                          {ticket.status.toUpperCase().replace('-', ' ')}
                        </span>
                      </div>
                    </div>
                    
                    <div style={{ 
                      fontSize: theme.typography.fontSizes.xs,
                      color: theme.colors.subtleText,
                      textAlign: 'right'
                    }}>
                      <div>ID: {ticket._id.slice(-8)}</div>
                      <div>{formatDate(ticket.createdAt)}</div>
                    </div>
                  </div>
                  
                  <div style={{ 
                    fontSize: theme.typography.fontSizes.md,
                    lineHeight: 1.5,
                    color: theme.colors.text
                  }}>
                    {ticket.description}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  )
}
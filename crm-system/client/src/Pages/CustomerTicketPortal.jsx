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

  // Add keyframe animations
  useEffect(() => {
    const style = document.createElement('style')
    style.textContent = `
      @keyframes slideUp {
        from {
          opacity: 0;
          transform: translateY(20px);
        }
        to {
          opacity: 1;
          transform: translateY(0);
        }
      }
      @keyframes slideDown {
        from {
          opacity: 0;
          max-height: 0;
        }
        to {
          opacity: 1;
          max-height: 1000px;
        }
      }
      @keyframes fadeIn {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
    `
    document.head.appendChild(style)
  }, [])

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
    padding: `${theme.spacing.md}px ${theme.spacing.lg}px`,
    borderRadius: theme.radii.medium,
    border: `2px solid ${theme.colors.border}`,
    background: theme.colors.surface,
    fontSize: theme.typography.fontSizes.md,
    color: theme.colors.text,
    width: '100%',
    fontFamily: theme.typography.fontFamily,
    transition: 'all 0.3s ease',
    boxSizing: 'border-box'
  }

  const button = {
    padding: `${theme.spacing.lg}px ${theme.spacing.xl}px`,
    borderRadius: theme.radii.medium,
    border: 'none',
    cursor: 'pointer',
    fontWeight: 700,
    background: theme.colors.primary,
    color: theme.colors.surface,
    fontSize: theme.typography.fontSizes.md,
    transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
    fontFamily: theme.typography.fontFamily,
    letterSpacing: '0.5px'
  }

  const card = {
    padding: theme.spacing.xl * 1.5,
    borderRadius: theme.radii.large,
    background: theme.glassCard?.background || theme.colors.surface,
    backdropFilter: theme.glassCard?.backdropFilter || 'none',
    border: theme.glassCard?.border || `1px solid ${theme.colors.border}`,
    boxShadow: theme.shadows.card,
    marginBottom: theme.spacing.xl,
    transition: 'all 0.3s ease'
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
      padding: theme.spacing.xl * 1.5,
      minHeight: '100vh',
      background: theme.colors.surface,
      color: theme.colors.text,
      position: 'relative',
      fontFamily: theme.typography.fontFamily
    }}>
      {/* Decorative background */}
      <div style={{
        position: 'fixed',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        opacity: 0.02,
        pointerEvents: 'none',
        background: `radial-gradient(circle at 50% 50%, ${theme.colors.primary}, transparent 70%)`,
        zIndex: 0
      }} />

      <div style={{ position: 'relative', zIndex: 1, maxWidth: 1200, margin: '0 auto' }}>
        {/* Header */}
        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          alignItems: 'flex-start',
          marginBottom: theme.spacing.xl * 2,
          animation: 'slideUp 0.6s ease-out'
        }}>
          <div>
            <h1 style={{ 
              margin: 0,
              marginBottom: theme.spacing.sm,
              fontSize: 'clamp(1.75rem, 5vw, 2.5rem)',
              color: theme.colors.primary,
              fontWeight: 700,
              letterSpacing: '-0.02em'
            }}>
              Support Tickets
            </h1>
            <p style={{ 
              margin: 0,
              color: theme.colors.subtleText,
              fontSize: theme.typography.fontSizes.md,
              letterSpacing: '0.3px'
            }}>
              Welcome back, <strong style={{ color: theme.colors.primary }}>{customer.name}</strong>
            </p>
          </div>
          
          <div style={{ display: 'flex', gap: theme.spacing.lg, flexWrap: 'wrap', justifyContent: 'flex-end' }}>
            <button
              onClick={() => setShowForm(!showForm)}
              style={{ 
                ...button,
                background: theme.colors.primary,
                animation: 'slideUp 0.6s ease-out 0.1s both'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-3px)'
                e.target.style.boxShadow = `0 12px 32px ${theme.colors.primary}30`
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)'
                e.target.style.boxShadow = 'none'
              }}
            >
              {showForm ? '✕ Cancel' : '+ New Ticket'}
            </button>
            
            <button
              onClick={onLogout}
              style={{ 
                ...button,
                background: theme.colors.subtleText,
                color: theme.colors.surface,
                animation: 'slideUp 0.6s ease-out 0.2s both'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-3px)'
                e.target.style.boxShadow = `0 12px 32px rgba(0,0,0,0.2)`
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)'
                e.target.style.boxShadow = 'none'
              }}
            >
              Logout
            </button>
          </div>
        </div>

        {/* New Ticket Form */}
        {showForm && (
          <div style={{...card, animation: 'slideDown 0.4s ease-out', marginTop: theme.spacing.xl }}>
            <h3 style={{ 
              marginTop: 0,
              marginBottom: theme.spacing.xl,
              color: theme.colors.primary,
              fontSize: theme.typography.fontSizes.lg,
              fontWeight: 700
            }}>
              Create New Support Ticket
            </h3>
            
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.lg }}>
              <div>
                <label style={{ 
                  display: 'block',
                  marginBottom: theme.spacing.sm,
                  color: theme.colors.text,
                  fontSize: theme.typography.fontSizes.sm,
                  fontWeight: 600,
                  letterSpacing: '0.3px'
                }}>
                  Subject
                </label>
                <input
                  type="text"
                  name="subject"
                  placeholder="Brief description of your issue"
                  value={form.subject}
                  onChange={handleChange}
                  style={inputStyle}
                  onFocus={(e) => {
                    e.target.style.borderColor = theme.colors.primary
                    e.target.style.boxShadow = `0 0 0 3px ${theme.colors.primary}15`
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = theme.colors.border
                    e.target.style.boxShadow = 'none'
                  }}
                />
              </div>
              
              <div>
                <label style={{ 
                  display: 'block',
                  marginBottom: theme.spacing.sm,
                  color: theme.colors.text,
                  fontSize: theme.typography.fontSizes.sm,
                  fontWeight: 600,
                  letterSpacing: '0.3px'
                }}>
                  Priority Level
                </label>
                <div style={{ display: 'flex', gap: theme.spacing.lg }}>
                  {['low', 'medium', 'high'].map(priority => (
                    <label key={priority} style={{ 
                      display: 'flex', 
                      alignItems: 'center', 
                      gap: theme.spacing.md,
                      cursor: 'pointer',
                      padding: `${theme.spacing.sm}px ${theme.spacing.md}px`,
                      borderRadius: theme.radii.small,
                      border: `2px solid ${form.priority === priority ? theme.colors.primary : theme.colors.border}`,
                      background: form.priority === priority ? `${theme.colors.primary}10` : 'transparent',
                      transition: 'all 0.2s ease'
                    }}>
                      <input 
                        type="radio" 
                        name="priority" 
                        value={priority} 
                        checked={form.priority === priority} 
                        onChange={handleChange}
                        style={{ cursor: 'pointer' }}
                      />
                      <span style={{ 
                        fontWeight: 600,
                        color: form.priority === priority ? theme.colors.primary : theme.colors.text,
                        textTransform: 'capitalize'
                      }}>
                        {priority}
                      </span>
                    </label>
                  ))}
                </div>
              </div>
              
              <div>
                <label style={{ 
                  display: 'block',
                  marginBottom: theme.spacing.sm,
                  color: theme.colors.text,
                  fontSize: theme.typography.fontSizes.sm,
                  fontWeight: 600,
                  letterSpacing: '0.3px'
                }}>
                  Description
                </label>
                <textarea
                  name="description"
                  placeholder="Describe your issue in detail... (Include any relevant information or error messages)"
                  value={form.description}
                  onChange={handleChange}
                  style={{ 
                    ...inputStyle,
                    minHeight: 140,
                    resize: 'vertical',
                    fontFamily: theme.typography.fontFamily
                  }}
                  onFocus={(e) => {
                    e.target.style.borderColor = theme.colors.primary
                    e.target.style.boxShadow = `0 0 0 3px ${theme.colors.primary}15`
                  }}
                  onBlur={(e) => {
                    e.target.style.borderColor = theme.colors.border
                    e.target.style.boxShadow = 'none'
                  }}
                />
              </div>

              {formError && (
                <div style={{ 
                  color: theme.colors.danger,
                  fontSize: theme.typography.fontSizes.sm,
                  padding: `${theme.spacing.md}px ${theme.spacing.lg}px`,
                  background: `${theme.colors.danger}15`,
                  borderRadius: theme.radii.medium,
                  border: `1px solid ${theme.colors.danger}30`,
                  animation: 'slideUp 0.3s ease-out'
                }}>
                  {formError}
                </div>
              )}

              <div style={{ display: 'flex', gap: theme.spacing.lg }}>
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
          <div style={{ textAlign: 'center', padding: theme.spacing.xl * 2, animation: 'fadeIn 0.6s ease-out' }}>
            <p style={{ color: theme.colors.subtleText, fontSize: theme.typography.fontSizes.lg }}>Loading your tickets...</p>
          </div>
        )}

        {error && (
          <div style={{ 
            color: theme.colors.danger,
            textAlign: 'center',
            padding: theme.spacing.xl,
            background: `${theme.colors.danger}15`,
            borderRadius: theme.radii.large,
            border: `1px solid ${theme.colors.danger}30`,
            animation: 'slideUp 0.3s ease-out'
          }}>
            {error}
          </div>
        )}

        {!loading && !error && (
          <div>
            {tickets.length === 0 ? (
              <div style={{ 
                textAlign: 'center',
                padding: theme.spacing.xl * 2,
                color: theme.colors.subtleText,
                animation: 'fadeIn 0.6s ease-out'
              }}>
                <p style={{ fontSize: theme.typography.fontSizes.lg, margin: 0 }}>No support tickets yet</p>
                <p style={{ fontSize: theme.typography.fontSizes.md, margin: `${theme.spacing.lg}px 0 0 0` }}>Create your first support ticket to get started</p>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.xl }}>
                {tickets.map((ticket, index) => (
                  <div key={ticket._id} style={{...card, animation: `slideUp 0.6s ease-out ${index * 0.1}s both`}}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.transform = 'translateY(-2px)'
                      e.currentTarget.style.boxShadow = theme.shadows.float || '0 10px 40px rgba(0,0,0,0.12)'
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.transform = 'translateY(0)'
                      e.currentTarget.style.boxShadow = theme.shadows.card
                    }}
                  >
                    <div style={{ 
                      display: 'flex', 
                      justifyContent: 'space-between',
                      alignItems: 'flex-start',
                      marginBottom: theme.spacing.lg,
                      gap: theme.spacing.lg
                    }}>
                      <div style={{ flex: 1 }}>
                        <h3 style={{ 
                          margin: 0,
                          marginBottom: theme.spacing.sm,
                          fontSize: theme.typography.fontSizes.lg,
                          color: theme.colors.text,
                          fontWeight: 700
                        }}>
                          {ticket.subject}
                        </h3>
                        
                        <div style={{ 
                          display: 'flex',
                          gap: theme.spacing.lg,
                          fontSize: theme.typography.fontSizes.sm,
                          flexWrap: 'wrap'
                        }}>
                          <span style={{ 
                            color: getPriorityColor(ticket.priority),
                            fontWeight: 700,
                            padding: `${theme.spacing.xs}px ${theme.spacing.md}px`,
                            background: `${getPriorityColor(ticket.priority)}20`,
                            borderRadius: theme.radii.small,
                            letterSpacing: '0.5px'
                          }}>
                            {ticket.priority.toUpperCase()} PRIORITY
                          </span>
                          
                          <span style={{ 
                            color: getStatusColor(ticket.status),
                            fontWeight: 700,
                            padding: `${theme.spacing.xs}px ${theme.spacing.md}px`,
                            background: `${getStatusColor(ticket.status)}20`,
                            borderRadius: theme.radii.small,
                            letterSpacing: '0.5px'
                          }}>
                            {ticket.status.toUpperCase().replace('-', ' ')}
                          </span>
                        </div>
                      </div>
                      
                      <div style={{ 
                        fontSize: theme.typography.fontSizes.xs,
                        color: theme.colors.subtleText,
                        textAlign: 'right',
                        minWidth: 150
                      }}>
                        <div style={{ fontWeight: 600, marginBottom: theme.spacing.xs }}>ID: {ticket._id.slice(-8)}</div>
                        <div>{formatDate(ticket.createdAt)}</div>
                      </div>
                    </div>
                    
                    <div style={{ 
                      fontSize: theme.typography.fontSizes.md,
                      lineHeight: 1.6,
                      color: theme.colors.subtleText,
                      padding: `${theme.spacing.lg}px 0`,
                      borderTop: `1px solid ${theme.colors.border}`,
                      paddingTop: theme.spacing.lg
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
    </div>
  )
}
"use client"

import React, { useState } from 'react'
import { useTheme } from '../theme/ThemeContext'
import { customerLogin } from '../services/customerPortal'
import CustomerTicketPortal from './CustomerTicketPortal'

export default function CustomerLogin() {
  const { theme } = useTheme()
  const [credentials, setCredentials] = useState({ customerId: '', token: '' })
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [customer, setCustomer] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setCredentials(prev => ({ ...prev, [name]: value }))
    setError('')
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    
    if (!credentials.customerId.trim() || !credentials.token.trim()) {
      setError('Please enter both Customer ID and Token')
      return
    }

    setLoading(true)
    try {
      const result = await customerLogin(credentials.customerId, credentials.token)
      setCustomer(result.data.customer)
      setIsAuthenticated(true)
      setError('')
    } catch (err) {
      console.error('Login error:', err)
      setError(err.response?.data?.error || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    setCustomer(null)
    setCredentials({ customerId: '', token: '' })
    setError('')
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
    padding: `${theme.spacing.md}px ${theme.spacing.lg}px`,
    borderRadius: theme.radii.medium,
    border: 'none',
    cursor: 'pointer',
    fontWeight: 700,
    background: theme.button.background,
    color: theme.button.color,
    fontSize: theme.typography.fontSizes.md,
    transition: '0.2s'
  }

  const card = {
    padding: theme.spacing.xl,
    borderRadius: theme.radii.large,
    background: theme.glassCard?.background || theme.colors.surface,
    backdropFilter: theme.glassCard?.backdropFilter || 'none',
    border: theme.glassCard?.border || `1px solid ${theme.colors.border}`,
    boxShadow: theme.shadows.card,
    maxWidth: 400,
    margin: '0 auto'
  }

  if (isAuthenticated && customer) {
    return (
      <CustomerTicketPortal 
        customer={customer}
        credentials={credentials}
        onLogout={handleLogout}
      />
    )
  }

  return (
    <div style={{ 
      padding: theme.spacing.xl, 
      minHeight: '100vh',
      background: theme.colors.surface,
      color: theme.colors.text,
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center'
    }}>
      <div style={card}>
        <h1 style={{ 
          textAlign: 'center', 
          marginBottom: theme.spacing.xl,
          fontSize: theme.typography.fontSizes.xl,
          color: theme.colors.primary
        }}>
          Customer Portal
        </h1>
        
        <p style={{ 
          textAlign: 'center', 
          marginBottom: theme.spacing.lg,
          color: theme.colors.subtleText
        }}>
          Enter your Customer ID and Token to access your support tickets
        </p>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.md }}>
          <input
            type="text"
            name="customerId"
            placeholder="Customer ID"
            value={credentials.customerId}
            onChange={handleChange}
            style={inputStyle}
            disabled={loading}
          />
          
          <input
            type="text"
            name="token"
            placeholder="Access Token"
            value={credentials.token}
            onChange={handleChange}
            style={inputStyle}
            disabled={loading}
          />

          {error && (
            <div style={{ 
              color: theme.colors.danger, 
              fontSize: theme.typography.fontSizes.sm,
              textAlign: 'center',
              marginTop: theme.spacing.sm
            }}>
              {error}
            </div>
          )}

          <button 
            type="submit" 
            style={{ 
              ...button, 
              marginTop: theme.spacing.md,
              opacity: loading ? 0.7 : 1
            }}
            disabled={loading}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <div style={{ 
          textAlign: 'center', 
          marginTop: theme.spacing.lg,
          fontSize: theme.typography.fontSizes.sm,
          color: theme.colors.subtleText
        }}>
          Contact support if you need help accessing your account
        </div>
      </div>
    </div>
  )
}
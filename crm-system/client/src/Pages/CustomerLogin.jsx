"use client"

import React, { useState } from 'react'
import { useTheme } from '../theme/ThemeContext'
import CustomerTicketPortal from './CustomerTicketPortal'
import api from '../services/api'

export default function CustomerLogin() {
  const { theme } = useTheme()
  const [customerEmail, setCustomerEmail] = useState('')
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [customer, setCustomer] = useState(null)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleChange = (e) => {
    setCustomerEmail(e.target.value)
    setError('')
  }

  const handleLogin = async (e) => {
    e.preventDefault()
    
    if (!customerEmail.trim()) {
      setError('Please enter your email address')
      return
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
    if (!emailRegex.test(customerEmail.trim())) {
      setError('Please enter a valid email address')
      return
    }

    setLoading(true)
    try {
      // Check if customer exists in database by email
      const response = await api.get(`/customers?email=${encodeURIComponent(customerEmail.trim())}`)
      
      if (!response.data.data || response.data.data.length === 0) {
        setError('Email not found. Please contact support to register your account.')
        setLoading(false)
        return
      }

      // Get the first matching customer
      const foundCustomer = response.data.data[0]
      
      setCustomer(foundCustomer)
      setIsAuthenticated(true)
      setError('')
    } catch (err) {
      console.error('Login error:', err)
      setError('Unable to verify email. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const handleLogout = () => {
    setIsAuthenticated(false)
    setCustomer(null)
    setCustomerEmail('')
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
          Enter your email address to access the support portal
        </p>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.md }}>
          <input
            type="email"
            placeholder="Enter your email address"
            value={customerEmail}
            onChange={handleChange}
            style={inputStyle}
            autoFocus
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
            {loading ? 'Checking...' : 'Enter Portal'}
          </button>
        </form>

        <div style={{ 
          textAlign: 'center', 
          marginTop: theme.spacing.lg,
          fontSize: theme.typography.fontSizes.sm,
          color: theme.colors.subtleText
        }}>
          Login with registered email address. Contact support if you need an account.
        </div>
      </div>
    </div>
  )
}
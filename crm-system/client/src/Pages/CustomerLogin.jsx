"use client"

import React, { useState, useEffect } from 'react'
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
      @keyframes fadeIn {
        from {
          opacity: 0;
        }
        to {
          opacity: 1;
        }
      }
      @keyframes pulse {
        0%, 100% {
          opacity: 1;
        }
        50% {
          opacity: 0.7;
        }
      }
    `
    document.head.appendChild(style)
  }, [])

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
    padding: theme.spacing.xl * 2.5,
    borderRadius: theme.radii.large,
    background: theme.glassCard?.background || theme.colors.surface,
    backdropFilter: theme.glassCard?.backdropFilter || 'none',
    border: theme.glassCard?.border || `1px solid ${theme.colors.border}`,
    boxShadow: theme.shadows.card,
    maxWidth: 450,
    margin: '0 auto',
    animation: 'slideUp 0.6s ease-out'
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
      justifyContent: 'center',
      alignItems: 'center',
      position: 'relative',
      overflow: 'hidden',
      fontFamily: theme.typography.fontFamily
    }}>
      {/* Decorative background gradient */}
      <div style={{
        position: 'absolute',
        top: 0,
        left: 0,
        right: 0,
        bottom: 0,
        opacity: 0.02,
        pointerEvents: 'none',
        background: `radial-gradient(circle at 50% 50%, ${theme.colors.primary}, transparent 70%)`
      }} />

      <div style={card}>
        {/* Back Button */}
        <button
          onClick={() => { window.location.href = '/'; }}
          style={{
            position: 'absolute',
            left: theme.spacing.xl,
            top: theme.spacing.xl,
            background: 'transparent',
            border: `1px solid ${theme.colors.border}`,
            color: theme.colors.text,
            cursor: 'pointer',
            borderRadius: theme.radii.small,
            padding: `${theme.spacing.sm}px ${theme.spacing.md}px`,
            fontSize: theme.typography.fontSizes.sm,
            fontFamily: theme.typography.fontFamily,
            transition: 'all 0.2s ease',
            opacity: 0.7
          }}
          onMouseEnter={(e) => {
            e.target.style.opacity = '1'
            e.target.style.transform = 'translateY(-2px)'
          }}
          onMouseLeave={(e) => {
            e.target.style.opacity = '0.7'
            e.target.style.transform = 'translateY(0)'
          }}
        >
          ← Back
        </button>

        <h1 style={{ 
          textAlign: 'center', 
          marginBottom: theme.spacing.lg,
          marginTop: theme.spacing.xl,
          fontSize: 'clamp(1.75rem, 5vw, 2.5rem)',
          color: theme.colors.primary,
          fontWeight: 700,
          letterSpacing: '-0.02em',
          animation: 'fadeIn 0.6s ease-out 0.1s both'
        }}>
          Customer Portal
        </h1>

        <div style={{
          height: '2px',
          width: '60px',
          background: theme.colors.primary,
          margin: `${theme.spacing.lg}px auto ${theme.spacing.xl}px`,
          borderRadius: '2px',
          opacity: 0.4,
          animation: 'fadeIn 0.6s ease-out 0.2s both'
        }} />
        
        <p style={{ 
          textAlign: 'center', 
          marginBottom: theme.spacing.xl * 1.5,
          color: theme.colors.subtleText,
          fontSize: theme.typography.fontSizes.md,
          lineHeight: 1.6,
          letterSpacing: '0.3px',
          animation: 'fadeIn 0.6s ease-out 0.3s both'
        }}>
          Enter your email address to access your support portal
        </p>

        <form onSubmit={handleLogin} style={{ display: 'flex', flexDirection: 'column', gap: theme.spacing.lg, animation: 'fadeIn 0.6s ease-out 0.4s both' }}>
          <div style={{ position: 'relative' }}>
            <input
              type="email"
              placeholder="your.email@example.com"
              value={customerEmail}
              onChange={handleChange}
              style={{
                ...inputStyle,
                borderColor: error ? theme.colors.danger : theme.colors.border
              }}
              autoFocus
              disabled={loading}
              onFocus={(e) => {
                e.target.style.borderColor = theme.colors.primary
                e.target.style.boxShadow = `0 0 0 3px ${theme.colors.primary}15`
              }}
              onBlur={(e) => {
                e.target.style.borderColor = error ? theme.colors.danger : theme.colors.border
                e.target.style.boxShadow = 'none'
              }}
            />
          </div>

          {error && (
            <div style={{ 
              color: theme.colors.danger, 
              fontSize: theme.typography.fontSizes.sm,
              textAlign: 'center',
              padding: `${theme.spacing.md}px ${theme.spacing.lg}px`,
              background: `${theme.colors.danger}15`,
              borderRadius: theme.radii.medium,
              border: `1px solid ${theme.colors.danger}30`,
              animation: 'slideUp 0.3s ease-out',
              lineHeight: 1.5
            }}>
              {error}
            </div>
          )}

          <button 
            type="submit" 
            style={{ 
              ...button, 
              opacity: loading ? 0.7 : 1,
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
            disabled={loading}
            onMouseEnter={(e) => {
              if (!loading) {
                e.target.style.transform = 'translateY(-3px)'
                e.target.style.boxShadow = `0 12px 32px ${theme.colors.primary}30`
              }
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)'
              e.target.style.boxShadow = 'none'
            }}
          >
            {loading ? '✓ Verifying...' : 'Enter Portal'}
          </button>
        </form>

        <div style={{ 
          textAlign: 'center', 
          marginTop: theme.spacing.xl * 1.5,
          fontSize: theme.typography.fontSizes.sm,
          color: theme.colors.subtleText,
          lineHeight: 1.6,
          animation: 'fadeIn 0.6s ease-out 0.5s both'
        }}>
          <p style={{ margin: 0 }}>Log in with your registered email address.</p>
          <p style={{ margin: `${theme.spacing.sm}px 0 0 0` }}>Don't have an account? Contact support.</p>
        </div>
      </div>
    </div>
  )
}
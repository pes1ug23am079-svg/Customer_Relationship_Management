"use client"

import React, { useState, useEffect } from 'react'
import { useTheme } from '../theme/ThemeContext'
import { fetchCustomers } from '../services/customers'
import api from '../services/api'

export default function CustomerTokenManager() {
  const { theme } = useTheme()
  const [customers, setCustomers] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [selectedCustomer, setSelectedCustomer] = useState('')
  const [generatedToken, setGeneratedToken] = useState(null)
  const [generating, setGenerating] = useState(false)

  const loadCustomers = async () => {
    setLoading(true)
    try {
      const result = await fetchCustomers({ limit: 100 })
      setCustomers(result.data || [])
    } catch (err) {
      console.error('Load customers error:', err)
      setError('Failed to load customers')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCustomers()
  }, [])

  const handleGenerateToken = async () => {
    if (!selectedCustomer) {
      setError('Please select a customer')
      return
    }

    setGenerating(true)
    try {
      const res = await api.post('/auth/generate-customer-token', {
        customerId: selectedCustomer
      })
      setGeneratedToken(res.data.data)
      setError('')
    } catch (err) {
      console.error('Generate token error:', err)
      setError(err.response?.data?.error || 'Failed to generate token')
    } finally {
      setGenerating(false)
    }
  }

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text).then(() => {
      alert('Copied to clipboard!')
    })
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

  return (
    <div style={{ padding: theme.spacing.lg, maxWidth: 600, margin: '0 auto' }}>
      <h2 style={{ 
        marginBottom: theme.spacing.lg,
        fontSize: theme.typography.fontSizes.xl,
        color: theme.colors.primary
      }}>
        Customer Token Generator
      </h2>
      
      <p style={{ 
        marginBottom: theme.spacing.lg,
        color: theme.colors.subtleText
      }}>
        Generate access tokens for customers to log into the customer portal
      </p>

      <div style={card}>
        <div style={{ marginBottom: theme.spacing.md }}>
          <label style={{ 
            display: 'block',
            marginBottom: theme.spacing.sm,
            color: theme.colors.text,
            fontWeight: 600
          }}>
            Select Customer:
          </label>
          
          <select 
            value={selectedCustomer}
            onChange={(e) => setSelectedCustomer(e.target.value)}
            style={inputStyle}
            disabled={loading}
          >
            <option value="">Choose a customer...</option>
            {customers.map((customer) => (
              <option key={customer._id} value={customer._id}>
                {customer.name} ({customer.email})
              </option>
            ))}
          </select>
        </div>

        {error && (
          <div style={{ 
            color: theme.colors.danger,
            marginBottom: theme.spacing.md,
            fontSize: theme.typography.fontSizes.sm
          }}>
            {error}
          </div>
        )}

        <button
          onClick={handleGenerateToken}
          disabled={generating || !selectedCustomer}
          style={{ 
            ...button,
            opacity: (generating || !selectedCustomer) ? 0.6 : 1,
            marginBottom: theme.spacing.md
          }}
        >
          {generating ? 'Generating...' : 'Generate Token'}
        </button>

        {generatedToken && (
          <div style={{ 
            background: theme.colors.surface,
            border: `1px solid ${theme.colors.border}`,
            borderRadius: theme.radii.medium,
            padding: theme.spacing.md,
            marginTop: theme.spacing.md
          }}>
            <h3 style={{ 
              marginTop: 0,
              marginBottom: theme.spacing.md,
              color: theme.colors.primary
            }}>
              Customer Login Credentials
            </h3>
            
            <div style={{ marginBottom: theme.spacing.md }}>
              <strong>Customer ID:</strong>
              <div style={{ 
                display: 'flex',
                alignItems: 'center',
                gap: theme.spacing.sm,
                marginTop: theme.spacing.xs
              }}>
                <code style={{ 
                  background: theme.colors.border,
                  padding: theme.spacing.sm,
                  borderRadius: theme.radii.small,
                  fontSize: theme.typography.fontSizes.sm,
                  flex: 1
                }}>
                  {generatedToken.customerId}
                </code>
                <button
                  onClick={() => copyToClipboard(generatedToken.customerId)}
                  style={{ 
                    ...button,
                    padding: `${theme.spacing.xs}px ${theme.spacing.sm}px`,
                    fontSize: theme.typography.fontSizes.sm
                  }}
                >
                  Copy
                </button>
              </div>
            </div>

            <div style={{ marginBottom: theme.spacing.md }}>
              <strong>Access Token:</strong>
              <div style={{ 
                display: 'flex',
                alignItems: 'center',
                gap: theme.spacing.sm,
                marginTop: theme.spacing.xs
              }}>
                <code style={{ 
                  background: theme.colors.border,
                  padding: theme.spacing.sm,
                  borderRadius: theme.radii.small,
                  fontSize: theme.typography.fontSizes.sm,
                  flex: 1,
                  wordBreak: 'break-all'
                }}>
                  {generatedToken.token}
                </code>
                <button
                  onClick={() => copyToClipboard(generatedToken.token)}
                  style={{ 
                    ...button,
                    padding: `${theme.spacing.xs}px ${theme.spacing.sm}px`,
                    fontSize: theme.typography.fontSizes.sm
                  }}
                >
                  Copy
                </button>
              </div>
            </div>

            <div style={{ 
              fontSize: theme.typography.fontSizes.sm,
              color: theme.colors.subtleText,
              background: theme.colors.border,
              padding: theme.spacing.sm,
              borderRadius: theme.radii.small
            }}>
              <strong>Customer Portal URL:</strong> http://localhost:5173/customer.html
              <br />
              Provide these credentials to the customer to access their support tickets.
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
"use client"

import React, { useState } from 'react'
import App from './App.jsx'
import CustomerLogin from './pages/CustomerLogin.jsx'
import ThemeContext from './theme/ThemeContext.jsx'
import themes from './theme/theme.js'

// Inject Roboto Mono font
const robotoMono = document.createElement('link')
robotoMono.href = 'https://fonts.googleapis.com/css2?family=Roboto+Mono:wght@400;700&display=swap'
robotoMono.rel = 'stylesheet'
document.head.appendChild(robotoMono)

export default function PortalSelector() {
  const [selectedPortal, setSelectedPortal] = useState(null)
  
  // Theme state
  const themeKeys = Object.keys(themes)
  const [themeName, setThemeName] = useState(themeKeys[0] || 'light')
  const theme = themes[themeName] || themes.light

  const cycleTheme = () => {
    const idx = themeKeys.indexOf(themeName)
    const next = themeKeys[(idx + 1) % themeKeys.length]
    setThemeName(next)
  }

  // If portal is selected, render that portal
  if (selectedPortal === 'admin') {
    return (
      <ThemeContext.Provider value={{ theme, themeName, setThemeName, cycleTheme }}>
        <App />
      </ThemeContext.Provider>
    )
  }

  if (selectedPortal === 'customer') {
    return (
      <ThemeContext.Provider value={{ theme, themeName, setThemeName, cycleTheme }}>
        <CustomerLogin />
      </ThemeContext.Provider>
    )
  }

  // Landing page with portal selection
  const card = {
    padding: theme.spacing.xl,
    borderRadius: theme.radii.large,
    background: theme.glassCard?.background || theme.colors.surface,
    backdropFilter: theme.glassCard?.backdropFilter || 'none',
    border: theme.glassCard?.border || `1px solid ${theme.colors.border}`,
    boxShadow: theme.shadows.card,
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    textAlign: 'center',
    minHeight: 200,
    display: 'flex',
    flexDirection: 'column',
    justifyContent: 'center',
    alignItems: 'center'
  }

  const button = {
    padding: `${theme.spacing.lg}px ${theme.spacing.xl}px`,
    borderRadius: theme.radii.medium,
    border: 'none',
    cursor: 'pointer',
    fontWeight: 700,
    background: theme.button.background,
    color: theme.button.color,
    fontSize: theme.typography.fontSizes.lg,
    transition: '0.2s',
    minWidth: 200
  }

  return (
    <ThemeContext.Provider value={{ theme, themeName, setThemeName, cycleTheme }}>
      <div style={{
        fontFamily: theme.typography.fontFamily,
        minHeight: '100vh',
        background: theme.colors.surface,
        color: theme.colors.text,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        padding: theme.spacing.xl
      }}>
        {/* Theme switcher */}
        <div style={{ position: 'absolute', right: 20, top: 20 }}>
          <button
            onClick={cycleTheme}
            style={{
              padding: '8px 12px',
              borderRadius: theme.radii.small,
              border: `1px solid ${theme.colors.border}`,
              background: theme.button.background,
              color: theme.button.color,
              cursor: 'pointer',
              fontSize: theme.typography.fontSizes.sm
            }}
          >
            Theme: {theme.name}
          </button>
        </div>

        <h1 style={{
          fontSize: '4rem',
          fontWeight: '700',
          color: theme.colors.primary,
          marginBottom: theme.spacing.xl,
          textAlign: 'center'
        }}>
          CRM System
        </h1>

        <p style={{
          fontSize: theme.typography.fontSizes.lg,
          color: theme.colors.subtleText,
          marginBottom: theme.spacing.xl * 2,
          textAlign: 'center',
          maxWidth: 600
        }}>
          Choose your portal to continue. Admin portal provides full CRM management capabilities, 
          while Customer portal allows customers to manage their support tickets.
        </p>

        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: theme.spacing.xl * 2,
          width: '100%',
          maxWidth: 800
        }}>
          {/* Admin Portal Card */}
          <div 
            style={{
              ...card,
              ':hover': { transform: 'translateY(-5px)' }
            }}
            onClick={() => setSelectedPortal('admin')}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-5px)'
              e.target.style.boxShadow = theme.shadows.large || '0 20px 40px rgba(0,0,0,0.2)'
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)'
              e.target.style.boxShadow = theme.shadows.card
            }}
          >
            <div style={{
              fontSize: '3rem',
              marginBottom: theme.spacing.lg,
              color: theme.colors.primary
            }}>
              🏢
            </div>
            
            <h2 style={{
              fontSize: theme.typography.fontSizes.xl,
              fontWeight: 700,
              color: theme.colors.primary,
              marginBottom: theme.spacing.md,
              margin: 0
            }}>
              Admin Portal
            </h2>
            
            <p style={{
              color: theme.colors.subtleText,
              marginBottom: theme.spacing.lg,
              lineHeight: 1.5
            }}>
              Full CRM management system for administrators. 
              Manage customers, leads, tickets, pipeline, and business analytics.
            </p>
            
            <button style={{
              ...button,
              background: theme.colors.primary,
              color: theme.colors.surface
            }}>
              Enter Admin Portal
            </button>
          </div>

          {/* Customer Portal Card */}
          <div 
            style={{
              ...card,
              ':hover': { transform: 'translateY(-5px)' }
            }}
            onClick={() => setSelectedPortal('customer')}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-5px)'
              e.target.style.boxShadow = theme.shadows.large || '0 20px 40px rgba(0,0,0,0.2)'
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)'
              e.target.style.boxShadow = theme.shadows.card
            }}
          >
            <div style={{
              fontSize: '3rem',
              marginBottom: theme.spacing.lg,
              color: theme.colors.primary
            }}>
              👤
            </div>
            
            <h2 style={{
              fontSize: theme.typography.fontSizes.xl,
              fontWeight: 700,
              color: theme.colors.primary,
              marginBottom: theme.spacing.md,
              margin: 0
            }}>
              Customer Portal
            </h2>
            
            <p style={{
              color: theme.colors.subtleText,
              marginBottom: theme.spacing.lg,
              lineHeight: 1.5
            }}>
              Customer support portal for ticket management. 
              Create, view, and track your support requests.
            </p>
            
            <button style={{
              ...button,
              background: theme.button.background,
              color: theme.button.color
            }}>
              Enter Customer Portal
            </button>
          </div>
        </div>

        <div style={{
          marginTop: theme.spacing.xl * 2,
          textAlign: 'center',
          color: theme.colors.subtleText,
          fontSize: theme.typography.fontSizes.sm
        }}>
          <p>Need help? Contact your system administrator</p>
        </div>
      </div>
    </ThemeContext.Provider>
  )
}
"use client"

import React, { useState } from 'react'
import App from './App.jsx'
import CustomerLogin from './Pages/CustomerLogin.jsx'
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

  // Add keyframe animations
  React.useEffect(() => {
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
      @keyframes glow {
        0%, 100% {
          box-shadow: 0 0 20px rgba(0, 0, 0, 0.1);
        }
        50% {
          box-shadow: 0 0 30px rgba(0, 0, 0, 0.15);
        }
      }
    `
    document.head.appendChild(style)
  }, [])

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
  const mainBox = {
    padding: theme.spacing.xl * 2.5,
    borderRadius: theme.radii.large,
    background: theme.glassCard?.background || theme.colors.surface,
    backdropFilter: theme.glassCard?.backdropFilter || 'none',
    border: theme.glassCard?.border || `1px solid ${theme.colors.border}`,
    boxShadow: theme.shadows.card,
    textAlign: 'center',
    animation: 'slideUp 0.6s ease-out'
  }

  const optionsContainer = {
    display: 'flex',
    gap: theme.spacing.xl * 1.5,
    justifyContent: 'center',
    flexWrap: 'wrap',
    marginTop: theme.spacing.xl * 1.5
  }

  const optionTile = (isSelected) => ({
    padding: `${theme.spacing.lg * 1.2}px ${theme.spacing.xl * 1.2}px`,
    borderRadius: theme.radii.medium,
    border: `2px solid ${isSelected ? theme.colors.primary : theme.colors.border}`,
    background: isSelected ? theme.colors.primary : 'transparent',
    color: isSelected ? theme.colors.surface : theme.colors.text,
    cursor: 'pointer',
    fontWeight: 700,
    fontSize: theme.typography.fontSizes.lg,
    transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
    minWidth: 160,
    textAlign: 'center',
    position: 'relative',
    overflow: 'hidden',
    boxShadow: isSelected ? `0 0 20px ${theme.colors.primary}30` : 'none'
  })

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
        padding: theme.spacing.xl,
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Decorative gradient background element */}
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

        {/* Theme switcher */}
        <div style={{ position: 'absolute', right: 20, top: 20, zIndex: 10 }}>
          <button
            onClick={cycleTheme}
            style={{
              padding: '10px 16px',
              borderRadius: theme.radii.small,
              border: `1px solid ${theme.colors.border}`,
              background: theme.button.background,
              color: theme.button.color,
              cursor: 'pointer',
              fontSize: theme.typography.fontSizes.sm,
              fontFamily: theme.typography.fontFamily,
              fontWeight: 600,
              transition: 'all 0.2s ease',
              opacity: 0.8
            }}
            onMouseEnter={(e) => {
              e.target.style.opacity = '1'
              e.target.style.transform = 'translateY(-2px)'
            }}
            onMouseLeave={(e) => {
              e.target.style.opacity = '0.8'
              e.target.style.transform = 'translateY(0)'
            }}
          >
            Theme: {theme.name}
          </button>
        </div>

        <h1 style={{
          fontSize: 'clamp(2.5rem, 8vw, 4.5rem)',
          fontWeight: '700',
          color: theme.colors.primary,
          marginBottom: theme.spacing.lg,
          textAlign: 'center',
          letterSpacing: '-0.02em',
          animation: 'fadeIn 0.8s ease-out 0.1s both'
        }}>
          CRM System
        </h1>

        <div style={{
          height: '2px',
          width: '60px',
          background: theme.colors.primary,
          margin: `${theme.spacing.lg}px auto ${theme.spacing.xl}px`,
          borderRadius: '2px',
          opacity: 0.4,
          animation: 'fadeIn 0.8s ease-out 0.2s both'
        }} />

        <p style={{
          fontSize: theme.typography.fontSizes.lg,
          color: theme.colors.subtleText,
          marginBottom: theme.spacing.xl * 2.5,
          textAlign: 'center',
          maxWidth: 600,
          lineHeight: 1.6,
          letterSpacing: '0.5px',
          animation: 'fadeIn 0.8s ease-out 0.3s both'
        }}>
          Choose your profile to continue and access your portal.
        </p>

        {/* Single Unified Box */}
        <div style={{
          ...mainBox,
          maxWidth: 500,
          width: '100%',
          position: 'relative',
          zIndex: 5
        }}>
          <h2 style={{
            fontSize: theme.typography.fontSizes.xl,
            fontWeight: 700,
            color: theme.colors.primary,
            margin: `0 0 ${theme.spacing.xl * 1.5}px 0`,
            letterSpacing: '-0.01em',
            animation: 'slideUp 0.6s ease-out 0.2s both'
          }}>
            Select Your Profile
          </h2>

          {/* Admin/Customer Toggle Options */}
          <div style={optionsContainer}>
            <button
              onClick={() => setSelectedPortal('admin')}
              style={{
                ...optionTile(selectedPortal === 'admin'),
                animation: 'slideUp 0.6s ease-out 0.3s both'
              }}
              onMouseEnter={(e) => {
                if (selectedPortal !== 'admin') {
                  e.target.style.borderColor = theme.colors.primary
                  e.target.style.transform = 'translateY(-4px)'
                  e.target.style.boxShadow = `0 8px 24px ${theme.colors.primary}20`
                }
              }}
              onMouseLeave={(e) => {
                if (selectedPortal !== 'admin') {
                  e.target.style.borderColor = theme.colors.border
                  e.target.style.transform = 'translateY(0)'
                  e.target.style.boxShadow = 'none'
                }
              }}
            >
              Admin
            </button>

            <button
              onClick={() => setSelectedPortal('customer')}
              style={{
                ...optionTile(selectedPortal === 'customer'),
                animation: 'slideUp 0.6s ease-out 0.4s both'
              }}
              onMouseEnter={(e) => {
                if (selectedPortal !== 'customer') {
                  e.target.style.borderColor = theme.colors.primary
                  e.target.style.transform = 'translateY(-4px)'
                  e.target.style.boxShadow = `0 8px 24px ${theme.colors.primary}20`
                }
              }}
              onMouseLeave={(e) => {
                if (selectedPortal !== 'customer') {
                  e.target.style.borderColor = theme.colors.border
                  e.target.style.transform = 'translateY(0)'
                  e.target.style.boxShadow = 'none'
                }
              }}
            >
              Customer
            </button>
          </div>

          {/* Description text for selected profile */}
          {selectedPortal && (
            <p style={{
              color: theme.colors.subtleText,
              fontSize: theme.typography.fontSizes.md,
              marginTop: theme.spacing.lg * 1.5,
              lineHeight: 1.6,
              margin: `${theme.spacing.lg * 1.5}px 0 0 0`,
              animation: 'fadeIn 0.4s ease-out'
            }}>
              {selectedPortal === 'admin' 
                ? 'Full CRM management system for administrators.' 
                : 'Customer support portal for ticket management.'}
            </p>
          )}

          {/* Continue Button */}
          {selectedPortal && (
            <button
              onClick={() => {
                if (selectedPortal === 'admin') {
                  window.location.href = '/admin/login'
                } else {
                  window.location.href = '/customer/login'
                }
              }}
              style={{
                marginTop: theme.spacing.xl * 1.5,
                padding: `${theme.spacing.lg * 1.1}px ${theme.spacing.xl * 1.3}px`,
                borderRadius: theme.radii.medium,
                border: 'none',
                background: theme.colors.primary,
                color: theme.colors.surface,
                cursor: 'pointer',
                fontWeight: 700,
                fontSize: theme.typography.fontSizes.lg,
                transition: 'all 0.3s cubic-bezier(0.34, 1.56, 0.64, 1)',
                width: '100%',
                fontFamily: theme.typography.fontFamily,
                letterSpacing: '0.5px',
                animation: 'slideUp 0.4s ease-out'
              }}
              onMouseEnter={(e) => {
                e.target.style.transform = 'translateY(-3px)'
                e.target.style.boxShadow = `0 12px 32px ${theme.colors.primary}30`
              }}
              onMouseLeave={(e) => {
                e.target.style.transform = 'translateY(0)'
                e.target.style.boxShadow = `0 0 20px ${theme.colors.primary}30`
              }}
            >
              Continue to {selectedPortal === 'admin' ? 'Admin' : 'Customer'} Login
            </button>
          )}
        </div>

        <div style={{
          marginTop: theme.spacing.xl * 3,
          textAlign: 'center',
          color: theme.colors.subtleText,
          fontSize: theme.typography.fontSizes.sm,
          animation: 'fadeIn 0.8s ease-out 0.5s both',
          letterSpacing: '0.3px',
          opacity: 0.7
        }}>
          <p style={{ margin: 0 }}>Need help? Contact your system administrator</p>
        </div>
      </div>
    </ThemeContext.Provider>
  )
}
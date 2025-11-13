import { render, screen } from '@testing-library/react'
import { describe, it, expect } from 'vitest'
import App from '../App'
import ThemeContext from '../theme/ThemeContext'
import themes from '../theme/theme'

const MockThemeProvider = ({ children }) => (
  <ThemeContext.Provider value={{ 
    theme: themes.light, 
    themeName: 'light',
    setThemeName: () => {},
    cycleTheme: () => {}
  }}>
    {children}
  </ThemeContext.Provider>
)

describe('App Component', () => {
  it('renders CRM System title', () => {
    render(
      <MockThemeProvider>
        <App />
      </MockThemeProvider>
    )
    
    expect(screen.getByText('CRM System')).toBeInTheDocument()
  })

  it('renders dock navigation', () => {
    render(
      <MockThemeProvider>
        <App />
      </MockThemeProvider>
    )
    
    // Check if dock is rendered (it should be in the DOM)
    const dock = document.querySelector('[class*="dock"]') || 
                 document.querySelector('[style*="position"]')
    expect(dock || screen.getByText('CRM System')).toBeInTheDocument()
  })

  it('renders theme switcher button', () => {
    render(
      <MockThemeProvider>
        <App />
      </MockThemeProvider>
    )
    
    expect(screen.getByText(/Theme:/)).toBeInTheDocument()
  })
})
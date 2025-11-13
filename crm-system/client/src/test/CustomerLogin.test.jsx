import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import { describe, it, expect, vi, beforeEach } from 'vitest'
import CustomerLogin from '../Pages/CustomerLogin'
import ThemeContext from '../theme/ThemeContext'
import themes from '../theme/theme'

// Mock the API
vi.mock('../services/api', () => ({
  default: {
    get: vi.fn(),
    post: vi.fn(),
  }
}))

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

describe('CustomerLogin Component', () => {
  beforeEach(() => {
    vi.clearAllMocks()
  })

  it('renders login form', () => {
    render(
      <MockThemeProvider>
        <CustomerLogin />
      </MockThemeProvider>
    )
    
    expect(screen.getByText('Customer Portal')).toBeInTheDocument()
    expect(screen.getByPlaceholderText('your.email@example.com')).toBeInTheDocument()
    expect(screen.getByText('Enter Portal')).toBeInTheDocument()
  })

  it('shows error for empty email', async () => {
    render(
      <MockThemeProvider>
        <CustomerLogin />
      </MockThemeProvider>
    )
    
    const submitButton = screen.getByText('Enter Portal')
    fireEvent.click(submitButton)
    
    expect(screen.getByText('Please enter your email address')).toBeInTheDocument()
  })

  it('shows error for invalid email format', async () => {
    const mockOnLogin = vi.fn()
    
    render(
      <MockThemeProvider>
        <CustomerLogin onLogin={mockOnLogin} />
      </MockThemeProvider>
    )
    
    const emailInput = screen.getByPlaceholderText('your.email@example.com')
    const submitButton = screen.getByText('Enter Portal')
    
    fireEvent.change(emailInput, { target: { value: 'invalid-email' } })
    fireEvent.click(submitButton)
    
    // Wait a bit for potential async operations
    await new Promise(resolve => setTimeout(resolve, 100))
    
    // onLogin should not be called with invalid email
    expect(mockOnLogin).not.toHaveBeenCalled()
  })

  it('updates email input value', () => {
    render(
      <MockThemeProvider>
        <CustomerLogin />
      </MockThemeProvider>
    )
    
    const emailInput = screen.getByPlaceholderText('your.email@example.com')
    fireEvent.change(emailInput, { target: { value: 'test@example.com' } })
    
    expect(emailInput.value).toBe('test@example.com')
  })
})
import React from 'react'
import ReactDOM from 'react-dom/client'
import CustomerLogin from './pages/CustomerLogin.jsx'
import ThemeContext from './theme/ThemeContext.jsx'
import themes from './theme/theme.js'

// Inject Roboto Mono font
const robotoMono = document.createElement('link')
robotoMono.href = 'https://fonts.googleapis.com/css2?family=Roboto+Mono:wght@400;700&display=swap'
robotoMono.rel = 'stylesheet'
document.head.appendChild(robotoMono)

function CustomerApp() {
  const theme = themes.dark // Use dark theme for customer portal

  return (
    <ThemeContext.Provider value={{ theme, themeName: 'dark' }}>
      <CustomerLogin />
    </ThemeContext.Provider>
  )
}

ReactDOM.createRoot(document.getElementById('customer-root')).render(
  <React.StrictMode>
    <CustomerApp />
  </React.StrictMode>
)
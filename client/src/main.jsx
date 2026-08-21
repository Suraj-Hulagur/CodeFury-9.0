import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App'
import { A11yProvider } from './lib/a11y-context'
import './lib/i18n'
import './index.css'

// A11yProvider wraps everything: it applies the stored settings to <html>
// before the first paint of any page, so a returning user never sees an
// unstyled flash of the default theme before their own takes effect.
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <A11yProvider>
      <App />
    </A11yProvider>
  </StrictMode>,
)

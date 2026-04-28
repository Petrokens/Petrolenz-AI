import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { applyDocumentTheme } from './lib/theme'
import App from './App.jsx'

applyDocumentTheme()
// import '@fontsource/poppins/400.css';
// import '@fontsource/poppins/600.css'; // Optional: for bold titles


createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
) 

import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { applyDocumentTheme } from './lib/theme'
import App from './App.jsx'

import '@fontsource/inter/400.css';
import '@fontsource/inter/500.css';
import '@fontsource/inter/600.css';
import '@fontsource/inter/700.css';
import '@fontsource/inter/800.css';
import '@fontsource/inter/900.css';
import '@fontsource/lora/600.css';
import '@fontsource/lora/700.css';
import '@fontsource/merriweather/800.css';
import '@fontsource/merriweather/900.css';

applyDocumentTheme();
createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
) 

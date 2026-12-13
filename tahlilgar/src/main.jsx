try { if (JSON.parse(localStorage.getItem('set-data') || '{}').colors === 'bo') document.documentElement.classList.add('pal-bo') } catch {}
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import './overlayScroll'
ReactDOM.createRoot(document.getElementById('root')).render(<App />)

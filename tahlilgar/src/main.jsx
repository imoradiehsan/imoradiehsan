import { applyPalette } from './data/palette'
import React from 'react'
import ReactDOM from 'react-dom/client'
import App from './App'
import './index.css'
import './overlayScroll'

applyPalette()
ReactDOM.createRoot(document.getElementById('root')).render(<App />)

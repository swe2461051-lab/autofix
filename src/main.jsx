import { createRoot } from 'react-dom/client'
import { HashRouter } from 'react-router-dom'
import '@fontsource-variable/manrope'
import './style.css'
import App from './App'

// HashRouter ашигласнаар дэд хуудсыг GitHub Pages дээр шууд нээж болно.
createRoot(document.getElementById('root')).render(<HashRouter><App /></HashRouter>)

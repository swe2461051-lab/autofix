import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Харьцангуй зам нь GitHub Pages-ийн /autofix/ дотор ч ажиллана.
export default defineConfig({ plugins: [react()], base: './' })

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { documentReports } from './src/reports/middleware.js'
import { prototypeApi } from './src/server/middleware.js'

export default defineConfig({ plugins: [react(), tailwindcss(), documentReports(), prototypeApi()] })

import path from 'node:path'
import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'
import { retainApiPlugin } from './server/dev/retain-api-plugin.ts'

export default defineConfig({
  plugins: [react(), tailwindcss(), retainApiPlugin()],
  resolve: { alias: { '@': path.resolve(import.meta.dirname, './src') } }
})

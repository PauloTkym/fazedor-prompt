import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import { precacheManifestPlugin } from './build/precache.js'

export default defineConfig({
  plugins: [react(), precacheManifestPlugin()],
  build: { manifest: true },
  test: { environment: 'jsdom', setupFiles: './src/test-setup.js' },
})

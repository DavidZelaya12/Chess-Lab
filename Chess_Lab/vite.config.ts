import tailwindcss from '@tailwindcss/vite'
import react from '@vitejs/plugin-react'
import { defineConfig } from 'vite'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react(), tailwindcss()],
  server: {
    // Los algoritmos viven fuera de la app, en `../algoritmos`.
    fs: { allow: ['..'] },
  },
})

import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  // Set base to repo name for GitHub Pages deployment
  // Change '/pawsearch/' if your repo has a different name
  base: process.env.NODE_ENV === 'production' ? '/pawsearch/' : '/',
})

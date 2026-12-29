import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  base: '/',
  server: {
    // Prepares these files when the dev server starts, not on the first visit
    warmup: {
      clientFiles: [
        './src/main.jsx',
        './src/pages/roboboat2027/RoboBoat2027.jsx',
        './src/components/roboboat2027/route/CourseScene.jsx',
      ],
    },
  },
})

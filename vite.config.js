import { defineConfig, searchForWorkspaceRoot } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    host: true,
    port: 5173,
    fs: {
      strict: false,
      allow: [
        searchForWorkspaceRoot(process.cwd()),
        'C:/Users',
        'C:/Users/Luong Anh Huy/AppData/Local/Temp',
        'C:/Users/LUONGA~1/AppData/Local/Temp'
      ]
    }
  }
})

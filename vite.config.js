import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

export default defineConfig({
    plugins: [
        react(),
        tailwindcss()
    ],
    server: {
        port: 5173,
        headers: {
            'Cross-Origin-Opener-Policy': 'same-origin-allow-popups' // <-- Silences the note!
        },
        proxy: {
            '/api': {
                target: 'https://localhost:7299',
                changeOrigin: true,
                secure: false
            }
        }
    }
})
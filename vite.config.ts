import { defineConfig } from 'vite'
import { offlineApp } from './pwa/build'

const proxy = { '/api': 'http://127.0.0.1:8000' }
export default defineConfig({
	plugins: [offlineApp()],
	server: { proxy },
	preview: { proxy },
})

import { defineConfig, loadEnv } from 'vite'
import { offlineApp } from './pwa/build'

export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd(), 'NIGHTFALL_')
	const proxy = {
		'/api/subscriptions/parse':
			env.NIGHTFALL_AI_ORIGIN || 'http://127.0.0.1:3001',
	}

	return { plugins: [offlineApp()], server: { proxy }, preview: { proxy } }
})

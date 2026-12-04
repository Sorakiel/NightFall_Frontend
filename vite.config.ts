import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
	const env = loadEnv(mode, process.cwd(), 'NIGHTFALL_')
	const proxy = {
		'/api/subscriptions/parse':
			env.NIGHTFALL_AI_ORIGIN || 'http://127.0.0.1:3001',
	}

	return { server: { proxy }, preview: { proxy } }
})

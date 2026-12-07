import { createHash } from 'node:crypto'
import { readFileSync } from 'node:fs'
import { resolve } from 'node:path'
import type { Plugin } from 'vite'

const publicFiles = [
	'favicon.svg',
	'icon-192.png',
	'icon-512.png',
	'manifest.webmanifest',
]

export function offlineApp(): Plugin {
	let publicDir: string

	return {
		name: 'nightfall-offline-app',
		apply: 'build',
		configResolved(config) {
			publicDir = config.publicDir
		},
		generateBundle: {
			order: 'post',
			handler(_, bundle) {
				const worker = readFileSync(
					new URL('./service-worker.js', import.meta.url),
					'utf8',
				)
				const hash = createHash('sha256').update(worker)
				const files = Object.keys(bundle)
					.filter((name) => /\.(?:html|js|css)$/.test(name))
					.sort()

				for (const name of files) {
					const file = bundle[name]
					hash
						.update(name)
						.update(file.type === 'asset' ? file.source : file.code)
				}
				for (const name of publicFiles) {
					hash.update(name).update(readFileSync(resolve(publicDir, name)))
				}

				// Кэш одной сборки содержит её HTML, стили и скрипты с хешами в именах.
				const build = {
					version: hash.digest('hex').slice(0, 16),
					files: [...files, ...publicFiles],
				}
				this.emitFile({
					type: 'asset',
					fileName: 'service-worker.js',
					source: `self.nightfallBuild = ${JSON.stringify(build)};\n${worker}`,
				})
			},
		},
	}
}

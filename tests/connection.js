/* global URL, fetch, AbortSignal, console */
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { argv } from 'node:process'

const site = 'https://nightfall-frontend.vercel.app'
const config = JSON.parse(
	await readFile(new URL('../vercel.json', import.meta.url), 'utf8'),
)
const base = argv.includes('--direct')
	? new URL(config.rewrites[0].destination).origin
	: site
let cookie = ''
async function request(path, status, token) {
	const headers = {}
	if (cookie) headers.Cookie = cookie
	if (token) {
		headers.Origin = site
		headers['X-CSRFToken'] = token
	}
	const response = await fetch(base + '/api/' + path, {
		method: token ? 'POST' : 'GET',
		headers,
		redirect: 'error',
		signal: AbortSignal.timeout(20000),
	})
	console.log(path, response.status)
	assert.equal(response.status, status)
	const session = response.headers
		.getSetCookie()
		.find((value) => value.startsWith('sessionid='))
	if (session) cookie = session.split(';')[0]
	return response.json()
}

const { csrfToken } = await request('auth/csrf/', 200)
assert.ok(cookie && typeof csrfToken === 'string' && csrfToken.trim())
const again = await request('auth/csrf/', 200)
assert.ok(again.csrfToken === csrfToken, 'Сессия не сохранилась')
await request('auth/me/', 401)
await request('ledger/', 401)
// У анонимной сессии проверка CSRF проходит до проверки авторизации.
const result = await request('auth/logout/', 401, csrfToken)
assert.equal(result.error.code, 'AUTH_REQUIRED')

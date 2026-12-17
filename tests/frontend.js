export default async (page) => {
	const base = 'http://127.0.0.1:5198'
	await page.unrouteAll()
	await page.goto('about:blank')
	const profile = {
		id: 1,
		login: 'demo1',
		name: 'Никита',
		email: 'demo1@example.org',
	}
	const ledger = { payments: [], subscriptions: [] }
	let session = false,
		token = '',
		count = 0,
		failRead = false
	const writes = []
	const check = (ok, message) => {
		if (!ok) throw new Error(message)
	}
	const keys = (obj, expected) =>
		check(
			Object.keys(obj).sort().join() === expected.split(' ').sort().join(),
			'Поля ' + Object.keys(obj),
		)
	await page.route(base + '/api/**', async (route) => {
		const req = route.request()
		const path = req.url().slice(base.length)
		const method = req.method()
		const send = (json, status = 200) => route.fulfill({ json, status })
		const fail = (message, status) => send({ error: { message } }, status)
		if (path === '/api/auth/csrf/') {
			token = 'csrf-' + ++count
			return send({ csrfToken: token })
		}
		const body = req.postDataJSON()
		if (method !== 'GET') {
			if (!token || req.headers()['x-csrftoken'] !== token)
				return fail('CSRF', 403)
			token = ''
			writes.push({ path, body, method })
		}
		if (['/api/auth/register/', '/api/auth/login/'].includes(path)) {
			session = true
			return send(profile, path.includes('register') ? 201 : 200)
		}
		if (!session) return fail('Нет сессии', 401)
		if (path === '/api/auth/me/') return send(profile)
		if (path === '/api/auth/logout/') {
			session = false
			return route.fulfill({ status: 204 })
		}
		if (path === '/api/ledger/') {
			if (failRead) {
				failRead = false
				return fail('Сбой загрузки', 503)
			}
			return send(ledger)
		}
		if (path === '/api/subscriptions/parse') {
			if (body.text === 'ошибка') return fail('ИИ недоступен', 503)
			const empty = body.text === 'без цены'
			return send({
				service: 'Иви',
				amountRub: empty ? null : 399,
				nextChargeDate: null,
				category: 'Фильмы',
				period: empty ? null : { count: 1, unit: 'month' },
			})
		}
		const [, , kind, id, action] = path.split('/')
		if (!ledger[kind]) return fail('Путь', 404)
		if (method === 'DELETE') {
			ledger[kind] = []
			return route.fulfill({ status: 204 })
		}
		if (action === 'mark-paid') {
			ledger.payments[0].paid = true
			return send(ledger.payments[0])
		}
		if (body.name === 'Ошибка') return fail('Проверьте название', 400)
		const entry = {
			...body,
			id: id || 'abc',
			...(kind === 'payments'
				? { subscriptionId: null, generated: false, mark: 'И', brand: 'custom' }
				: { scheduledThrough: null }),
		}
		ledger[kind] = [entry]
		return send(entry, id ? 200 : 201)
	})
	const btn = (name) => page.getByRole('button', { name, exact: true })
	const click = (name) => btn(name).click({ timeout: 3000 })
	const nav = (name) =>
		page
			.getByRole('navigation', { name: 'Основная навигация' })
			.getByRole('link', { name, exact: true })
			.click({ timeout: 3000 })
	const see = (text) =>
		page.getByText(text, { exact: true }).first().waitFor({ timeout: 3000 })
	const input = (name) => page.locator('input[name="' + name + '"]')
	const price = page.getByPlaceholder('299,90')
	const title = page.getByLabel('Название', { exact: true })
	const date = page.locator('input[type=date]')
	const parse = async (text) => {
		await click('NightFall заполнит поля за вас')
		await page.locator('textarea').fill(text)
		await click('Заполнить поля')
		await page.locator('textarea').waitFor({ state: 'hidden', timeout: 3000 })
	}
	await page.setViewportSize({ width: 1366, height: 850 })
	await page.goto(base + '/#subscriptions')
	await click('Регистрация')
	for (const [field, value] of Object.entries({
		login: 'Demo1',
		name: profile.name,
		email: profile.email,
		password: 'Nighttest1',
	}))
		await input(field).fill(value)
	await click('Создать аккаунт')
	await nav('Подписки')
	keys(writes[0].body, 'login name email password')
	check(writes[0].body.login === 'demo1', 'Логин')
	await see('Здесь появятся ваши подписки')
	await click('Добавить')
	await parse('Иви 399 рублей каждый месяц')
	check(
		(await price.inputValue()) === '399' && (await date.inputValue()) === '',
		'Черновик',
	)
	await date.fill('2027-01-31')
	await parse('без цены')
	check(
		(await price.inputValue()) === '' &&
			(await date.inputValue()) === '' &&
			(await page.locator('input[type=number]').inputValue()) === '',
		'Повторный разбор',
	)
	await parse('ошибка')
	await see('ИИ недоступен')
	await click('NightFall заполнит поля за вас')
	check((await page.locator('textarea').inputValue()) === 'ошибка', 'Текст ИИ')
	await page.locator('textarea').fill('Иви 399 рублей каждый месяц')
	await click('Заполнить поля')
	await page.locator('textarea').waitFor({ state: 'hidden' })
	check(!ledger.subscriptions.length, 'Сохранение до подтверждения')
	await price.fill('499,50')
	await date.fill('2027-01-31')
	await click('Сохранить')
	await see('Иви')
	await see('499,50 ₽')
	const sub = writes.at(-1).body
	keys(sub, 'name category amount date automatic period')
	check(
		sub.amount === 499.5 &&
			sub.date === '2027-01-31' &&
			sub.category === 'Фильмы' &&
			sub.period.count === 1 &&
			sub.period.unit === 'month' &&
			sub.automatic === false,
		'Подписка',
	)
	await page.reload()
	await click('Детали: Иви')
	await click('Закрыть')
	await click('Изменить: Иви')
	await title.fill('Ошибка')
	await click('Сохранить')
	await see('Проверьте название')
	await title.fill('Кино')
	await click('Сохранить')
	await see('Кино')
	check(writes.at(-1).method === 'PUT', 'Изменение')
	await click('Удалить: Кино')
	await click('Удалить')
	await see('Здесь появятся ваши подписки')
	await nav('Платежи')
	await click('Добавить')
	await title.fill('Интернет')
	await price.fill('650')
	failRead = true
	await click('Сохранить')
	await click('Повторить загрузку')
	await see('Интернет')
	const pay = writes.at(-1).body
	keys(pay, 'name category amount date automatic paid')
	check(pay.date === null && pay.paid === false && pay.amount === 650, 'Платёж')
	await click('Оплатить: Интернет')
	await page
		.locator('.ledger-schedule')
		.getByText('Оплачено')
		.waitFor({ timeout: 3000 })
	await click('Изменить: Интернет')
	await date.fill(
		new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Moscow' }).format(
			new Date(),
		),
	)
	await click('Сохранить')
	await btn('Удалить: Интернет').waitFor()
	await nav('Обзор')
	await see('Интернет')
	await click('Светлая тема')
	await nav('Статистика')
	check(
		(await page.locator('.dashboard-shell').getAttribute('data-theme')) ===
			'light',
		'Светлая тема',
	)
	await nav('Платежи')
	await click('Удалить: Интернет')
	await click('Удалить')
	await see('Здесь появятся ваши платежи')
	await click('Выйти')
	await input('login').fill('demo1')
	await input('password').fill('Nighttest1')
	await page.getByLabel('Запомнить вход').check()
	await click('Войти в NightFall')
	await nav('Подписки')
	keys(writes.at(-1).body, 'login password remember')
	check(writes.at(-1).body.remember, 'Запомнить вход')
	await page.setViewportSize({ width: 390, height: 844 })
	await click('Добавить')
	await parse('Иви 399 рублей каждый месяц')
	check(
		await page.evaluate(
			() =>
				globalThis.document.documentElement.scrollWidth <=
				globalThis.innerWidth,
		),
		'Ширина',
	)
	await click('Отмена')
	await nav('Обзор')
	await see('За этот месяц платежей пока нет')
	session = false
	await page.evaluate(() =>
		globalThis.dispatchEvent(new globalThis.Event('focus')),
	)
	await btn('Войти в NightFall').waitFor({ timeout: 3000 })
	return writes.map((w) => w.method + ' ' + w.path)
}

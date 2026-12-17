import type { FormEvent } from 'react'
import { useId, useRef, useState } from 'react'
import { api, errorMessage, type User } from '../../api'
import { Brand, Icon } from '../../ui'
import type { Field, Mode, Values } from '../../validation'
import { fieldsFor, initialValues, validate } from '../../validation'
import AuthPreview from './components/AuthPreview'
import './styles/auth.css'
import './styles/preview.css'

const labels: Record<Field, string> = {
	login: 'Логин',
	name: 'Имя',
	email: 'Электронная почта',
	password: 'Пароль',
}
const placeholders: Record<Field, string> = {
	login: 'Ваш логин',
	name: 'Как к вам обращаться?',
	email: 'name@example.ru',
	password: 'Введите пароль',
}
const fieldIcons = {
	login: 'user',
	name: 'user',
	email: 'mail',
	password: 'lock',
} as const

export default function AuthScreen({
	onAuthenticated,
}: {
	onAuthenticated: (user: User) => void
}) {
	const [pending, setPending] = useState(false)
	const [error, setError] = useState('')
	const [mode, setMode] = useState<Mode>('login')
	const [values, setValues] = useState<Values>(initialValues)
	const [touched, setTouched] = useState<Partial<Record<Field, boolean>>>({})
	const [visible, setVisible] = useState(false)
	const [remember, setRemember] = useState(false)
	const formRef = useRef<HTMLFormElement>(null)
	const id = useId()

	function changeMode(next: Mode) {
		setError('')
		setMode(next)
		setValues(initialValues)
		setTouched({})
		setVisible(false)
		setRemember(false)
	}

	async function submit(event: FormEvent<HTMLFormElement>) {
		event.preventDefault()
		if (pending) return
		setError('')
		const fields = fieldsFor(mode)
		setTouched(Object.fromEntries(fields.map((field) => [field, true])))
		const invalid = fields.find((field) => validate(field, values[field]))
		if (invalid) {
			formRef.current
				?.querySelector<HTMLInputElement>(`[name="${invalid}"]`)
				?.focus()
			return
		}
		const login = values.login.toLowerCase()
		const { password } = values
		const body =
			mode === 'login'
				? { login, password, remember }
				: { login, password, name: values.name.trim(), email: values.email }
		setPending(true)
		try {
			const profile = await api<User>(`/api/auth/${mode}/`, 'POST', body)
			onAuthenticated(profile)
		} catch (reason) {
			setError(errorMessage(reason))
		} finally {
			setPending(false)
		}
	}

	return (
		<div className='app-shell'>
			<header className='page-header'>
				<Brand />
				<span className='header-caption'>Подписки под контролем</span>
				<span className='header-meta'>
					<span className='header-line' /> Личное пространство для ваших
					финансов
				</span>
			</header>
			<main className='auth-layout'>
				<section className='auth-side' aria-labelledby='auth-title'>
					<div className='auth-content'>
						<div className='intro'>
							<span className='eyebrow'>
								<span className='eyebrow-line' /> ВАШИ ФИНАНСЫ, БЕЗ СЮРПРИЗОВ
							</span>
							<h1 id='auth-title'>
								{mode === 'login' ? 'С возвращением' : 'Начнём с знакомства'}
								<span>.</span>
							</h1>
							<p>
								{mode === 'login'
									? 'Войдите, чтобы держать расходы под контролем.'
									: 'Создайте аккаунт и соберите все подписки вместе.'}
							</p>
						</div>
						<div
							className='mode-switch'
							role='group'
							aria-label='Вход или регистрация'
						>
							<button
								type='button'
								className={mode === 'login' ? 'active' : ''}
								aria-pressed={mode === 'login'}
								disabled={pending}
								onClick={() => changeMode('login')}
							>
								Вход
							</button>
							<button
								type='button'
								className={mode === 'register' ? 'active' : ''}
								aria-pressed={mode === 'register'}
								disabled={pending}
								onClick={() => changeMode('register')}
							>
								Регистрация
							</button>
						</div>
						<form
							ref={formRef}
							onSubmit={submit}
							noValidate
							aria-label={mode === 'login' ? 'Вход' : 'Регистрация'}
						>
							{fieldsFor(mode).map((field) => {
								const error = touched[field]
									? validate(field, values[field])
									: ''
								const hint =
									field === 'password'
										? '8–72 символа, латинская буква и цифра'
										: field === 'login'
											? '3–24 символа: латиница, цифры и спецсимволы, без пробелов'
											: ''
								return (
									<div className='form-field' key={field}>
										<label htmlFor={`${id}-${field}`}>
											{labels[field]}
											{field === 'name' && (
												<span className='optional'>необязательно</span>
											)}
										</label>
										<div className={`input-wrap ${error ? 'has-error' : ''}`}>
											<Icon name={fieldIcons[field]} size={19} />
											<input
												id={`${id}-${field}`}
												disabled={pending}
												name={field}
												type={
													field === 'password'
														? visible
															? 'text'
															: 'password'
														: field === 'email'
															? 'email'
															: 'text'
												}
												placeholder={placeholders[field]}
												value={values[field]}
												required={field !== 'name'}
												autoComplete={
													field === 'password'
														? mode === 'login'
															? 'current-password'
															: 'new-password'
														: field === 'login'
															? 'username'
															: field === 'name'
																? 'given-name'
																: 'email'
												}
												autoCapitalize='none'
												spellCheck={false}
												aria-invalid={Boolean(error)}
												aria-describedby={
													error || hint ? `${id}-${field}-hint` : undefined
												}
												onChange={(event) => {
													setValues((previous) => ({
														...previous,
														[field]: event.target.value,
													}))
													setTouched((previous) => ({
														...previous,
														[field]: true,
													}))
												}}
												onBlur={() =>
													setTouched((previous) => ({
														...previous,
														[field]: true,
													}))
												}
											/>
											{field === 'password' && (
												<button
													className='password-toggle'
													type='button'
													aria-label={
														visible ? 'Скрыть пароль' : 'Показать пароль'
													}
													aria-pressed={visible}
													onClick={() => setVisible(!visible)}
												>
													<Icon name={visible ? 'eyeOff' : 'eye'} size={19} />
												</button>
											)}
										</div>
										{(error || hint) && (
											<p
												className={`field-hint ${error ? 'field-error' : ''}`}
												id={`${id}-${field}-hint`}
												aria-live='polite'
											>
												{error || hint}
											</p>
										)}
									</div>
								)
							})}
							{mode === 'login' && (
								<label className='remember'>
									<input
										type='checkbox'
										disabled={pending}
										checked={remember}
										onChange={(event) => setRemember(event.target.checked)}
									/>
									<span>Запомнить вход</span>
								</label>
							)}
							{error && (
								<p className='field-hint field-error' role='alert'>
									{error}
								</p>
							)}
							<button
								disabled={pending}
								type='submit'
								className='primary-button'
							>
								{pending
									? 'Подождите…'
									: mode === 'login'
										? 'Войти в NightFall'
										: 'Создать аккаунт'}
							</button>
						</form>
						<div className='auth-bottom'>
							<span className='small-moon'>
								<Icon name='moon' size={18} />
							</span>
							<span>Пусть ваши расходы будут предсказуемыми.</span>
						</div>
					</div>
				</section>
				<AuthPreview />
			</main>
			<footer className='page-footer'>
				<span>© {new Date().getFullYear()} NightFall</span>
				<span>Меньше забот о регулярном.</span>
				<span>
					Сделано для спокойствия <Icon name='moon' size={14} />
				</span>
			</footer>
		</div>
	)
}

export type Mode = 'login' | 'register'
export type Field = 'login' | 'name' | 'email' | 'password'
export type Values = Record<Field, string>

export const initialValues: Values = {
	login: '',
	name: '',
	email: '',
	password: '',
}

export function validate(field: Field, value: string): string {
	switch (field) {
		case 'login':
			return /^[\x21-\x7E]{3,24}$/.test(value)
				? ''
				: 'От 3 до 24 символов: латиница, цифры и спецсимволы ASCII, без пробелов.'
		case 'name':
			return value === '' || /^[\p{L}][\p{L} '-]{0,49}$/u.test(value.trim())
				? ''
				: 'До 50 символов: буквы, пробел, дефис или апостроф.'
		case 'email':
			return /^(?=.{1,254}$)[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+(?:\.[A-Za-z0-9!#$%&'*+/=?^_`{|}~-]+)*@(?:[A-Za-z0-9](?:[A-Za-z0-9-]{0,61}[A-Za-z0-9])?\.)+[A-Za-z]{2,63}$/.test(
				value,
			)
				? ''
				: 'Укажите почту в формате name@example.ru.'
		case 'password':
			return /^(?=.{8,72}$)(?=.*[A-Za-z])(?=.*\d)\S+$/u.test(value)
				? ''
				: 'От 8 до 72 символов, латинская буква и цифра, без пробелов.'
	}
}

export function fieldsFor(mode: Mode): Field[] {
	return mode === 'login'
		? ['login', 'password']
		: ['login', 'name', 'email', 'password']
}

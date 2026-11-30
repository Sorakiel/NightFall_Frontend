export const viewTitles = {
	overview: 'Обзор расходов',
	balance: 'Обзор расходов',
	expense: 'Расходы за месяц',
	history: 'Расходы по месяцам',
	transactions: 'Платежи',
}
export type View = keyof typeof viewTitles
export type Theme = 'dark' | 'light'
export interface Insight {
	label: string
	title: string
	detail: string
	value?: string
	href: string
	linkLabel: string
}

import type { ReactNode } from 'react'

export function Icon({
	name,
	size = 20,
}: {
	name:
		| 'moon'
		| 'user'
		| 'lock'
		| 'mail'
		| 'eye'
		| 'eyeOff'
		| 'check'
		| 'spark'
		| 'grid'
		| 'chart'
		| 'plus'
		| 'logout'
		| 'search'
		| 'sun'
		| 'expand'
		| 'subscriptions'
		| 'statistics'
		| 'filter'
		| 'sort'
		| 'transfer'
		| 'tag'
		| 'clock'
		| 'trash'
		| 'pencil'
		| 'close'
		| 'arrow-up'
		| 'chevron-left'
	size?: number
}) {
	const paths: Record<typeof name, ReactNode> = {
		moon: (
			<>
				<path d='M20.5 14A8.8 8.8 0 0 1 10 3.5 9 9 0 1 0 20.5 14Z' />
				<path d='m18 2 1 3 3 1-3 1-1 3-1-3-3-1 3-1Z' />
			</>
		),
		user: (
			<>
				<circle cx='12' cy='8' r='3.5' />
				<path d='M5 21v-2a7 7 0 0 1 14 0v2' />
			</>
		),
		lock: (
			<>
				<rect x='5' y='10' width='14' height='11' rx='3' />
				<path d='M8 10V7a4 4 0 0 1 8 0v3M12 14v3' />
			</>
		),
		mail: (
			<>
				<rect x='3' y='5' width='18' height='14' rx='3' />
				<path d='m3 7 9 6 9-6' />
			</>
		),
		eye: (
			<>
				<path d='M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12Z' />
				<circle cx='12' cy='12' r='3' />
			</>
		),
		eyeOff: (
			<>
				<path d='m3 3 18 18M10.6 5.1 12 5c6 0 10 7 10 7a21 21 0 0 1-3 3.7M6.5 6.5A24 24 0 0 0 2 12s4 7 10 7c1.9 0 3.6-.7 5.1-1.7M10 10a3 3 0 0 0 4 4' />
			</>
		),
		check: <path d='m5 12 4 4L19 6' />,
		clock: (
			<>
				<circle cx='12' cy='12' r='8.5' />
				<path d='M12 7.5v5l3 2' />
			</>
		),
		trash: <path d='M4 7h16M9 7V4h6v3m3 0-1 13H7L6 7m4 4v5m4-5v5' />,
		pencil: (
			<path d='m14.5 6.5 3 3M5 19l4-1 10-10a2.12 2.12 0 0 0-3-3L6 15l-1 4Z' />
		),
		close: <path d='m6 6 12 12M18 6 6 18' />,
		'arrow-up': <path d='M12 19V5m-6 6 6-6 6 6' />,
		'chevron-left': <path d='m14 7-5 5 5 5' />,
		spark: (
			<>
				<path d='m12 3 2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5Z' />
				<path d='m20 2 .7 1.3L22 4l-1.3.7L20 6l-.7-1.3L18 4l1.3-.7Z' />
			</>
		),
		grid: (
			<>
				<rect x='3' y='3' width='7' height='7' rx='2' />
				<rect x='14' y='3' width='7' height='7' rx='2' />
				<rect x='3' y='14' width='7' height='7' rx='2' />
				<rect x='14' y='14' width='7' height='7' rx='2' />
			</>
		),
		chart: (
			<>
				<path d='M4 3v17h17M9 15V9m5 6V5m5 10v-4' />
			</>
		),
		plus: <path d='M12 5v14M5 12h14' />,
		sort: <path d='M9 10v10m-4-4 4 4 4-4m2-2V4m-4 4 4-4 4 4' />,
		filter: <path d='M4 6h16M7 12h10m-7 6h4' />,
		transfer: (
			<>
				<path d='M5 7h15M5 7l4-4M5 7l4 4M19 17H4m15 0-4-4m4 4-4 4' />
			</>
		),
		tag: (
			<>
				<path d='m3 3 8 .1L21 13l-8 8L3 11V3Z' />
				<circle cx='7' cy='7' r='1' />
			</>
		),
		sun: (
			<>
				<circle cx='12' cy='12' r='4' />
				<path d='M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5' />
			</>
		),
		expand: <path d='M7 17 17 7M7 7h10v10' />,
		subscriptions: (
			<>
				<rect x='3' y='6' width='18' height='14' rx='3' />
				<path d='M7 3h10M3 11h18m-14 5h4' />
			</>
		),
		statistics: (
			<>
				<path d='M12 3v9h9A9 9 0 0 0 12 3Z' />
				<path d='M8 4a9 9 0 1 0 12 12' />
			</>
		),
		search: (
			<>
				<circle cx='10' cy='10' r='6.5' />
				<path d='m15 15 5 5' />
			</>
		),
		logout: (
			<>
				<path d='M9 4H5v16h4m6-12 4 4-4 4m-5-4h9' />
			</>
		),
	}
	return (
		<svg
			width={size}
			height={size}
			viewBox='0 0 24 24'
			fill='none'
			stroke='currentColor'
			strokeWidth='1.6'
			strokeLinecap='round'
			strokeLinejoin='round'
			aria-hidden='true'
		>
			{paths[name]}
		</svg>
	)
}

export function Brand() {
	return (
		<a className='brand' href='/' aria-label='NightFall - главная'>
			<span className='brand-mark'>
				<Icon name='moon' size={25} />
			</span>
			<span>
				NightFall<span className='brand-dot'>.</span>
			</span>
		</a>
	)
}

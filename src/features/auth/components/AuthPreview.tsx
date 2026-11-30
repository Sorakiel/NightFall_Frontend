import { Icon } from '../../../ui'
const services = [
	{
		name: 'Spotify',
		category: 'Музыка',
		amount: '299 ₽',
		date: 'Сегодня',
		mark: '≋',
		style: 'spotify',
	},
	{
		name: 'Netflix',
		category: 'Развлечения',
		amount: '799 ₽',
		date: 'Завтра',
		mark: 'N',
		style: 'netflix',
	},
	{
		name: 'iCloud+',
		category: 'Хранилище',
		amount: '149 ₽',
		date: '24 декабря',
		mark: '☁',
		style: 'icloud',
	},
]

export default function AuthPreview() {
	return (
		<aside className='showcase' aria-label='Пример интерфейса NightFall'>
			<div className='showcase-top'>
				<span className='eyebrow'>МЕНЬШЕ РУТИНЫ. БОЛЬШЕ КОНТРОЛЯ.</span>
			</div>
			<div className='showcase-heading'>
				<h2>
					Знайте, куда
					<br />
					уходят ваши деньги<span>.</span>
				</h2>
				<p>
					Все подписки и регулярные расходы -<br className='desktop-break' /> в
					одном спокойном пространстве.
				</p>
			</div>
			<div className='dashboard-preview'>
				<div className='preview-toolbar'>
					<span>
						<Icon name='grid' size={15} /> Обзор расходов
					</span>
					<span>
						Декабрь <span className='tiny-chevron'>⌄</span>
					</span>
				</div>
				<div className='preview-grid'>
					<section className='mini-card budget'>
						<div className='mini-card-title'>
							Расходы за месяц <Icon name='chart' size={15} />
						</div>
						<div className='gauge'>
							<svg viewBox='0 0 240 136' aria-hidden='true'>
								<defs>
									<linearGradient id='gauge' x1='0' y1='0' x2='1' y2='0'>
										<stop stopColor='#5554ef' />
										<stop offset='1' stopColor='#9691ff' />
									</linearGradient>
								</defs>
								<path className='gauge-track' d='M22 116a98 98 0 0 1 196 0' />
								<path
									className='gauge-progress'
									d='M22 116a98 98 0 0 1 196 0'
									pathLength='100'
									strokeDasharray='64 100'
								/>
							</svg>
							<div className='gauge-value'>
								<span>Уже оплачено</span>
								<strong>
									8 450 <small>₽</small>
								</strong>
							</div>
						</div>
						<div className='gauge-caption'>
							<span>
								<i /> 64% от плана
							</span>
							<span>из 13 200 ₽</span>
						</div>
					</section>
					<section className='mini-card month-chart'>
						<div className='mini-card-title'>
							По месяцам <Icon name='chart' size={15} />
						</div>
						<strong>
							13 200 <small>₽</small>
						</strong>
						<span className='chart-subtitle'>План на декабрь</span>
						<div className='bars' aria-hidden='true'>
							{[42, 63, 53, 78, 66, 92].map((h, i) => (
								<div
									className={i === 5 ? 'bar-column current' : 'bar-column'}
									key={i}
								>
									<div style={{ height: `${h}%` }} />
									<span>{['Июл', 'Авг', 'Сен', 'Окт', 'Ноя', 'Дек'][i]}</span>
								</div>
							))}
						</div>
					</section>
				</div>
				<section className='mini-card upcoming'>
					<div className='mini-card-title'>
						Ближайшие платежи <span>3 подписки</span>
					</div>
					{services.map((service) => (
						<div className='service-row' key={service.name}>
							<span className={`service-icon ${service.style}`}>
								{service.mark}
							</span>
							<div className='service-name'>
								<strong>{service.name}</strong>
								<span>{service.category}</span>
							</div>
							<span className='service-date'>{service.date}</span>
							<strong className='service-amount'>{service.amount}</strong>
						</div>
					))}
				</section>
			</div>
			<div className='showcase-bottom'>
				<span className='feature-symbol'>
					<Icon name='spark' />
				</span>
				<div>
					<strong>Ничего лишнего. Всё важное.</strong>
					<p>Планируйте расходы, а не вспоминайте о них.</p>
				</div>
			</div>
		</aside>
	)
}

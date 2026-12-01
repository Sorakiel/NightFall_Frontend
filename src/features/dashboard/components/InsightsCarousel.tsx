import { useEffect, useRef, useState } from 'react'
import { Icon } from '../../../ui'
import { INSIGHT_POCKET_PATH } from '../model/insightPocket'
import type { Insight } from '../model/types'
export default function InsightsCarousel({ slides }: { slides: Insight[] }) {
	const [index, setIndex] = useState(0)
	const [previousIndex, setPreviousIndex] = useState<number | null>(null)
	const [direction, setDirection] = useState('forward')
	useEffect(() => {
		const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
		const stopMotion = () => {
			if (preference.matches) setPreviousIndex(null)
		}
		preference.addEventListener('change', stopMotion)
		return () => preference.removeEventListener('change', stopMotion)
	}, [])
	function selectSlide(position: number, step = position > index ? 1 : -1) {
		if (position === index) return
		setPreviousIndex(
			window.matchMedia('(prefers-reduced-motion: reduce)').matches
				? null
				: index,
		)
		setDirection(step > 0 ? 'forward' : 'backward')
		setIndex(position)
	}
	const touch = useRef<{
		x: number
		y: number
	} | null>(null)
	const slide = slides[index]
	const move = (offset: number) =>
		selectSlide((index + offset + slides.length) % slides.length, offset)
	return (
		<section
			className='insight-card'
			aria-label='Важное о расходах'
			aria-roledescription='карусель'
			tabIndex={0}
			onKeyDown={(event) => {
				if (event.target !== event.currentTarget) return
				if (event.key === 'ArrowRight' || event.key === 'ArrowLeft') {
					event.preventDefault()
					move(event.key === 'ArrowRight' ? 1 : -1)
				}
			}}
			onTouchStart={(event) => {
				touch.current = {
					x: event.touches[0].clientX,
					y: event.touches[0].clientY,
				}
			}}
			onTouchEnd={(event) => {
				if (!touch.current) return
				const dx = event.changedTouches[0].clientX - touch.current.x
				const dy = event.changedTouches[0].clientY - touch.current.y
				if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy))
					move(dx < 0 ? 1 : -1)
				touch.current = null
			}}
		>
			<div className='insight-grid' aria-hidden='true' />
			<span className='insight-label' key={index}>
				<Icon name='spark' size={14} />
				{slide.label}
			</span>
			<div className='insight-bottom'>
				<div
					className='insight-navigation'
					role='group'
					aria-label='Подсказки о расходах'
				>
					{slides.map((item, position) => (
						<button
							key={item.label}
							aria-label={`Показать подсказку ${position + 1}: ${item.label}`}
							aria-pressed={position === index}
							onClick={() => selectSlide(position)}
						/>
					))}
				</div>
				<div className='insight-content-viewport' data-direction={direction}>
					{previousIndex !== null && (
						<div
							className='insight-content insight-slide-leave'
							key={`old-${previousIndex}`}
							aria-hidden='true'
						>
							<p>{slides[previousIndex].detail}</p>
							<h2>{slides[previousIndex].title}</h2>
							{slides[previousIndex].value && (
								<strong>{slides[previousIndex].value}</strong>
							)}
						</div>
					)}
					<div
						className={`insight-content ${previousIndex !== null ? 'insight-slide-enter' : ''}`}
						key={index}
						aria-live='polite'
						aria-atomic='true'
						onAnimationEnd={(event) => {
							if (event.target === event.currentTarget) setPreviousIndex(null)
						}}
					>
						<p>{slide.detail}</p>
						<h2>{slide.title}</h2>
						{slide.value && <strong>{slide.value}</strong>}
					</div>
				</div>
			</div>
			<svg className='insight-cutout' viewBox='0 0 80 80' aria-hidden='true'>
				<path d={INSIGHT_POCKET_PATH} />
			</svg>
			<a
				className='insight-open'
				href={slide.href}
				aria-label={slide.linkLabel}
			>
				<Icon name='expand' size={19} />
			</a>
		</section>
	)
}

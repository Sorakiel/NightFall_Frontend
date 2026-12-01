import { useEffect, useId, useRef, useState } from 'react'
import type { Payment } from '../../../demoData'
import type { View } from '../model/types'
const PAYMENT_BATCH_SIZE = 6
export function usePaymentTable({
	current,
	month,
	view,
	searchRequest,
}: {
	current: Payment[]
	month: string
	view: View
	searchRequest: number
}) {
	const [search, setSearch] = useState('')
	const [status, setStatus] = useState('all')
	const [filtersOpen, setFiltersOpen] = useState(false)
	const filterId = useId()
	const searchInput = useRef<HTMLInputElement>(null)
	const [visibleCount, setVisibleCount] = useState(PAYMENT_BATCH_SIZE)
	const tableScroll = useRef<HTMLDivElement>(null)
	const loadMoreMarker = useRef<HTMLDivElement>(null)
	const filtered = current.filter(
		(payment) =>
			`${payment.name} ${payment.category}`
				.toLocaleLowerCase('ru')
				.includes(search.trim().toLocaleLowerCase('ru')) &&
			(status === 'all' || (status === 'paid' ? payment.paid : !payment.paid)),
	)
	const hasMore = visibleCount < filtered.length
	function resetRows() {
		setVisibleCount(PAYMENT_BATCH_SIZE)
		tableScroll.current?.scrollTo({ top: 0 })
	}
	useEffect(() => {
		const root = tableScroll.current
		const marker = loadMoreMarker.current
		if (!root || !marker || !hasMore) return
		const observer = new IntersectionObserver(
			(entries) => {
				if (entries.some((entry) => entry.isIntersecting)) {
					setVisibleCount((count) =>
						Math.min(count + PAYMENT_BATCH_SIZE, filtered.length),
					)
				}
			},
			{ root, threshold: 0 },
		)
		observer.observe(marker)
		return () => observer.disconnect()
	}, [hasMore, visibleCount, filtered.length, month, search, status, view])
	useEffect(() => {
		resetRows()
	}, [month])
	useEffect(() => {
		if (searchRequest) setFiltersOpen(true)
	}, [searchRequest])

	// Wait for the filter panel to be committed before focusing its input.
	useEffect(() => {
		if (
			!filtersOpen ||
			!searchRequest ||
			(view !== 'overview' && view !== 'transactions')
		)
			return
		const frame = requestAnimationFrame(() => searchInput.current?.focus())
		return () => cancelAnimationFrame(frame)
	}, [filtersOpen, searchRequest, view])

	return {
		filtersOpen,
		setFiltersOpen,
		filterId,
		search,
		setSearch,
		status,
		setStatus,
		filtered,
		visibleCount,
		tableScroll,
		loadMoreMarker,
		searchInput,
		resetRows,
	}
}

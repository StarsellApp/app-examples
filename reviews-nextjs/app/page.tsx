'use client'

import { type Admin, connectAdmin } from '@startappil/starsell/admin'
import { useEffect, useState } from 'react'
import type { Review } from '@/lib/db'

const STATUS = { waiting: 'Waiting for you', shown: 'Shown', hidden: 'Hidden' }

export default () => {
	const [admin, setAdmin] = useState<Admin | null>(null)
	const [reviews, setReviews] = useState<Review[] | null>(null)
	const [error, setError] = useState('')

	useEffect(() => {
		const start = async () => {
			const connected = await connectAdmin()
			setAdmin(connected)
			const res = await connected.fetch('/api/reviews')
			if (res.ok) setReviews(await res.json())
			else setError('You need the Products permission.')
		}
		start().catch(e => setError(e.message))
	}, [])

	const decide = async (review: Review, status: 'shown' | 'hidden') => {
		const res = await admin!.fetch('/api/reviews', {
			method: 'POST',
			headers: { 'content-type': 'application/json' },
			body: JSON.stringify({ id: review.id, status }),
		})
		if (!res.ok) return admin!.toast('That did not save. Try again.', 'error')
		setReviews(list => list!.map(r => (r.id === review.id ? { ...r, status } : r)))
		admin!.toast(status === 'shown' ? 'The review is on the store' : 'The review is hidden')
	}

	if (error) return <p>{error}</p>
	if (!reviews) return <p>Loading...</p>
	return (
		<main>
			<h1>Reviews</h1>
			{reviews.length === 0 && <p>No reviews yet. New ones wait here until you show them.</p>}
			{reviews.map(r => (
				<article key={r.id}>
					<strong>
						{r.name}, {r.rating}/5
					</strong>{' '}
					<small>
						{STATUS[r.status]}
						{r.verified ? ', bought it' : ''}
					</small>
					<p dir="auto">{r.text}</p>
					{r.status !== 'shown' && (
						<button type="button" onClick={() => decide(r, 'shown')}>
							Show
						</button>
					)}
					{r.status !== 'hidden' && (
						<button type="button" onClick={() => decide(r, 'hidden')}>
							Hide
						</button>
					)}
					<button type="button" onClick={() => admin!.open(`/products/${r.product_id}`)}>
						Open product
					</button>
				</article>
			))}
		</main>
	)
}

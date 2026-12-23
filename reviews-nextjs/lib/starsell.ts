import { createApp } from '@startappil/starsell'
import * as db from './db'

/** Part of the money back is still a purchase. */
const PAID = ['paid', 'partially_refunded']

const build = () => {
	const app = createApp()

	// https://some-store.co.il/apps/reviews/<product id>. The same for everyone, so Starsell may keep it for a minute.
	app.live.get('/:productId', ({ params }) =>
		Response.json({ reviews: db.shown(params.productId!) }, { headers: { 'cache-control': 'public, max-age=60' } }),
	)

	app.live.post('/:productId', async ({ params, customer, body }) => {
		if (!customer) return Response.json({ error: 'sign_in' }, { status: 401 })
		const rating = Number(body?.rating)
		const text = String(body?.text ?? '').trim()
		if (!Number.isInteger(rating) || rating < 1 || rating > 5 || !text || text.length > 2000)
			return Response.json({ error: 'invalid' }, { status: 422 })
		// Throws when there is no such product, so nobody fills the database with made-up ids.
		const product = await app.products.get(params.productId!)
		db.save({
			product_id: product.id,
			customer_id: customer.id,
			name: customer.name?.split(' ')[0] || 'Customer',
			rating,
			text,
			verified: await bought(customer.email, product.id),
		})
		return { waiting: true }
	})

	/** Whether one of the customer's paid orders has the product. */
	const bought = async (email: string | null | undefined, productId: string) => {
		if (!email) return false
		for await (const order of app.orders.all({ email }))
			if (PAID.includes(order.payment_status) && order.items.some(item => item.product_id === productId)) return true
		return false
	}

	return app
}

let app: ReturnType<typeof build> | undefined

/** Made on the first request, so `next build` runs without the secret. */
export const starsell = () => {
	app ??= build()
	return app
}

import { createApp, FRAME_HEADERS } from '@startappil/starsell'
import express from 'express'
import * as points from './points.js'

const app = createApp()

await app.fields.define([
	{ on: 'customer', key: 'level', type: 'text', label: 'Level', theme: true },
	{ on: 'customer', key: 'points', type: 'number', label: 'Points', theme: true },
])

/** Puts what the database knows on the customer in the store, where the theme and the admin show it. */
const show = customer =>
	app.customers.set(customer._id, { points: customer.points, level: points.levelOf(customer.earned) })

app.on('order.paid', async (order, event) => {
	// A test from the admin carries a real order: it must not give real points.
	if (event.test || order.test || !order.customer_id) return
	await points.count(order.customer_id, order.customer.name, `order:${order.id}`, Math.floor(order.total_minor / 100))
	// Also after a repeat: the first time may have stopped before this line.
	await show(await points.find(order.customer_id))
})

app.on('refund.created', async (order, event) => {
	if (event.test || order.test || !order.customer_id) return
	const { refund } = event.data
	await points.count(order.customer_id, null, `refund:${refund.id}`, -Math.floor(refund.amount_minor / 100))
	await show(await points.find(order.customer_id))
})

// https://some-store.co.il/apps/loyalty/redeem
app.live.post('/redeem', async ({ customer }) => {
	if (!customer) return Response.json({ error: 'sign_in' }, { status: 401 })
	const left = await points.spend(customer.id, points.POINTS_PER_REWARD)
	if (!left) return Response.json({ error: 'not_enough' }, { status: 409 })
	const code = points.newCode()
	try {
		await app.discounts.create({
			method: 'code',
			code,
			kind: 'amount_off_order',
			value: { type: 'fixed', value: points.REWARD_MINOR },
			// Only this customer, and once.
			eligibility: { kind: 'customers', values: [customer.id] },
			usage_limit: 1,
		})
	} catch (error) {
		await points.giveBack(customer.id, points.POINTS_PER_REWARD)
		throw error
	}
	await show(left)
	return { code, points: left.points }
})

const server = express()
server.use(app.middleware())
server.use(express.json())
server.use((_req, res, next) => {
	res.set(FRAME_HEADERS)
	next()
})

// The admin page's own calls. The session says who is asking; without one there is no answer.
server.get('/api/customers', async (req, res) => {
	const session = app.session(req)
	if (!session?.user.permissions.includes('customers')) return res.status(403).json({ error: 'forbidden' })
	const list = await points.top()
	res.json(list.map(c => ({ id: c._id, name: c.name, points: c.points, level: points.levelOf(c.earned) })))
})

server.use(express.static('dist'))

const port = Number(process.env.PORT ?? 3000)
server.listen(port, () => console.log(`Loyalty is on http://localhost:${port}`))

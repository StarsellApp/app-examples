import { readFile } from 'node:fs/promises'
import { createServer } from 'node:http'
import { fileURLToPath } from 'node:url'
import { createApp, FRAME_HEADERS } from '@startappil/starsell'

const app = createApp()

const files = {
	'/': [new URL('page.html', import.meta.url), 'text/html; charset=utf-8'],
	'/page.js': [new URL('page.js', import.meta.url), 'text/javascript'],
	// The SDK's browser part, served as it is: no bundler needed.
	'/starsell-admin.js': [import.meta.resolve('@startappil/starsell/admin'), 'text/javascript'],
}

/** Units and money per product over the last days, best first. */
const report = async (days, currency) => {
	const after = new Date(Date.now() - days * 86_400_000).toISOString()
	const products = new Map()
	let skipped = 0
	for await (const order of app.orders.all({ created_after: after, payment_status: 'paid', limit: 100 })) {
		if (order.status === 'cancelled') continue
		// Amounts are in the order's currency: adding dollars to shekels would be wrong.
		if (order.currency !== currency) {
			skipped++
			continue
		}
		for (const item of order.items) {
			const id = item.product_id ?? item.title
			const row = products.get(id) ?? { id: item.product_id, title: item.title, units: 0, minor: 0 }
			row.units += item.quantity
			row.minor += item.price_minor * item.quantity - item.discount_minor
			products.set(id, row)
		}
	}
	return { rows: [...products.values()].sort((a, b) => b.minor - a.minor), skipped }
}

const json = (res, status, value) =>
	res.writeHead(status, { 'content-type': 'application/json', 'cache-control': 'no-store' }).end(JSON.stringify(value))

createServer(async (req, res) => {
	try {
		const url = new URL(req.url, 'http://localhost')
		const file = Object.hasOwn(files, url.pathname) && files[url.pathname]
		if (file) {
			const body = await readFile(fileURLToPath(file[0]))
			return res.writeHead(200, { 'content-type': file[1], ...FRAME_HEADERS }).end(body)
		}
		if (url.pathname !== '/api/report') return json(res, 404, { error: 'not_found' })
		const session = app.session(req)
		if (!session?.user.permissions.includes('orders')) return json(res, 403, { error: 'forbidden' })
		const days = [7, 30, 90].includes(Number(url.searchParams.get('days'))) ? Number(url.searchParams.get('days')) : 30
		json(res, 200, await report(days, session.store.currency))
	} catch (error) {
		console.error(error)
		if (res.headersSent) res.end()
		else json(res, 500, { error: 'internal' })
	}
}).listen(Number(process.env.PORT ?? 3000), () => console.log('The report is running'))

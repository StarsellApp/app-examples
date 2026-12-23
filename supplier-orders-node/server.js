import { timingSafeEqual } from 'node:crypto'
import { createServer } from 'node:http'
import { createApp, StarsellError } from '@startappil/starsell'
import { send, toSupplier } from './supplier.js'

const app = createApp()

// The supplier's number is kept on the order itself, so this app needs no database.
await app.fields.define([{ on: 'order', key: 'supplier_id', type: 'text', label: 'Supplier order' }])

/** The order's lines don't carry a SKU, so it comes from the product. */
const withSkus = async order => {
	const ids = [...new Set(order.items.map(item => item.product_id).filter(Boolean))]
	const products = new Map(await Promise.all(ids.map(async id => [id, await app.products.get(id)])))
	return {
		...order,
		items: order.items.map(item => {
			const variants = products.get(item.product_id)?.variants ?? []
			return { ...item, sku: (variants.find(v => v.id === item.variant_id) ?? variants[0])?.sku ?? null }
		}),
	}
}

app.on('order.paid', async (order, event) => {
	if (event.test || order.test) return
	if ((await app.orders.values(order.id)).supplier_id) return
	const out = toSupplier(await withSkus(order))
	if (!out.lines.length) return
	const missing = out.lines.filter(line => !line.sku).map(line => line.name)
	if (missing.length) {
		// Trying again won't add a SKU: tell the team on the order instead.
		await app.orders.update(order.id, { note: `Not sent to the supplier. No SKU on: ${missing.join(', ')}` })
		return
	}
	// If this throws, Starsell sends the event again, for a day.
	const id = await send(out, order.id)
	await app.orders.set(order.id, { supplier_id: id })
	await app.orders.update(order.id, { fulfillment_status: 'sent_to_supplier', note: `Supplier order ${id}` })
})

const same = (a, b) => {
	const x = Buffer.from(a)
	const y = Buffer.from(b)
	return x.length === y.length && timingSafeEqual(x, y)
}

const readJson = async req => {
	let text = ''
	for await (const chunk of req) {
		text += chunk
		if (text.length > 100_000) throw new SyntaxError('Too big')
	}
	return JSON.parse(text)
}

/** POST /shipped from the supplier: { "id": "their number", "tracking": "RR123456789IL" } */
const shipped = async (req, res) => {
	const key = process.env.SUPPLIER_WEBHOOK_KEY
	if (!key || !same(req.headers.authorization ?? '', `Bearer ${key}`)) return res.writeHead(401).end()
	const { id, tracking } = await readJson(req)
	const [found] = (await app.orders.find({ key: 'supplier_id', value: String(id) })).data
	if (!found) return res.writeHead(404).end()
	// Starsell emails the customer that it shipped, with the tracking.
	await app.orders.update(found.id, { fulfillment_status: 'shipped', tracking: String(tracking) })
	res.writeHead(200).end('ok')
}

const fromStarsell = app.middleware()

createServer((req, res) =>
	fromStarsell(req, res, async error => {
		try {
			if (error) throw error
			if (req.method === 'POST' && req.url === '/shipped') return await shipped(req, res)
			res.writeHead(404).end()
		} catch (e) {
			console.error(e)
			const status = e instanceof SyntaxError ? 400 : e instanceof StarsellError ? 502 : 500
			if (!res.headersSent) res.writeHead(status)
			res.end()
		}
	}),
).listen(Number(process.env.PORT ?? 3000), () => console.log('Waiting for paid orders'))

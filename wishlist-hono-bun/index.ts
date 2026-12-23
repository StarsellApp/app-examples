import { Database } from 'bun:sqlite'
import { createApp } from '@startappil/starsell'
import { Hono } from 'hono'

const db = new Database('wishlist.db')
db.run('PRAGMA journal_mode = WAL')
db.run(`CREATE TABLE IF NOT EXISTS wishes (
	customer_id TEXT NOT NULL,
	product_id TEXT NOT NULL,
	created_at INTEGER NOT NULL DEFAULT (unixepoch()),
	PRIMARY KEY (customer_id, product_id)
)`)
const MAX = 200

const app = createApp()

await app.fields.define([{ on: 'product', key: 'wishes', type: 'number', label: 'On wishlists' }])

const signIn = () => Response.json({ error: 'sign_in' }, { status: 401 })

const wishesOf = (customerId: string) =>
	db
		.query<{ product_id: string }, [string]>(
			'SELECT product_id FROM wishes WHERE customer_id = ? ORDER BY created_at DESC, rowid DESC',
		)
		.all(customerId)
		.map(row => row.product_id)

/** The admin shows on each product how many people want it. */
const showCount = async (productId: string) => {
	const { n } = db.query<{ n: number }, [string]>('SELECT count(*) AS n FROM wishes WHERE product_id = ?').get(productId)!
	await app.products.set(productId, { wishes: n })
}

// https://some-store.co.il/apps/wishlist
app.live.get('/', async ({ customer }) => {
	if (!customer) return signIn()
	const products = await Promise.all(wishesOf(customer.id).slice(0, 24).map(id => app.products.get(id).catch(() => null)))
	return {
		ids: wishesOf(customer.id),
		products: products
			.filter(p => p?.status === 'active')
			.map(p => ({ id: p!.id, title: p!.title, url: p!.url, image: p!.image_url })),
	}
})

app.live.put('/:productId', async ({ customer, params }) => {
	if (!customer) return signIn()
	if (wishesOf(customer.id).length >= MAX) return Response.json({ error: 'full' }, { status: 409 })
	const product = await app.products.get(params.productId!).catch(() => null)
	if (!product) return Response.json({ error: 'not_found' }, { status: 404 })
	db.run('INSERT OR IGNORE INTO wishes (customer_id, product_id) VALUES (?, ?)', [customer.id, product.id])
	await showCount(product.id)
	return { wished: true }
})

app.live.delete('/:productId', async ({ customer, params }) => {
	if (!customer) return signIn()
	const { changes } = db.run('DELETE FROM wishes WHERE customer_id = ? AND product_id = ?', [
		customer.id,
		params.productId!,
	])
	if (changes) await showCount(params.productId!)
	return { wished: false }
})

const server = new Hono()
server.get('/', c => c.text('The wishlist is running'))
server.all('/starsell/*', c => app.fetch(c.req.raw))

export default { port: Number(process.env.PORT ?? 3000), fetch: server.fetch }

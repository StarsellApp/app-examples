import { createApp } from '@startappil/starsell'

const app = createApp()

await app.fields.define([{ on: 'product', key: 'badge', type: 'text', label: 'Badge', theme: true }])

const NEW_DAYS = 14
const LAST_UNITS = 3

const items: { id: string; values: { badge: string | null } }[] = []
for await (const product of app.products.all({ status: 'active', limit: 100 })) {
	const stock = product.variants.map(v => (v.continue_selling ? null : v.stock))
	// null is stock nobody counts, so it is never the last units.
	const left = stock.some(n => n === null) ? null : stock.reduce<number>((sum, n) => sum + Math.max(0, n!), 0)
	const isNew = Date.now() - Date.parse(product.created_at) < NEW_DAYS * 86_400_000
	const badge = left && left <= LAST_UNITS ? 'last' : isNew ? 'new' : null
	items.push({ id: product.id, values: { badge } })
}
await app.products.setMany(items)
console.log(`${items.filter(i => i.values.badge).length} of ${items.length} products have a badge`)

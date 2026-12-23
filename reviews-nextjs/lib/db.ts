import { mkdirSync } from 'node:fs'
import { DatabaseSync } from 'node:sqlite'

/** SQLite in a file, for a server with a disk. On a host without one (Vercel), use a hosted database here. */
export interface Review {
	id: number
	product_id: string
	customer_id: string
	name: string
	rating: number
	text: string
	verified: number
	status: 'waiting' | 'shown' | 'hidden'
	created_at: string
}

const open = () => {
	mkdirSync('data', { recursive: true })
	const db = new DatabaseSync('data/reviews.db', { timeout: 5000 })
	db.exec(`
		CREATE TABLE IF NOT EXISTS reviews (
			id INTEGER PRIMARY KEY,
			product_id TEXT NOT NULL,
			customer_id TEXT NOT NULL,
			name TEXT NOT NULL,
			rating INTEGER NOT NULL,
			text TEXT NOT NULL,
			verified INTEGER NOT NULL,
			status TEXT NOT NULL DEFAULT 'waiting',
			created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
			UNIQUE (product_id, customer_id)
		)
	`)
	return db
}

let db: DatabaseSync | undefined
const get = () => {
	db ??= open()
	return db
}

/** A customer has one review per product: a new one takes the old one's place and waits again. */
export const save = (r: Pick<Review, 'product_id' | 'customer_id' | 'name' | 'rating' | 'text'> & { verified: boolean }) =>
	get()
		.prepare(
			`INSERT INTO reviews (product_id, customer_id, name, rating, text, verified) VALUES (?, ?, ?, ?, ?, ?)
			ON CONFLICT (product_id, customer_id) DO UPDATE SET
				name = excluded.name, rating = excluded.rating, text = excluded.text, verified = excluded.verified,
				status = 'waiting'`,
		)
		.run(r.product_id, r.customer_id, r.name, r.rating, r.text, r.verified ? 1 : 0)

export const shown = (productId: string) =>
	get()
		.prepare(
			`SELECT id, name, rating, text, verified, created_at FROM reviews
			WHERE product_id = ? AND status = 'shown' ORDER BY id DESC LIMIT 50`,
		)
		.all(productId)

export const all = () =>
	get()
		.prepare(`SELECT * FROM reviews ORDER BY status = 'waiting' DESC, id DESC LIMIT 200`)
		.all() as unknown as Review[]

/** Shows or hides a review. Returns its product, or null when there is no such review. */
export const decide = (id: number, status: 'shown' | 'hidden') => {
	const row = get().prepare('UPDATE reviews SET status = ? WHERE id = ? RETURNING product_id').get(status, id)
	return row ? String(row.product_id) : null
}

export const summary = (productId: string) => {
	const row = get()
		.prepare(`SELECT avg(rating) AS rating, count(*) AS reviews FROM reviews WHERE product_id = ? AND status = 'shown'`)
		.get(productId) as { rating: number | null; reviews: number }
	return { rating: row.rating === null ? null : Math.round(row.rating * 10) / 10, reviews: row.reviews }
}

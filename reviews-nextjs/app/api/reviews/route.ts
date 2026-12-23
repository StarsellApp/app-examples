import * as db from '@/lib/db'
import { starsell } from '@/lib/starsell'

/** The admin page's own calls, for people who may work on products. */
const allowed = (request: Request) => starsell().session(request)?.user.permissions.includes('products') ?? false
const forbidden = () => Response.json({ error: 'forbidden' }, { status: 403 })

export const GET = (request: Request) => (allowed(request) ? Response.json(db.all()) : forbidden())

export const POST = async (request: Request) => {
	if (!allowed(request)) return forbidden()
	const { id, status } = await request.json()
	if (status !== 'shown' && status !== 'hidden') return Response.json({ error: 'invalid' }, { status: 422 })
	const productId = db.decide(Number(id), status)
	if (!productId) return Response.json({ error: 'not_found' }, { status: 404 })
	// The product card in the theme reads these.
	await starsell().products.set(productId, db.summary(productId))
	return Response.json({ ok: true })
}

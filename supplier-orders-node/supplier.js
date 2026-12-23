/** The one file to change for your supplier or ERP: how an order looks there, and how it is sent. */

export const toSupplier = order => ({
	reference: order.label,
	currency: order.currency,
	note: order.note,
	recipient: {
		name: order.customer.name,
		phone: order.customer.phone,
		email: order.customer.email,
		...order.shipping_address,
	},
	lines: order.items
		.filter(item => !item.digital)
		.map(item => ({ sku: item.sku, name: item.title, option: item.variant_name, quantity: item.quantity })),
})

/** Sends an order and returns the supplier's own number for it. Throws when it was not taken. */
export const send = async (order, key) => {
	const res = await fetch(process.env.SUPPLIER_URL, {
		method: 'POST',
		headers: {
			authorization: `Bearer ${process.env.SUPPLIER_KEY}`,
			'content-type': 'application/json',
			// The same on every try. Ask the supplier to refuse a key they have seen, so an order never ships twice.
			'idempotency-key': key,
		},
		body: JSON.stringify(order),
		signal: AbortSignal.timeout(8000),
	})
	if (!res.ok) throw new Error(`The supplier answered ${res.status}: ${(await res.text()).slice(0, 200)}`)
	const { id } = await res.json()
	return String(id)
}

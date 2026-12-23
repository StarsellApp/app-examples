import { createApp } from '@startappil/starsell'

const { SLACK_WEBHOOK_URL, TELEGRAM_BOT_TOKEN, TELEGRAM_CHAT_ID } = process.env

const post = async (name: string, url: string, body: unknown) => {
	const res = await fetch(url, {
		method: 'POST',
		headers: { 'content-type': 'application/json' },
		body: JSON.stringify(body),
		signal: AbortSignal.timeout(10_000),
	})
	if (!res.ok) throw new Error(`${name} answered ${res.status}: ${(await res.text()).slice(0, 200)}`)
}

const tell = async (text: string) => {
	if (SLACK_WEBHOOK_URL)
		// Slack reads <...> and & as markup, and names are typed by shoppers.
		await post('Slack', SLACK_WEBHOOK_URL, {
			text: text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;'),
		})
	if (TELEGRAM_BOT_TOKEN && TELEGRAM_CHAT_ID)
		await post('Telegram', `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
			chat_id: TELEGRAM_CHAT_ID,
			text,
			link_preview_options: { is_disabled: true },
		})
}

const money = (minor: number, currency: string) =>
	new Intl.NumberFormat('en', { style: 'currency', currency }).format(minor / 100)

const app = createApp()

app.on('order.paid', order =>
	tell(
		`${order.test ? '[Test] ' : ''}Order ${order.label}: ${money(order.total_minor, order.currency)}, ${order.item_count} items\n${order.admin_url}`,
	),
)

app.on('return.requested', (order, event) =>
	tell(`${event.data.return.label}: a customer asked to return items\n${order.admin_url}`),
)

app.on(['product.low_stock', 'product.out_of_stock'], (product, event) => {
	const { variant } = event.data
	const name = product.variants.length > 1 ? `${product.title} (${variant.name})` : product.title
	return tell(`${name}: ${variant.stock} left\n${product.admin_url}`)
})

app.on('order.supplier_problem', (order, event) => tell(`${order.label}: ${event.data.supplier}: ${event.data.message}`))

// Asks for new events every 15 seconds, so it runs anywhere: a small server, or a computer in the office. The last
// event told is kept in a file, so after a restart it goes on from there.
const cursor = Bun.file('.cursor')
app.poll({
	cursor: {
		load: async () => ((await cursor.exists()) ? cursor.text() : null),
		save: async id => {
			await Bun.write('.cursor', id)
		},
	},
})
console.log('Watching the store')

import { connectAdmin } from '/starsell-admin.js'

const $ = selector => document.querySelector(selector)
const note = text => {
	$('#note').textContent = text
}

let rows = []

const start = async () => {
	const admin = await connectAdmin()
	const { language, store } = admin.context
	const money = new Intl.NumberFormat(language, { style: 'currency', currency: store.currency })

	const load = async () => {
		note('Loading...')
		$('#csv').disabled = true
		const res = await admin.fetch(`/api/report?days=${$('#days').value}`)
		if (!res.ok) return note(res.status === 403 ? 'You need the Orders permission.' : 'The report did not load.')
		const report = await res.json()
		rows = report.rows
		$('table').hidden = !rows.length
		$('#csv').disabled = !rows.length
		$('tbody').replaceChildren(
			...rows.map(row => {
				const tr = document.createElement('tr')
				for (const text of [row.title, String(row.units), money.format(row.minor / 100)]) {
					const td = document.createElement('td')
					td.textContent = text
					tr.append(td)
				}
				return tr
			}),
		)
		note(
			[
				rows.length ? '' : 'No paid orders in this period.',
				report.skipped ? `${report.skipped} orders in other currencies are not counted.` : '',
			].join(' '),
		)
	}

	$('#days').addEventListener('change', load)
	$('#csv').addEventListener('click', () => {
		// A title that starts with = + - or @ would run as a formula in a spreadsheet.
		const cell = value => `"${String(value).replace(/^[=+\-@]/, "'$&").replaceAll('"', '""')}"`
		const lines = [['Product', 'Units', 'Sales'], ...rows.map(r => [r.title, r.units, (r.minor / 100).toFixed(2)])]
		const link = document.createElement('a')
		link.href = URL.createObjectURL(new Blob([`\uFEFF${lines.map(l => l.map(cell).join(',')).join('\r\n')}`]))
		link.download = 'sales-by-product.csv'
		link.click()
		URL.revokeObjectURL(link.href)
		admin.toast('The file is in your downloads')
	})
	await load()
}

start().catch(error => note(error.message))

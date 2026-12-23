import { createApp } from '@startappil/starsell'
import Papa from 'papaparse'

const dry = process.argv.includes('--dry')
const app = createApp()

const url = process.env.STOCK_CSV_URL
if (!url) throw new Error('Set STOCK_CSV_URL')
const res = await fetch(url, { signal: AbortSignal.timeout(60_000) })
if (!res.ok) throw new Error(`The stock file answered ${res.status}`)

const { data: rows } = Papa.parse<{ sku?: string; stock?: string }>(await res.text(), {
	header: true,
	skipEmptyLines: true,
	transformHeader: name => name.trim().toLowerCase(),
})
const stock = new Map<string, number>()
for (const row of rows) {
	const sku = row.sku?.trim().toLowerCase()
	const units = row.stock?.trim() ? Number(row.stock) : Number.NaN
	// An empty or odd number is not zero: leave that product alone.
	if (sku && Number.isInteger(units) && units >= 0) stock.set(sku, units)
}
// A broken or half-written file must not empty the store.
if (!stock.size) throw new Error('No usable rows in the stock file. Nothing changed')

const changes: { variant_id: string; set: number }[] = []
let known = 0
for await (const level of app.inventory.all({ limit: 100 })) {
	const units = level.sku ? stock.get(level.sku.trim().toLowerCase()) : undefined
	if (units === undefined) continue
	known++
	if (units === level.available) continue
	console.log(`${level.sku}  ${level.available} -> ${units}  ${level.title}`)
	changes.push({ variant_id: level.variant_id, set: units })
}

if (!dry)
	for (let i = 0; i < changes.length; i += 500)
		await app.inventory.adjust({ changes: changes.slice(i, i + 500), reason: 'count', note: 'Supplier stock file' })

console.log(`${stock.size} in the file, ${known} found in the store, ${changes.length} ${dry ? 'would change' : 'changed'}`)

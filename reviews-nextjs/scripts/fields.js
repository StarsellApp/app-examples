// Run once: tells the store which fields the app keeps on products.
import { createApp } from '@startappil/starsell'

const app = createApp()
await app.fields.define([
	{ on: 'product', key: 'rating', type: 'number', label: 'Rating', theme: true },
	{ on: 'product', key: 'reviews', type: 'number', label: 'Reviews', theme: true },
])
console.log('The fields are ready')

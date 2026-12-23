import { randomBytes } from 'node:crypto'
import { MongoClient } from 'mongodb'

/**
 * One document per customer:
 * { _id: customer id, name, points, earned, seen: [ids of orders and refunds already counted] }
 */
const client = await new MongoClient(process.env.MONGODB_URL ?? 'mongodb://localhost:27017/loyalty').connect()
const customers = client.db().collection('customers')
await customers.createIndex({ points: -1 })

/** A point for every whole unit of money (100 minor units). Every 100 points are 5 off. */
export const POINTS_PER_REWARD = 100
export const REWARD_MINOR = 500

export const levelOf = earned => (earned >= 5000 ? 'Platinum' : earned >= 1000 ? 'Gold' : 'Silver')

/**
 * Adds (or takes) points once per key. The key goes in with the points, in one write, so an event that arrives twice
 * counts once. Returns the customer, or null when it was counted before.
 */
export const count = async (customerId, name, key, points) => {
	try {
		return await customers.findOneAndUpdate(
			{ _id: customerId, seen: { $ne: key } },
			{ $inc: { points, earned: points }, $push: { seen: key }, ...(name ? { $set: { name } } : {}) },
			{ upsert: true, returnDocument: 'after' },
		)
	} catch (error) {
		// The customer is there and has this key: the upsert tried to add them again.
		if (error.code === 11000) return null
		throw error
	}
}

/** Takes points only if they are there, so two clicks at once can't spend them twice. */
export const spend = (customerId, points) =>
	customers.findOneAndUpdate(
		{ _id: customerId, points: { $gte: points } },
		{ $inc: { points: -points } },
		{ returnDocument: 'after' },
	)

export const giveBack = (customerId, points) => customers.updateOne({ _id: customerId }, { $inc: { points } })

export const find = customerId => customers.findOne({ _id: customerId })

export const top = () => customers.find({}, { projection: { seen: 0 } }).sort({ points: -1 }).limit(100).toArray()

export const newCode = () => `POINTS-${randomBytes(5).toString('hex').toUpperCase()}`

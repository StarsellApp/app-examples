import { connectAdmin } from '@startappil/starsell/admin'
import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'

const App = ({ admin }) => {
	const [customers, setCustomers] = useState(null)
	const [error, setError] = useState(null)

	useEffect(() => {
		admin
			.fetch('/api/customers')
			.then(async res => (res.ok ? setCustomers(await res.json()) : setError('You need the Customers permission.')))
			.catch(() => setError('The loyalty server did not answer.'))
	}, [admin])

	if (error) return <p>{error}</p>
	if (!customers) return <p>Loading...</p>
	return (
		<>
			<h1>Points at {admin.context.store.name}</h1>
			{customers.length === 0 && <p>Nobody has points yet. They start with the next paid order.</p>}
			{customers.length > 0 && (
				<table>
					<thead>
						<tr>
							<th>Customer</th>
							<th>Level</th>
							<th>Points</th>
						</tr>
					</thead>
					<tbody>
						{customers.map(c => (
							<tr key={c.id}>
								<td>
									<button type="button" onClick={() => admin.open(`/customers/${c.id}`)}>
										{c.name ?? 'No name'}
									</button>
								</td>
								<td>{c.level}</td>
								<td>{c.points}</td>
							</tr>
						))}
					</tbody>
				</table>
			)}
		</>
	)
}

const root = createRoot(document.getElementById('root'))
connectAdmin()
	.then(admin => root.render(<App admin={admin} />))
	.catch(error => root.render(<p>{error.message}</p>))

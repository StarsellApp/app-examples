import type { ReactNode } from 'react'
import './style.css'

export const metadata = { title: 'Reviews' }

export default ({ children }: { children: ReactNode }) => (
	<html lang="en" suppressHydrationWarning>
		<body>{children}</body>
	</html>
)

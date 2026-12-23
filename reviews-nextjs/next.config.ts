import { FRAME_HEADERS } from '@startappil/starsell'
import type { NextConfig } from 'next'

const config: NextConfig = {
	// The admin, and nobody else, may open the pages in a frame.
	headers: async () => [
		{ source: '/:path*', headers: Object.entries(FRAME_HEADERS).map(([key, value]) => ({ key, value })) },
	],
}

export default config

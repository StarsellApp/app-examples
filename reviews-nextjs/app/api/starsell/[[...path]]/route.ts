import { starsell } from '@/lib/starsell'

// Everything Starsell sends comes here: put https://your-server/api/starsell on the app's page.
const handle = (request: Request) => starsell().fetch(request)

export { handle as DELETE, handle as GET, handle as PATCH, handle as POST, handle as PUT }

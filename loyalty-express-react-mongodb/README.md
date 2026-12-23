# Loyalty points

Express, React (Vite) and MongoDB. Customers earn a point for every whole unit they pay, get a level, and turn 100 points into a discount code. The admin page lists who has points.

What it shows: events counted once, fields on customers, a live request that spends points safely, a one-time discount for one customer, a React page in the admin, a theme section.

## Set up

1. In the admin: **Apps > Create an app**, code name `loyalty`. Permissions: **Orders: Read**, **Customers: Read and change**, **Discounts: Read and change**, **Theme blocks**.
2. Copy the connection details into `.env` (see `.env.example`) and start MongoDB.
3. Run it:

```bash
npm install
npm run build
npm start
```

4. On the app's page set the addresses, with a tunnel while you build (`cloudflared tunnel --url http://localhost:3000`):
   - **App address**: `https://your-server`
   - **Server address** (paths on the store): `https://your-server`
   - **Events address**: `https://your-server`, with `order.paid` and `refund.created`
5. `npm run push`, then add **Loyalty points** to a page in Customize. Customers need to sign in, so turn on customer accounts in the store.

With another code name, change `loyalty` in `theme/sections/points.sx`.

Points count in the order's own currency. A store that sells in several should convert first, in `order.paid` in `server/index.js`.

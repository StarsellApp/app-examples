# Product reviews

Next.js, one project for everything: the store's requests, the admin page and its API. Signed-in customers write reviews, the store approves them in the admin, and the product shows its rating.

What it shows: Next.js route handlers with the SDK, a cached live request, checking that a customer bought the product, approving in the admin, fields that product cards can read.

## Set up

1. In the admin: **Apps > Create an app**, code name `reviews`. Permissions: **Orders: Read**, **Products: Read and change**, **Customers: Read**, **Theme blocks**.
2. Copy the connection details into `.env`.
3. Run it:

```bash
npm install
npm run fields
npm run dev
```

4. On the app's page, with a tunnel while you build:
   - **App address**: `https://your-server`
   - **Server address** (paths on the store): `https://your-server/api/starsell`
5. `npm run push`, then add **Reviews** to the product page in Customize. Customers need to sign in, so turn on customer accounts in the store.

A theme's product card can show the rating with `{p.apps.reviews.rating}`.

Reviews are kept in SQLite (`data/reviews.db`), so run it on a server with a disk, or swap `lib/db.ts` for a hosted database.

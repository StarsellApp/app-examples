# Wishlist

Hono on Bun, with SQLite. Signed-in customers save products and see them on a page of their own, and the admin shows on each product how many people want it.

What it shows: GET, PUT and DELETE live requests, Hono with the SDK, two theme sections, a field only the store sees.

## Set up

1. In the admin: **Apps > Create an app**, code name `wishlist`. Permissions: **Products: Read and change**, **Theme blocks**.
2. Copy the connection details into `.env`.
3. Run it:

```bash
bun install
bun start
```

4. On the app's page set **Server address** (paths on the store) to `https://your-server/starsell`.
5. `bun run push`. In Customize, add **Save to wishlist** to the product page and **Wishlist** to a page of its own. Customers need to sign in, so turn on customer accounts in the store.

With another code name, change `wishlist/` in the two `.sx` files.

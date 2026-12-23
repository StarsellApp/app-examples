# Orders to a supplier or ERP

Plain Node, no framework and no database. Every paid order goes to your supplier's API, the supplier's number is kept on the order, and when the supplier reports a tracking number the order becomes shipped.

What it shows: `node:http` with the SDK, sending once even when an event repeats, retries for free, finding an order by the app's own field.

## Set up

1. In the admin: **Apps > Create an app**. Permissions: **Orders: Read and change**, **Products: Read**.
2. Fill in `.env`, and change `supplier.js` to what your supplier expects.
3. `npm install` and `npm start`.
4. On the app's page set **Events address** to your server and tick `order.paid`.
5. Have the supplier call `POST https://your-server/shipped` with `Authorization: Bearer <SUPPLIER_WEBHOOK_KEY>` and `{ "id": "...", "tracking": "..." }`.

When the supplier is down, the handler throws, and Starsell sends the event again until it works, for a day. The app's **Log** shows each try.

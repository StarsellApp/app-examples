# Starsell app examples

Apps a [Starsell](https://starsell.app) store can run, each small enough to read in a few minutes. Copy a folder and change it.

| Example | Built with | What it does |
| --- | --- | --- |
| [Loyalty points](loyalty-express-react-mongodb) | Express, React (Vite), MongoDB | Points for paid orders, levels, discount codes for points |
| [Product reviews](reviews-nextjs) | Next.js, SQLite | Customers write reviews, the store approves them |
| [Orders to a supplier or ERP](supplier-orders-node) | Node, nothing else | Sends paid orders on, brings tracking numbers back |
| [Alerts in Slack and Telegram](alerts-bun) | Bun, one file | Messages for orders, returns and low stock |
| [Stock from a supplier's file](inventory-sync-bun) | Bun script | Sets stock from a CSV |
| [Wishlist](wishlist-hono-bun) | Hono, Bun, SQLite | Customers save products |
| [A report page in the admin](sales-report-node) | Node, plain HTML | Sales by product, with CSV |
| [Product badges](product-badges-github-actions) | GitHub Actions | New and last units, with no server |

All of them use [@startappil/starsell](https://www.npmjs.com/package/@startappil/starsell), the SDK for Node and Bun. The full guide is at [docs.starsell.app/developers/apps](https://docs.starsell.app/developers/apps).

To start: in your store's admin go to **Apps > Create an app**, copy the connection details into the example's `.env`, and follow its README. Apps need the Plus or Enterprise plan. Try them on a store that isn't your real one first.

Never commit `.env`. The secret opens everything the app may do.

MIT

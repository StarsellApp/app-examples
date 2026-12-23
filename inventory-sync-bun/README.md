# Stock from a supplier's file

A Bun script that reads a CSV (`sku,stock`) and sets the store's stock to match. Run it every 15 minutes with cron.

What it shows: walking every page of a list, changing many versions in one call, a script with no server at all.

## Set up

1. In the admin: **Apps > Create an app**. Permission: **Products: Read and change**.
2. Fill in `.env`.
3. See what would change, then do it:

```bash
bun install
bun run dry
bun run sync
```

```
*/15 * * * * cd /path/to/inventory-sync-bun && bun run sync >> sync.log 2>&1
```

SKUs that aren't in the file, and rows without a clear number, are left alone. Every change shows in **Inventory > History** under the app's name.

The file's number replaces the store's. If orders you haven't sent yet aren't taken off in the supplier's file, take them off here first.

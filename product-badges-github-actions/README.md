# Product badges, with no server

A script that GitHub runs every hour. It marks new products and last units, and the theme shows it. Nothing to host.

What it shows: an app that is only a script, setting fields on many products at once, a secret kept in GitHub.

## Set up

1. In the admin: **Apps > Create an app**, code name `badges`. Permissions: **Products: Read and change**, **Theme blocks**.
2. Copy this folder to a repository of its own. In **Settings > Secrets and variables > Actions** add the variables `STARSELL_STORE` and `STARSELL_APP_ID`, and the secret `STARSELL_APP_SECRET`.
3. On your computer, with the same values in `.env`: `bun install`, `bun run badges`, `bun run push`.
4. Add **Product badge** to the product page in Customize.

The theme's own product cards can show it too: `{p.apps.badges.badge === 'new' && <span>New</span>}`.

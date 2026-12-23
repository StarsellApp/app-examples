# A report page in the admin

Plain Node and plain HTML: no framework, no build, no database. A page inside the admin that adds up sales per product and downloads them as CSV.

What it shows: the smallest app with a page in the admin, the SDK's browser part without a bundler, checking the person's permissions on the server.

## Set up

1. In the admin: **Apps > Create an app**. Permission: **Orders: Read**.
2. Copy the connection details into `.env`.
3. `npm install` and `npm start`.
4. On the app's page set **App address** to `http://localhost:3000` while you build, and to your server later.

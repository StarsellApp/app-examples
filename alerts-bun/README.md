# Alerts in Slack and Telegram

One Bun file, no server and no public address. A message for every paid order, return request, product that runs low and order the supplier had a problem with.

What it shows: `app.poll()` instead of webhooks, several events in one handler, picking up where it stopped.

## Set up

1. In the admin: **Apps > Create an app**. Permissions: **Orders: Read** and **Products: Read**.
2. Fill in `.env`. For Slack, make an [incoming webhook](https://api.slack.com/messaging/webhooks). For Telegram, make a bot with [@BotFather](https://t.me/BotFather), write to it once, and find the chat's id with `getUpdates`.
3. Run it:

```bash
bun install
bun start
```

When Slack or Telegram doesn't answer, the event is tried again on the next look. With both set, one of them may then get a message twice.

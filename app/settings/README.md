# Settings route

`/settings` shows setup for a private Telegram chat. The page reads setup flags from the [notifications module](../../src/server/notifications/README.md) at request time. `test-send-form.tsx` displays pending and result text. `actions.ts` checks the notification test key on every submission before calling Telegram.

See the notifications guide for the server environment configuration and private chat setup. On a private local preview, open **Settings**, enter the notification test key, and select **Send test Telegram message**. After Telegram accepts the message, check your direct chat with the bot for the fixed test text.

For offline verification, stub the Bot API at server startup. Check setup with missing variables and verify that missing and incorrect keys make zero Bot API calls. Check acceptance and rejection for a verified private chat. Verify that an invalid or non-private chat returned by `getChat` results in zero `sendMessage` calls. Keep secrets and destination details out of HTML and action results.

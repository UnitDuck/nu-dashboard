# Notifications

`test-delivery.ts` reads Telegram setup on the server and sends the fixed text “This is a test notification from NU Student Dashboard.” The [settings Server Action](../../../app/settings/README.md) checks the operator key before contacting the Bot API. Each test has an eight-second deadline across both HTTPS requests and rejects redirects. It requires `getChat` to return the configured ID as a private chat before calling `sendMessage`.

## Local configuration

Store these values in the ignored `.env.local` at the repository root or in the server's secret environment. Restart Next.js after changing them.

| Variable | Value |
| --- | --- |
| `NOTIFICATION_TEST_KEY` | A dedicated random key of 64 lowercase hexadecimal characters. Enter it in the settings form when sending a test. |
| `TELEGRAM_BOT_TOKEN` | The token for your dedicated bot from BotFather. |
| `TELEGRAM_PRIVATE_CHAT_ID` | The positive numeric ID of your direct chat with the bot. |

For a new local key, run this from the repository root once. It writes directly to the ignored file. Preserve any existing settings and use a single definition of each variable.

```powershell
node -e 'const { randomBytes } = require("node:crypto"); const { appendFileSync } = require("node:fs"); appendFileSync(".env.local", "\nNOTIFICATION_TEST_KEY=" + randomBytes(32).toString("hex") + "\n");'
```

Run the local dashboard on `127.0.0.1`. The key authorizes notification tests only. Keep the dashboard behind private access and use HTTPS if reaching it from another device. Keep the file, form submissions, and provider URLs containing tokens out of logs, screenshots, and shared terminals.

## Opt in to a private Telegram chat

1. Create a dedicated bot with BotFather and save its token as `TELEGRAM_BOT_TOKEN` in `.env.local`. Open a direct chat with your new bot, tap **Start**, and send a unique setup phrase you just made up. Use a dedicated bot without a webhook or another process consuming updates. [Telegram bot setup](https://core.telegram.org/bots/tutorial#obtain-your-bot-token)
2. Before adding `TELEGRAM_PRIVATE_CHAT_ID`, run the following in PowerShell from the repository root and enter the exact phrase. The script queries the official Bot API, verifies a single matching private chat, and writes its ID to `.env.local`. [Telegram getUpdates](https://core.telegram.org/bots/api#getupdates)

   ```powershell
   $setupPhrase = Read-Host 'Phrase sent to the bot'
   @'
   import { appendFileSync } from "node:fs";

   try {
     const token = process.env.TELEGRAM_BOT_TOKEN;
     const phrase = process.argv[2];
     if (!/^\d+:[A-Za-z0-9_-]+$/.test(token ?? "") || !phrase || process.env.TELEGRAM_PRIVATE_CHAT_ID) {
       throw new Error();
     }
     const response = await fetch(`https://api.telegram.org/bot${token}/getUpdates`, {
       method: "POST",
       headers: { "Content-Type": "application/json" },
       body: JSON.stringify({ timeout: 0 }),
       redirect: "error",
       signal: AbortSignal.timeout(8000),
     });
     const data = await response.json();
     if (!response.ok || data.ok !== true) throw new Error();
     const ids = new Set(data.result.map(({ message }) => {
       const chat = message?.chat;
       if (message?.text === phrase && chat?.type === "private" && message.from?.id === chat.id) return chat.id;
     }).filter(id => Number.isSafeInteger(id) && id > 0));
     if (ids.size !== 1) throw new Error();
     appendFileSync(".env.local", `\nTELEGRAM_PRIVATE_CHAT_ID=${[...ids][0]}\n`);
     console.log("Saved the private chat ID in .env.local.");
   } catch {
     console.error("Pairing failed. Check the token, setup phrase, and private bot chat.");
     process.exitCode = 1;
   }
   '@ | node --env-file=.env.local --input-type=module - $setupPhrase
   ```

3. Restart the app and use **Send test Telegram message** in Settings. Confirm that the test appears in your direct chat. To remove a destination, remove its variables and restart. [Telegram getChat](https://core.telegram.org/bots/api#getchat) · [Telegram sendMessage](https://core.telegram.org/bots/api#sendmessage)

See the [settings verification checks](../../../app/settings/README.md) for simulated provider cases. Live provider setup and receipt are checked separately by the operator. Grouped alert formatting, delivery records, and retries are future work.

import "server-only";

import { timingSafeEqual } from "node:crypto";

const testText = "This is a test notification from NU Student Dashboard.";
const telegramTimeoutMs = 8_000;

function postJson(url: string, body: object, signal: AbortSignal) {
  return fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
    cache: "no-store",
    redirect: "error",
    signal,
  });
}

function readOperatorKey() {
  const key = process.env.NOTIFICATION_TEST_KEY;
  return isOperatorKey(key) ? key : null;
}

function isOperatorKey(value: unknown): value is string {
  return typeof value === "string" && value.length === 64 && /^[0-9a-f]+$/.test(value);
}

export function canTestNotifications(candidate: FormDataEntryValue | null) {
  const key = readOperatorKey();
  return key !== null && isOperatorKey(candidate) && timingSafeEqual(Buffer.from(candidate), Buffer.from(key));
}

function readTelegramConfig() {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_PRIVATE_CHAT_ID?.trim();

  if (!token || !/^\d+:[A-Za-z0-9_-]+$/.test(token)) return null;
  if (!chatId || !/^[1-9]\d*$/.test(chatId) || !Number.isSafeInteger(Number(chatId))) return null;
  return { token, chatId: Number(chatId) };
}

export function testDeliverySetup() {
  return {
    operatorKey: readOperatorKey() !== null,
    telegram: readTelegramConfig() !== null,
  };
}

export async function sendTestTelegram() {
  const config = readTelegramConfig();
  if (!config) return "Configure the Telegram bot and a numeric private chat ID before testing Telegram.";

  const api = `https://api.telegram.org/bot${config.token}`;
  const signal = AbortSignal.timeout(telegramTimeoutMs);
  const chat = { chat_id: config.chatId };

  try {
    const response = await postJson(`${api}/getChat`, chat, signal);
    if (!response.ok) {
      await response.body?.cancel();
      return "Telegram could not look up the chat. Check the bot token and private chat ID.";
    }

    const lookup = await response.json();
    if (lookup?.ok !== true || lookup.result?.id !== config.chatId || lookup.result?.type !== "private") {
      return "Telegram could not verify the configured private chat. Start the bot in a direct chat and check its ID.";
    }
  } catch {
    return "Telegram chat verification failed. Check the bot configuration and connection.";
  }

  try {
    const response = await postJson(`${api}/sendMessage`, { ...chat, text: testText }, signal);
    if (!response.ok) {
      await response.body?.cancel();
      return "Telegram rejected the test message. Check that the bot can send to your private chat.";
    }

    const receipt = await response.json();
    if (receipt?.ok === false) {
      return "Telegram rejected the test message. Check that the bot can send to your private chat.";
    }
    if (receipt?.ok === true && Number.isInteger(receipt.result?.message_id) &&
        receipt.result?.chat?.id === config.chatId && receipt.result?.chat?.type === "private") {
      return "Telegram accepted the test message. Open your private chat with the bot to confirm receipt.";
    }
  } catch {
    // Do not expose the Bot API URL or its response in an error.
  }
  return "Telegram acceptance could not be confirmed. Check the private chat before trying again.";
}

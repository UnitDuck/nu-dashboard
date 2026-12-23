"use server";

import { canTestNotifications, sendTestTelegram } from "../../src/server/notifications/test-delivery";

export async function testTelegram(_previous: string | null, formData: FormData) {
  if (!(formData instanceof FormData) || !canTestNotifications(formData.get("operatorKey"))) {
    return "Enter a valid notification test key to send a test.";
  }

  return sendTestTelegram();
}

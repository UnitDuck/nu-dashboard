"use client";

import { useActionState, useId } from "react";
import { testTelegram } from "./actions";

export function TestSendForm() {
  const [result, submit, pending] = useActionState(testTelegram, null);
  const keyId = useId();

  return (
    <form className="settings-form" action={submit}>
      <label htmlFor={keyId}>Notification test key</label>
      <input id={keyId} type="password" name="operatorKey" autoComplete="off" spellCheck={false}
        minLength={64} maxLength={64} required />
      <button type="submit" disabled={pending}>{pending ? "Sending…" : "Send test Telegram message"}</button>
      <p className="row-detail" role="status">{result}</p>
    </form>
  );
}

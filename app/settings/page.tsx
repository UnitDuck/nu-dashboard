import { testDeliverySetup } from "../../src/server/notifications/test-delivery";
import { DashboardHeader, Panel, selectedTimeZone, type DashboardSearchParams } from "../dashboard";
import { TestSendForm } from "./test-send-form";

export const dynamic = "force-dynamic";

export default async function SettingsPage({ searchParams }: { searchParams: DashboardSearchParams }) {
  const timeZone = selectedTimeZone((await searchParams).tz);
  const setup = testDeliverySetup();

  return (
    <>
      <DashboardHeader timeZone={timeZone} onSettings />
      <main id="main-content" className="frame workspace">
        <div className="page-heading">
          <h1>Notification settings</h1>
          {!setup.operatorKey && (
            <p className="page-date">Set NOTIFICATION_TEST_KEY on the server to enable test sends.</p>
          )}
        </div>
        <div className="settings-panel">
          <Panel id="telegram" title="Private Telegram chat">
            <p className="settings-copy row-detail">
              {setup.telegram ? "Send a test to confirm you can receive messages from the bot." : "Start the bot in a direct chat, then set the bot token and chat ID on the server."}
            </p>
            {setup.operatorKey && setup.telegram && <TestSendForm />}
          </Panel>
        </div>
      </main>
    </>
  );
}

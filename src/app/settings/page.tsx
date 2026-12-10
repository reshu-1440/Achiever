import { getTodayLocalDate } from "@/lib/date";
import { getOrCreateSettings } from "@/lib/planner/service";
import { SettingsClient } from "@/components/settings/SettingsClient";

export const dynamic = "force-dynamic";

export default async function SettingsPage() {
  const settings = await getOrCreateSettings();
  return <SettingsClient initialSettings={settings} today={getTodayLocalDate()} />;
}

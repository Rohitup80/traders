import HomepageEditor from "./HomepageEditor";
import { prisma } from "@/lib/prisma";

export default async function HomepageAdminPage() {
  const settingsRaw = await prisma.setting.findMany({
    where: { key: { startsWith: "homepage_" } },
  });

  const settings: Record<string, string> = {};
  settingsRaw.forEach((s) => { settings[s.key] = s.value; });

  return <HomepageEditor initialSettings={settings} />;
}

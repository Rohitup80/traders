import { prisma } from "@/lib/prisma";

export default async function ScriptInjector() {
  try {
    const scripts = await prisma.setting.findMany({
      where: { key: { in: ["GOOGLE_ANALYTICS", "FB_PIXEL", "GLOBAL_HEAD_SCRIPT"] } }
    });

    return (
      <>
        {scripts.map(script => (
          <div 
            key={script.id} 
            dangerouslySetInnerHTML={{ __html: script.value }} 
          />
        ))}
      </>
    );
  } catch {
    // Gracefully handle DB connection issues — don't crash the layout
    return null;
  }
}

import { getServerSession } from "next-auth/next";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import CustomerSidebar from "./CustomerSidebar";

export default async function CustomerLayout({ children }: { children: React.ReactNode }) {
  const session = await getServerSession(authOptions);
  if (!session || session.user.role !== "CUSTOMER") redirect("/dashboard");

  return (
    <div style={{ display: "flex", minHeight: "calc(100vh - var(--navbar-height))" }}>
      <CustomerSidebar userName={session.user.name || session.user.email || "User"} />
      <div style={{ flex: 1, padding: "2rem", background: "#f9fafb", overflowY: "auto" }}>
        <div style={{ maxWidth: 960, margin: "0 auto" }}>
          {children}
        </div>
      </div>
    </div>
  );
}

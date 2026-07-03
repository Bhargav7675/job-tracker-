import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import { SyncProvider } from "@/components/layout/sync-provider";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth();
  if (!session?.user) {
    redirect("/login");
  }

  return (
    <SyncProvider
      userName={session.user.name}
      userEmail={session.user.email}
    >
      {children}
    </SyncProvider>
  );
}

import { redirect } from "next/navigation";
import { getAccessState } from "@/lib/auth";

// Server component that runs on every load of /app. It checks the customer's
// access against the database (via their signed email session), not against any
// local browser flag — so access works on any device and ends exactly when the
// stored 7-day expiry passes.
export const dynamic = "force-dynamic";

export default async function AppLayout({ children }: { children: React.ReactNode }) {
  const { email, active } = await getAccessState();

  if (!email) {
    redirect("/?login=required");
  }
  if (!active) {
    redirect("/?access=expired");
  }

  return <>{children}</>;
}

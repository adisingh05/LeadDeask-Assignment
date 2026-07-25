import { redirect } from "next/navigation";
import { auth } from "@clerk/nextjs/server";
import { UserButton } from "@clerk/nextjs";

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Explicit resource-based check, not just middleware. Clerk's own
  // guidance (as of this Clerk version) is to check auth at each
  // protected page/route rather than rely solely on path-matching
  // middleware, since middleware matching can diverge from actual
  // routing and leave a resource reachable. Middleware still runs too
  // (defense in depth), but this is the check that actually matters.
  const { userId } = await auth();

  if (!userId) {
    redirect("/sign-in");
  }

  return (
    <div>
      <header className="border-b">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
          <div>
            <p className="font-semibold">LeadDesk Mini</p>
            <p className="text-sm text-muted-foreground">Admin</p>
          </div>
          <UserButton />
        </div>
      </header>
      <main className="mx-auto max-w-6xl px-6 py-8">{children}</main>
    </div>
  );
}

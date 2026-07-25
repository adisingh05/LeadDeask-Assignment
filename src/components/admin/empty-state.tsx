import { Inbox } from "lucide-react";

export function EmptyState({ hasFilters }: { hasFilters: boolean }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 py-16 text-center">
      <Inbox className="size-8 text-muted-foreground" />
      <p className="font-medium">
        {hasFilters ? "No leads match your search" : "No leads yet"}
      </p>
      <p className="max-w-sm text-sm text-muted-foreground">
        {hasFilters
          ? "Try a different name, email, or status filter."
          : "New submissions from the landing page will show up here."}
      </p>
    </div>
  );
}

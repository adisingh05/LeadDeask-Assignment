import { LeadsTable } from "@/components/admin/leads-table";

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">Leads</h1>
        <p className="text-sm text-muted-foreground">
          Every submission from the landing page, searchable and filterable.
        </p>
      </div>
      <LeadsTable />
    </div>
  );
}

"use client";

import { Plus, Upload } from "lucide-react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";

import { DateRangePicker } from "@/components/common/DateRangePicker";
import { FilterSelect } from "@/components/common/FilterSelect";
import { FilterToggle } from "@/components/common/FilterToggle";
import { createColumns } from "@/components/data-table/columns";
import { DataTable } from "@/components/data-table/DataTable";
import { DataTableToolbar } from "@/components/data-table/DataTableToolbar";
import { PageHeader } from "@/components/layout/PageHeader";
import { AddLeadDialog } from "@/components/leads/actions/AddLeadDialog";
import { LeadImportDialog } from "@/components/leads/LeadImportDialog";
import { leadColumns } from "@/components/leads/leadColumns";
import { UploadLeadsDialog } from "@/components/leads/UploadLeadsDialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useCan } from "@/hooks/auth/usePermission";
import { useLeadImports, useLeadList, useLeadSalespeople } from "@/hooks/leads/useLeads";
import { useListParams } from "@/hooks/useListParams";
import { formatDateTime } from "@/lib/format/date";
import { formatCount } from "@/lib/format/number";
import { LEAD_STATUS_LABELS } from "@/lib/labels/lead";
import type { LeadImportRow } from "@/types/lead";

const FILTERS = ["status", "salesperson", "visitedFrom", "visitedTo", "archived"] as const;

/**
 * Sales leads (F15, DEC-343 – DEC-345): tabs Leads and Uploads (`?tab=uploads`). Add lead for
 * everyone with `leads.manage`; Upload CSV for the Admin (`leads.import`).
 */
export function LeadsScreen() {
  const can = useCan();
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const tab = searchParams.get("tab") === "uploads" ? "uploads" : "leads";
  const [adding, setAdding] = useState(false);
  const [uploading, setUploading] = useState(false);

  // The tab lives in the address; switching drops the other tab's filters and paging.
  const openTab = (next: string) =>
    router.replace(next === "uploads" ? `${pathname}?tab=uploads` : pathname, { scroll: false });

  const uploadButton = can("leads.import") ? (
    <Button variant="outline" onClick={() => setUploading(true)}>
      <Upload data-icon="inline-start" />
      Upload CSV
    </Button>
  ) : null;

  return (
    <>
      <PageHeader
        title="Leads"
        description="Dealers and distributors the sales team visited. Convert a lead when they join as a partner."
        actions={
          <>
            {uploadButton}
            {can("leads.manage") ? (
              <Button onClick={() => setAdding(true)}>
                <Plus data-icon="inline-start" />
                Add lead
              </Button>
            ) : null}
          </>
        }
      />

      <Tabs value={tab} onValueChange={openTab} className="gap-4">
        <TabsList>
          <TabsTrigger value="leads">Leads</TabsTrigger>
          <TabsTrigger value="uploads">Uploads</TabsTrigger>
        </TabsList>
        <TabsContent value={tab}>
          {tab === "leads" ? (
            <LeadsTab uploadButton={uploadButton} />
          ) : (
            <UploadsTab uploadButton={uploadButton} />
          )}
        </TabsContent>
      </Tabs>

      {adding ? <AddLeadDialog open onOpenChange={setAdding} /> : null}
      <UploadLeadsDialog open={uploading} onOpenChange={setUploading} />
    </>
  );
}

function LeadsTab({ uploadButton }: { uploadButton: React.ReactNode }) {
  const router = useRouter();
  const list = useListParams({ defaultSort: "-lastVisitOn", filters: FILTERS });
  const leads = useLeadList(list.query);
  const salespeople = useLeadSalespeople();
  const salespersonOptions = Object.fromEntries(
    (salespeople.data ?? []).map((name) => [name, name]),
  );
  const showArchived = list.filters.archived === "true";

  return (
    <>
      <DataTableToolbar
        search={{
          value: list.search,
          onChange: list.setSearch,
          placeholder: "Search name or mobile",
        }}
        isFiltered={list.isFiltered}
        onClear={() => list.clearFilters()}
      >
        <FilterSelect
          label="Status"
          value={list.filters.status}
          onChange={(status) => list.setFilters({ status })}
          options={LEAD_STATUS_LABELS}
          allLabel="All statuses"
        />
        <FilterSelect
          label="Salesperson"
          value={list.filters.salesperson}
          onChange={(salesperson) => list.setFilters({ salesperson })}
          options={salespersonOptions}
          allLabel="All salespeople"
        />
        <DateRangePicker
          value={{ from: list.filters.visitedFrom, to: list.filters.visitedTo }}
          onChange={({ from, to }) => list.setFilters({ visitedFrom: from, visitedTo: to })}
          placeholder="Last visit: any day"
          className="sm:w-56"
        />
        <FilterToggle
          label="Show archived"
          pressed={showArchived}
          onPressedChange={(pressed) => list.setFilters({ archived: pressed ? "true" : null })}
        />
      </DataTableToolbar>

      <DataTable
        columns={leadColumns}
        data={leads.data?.items}
        getRowId={(row) => row.id}
        meta={leads.data?.meta}
        isPending={leads.isPending}
        isFetching={leads.isFetching}
        error={leads.error}
        onRetry={() => void leads.refetch()}
        sort={list.sort}
        onSortChange={list.setSort}
        onPageChange={list.setPage}
        onLimitChange={list.setLimit}
        onRowClick={(row) => router.push(`/leads/${row.id}`)}
        emptyTitle={
          list.isFiltered
            ? showArchived
              ? "No archived leads match"
              : "No leads match"
            : "No leads yet"
        }
        emptyDescription={
          list.isFiltered
            ? "Try a different search or clear the filters."
            : "Upload the sales team's sheet, or add a lead by hand."
        }
        emptyAction={
          list.isFiltered ? (
            <Button variant="outline" size="sm" onClick={() => list.clearFilters()}>
              Clear filters
            </Button>
          ) : (
            (uploadButton ?? undefined)
          )
        }
      />
    </>
  );
}

const importCol = createColumns<LeadImportRow>();
const importColumns = importCol.columns([
  importCol.accessor("createdAt", {
    header: "When",
    cell: (info) => <span className="whitespace-nowrap">{formatDateTime(info.getValue())}</span>,
    meta: { sortField: "createdAt", firstSort: "desc", primary: true },
  }),
  importCol.accessor("fileName", {
    header: "File",
    cell: (info) => <span className="wrap-break-word">{info.getValue()}</span>,
  }),
  importCol.accessor((row) => row.uploadedBy.name, {
    id: "uploadedBy",
    header: "By",
    cell: (info) => info.getValue() ?? "—",
    meta: { hideOnMobile: true },
  }),
  ...(
    [
      ["leadsAdded", "New leads"],
      ["visitsAdded", "Visits"],
      ["rowsSkipped", "Already there"],
      ["rowsWithProblems", "Problems"],
    ] as const
  ).map(([field, header]) =>
    importCol.accessor(field, {
      header,
      cell: (info) => (
        <span
          className={
            field === "rowsWithProblems" && info.getValue() > 0
              ? "font-semibold text-destructive tabular-nums"
              : "tabular-nums"
          }
        >
          {formatCount(info.getValue())}
        </span>
      ),
      meta: { align: "end" as const },
    }),
  ),
]);

function UploadsTab({ uploadButton }: { uploadButton: React.ReactNode }) {
  const list = useListParams({ defaultSort: "-createdAt" });
  const imports = useLeadImports(list.query);
  const [openId, setOpenId] = useState<string | null>(null);

  return (
    <>
      <DataTable
        columns={importColumns}
        data={imports.data?.items}
        getRowId={(row) => row.id}
        meta={imports.data?.meta}
        isPending={imports.isPending}
        isFetching={imports.isFetching}
        error={imports.error}
        onRetry={() => void imports.refetch()}
        sort={list.sort}
        onSortChange={list.setSort}
        onPageChange={list.setPage}
        onLimitChange={list.setLimit}
        onRowClick={(row) => setOpenId(row.id)}
        emptyTitle="No uploads yet"
        emptyDescription="Each upload of the sales sheet shows here with its counts and problem rows."
        emptyAction={uploadButton ?? undefined}
      />
      <LeadImportDialog importId={openId} onClose={() => setOpenId(null)} />
    </>
  );
}

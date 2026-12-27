"use client";

import { useQuery } from "@tanstack/react-query";
import { platformKeys, STALE_TIME } from "@/lib/query-keys";
import { getSchoolOperationsSummary } from "@/services/system";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";

export function SchoolOperationsTab({ schoolId }: { schoolId: string }) {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: platformKeys.schoolOperations(schoolId),
    queryFn: () => getSchoolOperationsSummary(schoolId),
    staleTime: STALE_TIME.frequent,
  });

  return (
    <div className="space-y-4">
      <p className="rounded-md border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
        Read-only aggregated operational oversight. Individual student travel, borrowing
        history, stock movements, hostel allocations and sensitive school data are not shown.
      </p>

      {isLoading ? (
        <Skeleton className="h-40 w-full" />
      ) : isError ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>Operations summary is unavailable.</span>
          <button type="button" className="underline" onClick={() => void refetch()}>
            Retry
          </button>
        </div>
      ) : data ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Transport routes</CardDescription>
                <CardTitle className="text-2xl">{data.transport.routes_active}/{data.transport.routes_total}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Vehicles active</CardDescription>
                <CardTitle className="text-2xl">{data.transport.vehicles_active}/{data.transport.vehicles_total}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Student assignments</CardDescription>
                <CardTitle className="text-2xl">{data.transport.active_student_assignments}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Library copies available</CardDescription>
                <CardTitle className="text-2xl">{data.library.copies_available}/{data.library.copies_total}</CardTitle>
              </CardHeader>
            </Card>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Active loans</CardDescription>
                <CardTitle className="text-2xl">{data.library.active_loans}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Pending reservations</CardDescription>
                <CardTitle className="text-2xl">{data.library.pending_reservations}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Inventory items</CardDescription>
                <CardTitle className="text-2xl">{data.inventory.items_total}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Low-stock items</CardDescription>
                <CardTitle className="text-2xl">{data.inventory.low_stock_items}</CardTitle>
              </CardHeader>
            </Card>
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Assets total</CardDescription>
                <CardTitle className="text-2xl">{data.inventory.assets_total}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Hostel beds</CardDescription>
                <CardTitle className="text-2xl">{data.hostel.occupied_beds}/{data.hostel.beds_total}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Active allocations</CardDescription>
                <CardTitle className="text-2xl">{data.hostel.active_allocations}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Hostels</CardDescription>
                <CardTitle className="text-2xl">{data.hostel.hostels_total}</CardTitle>
              </CardHeader>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}

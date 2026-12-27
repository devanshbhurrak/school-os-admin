"use client";

import { useQuery } from "@tanstack/react-query";
import { UsersRound } from "lucide-react";
import { platformKeys, STALE_TIME } from "@/lib/query-keys";
import { getSchoolHrSummary } from "@/services/system";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

const EMPLOYEE_STATUS_ORDER = [
  "ACTIVE",
  "ON_LEAVE",
  "SUSPENDED",
  "RESIGNED",
  "TERMINATED",
  "RETIRED",
  "INACTIVE",
];
const EMPLOYMENT_TYPE_ORDER = [
  "FULL_TIME",
  "PART_TIME",
  "CONTRACT",
  "TEMPORARY",
  "VOLUNTEER",
];
const ATTENDANCE_STATUS_ORDER = [
  "PRESENT",
  "ABSENT",
  "LATE",
  "HALF_DAY",
  "ON_LEAVE",
  "EXCUSED",
];
const LEAVE_STATUS_ORDER = ["PENDING", "APPROVED", "REJECTED", "CANCELLED", "WITHDRAWN"];

function CountGrid({ items }: { items: Record<string, number> }) {
  const entries = Object.entries(items);
  if (entries.length === 0) {
    return <p className="text-sm text-muted-foreground">No data.</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
      {entries.map(([label, value]) => (
        <div key={label} className="rounded-md border px-3 py-2">
          <p className="text-xl font-semibold">{value}</p>
          <p className="text-xs text-muted-foreground">{label.replaceAll("_", " ")}</p>
        </div>
      ))}
    </div>
  );
}

function zeroFilled(
  counts: Record<string, number>,
  order: string[],
): Record<string, number> {
  const result: Record<string, number> = {};
  for (const key of order) result[key] = counts[key] ?? 0;
  for (const [key, value] of Object.entries(counts)) {
    if (!(key in result)) result[key] = value;
  }
  return result;
}

export function SchoolHrTab({ schoolId }: { schoolId: string }) {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: platformKeys.schoolHr(schoolId),
    queryFn: () => getSchoolHrSummary(schoolId),
    staleTime: STALE_TIME.frequent,
  });

  return (
    <div className="space-y-4">
      <p className="rounded-md border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
        Read-only aggregated HR oversight. Employee names, contact details, sensitive HR
        fields, leave reasons, documents and compensation are not shown. School staff manage
        HR in the school portal.
      </p>

      {isLoading ? (
        <Skeleton className="h-40 w-full" />
      ) : isError ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>HR summary is unavailable.</span>
          <button type="button" className="underline" onClick={() => void refetch()}>
            Retry
          </button>
        </div>
      ) : data ? (
        <>
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Employees</CardDescription>
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <UsersRound className="size-5" aria-hidden />
                  {data.employees_total}
                </CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Active departments</CardDescription>
                <CardTitle className="text-2xl">{data.departments_active}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Active designations</CardDescription>
                <CardTitle className="text-2xl">{data.designations_active}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Staff attendance records</CardDescription>
                <CardTitle className="text-2xl">{data.staff_attendance_total}</CardTitle>
              </CardHeader>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Employees by status</CardTitle>
              <CardDescription>
                <Badge variant="outline">Aggregate counts only</Badge>
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <CountGrid
                items={zeroFilled(data.employees_by_status, EMPLOYEE_STATUS_ORDER)}
              />
              <div>
                <p className="mb-2 text-sm font-medium">By employment type</p>
                <CountGrid
                  items={zeroFilled(data.employees_by_type, EMPLOYMENT_TYPE_ORDER)}
                />
              </div>
            </CardContent>
          </Card>

          <div className="grid gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Staff attendance by status</CardTitle>
              </CardHeader>
              <CardContent>
                <CountGrid
                  items={zeroFilled(
                    data.staff_attendance_by_status,
                    ATTENDANCE_STATUS_ORDER,
                  )}
                />
              </CardContent>
            </Card>
            <Card>
              <CardHeader>
                <CardTitle className="text-base">
                  Leave applications ({data.leave_applications_total})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <CountGrid
                  items={zeroFilled(data.leave_applications_by_status, LEAVE_STATUS_ORDER)}
                />
              </CardContent>
            </Card>
          </div>
        </>
      ) : null}
    </div>
  );
}

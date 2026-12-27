"use client";

import { useQuery } from "@tanstack/react-query";
import { Megaphone } from "lucide-react";
import { platformKeys, STALE_TIME } from "@/lib/query-keys";
import { getSchoolCommunicationSummary } from "@/services/system";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

const STATUS_ORDER = ["DRAFT", "SCHEDULED", "PUBLISHED", "EXPIRED", "ARCHIVED"];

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

export function SchoolCommunicationTab({ schoolId }: { schoolId: string }) {
  const { data, isLoading, isError, refetch } = useQuery({
    queryKey: platformKeys.schoolCommunication(schoolId),
    queryFn: () => getSchoolCommunicationSummary(schoolId),
    staleTime: STALE_TIME.frequent,
  });

  const byStatus: Record<string, number> = {};
  if (data) {
    for (const status of STATUS_ORDER) {
      byStatus[status] = data.announcements_by_status[status] ?? 0;
    }
    for (const [status, count] of Object.entries(data.announcements_by_status)) {
      if (!(status in byStatus)) byStatus[status] = count;
    }
  }

  return (
    <div className="space-y-4">
      <p className="rounded-md border bg-muted/40 px-3 py-2 text-xs text-muted-foreground">
        Read-only operational summary. Message content, recipient identities and delivery
        credentials are not shown. School staff manage communication in the school portal.
      </p>

      {isLoading ? (
        <Skeleton className="h-40 w-full" />
      ) : isError ? (
        <div className="flex items-center gap-2 text-sm text-muted-foreground">
          <span>Communication summary is unavailable.</span>
          <button type="button" className="underline" onClick={() => void refetch()}>
            Retry
          </button>
        </div>
      ) : data ? (
        <>
          <div className="grid gap-3 sm:grid-cols-3">
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Announcements</CardDescription>
                <CardTitle className="flex items-center gap-2 text-2xl">
                  <Megaphone className="size-5" aria-hidden />
                  {Object.values(data.announcements_by_status).reduce((a, b) => a + b, 0)}
                </CardTitle>
              </CardHeader>
              <CardContent className="flex flex-wrap gap-1.5 pt-0">
                {Object.entries(data.announcements_by_status).map(([status, count]) => (
                  <Badge key={status} variant="outline">
                    {status}: {count}
                  </Badge>
                ))}
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Recipients snapshotted</CardDescription>
                <CardTitle className="text-2xl">{data.recipients_snapshotted}</CardTitle>
              </CardHeader>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardDescription>Notifications created</CardDescription>
                <CardTitle className="text-2xl">{data.notifications_total}</CardTitle>
              </CardHeader>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Announcements by status</CardTitle>
            </CardHeader>
            <CardContent>
              <CountGrid items={byStatus} />
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-base">Deliveries by status</CardTitle>
            </CardHeader>
            <CardContent>
              <CountGrid items={data.deliveries_by_status} />
            </CardContent>
          </Card>
        </>
      ) : null}
    </div>
  );
}

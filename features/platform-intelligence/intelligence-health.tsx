"use client";

import { useQuery } from "@tanstack/react-query";
import { AlertTriangle, BrainCircuit, Info, RefreshCw } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { formatDistanceToNow } from "date-fns";
import { platformKeys, STALE_TIME } from "@/lib/query-keys";
import { getPlatformIntelligenceOverview } from "@/services/system";

function CountGrid({ counts, labels }: { counts: Record<string, number>; labels: Record<string, string> }) {
  const entries = Object.entries(counts);
  if (entries.length === 0) {
    return <p className="text-sm text-muted-foreground">No data recorded.</p>;
  }
  return (
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
      {entries.map(([key, value]) => (
        <div key={key} className="rounded-md border px-3 py-2">
          <p className="text-xl font-semibold">{value}</p>
          <p className="text-xs text-muted-foreground">{labels[key] ?? key.replaceAll("_", " ")}</p>
        </div>
      ))}
    </div>
  );
}

export function PlatformIntelligenceHealth() {
  const query = useQuery({
    queryKey: platformKeys.intelligenceOverview(),
    queryFn: getPlatformIntelligenceOverview,
    staleTime: STALE_TIME.frequent,
    refetchInterval: 30_000,
  });

  if (query.isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-48 w-full" />
      </div>
    );
  }

  if (query.isError) {
    return (
      <div className="space-y-4">
        <h1 className="text-2xl font-semibold tracking-tight">Intelligence &amp; Automation Health</h1>
        <Card>
          <CardContent className="flex flex-col items-start gap-3 p-5">
            <p className="flex items-center gap-2 text-sm text-muted-foreground">
              <AlertTriangle className="size-4 text-amber-600" aria-hidden />
              Intelligence health is unavailable right now.
            </p>
            <Button size="sm" variant="outline" onClick={() => void query.refetch()}>
              <RefreshCw className="size-3.5" aria-hidden />
              Retry
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const data = query.data;
  if (!data) return null;

  const configEntries: [string, boolean][] = [
    ["Email provider configured", data.configuration.email_provider_configured],
    ["SMS provider configured", data.configuration.sms_provider_configured],
    ["Redis configured", data.configuration.redis_configured],
    ["AI provider configured", data.configuration.ai_provider_configured],
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="flex items-center gap-2 text-2xl font-semibold tracking-tight">
            <BrainCircuit className="size-5 text-muted-foreground" aria-hidden />
            Intelligence &amp; Automation Health
          </h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Aggregate platform health only — no school-level student, staff, AI conversation,
            prompt or automation config content. Refreshed every 30s.
          </p>
        </div>
        <Button size="sm" variant="outline" onClick={() => void query.refetch()}>
          <RefreshCw className="size-3.5" aria-hidden />
          Refresh
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">AI provider &amp; usage</CardTitle>
          <CardDescription>
            Provider-neutral AI boundary. When no provider is configured, deterministic summaries
            are used.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="flex flex-wrap gap-2">
            <Badge variant={data.ai.provider_configured ? "default" : "outline"}>
              Provider: {data.ai.provider_configured ? data.ai.provider_name : "Not configured"}
            </Badge>
            {data.ai.model && <Badge variant="secondary">Model: {data.ai.model}</Badge>}
            <Badge variant="outline">{data.ai.fallback_behavior}</Badge>
            <Badge variant="secondary">Requests (7d): {data.ai.requests_last_7_days}</Badge>
          </div>
          <CountGrid
            counts={data.ai.by_action_last_7_days}
            labels={{
              AI_ASSISTANT_QUERIED: "Assistant queries",
              AI_SUMMARY_GENERATED: "Summaries generated",
              AI_PROVIDER_FALLBACK: "Provider fallbacks",
            }}
          />
          <p className="text-xs text-muted-foreground">
            Daily AI request limit per school: {data.configuration.ai_daily_request_limit_per_school}
          </p>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Automation execution (7 days)</CardTitle>
          <CardDescription>Append-only audit counts across schools.</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            <div className="rounded-md border px-3 py-2">
              <p className="text-xl font-semibold">{data.automation.executed_last_7_days}</p>
              <p className="text-xs text-muted-foreground">Executed</p>
            </div>
            <div className="rounded-md border px-3 py-2">
              <p className="text-xl font-semibold">{data.automation.failed_last_7_days}</p>
              <p className="text-xs text-muted-foreground">Failed</p>
            </div>
            <div className="rounded-md border px-3 py-2">
              <p className="text-xl font-semibold">{data.reporting.REPORT_EXPORTED ?? 0}</p>
              <p className="text-xs text-muted-foreground">Report exports</p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Background processing</CardTitle>
          <CardDescription>Outbox events and jobs shared by automations and notifications.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          <div>
            <p className="mb-1 text-xs font-medium text-muted-foreground">Outbox</p>
            <CountGrid
              counts={data.outbox}
              labels={{
                PENDING: "Pending",
                PROCESSING: "Processing",
                SENT: "Sent",
                FAILED: "Failed",
              }}
            />
          </div>
          <div>
            <p className="mb-1 text-xs font-medium text-muted-foreground">Background jobs</p>
            <CountGrid counts={data.background_jobs} labels={{}} />
          </div>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Platform configuration</CardTitle>
          <CardDescription>Configuration presence only — secrets are never shown.</CardDescription>
        </CardHeader>
        <CardContent>
          <ul className="flex flex-wrap gap-2">
            {configEntries.map(([label, enabled]) => (
              <li key={label}>
                <Badge variant={enabled ? "default" : "outline"}>
                  {label}: {enabled ? "Yes" : "No"}
                </Badge>
              </li>
            ))}
          </ul>
          <p className="mt-3 flex items-center gap-1.5 text-xs text-muted-foreground">
            <Info className="size-3.5" aria-hidden />
            Generated{" "}
            {formatDistanceToNow(new Date(data.generated_at), { addSuffix: true })}
          </p>
        </CardContent>
      </Card>
    </div>
  );
}

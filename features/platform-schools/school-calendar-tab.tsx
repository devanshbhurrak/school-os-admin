"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { platformApiClient } from "@/services/platform-api-client";
import type { CursorPage } from "@/types";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { StatusBadge } from "@/components/ui/status-badge";

interface AdminAcademicYear {
  id: string;
  code: string;
  name: string;
  start_date: string;
  end_date: string;
  status: string;
}

interface AdminCalendar {
  id: string;
  academic_year_id: string;
  name: string;
  status: string;
}

interface AdminCalendarSummary {
  calendar_id: string;
  academic_year_id: string;
  start_date: string;
  end_date: string;
  summary: Record<string, number>;
  exception_count: number;
  event_count: number;
  holiday_dates: string[];
}

interface AdminWeeklyDay {
  weekday: number;
  is_working: boolean;
  effective_from: string | null;
  source: string;
}

const WEEKDAYS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function useSchoolScopedQuery<T>(schoolId: string, path: string, key: string, params: Record<string, unknown> = {}) {
  return useQuery({
    queryKey: ["platform", "schools", schoolId, key, params],
    queryFn: async () => {
      const { data } = await platformApiClient.get<T>(path, {
        headers: { "X-School-ID": schoolId },
        params,
      });
      return data;
    },
    enabled: !!schoolId,
    retry: false,
  });
}

/**
 * Read-only platform view of a school's calendar configuration.
 * School staff manage the calendar in the school portal.
 */
export function SchoolCalendarTab({ schoolId }: { schoolId: string }) {
  const yearsQuery = useSchoolScopedQuery<CursorPage<AdminAcademicYear>>(
    schoolId, "/academic-years", "years", { limit: 50 },
  );
  const years = yearsQuery.data?.items ?? [];
  const [selectedYearId, setSelectedYearId] = useState("");

  const activeYearId =
    selectedYearId || (years.find((y) => y.status === "ACTIVE") ?? years[0])?.id || "";

  const calendarsQuery = useQuery({
    queryKey: ["platform", "schools", schoolId, "calendars", activeYearId],
    queryFn: async () => {
      const { data } = await platformApiClient.get<CursorPage<AdminCalendar>>("/calendars", {
        headers: { "X-School-ID": schoolId },
        params: { academic_year_id: activeYearId, limit: 5 },
      });
      return data;
    },
    enabled: !!schoolId && !!activeYearId,
    retry: false,
  });
  const calendar = calendarsQuery.data?.items[0];

  const summaryQuery = useQuery({
    queryKey: ["platform", "schools", schoolId, "calendar-summary", calendar?.id],
    queryFn: async () => {
      const { data } = await platformApiClient.get<AdminCalendarSummary>(
        `/calendars/${calendar!.id}/summary`,
        { headers: { "X-School-ID": schoolId } },
      );
      return data;
    },
    enabled: !!schoolId && !!calendar?.id,
    retry: false,
  });

  const weeklyQuery = useQuery({
    queryKey: ["platform", "schools", schoolId, "calendar-weekly", calendar?.id],
    queryFn: async () => {
      const { data } = await platformApiClient.get<{
        calendar_id: string;
        effective_on: string;
        days: AdminWeeklyDay[];
      }>(`/calendars/${calendar!.id}/weekly-pattern`, {
        headers: { "X-School-ID": schoolId },
      });
      return data;
    },
    enabled: !!schoolId && !!calendar?.id,
    retry: false,
  });

  return (
    <div className="space-y-4">
      <div className="rounded-md border bg-amber-50/50 px-3 py-2 text-xs text-amber-800 dark:bg-amber-950/20 dark:text-amber-300">
        ⓘ Read-only view. School administrators configure the calendar in the school portal.
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Academic year</CardTitle>
        </CardHeader>
        <CardContent className="flex flex-wrap gap-2">
          {yearsQuery.isLoading ? (
            <Skeleton className="h-9 w-48" />
          ) : years.length === 0 ? (
            <p className="text-sm text-muted-foreground">No academic years.</p>
          ) : (
            years.map((year) => (
              <button
                key={year.id}
                type="button"
                onClick={() => setSelectedYearId(year.id)}
                className={`rounded-md border px-2.5 py-1 text-xs ${
                  year.id === activeYearId ? "border-primary text-foreground" : "text-muted-foreground"
                }`}
              >
                {year.name} · {year.status}
              </button>
            ))
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Calendar configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-sm">
          {calendarsQuery.isLoading ? (
            <Skeleton className="h-10 w-full" />
          ) : calendarsQuery.isError ? (
            <p className="text-muted-foreground">Unable to load the calendar for this school.</p>
          ) : !calendar ? (
            <p className="text-muted-foreground">
              No calendar is configured for this academic year. The default weekly pattern
              (Monday-Friday working) applies.
            </p>
          ) : (
            <>
              <div className="flex flex-wrap items-center gap-2">
                <span className="font-medium">{calendar.name}</span>
                <StatusBadge status={calendar.status} />
              </div>
              {summaryQuery.isLoading ? (
                <Skeleton className="h-16 w-full" />
              ) : summaryQuery.isError ? (
                <p className="text-muted-foreground">Summary unavailable.</p>
              ) : summaryQuery.data ? (
                <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  <div className="rounded border p-2">
                    <div className="text-xs text-muted-foreground">Working days</div>
                    <div className="font-medium">{summaryQuery.data.summary.working_days ?? 0}</div>
                  </div>
                  <div className="rounded border p-2">
                    <div className="text-xs text-muted-foreground">Non-working days</div>
                    <div className="font-medium">{summaryQuery.data.summary.non_working_days ?? 0}</div>
                  </div>
                  <div className="rounded border p-2">
                    <div className="text-xs text-muted-foreground">Half days</div>
                    <div className="font-medium">{summaryQuery.data.summary.half_days ?? 0}</div>
                  </div>
                  <div className="rounded border p-2">
                    <div className="text-xs text-muted-foreground">Special working days</div>
                    <div className="font-medium">
                      {summaryQuery.data.summary.special_working_days ?? 0}
                    </div>
                  </div>
                </div>
              ) : null}
              {summaryQuery.data ? (
                <p className="text-xs text-muted-foreground">
                  Calendar exceptions: {summaryQuery.data.exception_count} · Events:{" "}
                  {summaryQuery.data.event_count}
                </p>
              ) : null}
            </>
          )}
        </CardContent>
      </Card>

      {calendar ? (
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Weekly working-day pattern</CardTitle>
          </CardHeader>
          <CardContent>
            {weeklyQuery.isLoading ? (
              <Skeleton className="h-10 w-full" />
            ) : weeklyQuery.isError ? (
              <p className="text-sm text-muted-foreground">Unable to load the weekly pattern.</p>
            ) : (
              <div className="flex flex-wrap gap-2">
                {(weeklyQuery.data?.days ?? []).map((day) => (
                  <Badge key={day.weekday} variant={day.is_working ? "default" : "outline"}>
                    {WEEKDAYS[day.weekday]} · {day.is_working ? "Working" : "Off"}
                  </Badge>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      ) : null}
    </div>
  );
}

import { platformApiClient } from "./platform-api-client";
import type { CursorPage, CursorParams } from "@/types";

export type OutboxStatus = "PENDING" | "PROCESSING" | "SENT" | "FAILED";

export interface OutboxEvent {
  id: string;
  event_name: string;
  event_version: number;
  organization_id: string | null;
  school_id: string | null;
  entity_type: string | null;
  entity_id: string | null;
  status: OutboxStatus;
  attempts: number;
  next_attempt_at: string | null;
  processed_at: string | null;
  last_error: string | null;
  locked_by: string | null;
  locked_at: string | null;
  created_at: string;
}

export interface OutboxStatusSummary {
  pending: number;
  processing: number;
  sent: number;
  failed: number;
  dead_lettered: number;
}

export interface FeatureFlag {
  id: string;
  key: string;
  organization_id: string | null;
  school_id: string | null;
  enabled: boolean;
  description: string | null;
  config: Record<string, unknown>;
  created_at: string;
  updated_at: string;
}

export async function getOutboxSummary(): Promise<OutboxStatusSummary> {
  const { data } = await platformApiClient.get<OutboxStatusSummary>("/platform/outbox/summary");
  return data;
}

export async function listOutboxEvents(
  params: CursorParams & { status?: string; event_name?: string } = {},
): Promise<CursorPage<OutboxEvent>> {
  const { data } = await platformApiClient.get<CursorPage<OutboxEvent>>("/platform/outbox", {
    params,
  });
  return data;
}

export async function listFeatureFlags(
  params: CursorParams = {},
): Promise<CursorPage<FeatureFlag>> {
  const { data } = await platformApiClient.get<CursorPage<FeatureFlag>>("/platform/feature-flags", {
    params,
  });
  return data;
}

export interface CommunicationProviderStatus {
  email_configured: boolean;
  sms_configured: boolean;
}

export interface CommunicationOutboxHealth {
  pending: number;
  processing: number;
  sent: number;
  failed: number;
  dead_lettered: number;
}

export interface CommunicationDeliveryHealth {
  pending: number;
  processing: number;
  sent: number;
  retrying: number;
  failed: number;
  skipped: number;
  dead_lettered: number;
  by_channel: Record<string, Record<string, number>>;
}

export interface CommunicationOverview {
  providers: CommunicationProviderStatus;
  outbox: CommunicationOutboxHealth;
  deliveries: CommunicationDeliveryHealth;
  notifications_total: number;
}

export interface SchoolCommunicationSummary {
  school_id: string;
  announcements_by_status: Record<string, number>;
  recipients_snapshotted: number;
  notifications_total: number;
  deliveries_by_status: Record<string, number>;
}

export async function getCommunicationOverview(): Promise<CommunicationOverview> {
  const { data } = await platformApiClient.get<CommunicationOverview>(
    "/platform/communication/overview",
  );
  return data;
}

export async function getSchoolCommunicationSummary(
  schoolId: string,
): Promise<SchoolCommunicationSummary> {
  const { data } = await platformApiClient.get<SchoolCommunicationSummary>(
    `/platform/communication/schools/${schoolId}/summary`,
    { headers: { "X-School-ID": schoolId } },
  );
  return data;
}

export interface SchoolHrSummary {
  school_id: string;
  employees_total: number;
  employees_by_status: Record<string, number>;
  employees_by_type: Record<string, number>;
  departments_active: number;
  designations_active: number;
  staff_attendance_total: number;
  staff_attendance_by_status: Record<string, number>;
  leave_applications_total: number;
  leave_applications_by_status: Record<string, number>;
}

export async function getSchoolHrSummary(schoolId: string): Promise<SchoolHrSummary> {
  const { data } = await platformApiClient.get<SchoolHrSummary>(
    `/platform/hr/schools/${schoolId}/summary`,
    { headers: { "X-School-ID": schoolId } },
  );
  return data;
}

export interface SchoolOperationsSummary {
  school_id: string;
  transport: {
    routes_total: number;
    routes_active: number;
    stops_total: number;
    vehicles_total: number;
    vehicles_active: number;
    active_route_assignments: number;
    active_student_assignments: number;
  };
  library: {
    books_total: number;
    copies_total: number;
    copies_available: number;
    active_loans: number;
    overdue_loans: number;
    pending_reservations: number;
  };
  inventory: {
    items_total: number;
    locations_total: number;
    low_stock_items: number;
    assets_total: number;
    assets_by_status: Record<string, number>;
  };
  hostel: {
    hostels_total: number;
    rooms_total: number;
    beds_total: number;
    occupied_beds: number;
    active_allocations: number;
  };
}

export async function getSchoolOperationsSummary(schoolId: string): Promise<SchoolOperationsSummary> {
  const { data } = await platformApiClient.get<SchoolOperationsSummary>(
    `/platform/operations/schools/${schoolId}/summary`,
    { headers: { "X-School-ID": schoolId } },
  );
  return data;
}

export interface PlatformIntelligenceOverview {
  generated_at: string;
  outbox: Record<string, number>;
  background_jobs: Record<string, number>;
  reporting: Record<string, number>;
  automation: {
    executed_last_7_days: number;
    failed_last_7_days: number;
  };
  ai: {
    provider_configured: boolean;
    provider_name: string;
    model: string | null;
    fallback_behavior: string;
    requests_last_7_days: number;
    by_action_last_7_days: Record<string, number>;
  };
  configuration: {
    email_provider_configured: boolean;
    sms_provider_configured: boolean;
    redis_configured: boolean;
    ai_provider_configured: boolean;
    ai_daily_request_limit_per_school: number;
  };
}

export async function getPlatformIntelligenceOverview(): Promise<PlatformIntelligenceOverview> {
  const { data } = await platformApiClient.get<PlatformIntelligenceOverview>(
    "/platform/intelligence/overview",
  );
  return data;
}

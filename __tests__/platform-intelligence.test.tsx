import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const mocks = vi.hoisted(() => ({
  getPlatformIntelligenceOverview: vi.fn(),
}));

vi.mock("@/services/system", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/services/system")>();
  return {
    ...actual,
    getPlatformIntelligenceOverview: mocks.getPlatformIntelligenceOverview,
  };
});

import { PlatformIntelligenceHealth } from "@/features/platform-intelligence/intelligence-health";

function renderWithQuery(ui: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

const overview = {
  generated_at: "2026-12-27T00:00:00Z",
  outbox: { PENDING: 1, PROCESSING: 0, SENT: 12, FAILED: 2 },
  background_jobs: { SUCCEEDED: 5, FAILED: 1 },
  reporting: { REPORT_EXPORTED: 4 },
  automation: { executed_last_7_days: 3, failed_last_7_days: 1 },
  ai: {
    provider_configured: false,
    provider_name: "disabled",
    model: null,
    fallback_behavior: "DETERMINISTIC_FALLBACK",
    requests_last_7_days: 7,
    by_action_last_7_days: {
      AI_ASSISTANT_QUERIED: 4,
      AI_SUMMARY_GENERATED: 3,
      AI_PROVIDER_FALLBACK: 0,
    },
  },
  configuration: {
    email_provider_configured: true,
    sms_provider_configured: false,
    redis_configured: true,
    ai_provider_configured: false,
    ai_daily_request_limit_per_school: 100,
  },
};

describe("PlatformIntelligenceHealth", () => {
  beforeEach(() => vi.clearAllMocks());

  it("renders aggregate-only AI, automation and configuration health", async () => {
    mocks.getPlatformIntelligenceOverview.mockResolvedValue(overview);
    renderWithQuery(<PlatformIntelligenceHealth />);
    expect(
      await screen.findByRole("heading", { name: /Intelligence & Automation Health/i }),
    ).toBeTruthy();
    expect(screen.getByText(/Provider: Not configured/i)).toBeTruthy();
    expect(screen.getByText(/DETERMINISTIC_FALLBACK/i)).toBeTruthy();
    expect(screen.getByText(/Requests \(7d\): 7/i)).toBeTruthy();
    expect(screen.getByText(/no school-level student/i)).toBeTruthy();
  });

  it("shows retry state on failure", async () => {
    mocks.getPlatformIntelligenceOverview.mockRejectedValue(new Error("boom"));
    renderWithQuery(<PlatformIntelligenceHealth />);
    expect(await screen.findByText(/Intelligence health is unavailable right now/i)).toBeTruthy();
    expect(screen.getByRole("button", { name: "Retry" })).toBeTruthy();
  });
});

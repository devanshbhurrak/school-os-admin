import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const mocks = vi.hoisted(() => ({
  getSchoolOperationsSummary: vi.fn(),
}));

vi.mock("@/services/system", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/services/system")>();
  return {
    ...actual,
    getSchoolOperationsSummary: mocks.getSchoolOperationsSummary,
  };
});

import { SchoolOperationsTab } from "@/features/platform-schools/school-operations-tab";

function renderWithQuery(ui: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe("SchoolOperationsTab", () => {
  beforeEach(() => vi.clearAllMocks());

  it("renders aggregated operations counts", async () => {
    mocks.getSchoolOperationsSummary.mockResolvedValue({
      transport: { routes_total: 2, routes_active: 1, stops_total: 4, vehicles_total: 3, vehicles_active: 2, active_route_assignments: 1, active_student_assignments: 5 },
      library: { books_total: 10, copies_total: 20, copies_available: 12, active_loans: 3, overdue_loans: 1, pending_reservations: 1 },
      inventory: { items_total: 15, locations_total: 2, low_stock_items: 2, assets_total: 6, assets_by_status: {} },
      hostel: { hostels_total: 1, rooms_total: 8, beds_total: 32, occupied_beds: 20, active_allocations: 20 },
    });
    renderWithQuery(<SchoolOperationsTab schoolId="school-1" />);
    expect(await screen.findByText("5")).toBeTruthy();
    expect(screen.getByText(/Read-only aggregated operational oversight/i)).toBeTruthy();
    expect(mocks.getSchoolOperationsSummary).toHaveBeenCalledWith("school-1");
  });

  it("shows retry state on failure", async () => {
    mocks.getSchoolOperationsSummary.mockRejectedValue(new Error("boom"));
    renderWithQuery(<SchoolOperationsTab schoolId="school-1" />);
    expect(await screen.findByText("Operations summary is unavailable.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Retry" })).toBeTruthy();
  });
});

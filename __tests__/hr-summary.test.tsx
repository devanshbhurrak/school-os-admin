import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";

const mocks = vi.hoisted(() => ({
  getSchoolHrSummary: vi.fn(),
}));

vi.mock("@/services/system", async (importOriginal) => {
  const actual = await importOriginal<typeof import("@/services/system")>();
  return {
    ...actual,
    getSchoolHrSummary: mocks.getSchoolHrSummary,
  };
});

import { SchoolHrTab } from "@/features/platform-schools/school-hr-tab";

function renderWithQuery(ui: React.ReactNode) {
  const client = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  return render(<QueryClientProvider client={client}>{ui}</QueryClientProvider>);
}

describe("SchoolHrTab", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders aggregated HR counts without personal data", async () => {
    mocks.getSchoolHrSummary.mockResolvedValue({
      school_id: "school-1",
      employees_total: 12,
      employees_by_status: { ACTIVE: 10, ON_LEAVE: 2 },
      employees_by_type: { FULL_TIME: 9, PART_TIME: 3 },
      departments_active: 3,
      designations_active: 5,
      staff_attendance_total: 40,
      staff_attendance_by_status: { PRESENT: 38, ABSENT: 2 },
      leave_applications_total: 4,
      leave_applications_by_status: { PENDING: 1, APPROVED: 3 },
    });

    renderWithQuery(<SchoolHrTab schoolId="school-1" />);

    expect(await screen.findByText("12")).toBeTruthy();
    expect(screen.getByText("Read-only aggregated HR oversight", { exact: false })).toBeTruthy();
    expect(screen.getByText(/personal data|names, contact details/i)).toBeTruthy();
    expect(screen.getByText(/compensation are not shown/i)).toBeTruthy();
    expect(mocks.getSchoolHrSummary).toHaveBeenCalledWith("school-1");
  });

  it("shows a retry state when the summary request fails", async () => {
    mocks.getSchoolHrSummary.mockRejectedValue(new Error("boom"));
    renderWithQuery(<SchoolHrTab schoolId="school-1" />);
    expect(await screen.findByText("HR summary is unavailable.")).toBeTruthy();
    expect(screen.getByRole("button", { name: "Retry" })).toBeTruthy();
  });
});

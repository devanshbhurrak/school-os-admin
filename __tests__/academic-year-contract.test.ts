import { describe, expect, it } from "vitest";
import { errorMessage } from "@/lib/error-messages";
import { getStatusMeta } from "@/components/ui/status-badge";
import {
  buildAcademicYearCreatePayload,
  buildAcademicYearUpdatePayload,
} from "@/features/academics/year-payload";
import { AcademicYearStatus } from "@/types";

describe("academic-year lifecycle contract", () => {
  it("uses the four backend lifecycle statuses", () => {
    expect(AcademicYearStatus.Planned).toBe("PLANNED");
    expect(AcademicYearStatus.Active).toBe("ACTIVE");
    expect(AcademicYearStatus.Closing).toBe("CLOSING");
    expect(AcademicYearStatus.Archived).toBe("ARCHIVED");
  });

  it("labels and tones lifecycle statuses consistently with the portal", () => {
    expect(getStatusMeta("PLANNED")).toEqual({ label: "Planned", tone: "blue" });
    expect(getStatusMeta("ACTIVE")).toEqual({ label: "Active", tone: "green" });
    expect(getStatusMeta("CLOSING")).toEqual({ label: "Closing", tone: "amber" });
    expect(getStatusMeta("ARCHIVED")).toEqual({
      label: "Archived",
      tone: "gray",
    });
  });

  it("maps academic-year error codes to user-facing messages", () => {
    expect(errorMessage({ code: "ACADEMIC_YEAR_DATE_OVERLAP" })).toContain(
      "overlap",
    );
    expect(errorMessage({ code: "ACADEMIC_YEAR_CLOSURE_BLOCKED" })).toContain(
      "blocked",
    );
    expect(errorMessage({ code: "ACADEMIC_YEAR_ARCHIVED" })).toContain(
      "read-only",
    );
    expect(errorMessage({ code: "COHORT_YEAR_MISMATCH" })).toContain(
      "different academic year",
    );
  });

  it("never sends is_current or status in academic-year writes", () => {
    const createPayload = buildAcademicYearCreatePayload({
      name: "2027–28",
      code: "2027-28",
      start_date: "2027-04-01",
      end_date: "2028-03-31",
    });
    expect("is_current" in createPayload).toBe(false);
    expect("status" in createPayload).toBe(false);

    const updatePayload = buildAcademicYearUpdatePayload(
      { name: "2027–28", start_date: "2027-04-01", end_date: "2028-03-31" },
      { version: 2 },
    );
    expect(updatePayload).toEqual({
      name: "2027–28",
      start_date: "2027-04-01",
      end_date: "2028-03-31",
      version: 2,
    });
    expect("is_current" in updatePayload).toBe(false);
    expect("status" in updatePayload).toBe(false);
  });
});

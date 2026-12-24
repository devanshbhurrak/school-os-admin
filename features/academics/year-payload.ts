import type {
  AcademicYear,
  AcademicYearCreate,
  AcademicYearUpdate,
} from "@/types";

/** Build a create payload from dialog values. Never includes is_current or status. */
export function buildAcademicYearCreatePayload(values: {
  name: string;
  code: string;
  start_date: string;
  end_date: string;
}): AcademicYearCreate {
  return {
    name: values.name,
    code: values.code,
    start_date: values.start_date,
    end_date: values.end_date,
  };
}

/** Build an update payload. Status and current-year state change only through lifecycle actions. */
export function buildAcademicYearUpdatePayload(
  values: {
    name?: string;
    start_date?: string;
    end_date?: string;
  },
  record: Pick<AcademicYear, "version">,
): AcademicYearUpdate {
  const payload: AcademicYearUpdate = { version: record.version };
  if (values.name !== undefined) payload.name = values.name;
  if (values.start_date !== undefined) payload.start_date = values.start_date;
  if (values.end_date !== undefined) payload.end_date = values.end_date;
  return payload;
}

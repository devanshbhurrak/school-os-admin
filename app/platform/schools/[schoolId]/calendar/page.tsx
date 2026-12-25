import { SchoolCalendarTab } from "@/features/platform-schools/school-calendar-tab";

export default async function SchoolCalendarPage({
  params,
}: {
  params: Promise<{ schoolId: string }>;
}) {
  const { schoolId } = await params;
  return <SchoolCalendarTab schoolId={schoolId} />;
}

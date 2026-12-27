import { SchoolOperationsTab } from "@/features/platform-schools/school-operations-tab";

export default async function SchoolOperationsPage({
  params,
}: {
  params: Promise<{ schoolId: string }>;
}) {
  const { schoolId } = await params;
  return <SchoolOperationsTab schoolId={schoolId} />;
}

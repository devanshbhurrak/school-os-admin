import { SchoolHrTab } from "@/features/platform-schools/school-hr-tab";

export default async function SchoolHrPage({
  params,
}: {
  params: Promise<{ schoolId: string }>;
}) {
  const { schoolId } = await params;
  return <SchoolHrTab schoolId={schoolId} />;
}

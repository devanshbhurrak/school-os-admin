import { SchoolCommunicationTab } from "@/features/platform-schools/school-communication-tab";

export default async function SchoolCommunicationPage({
  params,
}: {
  params: Promise<{ schoolId: string }>;
}) {
  const { schoolId } = await params;
  return <SchoolCommunicationTab schoolId={schoolId} />;
}

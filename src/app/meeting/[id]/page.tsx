import Meeting from "@/components/meeting/meeting";
import prisma from "@/lib/db";
import { notFound } from "next/navigation";

export default async function MeetingPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const {id} = await params;

  if (id?.trim().length !== 25) {
    notFound();
  }

  let meetingId: string | null = null;

  try {
    const meeting = await prisma.meeting.findUnique({
      where: { id },
      select: { id: true },
    });

    meetingId = meeting?.id ?? null;
  } catch {
    meetingId = null;
  }

  if (!meetingId) {
    notFound();
  }

  return <Meeting meetingId={meetingId} />;
}

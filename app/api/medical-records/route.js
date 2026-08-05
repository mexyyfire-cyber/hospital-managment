import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = getSession();
  if (!session) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  const where =
    session.role === "PATIENT"
      ? { patientId: session.id }
      : session.role === "DOCTOR"
      ? { doctorId: session.id }
      : {};

  const records = await prisma.medicalRecord.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      patient: { select: { name: true } },
      doctor: { select: { name: true, specialty: true } },
      appointment: { select: { date: true, reason: true } },
    },
  });

  return NextResponse.json({ records });
}

const schema = z.object({
  appointmentId: z.string(),
  diagnosis: z.string().min(2),
  symptoms: z.string().optional(),
  notes: z.string().optional(),
});

export async function POST(request) {
  const session = getSession();
  if (!session) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  if (session.role !== "DOCTOR") {
    return NextResponse.json({ error: "Only doctors can create medical records." }, { status: 403 });
  }

  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const { appointmentId, diagnosis, symptoms, notes } = parsed.data;

  const appointment = await prisma.appointment.findUnique({ where: { id: appointmentId } });
  if (!appointment || appointment.doctorId !== session.id) {
    return NextResponse.json({ error: "Appointment not found." }, { status: 404 });
  }

  const record = await prisma.medicalRecord.upsert({
    where: { appointmentId },
    update: { diagnosis, symptoms, notes },
    create: {
      appointmentId,
      patientId: appointment.patientId,
      doctorId: session.id,
      diagnosis,
      symptoms,
      notes,
    },
  });

  await prisma.appointment.update({ where: { id: appointmentId }, data: { status: "COMPLETED" } });

  return NextResponse.json({ record });
}

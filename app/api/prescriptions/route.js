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

  const prescriptions = await prisma.prescription.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      patient: { select: { name: true } },
      doctor: { select: { name: true, specialty: true } },
      appointment: { select: { date: true } },
    },
  });

  return NextResponse.json({
    prescriptions: prescriptions.map((p) => ({ ...p, medicines: JSON.parse(p.medicines) })),
  });
}

const medicineSchema = z.object({
  name: z.string().min(1),
  dosage: z.string().min(1),
  frequency: z.string().min(1),
  duration: z.string().min(1),
});

const schema = z.object({
  appointmentId: z.string(),
  medicines: z.array(medicineSchema).min(1),
  instructions: z.string().optional(),
});

export async function POST(request) {
  const session = getSession();
  if (!session) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  if (session.role !== "DOCTOR") {
    return NextResponse.json({ error: "Only doctors can write prescriptions." }, { status: 403 });
  }

  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const { appointmentId, medicines, instructions } = parsed.data;

  const appointment = await prisma.appointment.findUnique({ where: { id: appointmentId } });
  if (!appointment || appointment.doctorId !== session.id) {
    return NextResponse.json({ error: "Appointment not found." }, { status: 404 });
  }

  const prescription = await prisma.prescription.upsert({
    where: { appointmentId },
    update: { medicines: JSON.stringify(medicines), instructions },
    create: {
      appointmentId,
      patientId: appointment.patientId,
      doctorId: session.id,
      medicines: JSON.stringify(medicines),
      instructions,
    },
  });

  return NextResponse.json({ prescription: { ...prescription, medicines } });
}

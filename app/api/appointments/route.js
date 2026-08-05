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
      : {}; // ADMIN sees all

  const appointments = await prisma.appointment.findMany({
    where,
    orderBy: { date: "asc" },
    include: {
      patient: { select: { id: true, name: true, email: true } },
      doctor: { select: { id: true, name: true, specialty: true } },
      payment: true,
      medicalRecord: true,
      prescription: true,
    },
  });

  return NextResponse.json({ appointments });
}

const schema = z.object({
  doctorId: z.string(),
  date: z.string(), // ISO datetime
  reason: z.string().min(3),
});

export async function POST(request) {
  const session = getSession();
  if (!session) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });
  if (session.role !== "PATIENT" && session.role !== "ADMIN") {
    return NextResponse.json({ error: "Only patients can book appointments." }, { status: 403 });
  }

  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const { doctorId, date, reason } = parsed.data;

  const doctor = await prisma.user.findUnique({ where: { id: doctorId } });
  if (!doctor || doctor.role !== "DOCTOR") {
    return NextResponse.json({ error: "Doctor not found." }, { status: 404 });
  }

  const patientId = session.role === "PATIENT" ? session.id : body.patientId;
  if (!patientId) return NextResponse.json({ error: "Patient is required." }, { status: 400 });

  const appointment = await prisma.appointment.create({
    data: {
      patientId,
      doctorId,
      date: new Date(date),
      reason,
      status: "PENDING",
      payment: {
        create: {
          userId: patientId,
          amount: doctor.feePerVisit || 0,
          status: "UNPAID",
        },
      },
    },
    include: { doctor: { select: { name: true, specialty: true } }, payment: true },
  });

  return NextResponse.json({ appointment });
}

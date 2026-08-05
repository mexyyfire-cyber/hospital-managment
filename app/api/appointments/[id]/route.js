import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/db";
import { getSession } from "@/lib/auth";

const schema = z.object({
  status: z.enum(["PENDING", "CONFIRMED", "COMPLETED", "CANCELLED"]).optional(),
  notes: z.string().optional(),
  date: z.string().optional(),
});

export async function PATCH(request, { params }) {
  const session = getSession();
  if (!session) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  const appointment = await prisma.appointment.findUnique({ where: { id: params.id } });
  if (!appointment) return NextResponse.json({ error: "Appointment not found." }, { status: 404 });

  const isOwner =
    session.role === "ADMIN" ||
    (session.role === "DOCTOR" && appointment.doctorId === session.id) ||
    (session.role === "PATIENT" && appointment.patientId === session.id);
  if (!isOwner) return NextResponse.json({ error: "Not allowed." }, { status: 403 });

  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }

  // Patients may only cancel their own pending appointments.
  if (session.role === "PATIENT" && parsed.data.status && parsed.data.status !== "CANCELLED") {
    return NextResponse.json({ error: "Patients may only cancel appointments." }, { status: 403 });
  }

  const updated = await prisma.appointment.update({
    where: { id: params.id },
    data: {
      ...(parsed.data.status && { status: parsed.data.status }),
      ...(parsed.data.notes !== undefined && { notes: parsed.data.notes }),
      ...(parsed.data.date && { date: new Date(parsed.data.date) }),
    },
  });

  return NextResponse.json({ appointment: updated });
}

export async function DELETE(request, { params }) {
  const session = getSession();
  if (!session) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  const appointment = await prisma.appointment.findUnique({ where: { id: params.id } });
  if (!appointment) return NextResponse.json({ error: "Appointment not found." }, { status: 404 });

  const isOwner =
    session.role === "ADMIN" ||
    (session.role === "PATIENT" && appointment.patientId === session.id);
  if (!isOwner) return NextResponse.json({ error: "Not allowed." }, { status: 403 });

  await prisma.appointment.update({ where: { id: params.id }, data: { status: "CANCELLED" } });
  return NextResponse.json({ ok: true });
}

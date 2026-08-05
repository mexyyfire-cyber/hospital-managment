import { NextResponse } from "next/server";
import prisma from "@/lib/db";
import { getSession } from "@/lib/auth";

export async function GET() {
  const session = getSession();
  if (!session) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  const where = session.role === "ADMIN" ? {} : { userId: session.id };

  const payments = await prisma.payment.findMany({
    where,
    orderBy: { createdAt: "desc" },
    include: {
      appointment: {
        include: {
          doctor: { select: { name: true, specialty: true } },
          patient: { select: { name: true } },
        },
      },
    },
  });

  return NextResponse.json({ payments });
}

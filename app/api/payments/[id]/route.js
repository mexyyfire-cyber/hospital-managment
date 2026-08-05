import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/db";
import { getSession } from "@/lib/auth";

const schema = z.object({
  method: z.enum(["card", "cash", "insurance"]),
});

// Mock payment processor — marks the invoice as paid instantly.
// Swap this for a real gateway (Stripe, etc.) by calling it here
// before flipping the status.
export async function PATCH(request, { params }) {
  const session = getSession();
  if (!session) return NextResponse.json({ error: "Not authenticated." }, { status: 401 });

  const payment = await prisma.payment.findUnique({ where: { id: params.id } });
  if (!payment) return NextResponse.json({ error: "Payment not found." }, { status: 404 });
  if (session.role !== "ADMIN" && payment.userId !== session.id) {
    return NextResponse.json({ error: "Not allowed." }, { status: 403 });
  }
  if (payment.status === "PAID") {
    return NextResponse.json({ error: "This invoice is already paid." }, { status: 400 });
  }

  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "Choose a payment method." }, { status: 400 });
  }

  const updated = await prisma.payment.update({
    where: { id: params.id },
    data: { status: "PAID", method: parsed.data.method, paidAt: new Date() },
  });

  return NextResponse.json({ payment: updated });
}

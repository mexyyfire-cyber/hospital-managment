import { NextResponse } from "next/server";
import { z } from "zod";
import prisma from "@/lib/db";
import { hashPassword, signToken, COOKIE_NAME } from "@/lib/auth";

const schema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  password: z.string().min(6),
  role: z.enum(["PATIENT", "DOCTOR"]).default("PATIENT"),
  phone: z.string().optional(),
  specialty: z.string().optional(),
  licenseNo: z.string().optional(),
  feePerVisit: z.number().optional(),
  dateOfBirth: z.string().optional(),
  bloodGroup: z.string().optional(),
});

export async function POST(request) {
  const body = await request.json();
  const parsed = schema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: parsed.error.issues[0].message }, { status: 400 });
  }
  const data = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email: data.email } });
  if (existing) {
    return NextResponse.json({ error: "An account with this email already exists." }, { status: 409 });
  }

  const password = await hashPassword(data.password);
  const user = await prisma.user.create({
    data: {
      name: data.name,
      email: data.email,
      password,
      role: data.role,
      phone: data.phone,
      specialty: data.role === "DOCTOR" ? data.specialty : undefined,
      licenseNo: data.role === "DOCTOR" ? data.licenseNo : undefined,
      feePerVisit: data.role === "DOCTOR" ? data.feePerVisit : undefined,
      dateOfBirth: data.role === "PATIENT" ? data.dateOfBirth : undefined,
      bloodGroup: data.role === "PATIENT" ? data.bloodGroup : undefined,
    },
  });

  const token = signToken({ id: user.id, role: user.role, name: user.name, email: user.email });
  const res = NextResponse.json({
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
  res.cookies.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
  return res;
}

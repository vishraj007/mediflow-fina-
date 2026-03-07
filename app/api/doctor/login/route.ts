import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

export async function POST(req: Request) {

  const { email, password } = await req.json();

  const doctor = await prisma.doctor.findUnique({
    where: { email }
  });

  if (!doctor) {
    return NextResponse.json({ error: "Doctor not found" }, { status: 404 });
  }

  const passwordMatch = await bcrypt.compare(password, doctor.password);

  if (!passwordMatch) {
    return NextResponse.json({ error: "Invalid password" }, { status: 401 });
  }

  const token = jwt.sign(
    { doctorId: doctor.id },
    process.env.JWT_SECRET!,
    { expiresIn: "7d" }
  );

  const response = NextResponse.json({
    success: true,
    role: doctor.role
  });

  response.cookies.set("doctor_token", token, {
    httpOnly: true,
    path: "/",
  });

  return response;
}
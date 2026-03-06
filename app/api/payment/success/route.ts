import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(req: Request) {
  const { billId } = await req.json();

  await prisma.bill.update({
    where: { id: billId },
    data: {
      status: "PAID",
    },
  });

  return NextResponse.json({ success: true });
}
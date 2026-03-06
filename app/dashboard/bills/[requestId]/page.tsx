import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import Link from "next/link";
import PayBillButton from "@/app/dashboard/_components/PayBillButton";
interface Props {
  params: Promise<{
    requestId: string;
  }>;
}

function billStatusBadge(status: string) {
  const map: Record<string, string> = {
    PAID: "bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/30",
    UNPAID: "bg-rose-500/10 text-rose-400 ring-1 ring-rose-500/30",
    PARTIAL: "bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/30",
    WAIVED: "bg-slate-500/10 text-slate-400 ring-1 ring-slate-500/30",
  };
  return map[status] ?? "bg-slate-500/10 text-slate-400 ring-1 ring-slate-500/30";
}

function itemTypeColor(type: string) {
  const map: Record<string, string> = {
    CONSULTATION: "bg-sky-500/10 text-sky-400 ring-1 ring-sky-500/25",
    LAB_TEST: "bg-teal-500/10 text-teal-400 ring-1 ring-teal-500/25",
    MEDICATION: "bg-emerald-500/10 text-emerald-400 ring-1 ring-emerald-500/25",
    PROCEDURE: "bg-violet-500/10 text-violet-400 ring-1 ring-violet-500/25",
    ROOM: "bg-amber-500/10 text-amber-400 ring-1 ring-amber-500/25",
    IMAGING: "bg-indigo-500/10 text-indigo-400 ring-1 ring-indigo-500/25",
  };
  return map[type?.toUpperCase()] ?? "bg-slate-500/10 text-slate-400 ring-1 ring-slate-500/25";
}

export default async function BillPage({ params }: Props) {
  const { requestId } = await params;

  const bill = await prisma.bill.findFirst({
    where: { requestId },
    include: { items: true },
  });

  if (!bill) return notFound();

  const request = await prisma.request.findUnique({
    where: { id: requestId },
    include: { user: true },
  });

  return (
    <div className="min-h-screen bg-[#080c14] text-slate-200 font-sans">

      <nav className="sticky top-0 z-50 flex items-center justify-between px-6 md:px-10 py-4 border-b border-white/5 bg-[#080c14]/80 backdrop-blur-md">
        <div className="flex items-center gap-2.5 text-slate-100 font-bold tracking-tight">
          <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse" />
          MediFlow
        </div>

        <Link
          href="/dashboard"
          className="flex items-center gap-1.5 text-sm text-slate-500 hover:text-slate-300"
        >
          Back to Dashboard
        </Link>
      </nav>

      <div className="max-w-3xl mx-auto px-5 md:px-8 py-10 space-y-6">

        <div className="flex items-start justify-between gap-4 flex-wrap">
          <div>
            <p className="text-[10px] uppercase text-slate-500 mb-1">Bill</p>

            <h1 className="text-2xl font-extrabold text-slate-100">
              {request?.title ?? "Patient Bill"}
            </h1>

            {request?.user?.email && (
              <p className="text-sm text-slate-500 mt-1">
                {request.user.email}
              </p>
            )}
          </div>

          <span className={`px-3 py-1.5 rounded-full ${billStatusBadge(bill.status)}`}>
            {bill.status}
          </span>
        </div>

        <div className="bg-white/[0.02] border border-white/[0.07] rounded-2xl overflow-hidden">

          {bill.items.map((item) => (
            <div key={item.id} className="px-6 py-4 border-b border-white/[0.04]">
              <p className="text-sm font-semibold text-slate-200">
                {item.description}
              </p>

              <div className="flex justify-between mt-1">
                <span className={`text-xs px-2 py-1 rounded ${itemTypeColor(item.itemType)}`}>
                  {item.itemType}
                </span>

                <span className="font-bold">
                  ₹{Number(item.amount).toLocaleString("en-IN")}
                </span>
              </div>
            </div>
          ))}

          <div className="flex justify-between px-6 py-4 bg-white/[0.03]">
            <p className="text-sm font-bold">Total</p>

            <p className="text-xl font-extrabold">
              ₹{Number(bill.totalAmount).toLocaleString("en-IN")}
            </p>
          </div>

        </div>

        {bill.status === "PENDING" && (
          <div className="bg-rose-500/5 border border-rose-500/20 rounded-2xl px-6 py-4">

            <div className="flex items-center gap-3">
              <span className="text-2xl">💳</span>

              <div>
                <p className="text-sm font-bold text-rose-400">
                  Payment Due
                </p>

                <p className="text-xs text-rose-400/60">
                  Pay your hospital bill online.
                </p>
              </div>

              <span className="ml-auto font-bold text-rose-300">
                ₹{Number(bill.totalAmount).toLocaleString("en-IN")}
              </span>
            </div>

            <PayBillButton
              amount={Number(bill.totalAmount)}
              billId={bill.id}
            />

          </div>
        )}

        {bill.status === "PAID" && (
          <div className="bg-emerald-500/5 border border-emerald-500/20 rounded-2xl px-6 py-4">
            <p className="text-emerald-400 font-bold">
              Payment Complete
            </p>
          </div>
        )}

      </div>
    </div>
  );
}
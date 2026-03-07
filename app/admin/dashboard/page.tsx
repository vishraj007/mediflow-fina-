import { prisma } from "@/lib/prisma"
import { getAdminFromToken } from "@/lib/doctorAuth"
import { redirect } from "next/navigation"

export default async function AdminDashboard() {

  const admin = await getAdminFromToken()

  if (!admin) {
    redirect("/doctor/login")
  }

  const totalPatients = await prisma.user.count()

  const totalDoctors = await prisma.doctor.count({
    where: { role: "DOCTOR" }
  })

  const totalRequests = await prisma.request.count()

  const revenueData = await prisma.bill.aggregate({
    _sum: {
      totalAmount: true
    }
  })

  const revenue = revenueData._sum.totalAmount ?? 0

  return (
    <div className="p-8">

      <h1 className="text-2xl font-bold mb-6">
        Admin Dashboard
      </h1>

      <div className="grid md:grid-cols-4 sm:grid-cols-2 grid-cols-1 gap-4">

        <Card title="Patients" value={totalPatients} />
        <Card title="Doctors" value={totalDoctors} />
        <Card title="Requests" value={totalRequests} />
        <Card title="Revenue" value={`₹${revenue}`} />

      </div>

    </div>
  )
}

function Card({ title, value }: { title: string; value: string | number }) {

  return (
    <div className="bg-white shadow p-6 rounded">

      <p className="text-gray-500 text-sm">{title}</p>

      <h2 className="text-2xl font-bold mt-1">
        {value}
      </h2>

    </div>
  )
}
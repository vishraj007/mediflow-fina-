import { prisma } from "@/lib/prisma"

export default async function DoctorsPage(){

 const doctors = await prisma.doctor.findMany()

 return(

  <div className="p-6">

   <h1 className="text-xl font-bold mb-4">
     Doctors
   </h1>

   {doctors.map(d=>(
    <div key={d.id} className="border p-3 mb-2">

      <p>{d.name}</p>
      <p>{d.department}</p>

    </div>
   ))}

  </div>

 )
}
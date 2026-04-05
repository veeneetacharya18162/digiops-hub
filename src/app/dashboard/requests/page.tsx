import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import ServiceRequestCard from "./ServiceRequestCard";

export default async function RequestQueuePage() {
  const session = await getServerSession(authOptions);
  const appRole = (session?.user as any)?.role;
  const canFulfill = appRole === "IT" || appRole === "HOD";

  const activeRequests = await prisma.serviceRequest.findMany({
    where: { status: "OPEN" },
    orderBy: { createdAt: 'asc' },
    include: {
      requester: true,
      system: true
    }
  });

  const fulfilledRequests = await prisma.serviceRequest.findMany({
    where: { status: "FULFILLED" },
    orderBy: { updatedAt: 'desc' },
    take: 20,
    include: {
      requester: true,
      system: true
    }
  });

  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm gap-4">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">IT Request Fulfillment Queue</h1>
          <p className="text-slate-500 mt-1 text-sm">Strictly isolating standard catalog requests away from Level-3 GxP Incidents.</p>
        </div>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        
        {/* Active Queue Pipeline */}
        <div>
           <div className="bg-slate-900 rounded-t-2xl p-4 border-b-4 border-indigo-500 flex justify-between items-center">
             <h3 className="text-white font-bold tracking-widest uppercase text-sm">Active Requirements Queue</h3>
             <span className="bg-indigo-500 text-white text-xs font-black px-2 py-0.5 rounded-full">{activeRequests.length}</span>
           </div>
           <div className="bg-slate-50 border border-slate-200 border-t-0 p-4 rounded-b-2xl min-h-[500px] shadow-inner space-y-4">
             {activeRequests.length === 0 && (
               <div className="text-center p-8 text-slate-400 font-medium">The queue is perfectly flat. No pending requirements.</div>
             )}
             {activeRequests.map(req => (
               <ServiceRequestCard key={req.id} request={req} canFulfill={canFulfill} isFulfilled={false} />
             ))}
           </div>
        </div>

        {/* Closed Archival Pipeline */}
        <div>
           <div className="bg-emerald-900 rounded-t-2xl p-4 border-b-4 border-emerald-500 flex justify-between items-center">
             <h3 className="text-white font-bold tracking-widest uppercase text-sm">Completed Operations Ledger</h3>
             <span className="bg-emerald-500 text-white text-xs font-black px-2 py-0.5 rounded-full">{fulfilledRequests.length}</span>
           </div>
           <div className="bg-white border border-slate-200 border-t-0 p-4 rounded-b-2xl min-h-[500px] shadow-sm space-y-4">
             {fulfilledRequests.length === 0 && (
               <div className="text-center p-8 text-slate-400 font-medium text-sm">No standard fulfillments have been executed yet.</div>
             )}
             {fulfilledRequests.map(req => (
               <ServiceRequestCard key={req.id} request={req} canFulfill={false} isFulfilled={true} />
             ))}
           </div>
        </div>

      </div>
    </div>
  );
}

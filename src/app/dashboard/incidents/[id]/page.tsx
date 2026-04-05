import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { notFound } from "next/navigation";
import CapaPanel from "./CapaPanel";
import SlaBadge from "@/components/SlaBadge";

export default async function IncidentDetailedView(props: any) {
  const session = await getServerSession(authOptions);
  const params = await props.params;

  const inc = await prisma.incident.findUnique({
    where: { id: params.id },
    include: {
      initiator: true,
      system: true,
      capa: true,
      auditLogs: {
        orderBy: { timestamp: 'desc' },
        include: { user: true }
      }
    }
  });

  if (!inc) return notFound();

  // ONLY GxP Incidents mapped as HIGH/CRITICAL require strict CAPA action
  const requiresCapa = inc.isGxP && (inc.criticality === "HIGH" || inc.criticality === "CRITICAL");
  const userRole = (session?.user as any)?.role;
  const canVerifyCapa = userRole === "SITE_QA" || userRole === "HOD";
  const canCreateCapa = userRole !== "INITIATOR";

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12 animate-in fade-in duration-500">
      
      {/* Header */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="bg-rose-100 text-rose-700 text-[10px] font-bold px-2 py-0.5 rounded border border-rose-200">INC-{inc.id.substring(0,6).toUpperCase()}</span>
            {inc.isGxP && <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded border border-amber-200">GxP System Impact</span>}
            <span className={`px-2 py-0.5 rounded text-[10px] font-bold ${
              inc.criticality === 'CRITICAL' ? 'bg-rose-600 text-white' :
              inc.criticality === 'HIGH' ? 'bg-orange-500 text-white' :
              inc.criticality === 'MEDIUM' ? 'bg-amber-400 text-white' :
              'bg-blue-400 text-white'
            }`}>
              {inc.criticality}
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">{inc.title}</h1>
        </div>
        
        <div className="flex flex-col items-end gap-2">
          <div className="flex flex-col items-end w-full">
            <span className="text-xs text-slate-400 font-bold uppercase mb-1">State</span>
            <span className={`px-4 py-1.5 rounded-lg border shadow-sm font-bold text-sm ${
              inc.status === 'CAPA_EXECUTION' ? 'bg-purple-100 text-purple-800 border-purple-200 animate-pulse' :
              inc.status === 'CLOSED' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' :
              'bg-slate-100 text-slate-800 border-slate-200'
            }`}>
              {inc.status.replace("_", " ")}
            </span>
          </div>
          <div className="mt-2 w-full flex justify-end">
             <SlaBadge deadline={inc.slaDeadline} resolvedAt={inc.resolvedAt} />
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        
        {/* Left Column: Context & CAPA */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
             <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Technical Description</h3>
             <p className="text-slate-700 text-sm whitespace-pre-wrap leading-relaxed">{inc.description}</p>
             
             <div className="flex items-center gap-6 mt-8 pt-6 border-t border-slate-100">
               <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Target CMDB System</p>
                  {inc.system ? (
                    <p className="text-sm font-bold text-indigo-600">{inc.system.name} (v{inc.system.version})</p>
                  ) : <p className="text-sm text-slate-500 italic">No Target System</p>}
               </div>
               <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Initiator</p>
                  <p className="text-sm font-semibold text-slate-800">{inc.initiator?.name}</p>
               </div>
             </div>
          </div>

          {/* Corrective and Preventive Action Logic */}
          {requiresCapa ? (
            <CapaPanel 
              incidentId={inc.id} 
              capa={inc.capa} 
              canCreate={canCreateCapa} 
              canVerify={canVerifyCapa} 
            />
          ) : (
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-6 text-center">
               <h4 className="text-sm font-bold text-slate-600">CAPA Not Required</h4>
               <p className="text-xs text-slate-500 mt-1">This incident is outside the structural matrix requiring mathematical Root Cause Analysis matrices.</p>
            </div>
          )}
        </div>

        {/* Right Column: Ledger */}
        <div className="space-y-6">
          <div className="bg-slate-900 p-6 rounded-2xl border border-slate-800 shadow-lg relative">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-800 pb-2 flex items-center">
              <svg className="w-4 h-4 mr-2 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
              Part 11 Immutability
            </h3>
            <div className="space-y-4">
              {inc.auditLogs.map((log: Record<string, any>) => (
                <div key={log.id} className="bg-slate-800 p-3 rounded-xl border border-slate-700">
                  <div className="flex justify-between items-start">
                    <span className="text-[10px] font-bold text-indigo-400 uppercase">{log.signatureMeaning}</span>
                    <span className="text-[9px] text-slate-500 font-mono">{new Date(log.timestamp).toLocaleDateString()}</span>
                  </div>
                  <span className="block text-xs font-medium text-slate-300 mt-1">{log.user?.name}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

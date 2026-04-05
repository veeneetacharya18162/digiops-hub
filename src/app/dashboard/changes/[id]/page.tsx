import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { notFound } from "next/navigation";
import PhaseGateEngine from "./PhaseGateEngine";
import SlaBadge from "@/components/SlaBadge";

export default async function ChangeReviewGateway(props: any) {
  const session = await getServerSession(authOptions);
  // Await params carefully for Next.js 15+ 
  const params = await props.params;

  const cr = await prisma.changeRequest.findUnique({
    where: { id: params.id },
    include: {
      author: true,
      qaApprover: true,
      system: true,
      auditLogs: {
        orderBy: { timestamp: 'desc' },
        include: { user: true }
      }
    }
  });

  if (!cr) return notFound();

  // Determine user capabilities based on Session Roles
  const userRole = (session?.user as any)?.role;
  const isIT = userRole === "IT" || userRole === "HOD";
  const isQA = userRole === "SITE_QA" || userRole === "HOD";

  return (
    <div className="max-w-6xl mx-auto space-y-6 pb-12 animate-in fade-in duration-500">
      
      {/* Header Block */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="bg-indigo-100 text-indigo-700 text-[10px] font-bold px-2 py-0.5 rounded border border-indigo-200">CR-{cr.id.substring(0,6).toUpperCase()}</span>
            {cr.isGxP && <span className="bg-amber-100 text-amber-800 text-[10px] font-bold px-2 py-0.5 rounded border border-amber-200">GxP Regulated</span>}
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">{cr.title}</h1>
        </div>
        
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center text-sm font-semibold bg-slate-50 px-4 py-2 rounded-xl border border-slate-200 w-full justify-end">
            <span className="text-slate-400 mr-3">Current Gateway:</span>
            <span className={`px-3 py-1 rounded-md border shadow-sm ${
              cr.status === 'UNDER_ASSESSMENT' ? 'bg-blue-100 text-blue-800 border-blue-200' :
              cr.status === 'PENDING_QA' ? 'bg-purple-100 text-purple-800 border-purple-200' :
              cr.status === 'APPROVED' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' :
              cr.status === 'REJECTED' ? 'bg-rose-100 text-rose-800 border-rose-200' :
              'bg-slate-100 text-slate-800 border-slate-200'
            }`}>
              {cr.status.replace("_", " ")}
            </span>
          </div>
          <div className="mt-1 w-full flex justify-end">
             <SlaBadge deadline={cr.slaDeadline} resolvedAt={cr.resolvedAt} />
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-3 gap-6">
        
        {/* Left Column: CR Definition */}
        <div className="md:col-span-2 space-y-6">
          <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
             {/* Read-Only Phase A Data */}
             <div className="absolute top-0 right-0 p-4 opacity-50"><svg className="w-24 h-24 text-slate-200 transform translate-x-4 -translate-y-4" fill="currentColor" viewBox="0 0 24 24"><path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm-1 1.5L18.5 9H13V3.5zM6 20V4h5v7h7v9H6z"></path></svg></div>
             
             <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Phase A: Base Constitution</h3>
             <p className="text-slate-700 text-sm whitespace-pre-wrap leading-relaxed relative z-10">{cr.description}</p>
             
             <div className="grid grid-cols-2 gap-4 mt-8 pt-6 border-t border-slate-100 relative z-10">
               <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Author / Initiator</p>
                  <p className="text-sm font-semibold text-slate-800">{cr.author?.name || 'Unknown'}</p>
               </div>
               <div>
                  <p className="text-[10px] text-slate-400 font-bold uppercase mb-1">Target CMDB System</p>
                  {cr.system ? (
                    <p className="text-sm font-bold text-indigo-600 bg-indigo-50 px-2 py-1 rounded w-fit border border-indigo-100">{cr.system.name} (v{cr.system.version})</p>
                  ) : <p className="text-sm text-slate-500 italic">No Target System</p>}
               </div>
             </div>
          </div>

          {/* Dynamic Interactive Phase Gates */}
          <PhaseGateEngine cr={cr} isIT={isIT} isQA={isQA} />
        </div>

        {/* Right Column: Ledger / Meta */}
        <div className="space-y-6">
          
          <div className="bg-slate-800 p-6 rounded-2xl border border-slate-700 shadow-lg text-white">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-700 pb-2 flex items-center">
              <svg className="w-4 h-4 mr-2 text-blue-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
              Assessment Properties
            </h3>
            
            <div className="space-y-4">
              <div>
                <p className="text-[10px] text-slate-400 uppercase mb-1">Downtime Required</p>
                <div className="flex items-center">
                  <span className={`w-2 h-2 rounded-full mr-2 ${cr.requiresDowntime ? 'bg-rose-500' : 'bg-emerald-500'}`}></span>
                  <span className="text-sm font-mono">{cr.requiresDowntime ? 'YES - Coordinate Outage' : 'NO - Hot Swap Safe'}</span>
                </div>
              </div>
              
              <div>
                <p className="text-[10px] text-slate-400 uppercase mb-1">Calculated Impact</p>
                <span className={`px-2 py-1 rounded text-xs font-bold border ${
                  cr.impactLevel === 'CRITICAL' ? 'bg-rose-500/20 text-rose-400 border-rose-500/50' :
                  cr.impactLevel === 'MAJOR' ? 'bg-orange-500/20 text-orange-400 border-orange-500/50' :
                  cr.impactLevel === 'MINOR' ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/50' :
                  'bg-slate-700 text-slate-300 border-slate-600'
                }`}>
                  {cr.impactLevel || 'UNASSESSED'}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm relative">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">Digital Signature Ledger</h3>
            <div className="space-y-5 relative before:absolute before:inset-0 before:ml-2 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-slate-200 before:to-transparent">
              {cr.auditLogs.map((log: Record<string, any>) => (
                <div key={log.id} className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-5 h-5 rounded-full border-2 border-white bg-indigo-500 text-slate-500 shadow shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2"></div>
                  <div className="w-[calc(100%-2.5rem)] md:w-[calc(50%-1.25rem)] p-3 rounded-lg border border-slate-200 bg-white shadow flex flex-col">
                    <span className="text-[10px] font-bold text-indigo-600 uppercase mb-1">{log.signatureMeaning}</span>
                    <span className="text-xs font-medium text-slate-800">{log.user?.name || log.user?.email || 'System'}</span>
                    <span className="text-[9px] text-slate-400 mt-1 font-mono">{new Date(log.timestamp).toLocaleDateString()}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}

import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import SlaBadge from "@/components/SlaBadge";

export default async function IncidentsPage() {
  const session = await getServerSession(authOptions);
  
  // Fetch incidents cleanly joining the related System and Initiator records
  const incidents = await prisma.incident.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      initiator: true,
      system: true
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-800">Incidents & Triage Center</h1>
          <p className="text-slate-500 mt-1">Review active Helpdesk tickets, route for CAPA, or close requests.</p>
        </div>
        <Link 
          href="/dashboard/incidents/new" 
          className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium rounded-xl shadow-md hover:shadow-lg transition-all flex items-center"
        >
          <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
          Log New Triage
        </Link>
      </div>

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {incidents.length === 0 ? (
          <div className="p-12 text-center flex flex-col items-center">
            <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mb-4">
              <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            </div>
            <h3 className="text-lg font-medium text-slate-800">No Active Incidents</h3>
            <p className="text-slate-500 mt-1 max-w-sm">The helpdesk queue is completely clear. You're fully compliant!</p>
          </div>
        ) : (
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200/80">
                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Ticket ID</th>
                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Title</th>
                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Severity</th>
                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Target System</th>
                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                <th className="py-4 px-6 text-xs font-semibold text-slate-500 uppercase tracking-wider text-right">SLA Matrix</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {incidents.map((incident) => (
                <tr key={incident.id} className="hover:bg-slate-50/50 transition-colors group">
                  <td className="py-4 px-6">
                    <Link href={`/dashboard/incidents/${incident.id}`} className="text-xs font-mono font-medium text-indigo-600 bg-indigo-50 px-2 py-1 rounded-md border border-indigo-100 hover:bg-indigo-100 transition-colors cursor-pointer">
                      INC-{incident.id.substring(0,6).toUpperCase()}
                    </Link>
                  </td>
                  <td className="py-4 px-6">
                    <p className="text-sm font-semibold text-slate-800 transition-colors">{incident.title}</p>
                    <p className="text-xs text-slate-400 mt-0.5 truncate max-w-xs">{incident.description}</p>
                  </td>
                  <td className="py-4 px-6">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${
                      incident.criticality === 'CRITICAL' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                      incident.criticality === 'HIGH' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                      incident.criticality === 'MEDIUM' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                      'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}>
                      {incident.criticality}
                    </span>
                    {incident.isGxP && (
                      <span className="ml-2 inline-flex items-center px-1.5 py-0.5 rounded border border-indigo-200 bg-indigo-50 text-[10px] font-bold text-indigo-700">GxP</span>
                    )}
                  </td>
                  <td className="py-4 px-6">
                    {incident.system ? (
                      <div>
                        <p className="text-sm font-medium text-slate-700">{incident.system.name}</p>
                        <p className="text-[10px] text-slate-400 uppercase tracking-wide">v{incident.system.version}</p>
                      </div>
                    ) : (
                      <span className="text-sm text-slate-400 italic">Generic IT</span>
                    )}
                  </td>
                  <td className="py-4 px-6">
                    <span className="text-sm font-medium text-slate-600">{incident.status.replace("_", " ")}</span>
                  </td>
                  <td className="py-4 px-6 text-right">
                    <SlaBadge deadline={incident.slaDeadline} resolvedAt={incident.resolvedAt} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

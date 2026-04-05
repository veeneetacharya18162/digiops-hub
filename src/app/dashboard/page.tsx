import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";
import { prisma } from "@/lib/prisma";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const role = (session?.user as any)?.role || "Unknown";

  // Real database metrics!
  const openIncidents = await prisma.incident.count({ where: { status: { not: "CLOSED" } } });
  const openChanges = await prisma.changeRequest.count({ where: { status: { not: "CLOSED" } } });
  
  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
      <div className="flex flex-col space-y-2">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900">
          Welcome back, {session?.user?.name}
        </h1>
        <p className="text-slate-500">
          Here is your Command Center overview for today.
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {/* Metric Card 1 */}
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 hover:shadow-md hover:-translate-y-1 transition-all duration-300 group">
          <div className="flex items-center justify-between space-y-0 pb-4">
            <h3 className="tracking-tight text-sm font-medium text-slate-500">Open Incidents</h3>
            <div className="p-2 bg-amber-50 rounded-lg group-hover:bg-amber-100 transition-colors">
              <svg className="w-4 h-4 text-amber-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
            </div>
          </div>
          <div className="text-3xl font-bold text-slate-800">{openIncidents}</div>
          <p className="text-xs text-slate-400 mt-2">Requires triage & assignment</p>
        </div>

        {/* Metric Card 2 */}
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 hover:shadow-md hover:-translate-y-1 transition-all duration-300 group">
          <div className="flex items-center justify-between space-y-0 pb-4">
            <h3 className="tracking-tight text-sm font-medium text-slate-500">Pending Change Requests</h3>
            <div className="p-2 bg-emerald-50 rounded-lg group-hover:bg-emerald-100 transition-colors">
              <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"></path></svg>
            </div>
          </div>
          <div className="text-3xl font-bold text-slate-800">{openChanges}</div>
          <p className="text-xs text-slate-400 mt-2">Awaiting HOD / QA Approval</p>
        </div>

        {/* Metric Card 3 */}
        <div className="rounded-2xl bg-white p-6 shadow-sm border border-slate-100 hover:shadow-md hover:-translate-y-1 transition-all duration-300 group">
          <div className="flex items-center justify-between space-y-0 pb-4">
            <h3 className="tracking-tight text-sm font-medium text-slate-500">Security Clearance</h3>
            <div className="p-2 bg-indigo-50 rounded-lg group-hover:bg-indigo-100 transition-colors">
              <svg className="w-4 h-4 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
            </div>
          </div>
          <div className="text-2xl font-bold text-slate-800 tracking-tight">{role}</div>
          <p className="text-xs block text-slate-400 mt-2">CFR 21 Part 11 Session Active</p>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="grid gap-6 md:grid-cols-2 mt-8">
        <div className="rounded-2xl border border-slate-200/60 bg-white shadow-sm overflow-hidden flex flex-col">
          <div className="px-6 py-5 border-b border-slate-100 bg-slate-50/50">
            <h3 className="font-semibold text-slate-800">Quick Actions</h3>
          </div>
          <div className="p-6 flex gap-4 h-full">
            <Link href="/dashboard/incidents/new" className="flex-1 flex flex-col items-center justify-center p-6 rounded-xl border border-dashed border-indigo-200 bg-indigo-50/50 hover:bg-indigo-50 hover:border-indigo-300 transition-all text-center group cursor-pointer">
              <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <svg className="w-5 h-5 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"></path></svg>
              </div>
              <span className="font-medium text-indigo-900">Log Incident</span>
              <span className="text-xs text-indigo-500 mt-1">Start Helpdesk Triage</span>
            </Link>
            
            <Link href="/dashboard/changes/new" className="flex-1 flex flex-col items-center justify-center p-6 rounded-xl border border-dashed border-emerald-200 bg-emerald-50/50 hover:bg-emerald-50 hover:border-emerald-300 transition-all text-center group cursor-pointer">
              <div className="w-10 h-10 rounded-full bg-white shadow-sm flex items-center justify-center mb-3 group-hover:scale-110 transition-transform">
                <svg className="w-5 h-5 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2"></path></svg>
              </div>
              <span className="font-medium text-emerald-900">Draft Request</span>
              <span className="text-xs text-emerald-500 mt-1">New Change Control</span>
            </Link>
          </div>
        </div>
        
        {/* Compliance Warning */}
        <div className="rounded-2xl bg-slate-800 text-slate-100 p-8 shadow-xl relative overflow-hidden flex flex-col justify-center">
          <div className="absolute -right-10 -top-10 w-40 h-40 bg-indigo-500/20 rounded-full blur-2xl"></div>
          <h3 className="text-lg font-semibold text-white mb-2 relative z-10 flex items-center">
            <svg className="w-5 h-5 mr-2 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
            GxP Regulated Environment
          </h3>
          <p className="text-sm text-slate-400 leading-relaxed mb-4 relative z-10">
            You are operating within a validated environment strictly adhering to FDA 21 CFR Part 11 requirements. Every destructive or state-mutating operation will prompt for an E-Signature.
          </p>
          <div className="mt-auto relative z-10 flex items-center text-xs text-indigo-300 bg-indigo-900/30 px-3 py-2 rounded-lg w-fit border border-indigo-700/50">
             Audit Trail Legally Binding
          </div>
        </div>
      </div>
    </div>
  );
}

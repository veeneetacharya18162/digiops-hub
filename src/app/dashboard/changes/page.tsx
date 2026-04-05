import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function ChangeRequestsPage(props: any) {
  const searchParams = await props.searchParams;
  const q = searchParams?.q || "";

  const changes = await prisma.changeRequest.findMany({
    where: {
      OR: [
        { id: { contains: q as string } },
        { title: { contains: q as string } }
      ]
    },
    orderBy: { createdAt: 'desc' },
    include: {
      system: true,
      author: true,
      qaApprover: true
    }
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-indigo-100 rounded-xl flex items-center justify-center shadow-inner">
            <svg className="w-6 h-6 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6V4m0 2a2 2 0 100 4m0-4a2 2 0 110 4m-6 8a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4m6 6v10m6-2a2 2 0 100-4m0 4a2 2 0 110-4m0 4v2m0-6V4"></path></svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800">Change Control Console</h1>
            <p className="text-slate-500 mt-1 text-sm">Track multi-stage Impact Assessments and QA routing.</p>
          </div>
        </div>
        
        <div className="flex items-center w-full md:w-auto gap-3">
          <form method="GET" className="relative flex-1 md:w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-4 w-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
            </div>
            <input 
              type="text" 
              name="q"
              defaultValue={q}
              placeholder="Search ID or Title..." 
              className="w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-all text-sm shadow-sm"
            />
          </form>
          <Link 
            href="/dashboard/changes/new" 
            className="whitespace-nowrap px-6 py-2.5 bg-indigo-600 hover:bg-indigo-700 text-white font-medium text-sm rounded-xl shadow-md hover:shadow-lg transition-all"
          >
            Initiate CR Gate
          </Link>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
        {changes.map((cr) => (
          <div key={cr.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 group flex flex-col">
            <div className="p-6 border-b border-slate-100 bg-gradient-to-br from-white to-slate-50">
              <div className="flex justify-between items-start mb-3">
                <Link href={`/dashboard/changes/${cr.id}`} className="text-lg font-bold text-slate-800 hover:text-indigo-600 transition-colors line-clamp-1" title={cr.title}>
                  {cr.title}
                </Link>
              </div>
              
              <div className="flex flex-wrap gap-2">
                <p className="text-[10px] font-mono bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded border border-indigo-100 font-bold">CR-{cr.id.substring(0,6).toUpperCase()}</p>
                {cr.isGxP && (
                  <p className="text-[10px] font-bold bg-amber-50 text-amber-700 px-2 py-0.5 rounded border border-amber-200">GxP Target</p>
                )}
                {cr.system && (
                   <div className="flex items-center text-[10px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200 ml-auto">
                     <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01"></path></svg>
                     {cr.system.name}
                   </div>
                )}
              </div>
            </div>
            
            <div className="p-5 flex-1 flex flex-col gap-4">
               <div>
                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">{cr.description}</p>
               </div>

               <div className="grid grid-cols-2 gap-4 mt-2">
                 <div>
                   <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">Assessment Level</p>
                   {cr.impactLevel ? (
                     <span className={`px-2 py-1 rounded text-xs font-bold ${
                       cr.impactLevel === 'CRITICAL' ? 'bg-rose-100 text-rose-700' :
                       cr.impactLevel === 'MAJOR' ? 'bg-orange-100 text-orange-700' :
                       'bg-emerald-100 text-emerald-700'
                     }`}>
                       {cr.impactLevel}
                     </span>
                   ) : (
                     <span className="text-xs text-slate-400 italic">Pending Assessment</span>
                   )}
                 </div>

                 <div>
                    <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1.5">Current Gate</p>
                    <span className={`inline-flex items-center px-2 py-1 rounded-md text-[10px] font-bold border shadow-sm ${
                      cr.status === 'UNDER_ASSESSMENT' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                      cr.status === 'PENDING_QA' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                      cr.status === 'APPROVED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                      cr.status === 'REJECTED' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                      'bg-slate-50 text-slate-700 border-slate-200'
                    }`}>
                      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                         cr.status === 'UNDER_ASSESSMENT' ? 'bg-blue-500 animate-pulse' :
                         cr.status === 'PENDING_QA' ? 'bg-purple-500 animate-pulse' :
                         cr.status === 'APPROVED' ? 'bg-emerald-500' :
                         cr.status === 'REJECTED' ? 'bg-rose-500' : 'bg-slate-500'
                      }`}></span>
                      {cr.status.replace("_", " ")}
                    </span>
                 </div>
               </div>

               <hr className="border-slate-100 mt-auto" />
               
               <div className="flex justify-between items-center bg-slate-50 p-2 rounded-lg border border-slate-100">
                  <div className="flex items-center">
                    <div className="w-6 h-6 rounded-full bg-indigo-100 flex items-center justify-center text-[10px] text-indigo-700 font-bold mr-2 ring-2 ring-white">
                      {cr.author?.name?.[0] || 'U'}
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider leading-none">Initiator</p>
                      <p className="text-xs font-semibold text-slate-700 mt-0.5">{cr.author?.name || 'Unknown'}</p>
                    </div>
                  </div>
                  
                  <Link 
                    href={`/dashboard/changes/${cr.id}`}
                    className="text-xs font-bold text-indigo-600 bg-white hover:bg-indigo-50 border border-indigo-100 px-3 py-1.5 rounded-md transition-colors shadow-sm"
                  >
                    Open Gate
                  </Link>
               </div>
            </div>
          </div>
        ))}

        {changes.length === 0 && (
          <div className="col-span-full p-16 text-center rounded-2xl border-2 border-dashed border-slate-200 bg-white">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
               <svg className="w-8 h-8 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"></path></svg>
            </div>
            <h3 className="text-lg font-bold text-slate-800">No Change Requests Found</h3>
            <p className="text-slate-500 mt-1 max-w-sm mx-auto text-sm">The change routing board is empty. Initiate a new Phase A Gate to begin.</p>
          </div>
        )}
      </div>
    </div>
  );
}

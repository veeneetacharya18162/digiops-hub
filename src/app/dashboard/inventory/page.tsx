import { prisma } from "@/lib/prisma";
import Link from "next/link";

export default async function InventoryPage(props: any) {
  // Await search params for Next.js 15+ compatibility
  const searchParams = await props.searchParams;
  const q = searchParams?.q || "";

  // Pulling systems fully joined to both IT and Business Owners
  const systems = await prisma.systemInventory.findMany({
    where: {
      OR: [
        { id: { contains: q } },
        { name: { contains: q } }
      ]
    },
    orderBy: { createdAt: 'desc' },
    include: {
      itOwner: true,
      businessOwner: true
    }
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center shadow-inner">
            <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800">CMDB Asset Registry</h1>
            <p className="text-slate-500 mt-1 text-sm">Enterprise Configuration Management Database</p>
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
              placeholder="Search by System ID or Name..." 
              className="w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all text-sm shadow-sm"
            />
          </form>
          <Link 
            href="/dashboard/inventory/new" 
            className="whitespace-nowrap px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white font-medium text-sm rounded-xl shadow-md hover:shadow-lg transition-all"
          >
            Provision Asset
          </Link>
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3">
        {systems.map((sys) => (
          <div key={sys.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-lg transition-all duration-300 group flex flex-col">
            <div className="p-6 border-b border-slate-100 bg-gradient-to-br from-white to-slate-50/50">
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-lg font-bold text-slate-800 group-hover:text-blue-600 transition-colors line-clamp-1" title={sys.name}>{sys.name}</h3>
                {sys.isGxPRelevant && (
                  <span className="inline-flex items-center px-2 py-1 rounded bg-indigo-50 text-[10px] font-bold text-indigo-700 border border-indigo-100 shadow-sm shrink-0 ml-2">GxP Validated</span>
                )}
              </div>
              <div className="flex gap-2">
                <p className="text-[10px] font-mono bg-blue-50 text-blue-700 px-2 py-0.5 rounded border border-blue-100">ID: {sys.id.substring(0,8).toUpperCase()}</p>
                <p className="text-[10px] font-mono bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200">v{sys.version}</p>
              </div>
            </div>
            
            <div className="p-5 flex-1 flex flex-col gap-5">
               {/* Metadata Grid */}
               <div className="grid grid-cols-2 gap-4">
                 <div>
                   <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">State</p>
                   <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-semibold border ${
                     sys.validationState === 'VALIDATED' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                     sys.validationState === 'PENDING' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                     'bg-rose-50 text-rose-700 border-rose-200'
                   }`}>
                     <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${
                       sys.validationState === 'VALIDATED' ? 'bg-emerald-500' :
                       sys.validationState === 'PENDING' ? 'bg-amber-500' : 'bg-rose-500'
                     }`}></span>
                     {sys.validationState}
                   </span>
                 </div>
                 
                 <div>
                   <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">App Type</p>
                   <span className="text-sm font-medium text-slate-700">{sys.appType || 'Unclassified'}</span>
                 </div>

                 <div>
                   <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Location / Site</p>
                   <span className="text-sm font-medium text-slate-700 line-clamp-1">{sys.location || 'Global/Cloud'}</span>
                 </div>

                 <div>
                   <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">OEM</p>
                   <span className="text-sm font-medium text-slate-700 line-clamp-1">{sys.oem || 'N/A'}</span>
                 </div>
               </div>

               <hr className="border-slate-100" />
               
               {/* Ownership Block */}
               <div className="space-y-3 mt-auto">
                 <div>
                   <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">IT System Owner</p>
                   <div className="flex items-center">
                      <div className="w-5 h-5 rounded-full bg-blue-100 flex items-center justify-center text-[10px] text-blue-700 font-bold mr-2">
                        {sys.itOwner?.name?.[0] || sys.itOwner?.email?.[0]?.toUpperCase() || 'U'}
                      </div>
                      <p className="text-sm font-medium text-slate-700 truncate">{sys.itOwner?.name || sys.itOwner?.email}</p>
                   </div>
                 </div>

                 <div>
                   <p className="text-[10px] text-slate-400 font-bold uppercase tracking-wider mb-1">Business Process Owner</p>
                   <div className="flex items-center">
                      <div className="w-5 h-5 rounded-full bg-amber-100 flex items-center justify-center text-[10px] text-amber-700 font-bold mr-2">
                        {sys.businessOwner?.name?.[0] || sys.businessOwner?.email?.[0]?.toUpperCase() || 'U'}
                      </div>
                      <p className="text-sm font-medium text-slate-700 truncate">{sys.businessOwner?.name || sys.businessOwner?.email || 'Unassigned'}</p>
                   </div>
                 </div>
               </div>
            </div>

            {/* Certificate Footer */}
            {sys.certificateData && (
              <div className="bg-slate-800 px-5 py-3 flex justify-between items-center mt-auto">
                <span className="text-xs font-medium text-slate-300 flex items-center">
                  <svg className="w-4 h-4 mr-2 text-emerald-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
                  Certified Asset
                </span>
                <a 
                  href={sys.certificateData} 
                  download={sys.certificateFileName || `certificate-${sys.id}.txt`}
                  className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center bg-slate-700/50 hover:bg-slate-700 px-3 py-1.5 rounded-lg transition-colors border border-slate-600"
                >
                  Download Cert
                  <svg className="w-3.5 h-3.5 ml-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                </a>
              </div>
            )}
          </div>
        ))}

        {systems.length === 0 && (
          <div className="col-span-full p-12 text-center rounded-2xl border-2 border-dashed border-slate-200 bg-white">
            <h3 className="text-lg font-medium text-slate-800">No Target Assets Found</h3>
            <p className="text-slate-500 mt-1 max-w-md mx-auto">Either no assets match your search parameters, or you have not provisioned any Configuration Items yet.</p>
          </div>
        )}
      </div>
    </div>
  );
}

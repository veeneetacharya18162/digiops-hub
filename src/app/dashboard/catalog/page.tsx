import Link from "next/link";

export default function ServiceCatalogPage() {
  return (
    <div className="space-y-8 animate-in fade-in duration-500 pb-12">
      <div className="bg-slate-900 border border-slate-800 rounded-3xl p-8 md:p-12 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-8 opacity-10">
          <svg className="w-48 h-48 text-indigo-400" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"></path></svg>
        </div>
        <h1 className="text-3xl md:text-4xl font-extrabold text-white tracking-tight mb-3">Service Catalog</h1>
        <p className="text-slate-300 max-w-2xl text-sm md:text-base leading-relaxed">
           Bypass aggressive Incident Triages for standard requests. Select a category below to automatically provision hardware, request software licenses, or augment active system access.
        </p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {/* Hardware Tile */}
        <Link href="/dashboard/catalog/new?cat=HARDWARE" className="group block bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
           <div className="absolute top-0 left-0 w-1 h-full bg-blue-500 group-hover:w-2 transition-all"></div>
           <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z"></path></svg>
           </div>
           <h3 className="text-lg font-bold text-slate-800 mb-2">Hardware Requisition</h3>
           <p className="text-sm text-slate-500">Request physical IT components (monitors, scanning arrays, network bridging equipment).</p>
        </Link>

        {/* Software Tile */}
        <Link href="/dashboard/catalog/new?cat=SOFTWARE_LICENSE" className="group block bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
           <div className="absolute top-0 left-0 w-1 h-full bg-fuchsia-500 group-hover:w-2 transition-all"></div>
           <div className="w-12 h-12 bg-fuchsia-50 text-fuchsia-600 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4"></path></svg>
           </div>
           <h3 className="text-lg font-bold text-slate-800 mb-2">Software Licensing</h3>
           <p className="text-sm text-slate-500">Provision specialized cloud architectures or active directory localized software vectors.</p>
        </Link>
        
        {/* Access Tile */}
        <Link href="/dashboard/catalog/new?cat=ACCESS" className="group block bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
           <div className="absolute top-0 left-0 w-1 h-full bg-emerald-500 group-hover:w-2 transition-all"></div>
           <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z"></path></svg>
           </div>
           <h3 className="text-lg font-bold text-slate-800 mb-2">Access Allocation</h3>
           <p className="text-sm text-slate-500">Modify logical routing bindings to permit access to active global CMDB Enterprise systems.</p>
        </Link>

        {/* General Tile */}
        <Link href="/dashboard/catalog/new?cat=GENERAL" className="group block bg-white border border-slate-200 rounded-2xl p-6 shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
           <div className="absolute top-0 left-0 w-1 h-full bg-slate-500 group-hover:w-2 transition-all"></div>
           <div className="w-12 h-12 bg-slate-50 text-slate-600 rounded-xl flex items-center justify-center mb-5 group-hover:scale-110 transition-transform">
             <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2"></path></svg>
           </div>
           <h3 className="text-lg font-bold text-slate-800 mb-2">General Inquiry / Report</h3>
           <p className="text-sm text-slate-500">Log a general IT Service request missing from the predefined structural matrices.</p>
        </Link>
        
      </div>
    </div>
  );
}

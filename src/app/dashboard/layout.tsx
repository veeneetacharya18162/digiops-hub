import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";

export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/signin");
  }

  return (
    <div className="flex h-screen overflow-hidden bg-slate-50">
      {/* Sidebar - Premium Glassmorphic Design */}
      <aside className="w-64 flex-shrink-0 bg-white/70 backdrop-blur-xl border-r border-slate-200/60 shadow-lg shadow-slate-200/20 z-10 flex flex-col transition-all duration-300">
        <div className="h-16 flex items-center px-6 border-b border-slate-200/60">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg shadow-md shadow-indigo-200">
            G
          </div>
          <span className="ml-3 font-semibold text-slate-800 tracking-tight text-lg">DigiOps Hub</span>
        </div>
        
        <div className="px-4 py-6 flex-1 overflow-y-auto space-y-1">
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-2 mt-4">Command Center</div>
          <Link href="/dashboard" className="flex items-center px-3 py-2.5 bg-indigo-50/80 text-indigo-700 rounded-lg font-medium transition-colors cursor-pointer group">
            <svg className="w-5 h-5 mr-3 text-indigo-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6"></path></svg>
            Dashboard
          </Link>
          
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-2 pt-6">Operations</div>
          <Link href="/dashboard/incidents" className="flex items-center px-3 py-2.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-lg font-medium transition-colors cursor-pointer group">
            <svg className="w-5 h-5 mr-3 text-slate-400 group-hover:text-red-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"></path></svg>
            Incidents & Triage
          </Link>
          <Link href="/dashboard/catalog" className="flex items-center px-3 py-2.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-lg font-medium transition-colors cursor-pointer group">
            <svg className="w-5 h-5 mr-3 text-slate-400 group-hover:text-emerald-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M16 11V7a4 4 0 00-8 0v4M5 9h14l1 12H4L5 9z"></path></svg>
            Service Storefront
          </Link>
          <Link href="/dashboard/requests" className="flex items-center px-3 py-2.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-lg font-medium transition-colors cursor-pointer group">
            <svg className="w-5 h-5 mr-3 text-slate-400 group-hover:text-amber-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4"></path></svg>
            IT Request Queue
          </Link>
          <Link href="/dashboard/changes" className="flex items-center px-3 py-2.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-lg font-medium transition-colors cursor-pointer group">
            <svg className="w-5 h-5 mr-3 text-slate-400 group-hover:text-amber-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8 7v8a2 2 0 002 2h6M8 7V5a2 2 0 012-2h4.586a1 1 0 01.707.293l4.414 4.414a1 1 0 01.293.707V15a2 2 0 01-2 2h-2M8 7H6a2 2 0 00-2 2v10a2 2 0 002 2h8a2 2 0 002-2v-2"></path></svg>
            Change Requests
          </Link>
          <Link href="/dashboard/inventory" className="flex items-center px-3 py-2.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-lg font-medium transition-colors cursor-pointer group">
            <svg className="w-5 h-5 mr-3 text-slate-400 group-hover:text-blue-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 12h14M5 12a2 2 0 01-2-2V6a2 2 0 012-2h14a2 2 0 012 2v4a2 2 0 01-2 2M5 12a2 2 0 00-2 2v4a2 2 0 002 2h14a2 2 0 002-2v-4a2 2 0 00-2-2m-2-4h.01M17 16h.01"></path></svg>
            System Inventory
          </Link>
          <Link href="/dashboard/knowledge" className="flex items-center px-3 py-2.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-lg font-medium transition-colors cursor-pointer group">
            <svg className="w-5 h-5 mr-3 text-slate-400 group-hover:text-cyan-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"></path></svg>
            Knowledge Matrix
          </Link>
          <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2 px-2 pt-6">Administration</div>
          <Link href="/dashboard/users" className="flex items-center px-3 py-2.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900 rounded-lg font-medium transition-colors cursor-pointer group">
            <svg className="w-5 h-5 mr-3 text-slate-400 group-hover:text-pink-500 transition-colors" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
            Personnel Framework
          </Link>
        </div>
        
        {/* User Profile Block */}
        <div className="p-4 border-t border-slate-200/60 bg-slate-50/50 backdrop-blur-md">
          <div className="flex items-center">
            <div className="h-9 w-9 rounded-full bg-slate-200 flex items-center justify-center text-slate-600 font-medium">
              {session?.user?.name?.[0] || "U"}
            </div>
            <div className="ml-3">
              <p className="text-sm font-medium text-slate-700 leading-none">{session?.user?.name}</p>
              <p className="text-xs text-slate-500 mt-1">{(session?.user as {role?: string})?.role}</p>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 flex flex-col overflow-hidden bg-slate-50 relative">
        {/* Subtle Decorative Gradient */}
        <div className="absolute top-0 right-0 -z-10 w-96 h-96 bg-indigo-400/10 rounded-full blur-3xl opacity-50 transform translate-x-1/3 -translate-y-1/2"></div>
        <div className="absolute top-1/2 left-0 -z-10 w-72 h-72 bg-emerald-400/10 rounded-full blur-3xl opacity-50 transform -translate-x-1/2"></div>
        
        <header className="h-16 flex items-center justify-between px-8 border-b border-transparent backdrop-blur-sm z-10">
          <h2 className="text-xl font-medium tracking-tight text-slate-800">Dashboard</h2>
          {/* Breadcrumbs or global actions could go here */}
        </header>

        <div className="flex-1 overflow-y-auto p-8 z-10">
          {children}
        </div>
      </main>
    </div>
  );
}

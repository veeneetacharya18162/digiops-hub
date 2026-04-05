import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import Link from "next/link";
import KEDBClientView from "./KEDBClientView";

export default async function KnowledgeMatrixPage() {
  const session = await getServerSession(authOptions);
  
  // Fetch Known Error Workarounds
  const articles = await prisma.knowledgeArticle.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      author: true,
      verifiedBy: true,
      system: true
    }
  });

  // Fetch Controlled CSV Documents
  const documents = await prisma.controlledDocument.findMany({
    orderBy: { createdAt: 'desc' },
    include: {
      author: true,
      system: true
    }
  });

  const userRole = (session?.user as any)?.role;
  const canVerify = userRole === "IT" || userRole === "SITE_QA" || userRole === "HOD";

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center bg-slate-900 text-white p-6 rounded-2xl border border-slate-800 shadow-lg relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-10">
           <svg className="w-32 h-32 transform translate-x-8 -translate-y-8" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2C6.48 2 2 6.48 2 12s4.48 10 10 10 10-4.48 10-10S17.52 2 12 2zm-1 17.93c-3.95-.49-7-3.85-7-7.93 0-.62.08-1.21.21-1.79L9 15v1c0 1.1.9 2 2 2v1.93zm6.9-2.54c-.26-.81-1-1.39-1.9-1.39h-1v-3c0-.55-.45-1-1-1H8v-2h2c.55 0 1-.45 1-1V7h2c1.1 0 2-.9 2-2v-.41c2.93 1.19 5 4.06 5 7.41 0 2.08-.8 3.97-2.1 5.39z"></path></svg>
        </div>
        <div className="relative z-10">
          <h1 className="text-2xl font-bold tracking-tight text-white flex items-center">
            <svg className="w-6 h-6 mr-3 text-cyan-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"></path></svg>
            Global Knowledge & Document Matrix
          </h1>
          <p className="text-slate-400 mt-1 max-w-xl">Search verified Root Cause workarounds or access rigorously controlled CSV documentation protocols.</p>
        </div>
        <div className="flex gap-3 relative z-10">
           <Link href="/dashboard/knowledge/new-article" className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-xl border border-slate-600 transition-colors shadow-sm">
             Draft Workaround
           </Link>
           <Link href="/dashboard/knowledge/upload-doc" className="px-5 py-2.5 bg-cyan-600 hover:bg-cyan-500 text-white font-bold rounded-xl transition-colors shadow-md">
             Upload CSV Trace
           </Link>
        </div>
      </div>

      {/* The Central Tabbed Interactive Display */}
      <KEDBClientView articles={articles} documents={documents} canVerify={canVerify} />
    </div>
  );
}

import { prisma } from "@/lib/prisma";
import Link from "next/link";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";

export default async function UserManagementPage(props: any) {
  const session = await getServerSession(authOptions);
  const appRole = (session?.user as any)?.role;
  const canProvision = appRole === "HOD" || appRole === "IT";

  const searchParams = await props.searchParams;
  const q = searchParams?.q || "";

  const users = await prisma.user.findMany({
    where: {
      OR: [
        { name: { contains: q as string } },
        { email: { contains: q as string } },
        { department: { contains: q as string } }
      ]
    },
    orderBy: { createdAt: 'desc' },
    include: {
      itSystemOwners: true,
      businessSystemOwners: true
    }
  });

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center bg-white p-6 rounded-2xl border border-slate-200 shadow-sm gap-4">
        <div className="flex items-center space-x-4">
          <div className="w-12 h-12 bg-pink-100 rounded-xl flex items-center justify-center shadow-inner">
            <svg className="w-6 h-6 text-pink-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"></path></svg>
          </div>
          <div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800">Personnel Roster</h1>
            <p className="text-slate-500 mt-1 text-sm">Strict oversight of active personnel and assigned site authorities.</p>
          </div>
        </div>
        
        <div className="flex items-center w-full md:w-auto gap-3">
          <form method="GET" className="relative flex-1 md:w-64">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <svg className="h-4 w-4 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
            </div>
            <input type="text" name="q" defaultValue={q} placeholder="Search matrix..." className="w-full pl-10 pr-3 py-2.5 border border-slate-200 rounded-xl bg-slate-50 focus:bg-white focus:ring-2 focus:ring-pink-500 focus:border-pink-500 transition-all text-sm shadow-sm" />
          </form>
          
          {canProvision && (
            <Link href="/dashboard/users/new" className="whitespace-nowrap px-6 py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-medium text-sm rounded-xl shadow-md transition-all">
              Provision Personnel
            </Link>
          )}
        </div>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {users.map((u) => (
          <div key={u.id} className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden hover:shadow-xl hover:-translate-y-1 transition-all duration-300 flex flex-col items-center p-6text-center relative pt-8">
             <div className="absolute top-3 right-3">
                <span className={`px-2 py-1 rounded text-[9px] font-black tracking-widest uppercase border ${
                  u.role === 'SITE_QA' ? 'bg-purple-100 text-purple-700 border-purple-200' :
                  u.role === 'HOD' ? 'bg-amber-100 text-amber-700 border-amber-200' :
                  u.role === 'IT' ? 'bg-blue-100 text-blue-700 border-blue-200' :
                  'bg-slate-100 text-slate-600 border-slate-200'
                }`}>
                   {u.role.replace('_', ' ')}
                </span>
             </div>

             <div className="w-20 h-20 rounded-full bg-gradient-to-br from-slate-100 to-slate-200 border-4 border-white shadow-md flex items-center justify-center text-3xl font-black text-slate-400 mb-4">
                {u.name?.[0] || u.email[0].toUpperCase()}
             </div>

             <h3 className="text-lg font-bold text-slate-800 leading-tight">{u.name || "Unnamed"}</h3>
             <p className="text-xs text-slate-500 font-mono mt-1">{u.email}</p>
             <div className="mt-2 inline-block px-3 py-1 bg-slate-50 text-slate-600 text-[10px] font-bold rounded-full border border-slate-100 uppercase tracking-widest">
               {u.department || 'No Department assigned'}
             </div>

             <div className="mt-6 pt-4 border-t border-slate-100 w-full px-6 pb-6 flex justify-between items-center text-xs">
                <div className="flex flex-col items-center">
                   <p className="text-slate-400 font-bold uppercase text-[9px]">IT Asset Scope</p>
                   <p className="font-mono text-indigo-600 font-bold mt-0.5">{u.itSystemOwners.length}</p>
                </div>
                <div className="flex flex-col items-center">
                   <p className="text-slate-400 font-bold uppercase text-[9px]">Biz Asset Scope</p>
                   <p className="font-mono text-emerald-600 font-bold mt-0.5">{u.businessSystemOwners.length}</p>
                </div>
             </div>
          </div>
        ))}

        {users.length === 0 && (
          <div className="col-span-full p-16 text-center rounded-2xl border-2 border-dashed border-slate-200 bg-white">
            <h3 className="text-lg font-bold text-slate-800">No Personnel Found</h3>
            <p className="text-slate-500 mt-1 max-w-sm mx-auto text-sm">The registry lacks entries matching your search criteria.</p>
          </div>
        )}
      </div>
    </div>
  );
}

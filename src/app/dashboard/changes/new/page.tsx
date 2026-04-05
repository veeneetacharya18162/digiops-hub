import { prisma } from "@/lib/prisma";
import NewChangeForm from "./NewChangeForm";

export default async function NewChangePage() {
  const systems = await prisma.systemInventory.findMany({
    orderBy: { name: 'asc' }
  });

  return (
    <div className="max-w-4xl mx-auto pb-12 animate-in slide-in-from-bottom-4 duration-500">
      <div className="border-b border-slate-200 pb-6 mb-8 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="bg-indigo-100 text-indigo-700 text-xs font-bold px-2 py-1 rounded border border-indigo-200">Phase A Gate</span>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800">Initiate Change Request</h1>
          </div>
          <p className="text-slate-500 text-sm max-w-2xl">This formal action initiates a multi-stage workflow. Upon Part 11 signing, this document will be locked and routed directly to the IT Department for formal Impact Assessment.</p>
        </div>
      </div>

      <NewChangeForm systems={systems} />
    </div>
  );
}

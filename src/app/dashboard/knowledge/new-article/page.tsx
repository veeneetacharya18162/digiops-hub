import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { publishKnowledgeArticle } from "@/app/actions/knowledge";

export default async function NewKnowledgeArticlePage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/signin");

  const systems = await prisma.systemInventory.findMany();

  async function clientAction(formData: FormData) {
    "use server";
    const data = {
      title: formData.get("title"),
      symptoms: formData.get("symptoms"),
      rootCause: formData.get("rootCause"),
      workaround: formData.get("workaround"),
      systemId: formData.get("systemId")
    };
    await publishKnowledgeArticle(data, "Initial KEDB Draft Formulated");
    redirect("/dashboard/knowledge");
  }

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
        <h1 className="text-2xl font-bold tracking-tight text-slate-800 mb-2">Publish KEDB Workaround</h1>
        <p className="text-slate-500 text-sm mb-6 pb-6 border-b border-slate-100">Document a formal Root Cause and known workaround natively into the knowledge pool.</p>

        <form action={clientAction} className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Error / Incident Title</label>
            <input required type="text" name="title" className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-indigo-500" placeholder="e.g. SAP User Privilege Synchronization Failure..." />
          </div>
          
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Target CMDB System (Optional)</label>
            <select aria-label="Target CMDB System" name="systemId" className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm bg-slate-50">
              <option value="">Generic IT Architecture (No Specific System)</option>
              {systems.map(s => (
                <option key={s.id} value={s.id}>{s.name} (v{s.version})</option>
              ))}
            </select>
          </div>

          <div>
             <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Manifested Symptoms</label>
             <textarea required name="symptoms" rows={3} className="w-full px-4 py-3 border border-slate-300 rounded-lg text-sm shadow-inner" placeholder="Explicitly describe how the user originally categorized the technical failure or error codes displayed..."></textarea>
          </div>

          <div>
             <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Diagnosed Root Cause</label>
             <textarea required name="rootCause" rows={2} className="w-full px-4 py-3 border border-slate-300 rounded-lg text-sm shadow-inner" placeholder="E.g. Background Active Directory polling interval timed out..."></textarea>
          </div>

          <div>
             <label className="block text-xs font-bold text-indigo-400 uppercase mb-2">Actionable Resolution Workflow (Workaround)</label>
             <textarea required name="workaround" rows={5} className="w-full px-4 py-3 border-2 border-indigo-200 rounded-lg text-sm shadow-inner focus:ring-2 focus:ring-indigo-500" placeholder="Step-by-step resolution logic that Helpdesk agents can safely bypass without triggering a new CAPA..."></textarea>
          </div>

          <div className="bg-amber-50 p-4 rounded-xl border border-amber-200 text-sm text-amber-800 font-medium">
             <span className="font-bold">⚠️ Notice:</span> This article will immediately be published to the global ledger, but it will be visually marked as &quot;UNVERIFIED&quot; until cleared by strict QA / HOD personnel via Part 11 Escrow.
          </div>

          <button type="submit" className="w-full py-4 bg-slate-800 hover:bg-slate-900 text-white font-bold rounded-xl transition-all shadow-md active:scale-95">
             Submit Draft Workaround
          </button>
        </form>
      </div>
    </div>
  );
}

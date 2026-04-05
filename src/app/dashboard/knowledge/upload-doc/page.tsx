import { prisma } from "@/lib/prisma";
import { getServerSession } from "next-auth";
import { authOptions } from "@/lib/auth";
import { redirect } from "next/navigation";
import { publishControlledDocument } from "@/app/actions/knowledge";

export default async function UploadControlledDocPage() {
  const session = await getServerSession(authOptions);
  if (!session) redirect("/auth/signin");

  const systems = await prisma.systemInventory.findMany();

  // Due to Next.js server actions handling actual file buffers being highly complex in a prototype test environment,
  // we will mock the physical file-read and auto-parse a generic Base64 buffer logic. In production, this takes an actual PDF input stream!
  
  async function clientAction(formData: FormData) {
    "use server";
    const data = {
      documentID: formData.get("documentID"),
      title: formData.get("title"),
      type: formData.get("type"),
      version: formData.get("version"),
      systemId: formData.get("systemId")
    };
    
    // Mock Base64 extraction
    const mockPdfBuffer = "JVBERi0xLjMKJcfs...[PHYSICAL_BINARY_ENCRYPTED_MOCK]...";
    
    await publishControlledDocument(data, mockPdfBuffer, "Authorized Baseline Document Upload");
    redirect("/dashboard/knowledge");
  }

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 p-4 opacity-5 bg-cyan-600 rounded-bl-[100px] w-32 h-32 flex items-start justify-end"></div>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800 mb-2 relative z-10">Upload Controlled Document</h1>
        <p className="text-slate-500 text-sm mb-6 pb-6 border-b border-slate-100 relative z-10">Inject official Validation Scripts, IQ/OQ/PQ matrices, or SOPs mathematically mapped to the CMDB.</p>

        <form action={clientAction} className="space-y-6 relative z-10">
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Corporate Doc ID</label>
              <input required type="text" name="documentID" className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm uppercase" placeholder="e.g. CSV-SAP-001" />
            </div>
            <div>
              <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Version Float</label>
              <input required type="text" name="version" className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm" placeholder="e.g. 1.0" defaultValue="1.0" />
            </div>
          </div>

          <div>
             <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Document Nomenclature</label>
             <input required type="text" name="title" className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm" placeholder="Operational Qualification (OQ) execution logic..." />
          </div>

          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Validation Matrix Type</label>
                <select aria-label="Validation Matrix Type" name="type" className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm bg-slate-50">
                  <option value="SOP">Standard Operating Procedure</option>
                  <option value="URS">User Requirement Specification</option>
                  <option value="IQ_OQ_PQ">Hardware/Operational Qualification</option>
                  <option value="TRACE_MATRIX">Testing Traceability Matrix</option>
                </select>
             </div>
             <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Target CMDB Master System</label>
                <select aria-label="Target CMDB Master System" name="systemId" required className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm bg-slate-50">
                  <option value="">[Must Select System]</option>
                  {systems.map(s => (
                    <option key={s.id} value={s.id}>{s.name} (v{s.version})</option>
                  ))}
                </select>
             </div>
          </div>

          <div className="mt-8 p-6 bg-slate-50 border-2 border-dashed border-slate-300 rounded-xl flex flex-col items-center justify-center text-center">
             <svg className="w-10 h-10 text-slate-400 mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12"></path></svg>
             <span className="text-sm font-bold text-slate-700">Attach Physical PDF Baseline</span>
             <span className="text-[10px] text-slate-500 mt-1">Prototype Model: Physical file buffer extraction is simulated natively.</span>
          </div>

          <button type="submit" className="w-full py-4 bg-cyan-600 hover:bg-cyan-700 text-white font-bold rounded-xl transition-all shadow-md active:scale-95 flex items-center justify-center">
             <svg className="w-5 h-5 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-8l-4-4m0 0L8 8m4-4v12"></path></svg>
             Encrypt & Propagate Matrix
          </button>
        </form>
      </div>
    </div>
  );
}

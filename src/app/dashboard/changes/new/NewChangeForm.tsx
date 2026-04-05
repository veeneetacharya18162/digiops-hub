"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ESignatureDialog from "@/components/ESignatureDialog";
import { createChangeRequest } from "@/app/actions/changeControl";

export default function NewChangeForm({ systems }: { systems: any[] }) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    systemId: "",
    isNewRequirement: false,
    isGxP: true,
    multiSite: false
  });

  const [isSignOpen, setIsSignOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInitializeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description) return alert("Title and Description are mandatory.");
    setIsSignOpen(true); 
  };

  const handleAuthenticatedSubmit = async (signatureMeaning: string) => {
    setIsSignOpen(false);
    setIsSubmitting(true);
    
    try {
      const result = await createChangeRequest(formData, signatureMeaning);
      if (result.success) {
        router.push("/dashboard/changes");
      }
    } catch (err) {
      alert("Failed to submit Phase A Change Request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <form onSubmit={handleInitializeSubmit} className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-8">
        
        <div>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">1. Change Definition</h3>
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Change Title <span className="text-rose-500">*</span></label>
              <input type="text" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm" placeholder="e.g. Patching Log4j Vulnerability in LIMS Server" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Technical Formulation / Description <span className="text-rose-500">*</span></label>
              <textarea required rows={5} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 shadow-sm" placeholder="Describe precisely what is changing physically or logically..." />
            </div>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">2. CMDB Asset Target</h3>
          <div className="bg-slate-50 p-5 rounded-xl border border-slate-100">
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Target System Inventory Mapping</label>
            <select value={formData.systemId} onChange={e => setFormData({...formData, systemId: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg shadow-sm focus:ring-2 focus:ring-indigo-500">
              <option value="">-- Global / Unmapped Change --</option>
              {systems.map(sys => (
                <option key={sys.id} value={sys.id}>{sys.name} (v{sys.version})</option>
              ))}
            </select>
            <p className="text-[10px] text-slate-500 mt-2">If this change modifies a provisioned asset, routing to the IT Owner will automatically occur.</p>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">3. Routing Escalation Flags</h3>
          
          <div className="grid md:grid-cols-3 gap-4">
            <label className="flex items-start p-4 bg-white border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors">
              <input type="checkbox" className="mt-1 flex-shrink-0 text-indigo-600 focus:ring-indigo-500 border-slate-300 rounded" checked={formData.isNewRequirement} onChange={e => setFormData({...formData, isNewRequirement: e.target.checked})} />
              <div className="ml-3">
                <span className="block text-sm font-semibold text-slate-800">New Requirement</span>
                <span className="block text-xs text-slate-500 mt-1">Is this modifying existing architecture or proposing novel features?</span>
              </div>
            </label>

            <label className={`flex items-start p-4 border rounded-xl cursor-pointer transition-colors ${formData.isGxP ? 'bg-amber-50/50 border-amber-200' : 'bg-white border-slate-200 hover:bg-slate-50'}`}>
              <input type="checkbox" className="mt-1 flex-shrink-0 text-amber-600 focus:ring-amber-500 border-slate-300 rounded" checked={formData.isGxP} onChange={e => setFormData({...formData, isGxP: e.target.checked})} />
              <div className="ml-3">
                <span className={`block text-sm font-semibold ${formData.isGxP ? 'text-amber-800' : 'text-slate-800'}`}>GxP Target Action</span>
                <span className="block text-xs text-slate-500 mt-1">If true, Phase C (QA Approval) is mandatory before implementation.</span>
              </div>
            </label>

            <label className="flex items-start p-4 bg-white border border-slate-200 rounded-xl cursor-pointer hover:bg-slate-50 transition-colors">
              <input type="checkbox" className="mt-1 flex-shrink-0 text-blue-600 focus:ring-blue-500 border-slate-300 rounded" checked={formData.multiSite} onChange={e => setFormData({...formData, multiSite: e.target.checked})} />
              <div className="ml-3">
                <span className="block text-sm font-semibold text-slate-800">Multi-Site Impact</span>
                <span className="block text-xs text-slate-500 mt-1">Does this change affect workflows beyond the local development site?</span>
              </div>
            </label>
          </div>
        </div>

        <div className="flex justify-between items-center pt-6 border-t border-slate-100">
          <p className="text-xs text-slate-500 italic max-w-sm">By placing an E-Signature on this gate, you legally attest you have formulated the technical constraints of this proposed change.</p>
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="px-8 py-3.5 bg-indigo-600 hover:bg-indigo-700 text-white font-bold rounded-xl shadow-lg hover:shadow-indigo-500/30 transition-all active:scale-95 disabled:opacity-50 flex items-center"
          >
            {isSubmitting ? "Routing..." : (
              <>
                <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                Sign Phase A Gate
              </>
            )}
          </button>
        </div>
      </form>

      <ESignatureDialog 
        isOpen={isSignOpen}
        onClose={() => setIsSignOpen(false)}
        onSign={handleAuthenticatedSubmit}
        title="Part 11 Signature: Initiate Change Control"
        actionRequired="Formal Change Request Constitution"
      />
    </>
  );
}

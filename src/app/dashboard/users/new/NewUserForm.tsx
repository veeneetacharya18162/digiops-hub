"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ESignatureDialog from "@/components/ESignatureDialog";
import { createValidatedUser } from "@/app/actions/userRoutes";

export default function NewUserForm() {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    department: "",
    role: "INITIATOR"
  });

  const [isSignOpen, setIsSignOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleInitializeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.email) return alert("Vital Identity arrays are empty.");
    setIsSignOpen(true); 
  };

  const handleAuthenticatedSubmit = async (signatureMeaning: string) => {
    setIsSignOpen(false);
    setIsSubmitting(true);
    
    try {
      const result = await createValidatedUser(formData, signatureMeaning);
      if (result.success) {
        router.push("/dashboard/users");
      }
    } catch (err: any) {
      alert(err.message || "Failed to provision personnel.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <form onSubmit={handleInitializeSubmit} className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-8">
        
        <div>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">1. Validated Identity Parameters</h3>
          <div className="grid md:grid-cols-2 gap-5 mb-5">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Full Legal Name <span className="text-rose-500">*</span></label>
              <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 shadow-sm" placeholder="e.g. Gordon Freeman" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Corporate Email Key <span className="text-rose-500">*</span></label>
              <input type="email" required value={formData.email} onChange={e => setFormData({...formData, email: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 shadow-sm font-mono" placeholder="username@pharma.com" />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Department Routing String</label>
            <input type="text" value={formData.department} onChange={e => setFormData({...formData, department: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-slate-900 focus:border-slate-900 shadow-sm" placeholder="e.g. Manufacturing Operations" />
          </div>
        </div>

        <div>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">2. Hierarchical Authorization Logic</h3>
          
          <div className="grid sm:grid-cols-2 gap-4">
            <label className={`flex items-start p-4 border rounded-xl cursor-pointer transition-colors ${formData.role === 'INITIATOR' ? 'bg-slate-50 border-slate-400 ring-1 ring-slate-400' : 'bg-white border-slate-200 hover:bg-slate-50'}`}>
              <input type="radio" value="INITIATOR" name="role" className="mt-1 flex-shrink-0" checked={formData.role === 'INITIATOR'} onChange={e => setFormData({...formData, role: e.target.value})} />
              <div className="ml-3">
                <span className="block text-sm font-bold text-slate-800">Standard Initiator</span>
                <span className="block text-xs text-slate-500 mt-1">Can log Helpdesk Incidents and view active dashboards. No QA or System authorities natively granted.</span>
              </div>
            </label>

            <label className={`flex items-start p-4 border rounded-xl cursor-pointer transition-colors ${formData.role === 'IT' ? 'bg-blue-50 border-blue-400 ring-1 ring-blue-400' : 'bg-white border-slate-200 hover:bg-slate-50'}`}>
              <input type="radio" value="IT" name="role" className="mt-1 flex-shrink-0" checked={formData.role === 'IT'} onChange={e => setFormData({...formData, role: e.target.value})} />
              <div className="ml-3">
                <span className="block text-sm font-bold text-blue-800">IT Specialist</span>
                <span className="block text-xs text-blue-600 mt-1">Granted native access to mutate active CMDB arrays and execute Phase B Impact Gates for Changes.</span>
              </div>
            </label>

            <label className={`flex items-start p-4 border rounded-xl cursor-pointer transition-colors ${formData.role === 'SITE_QA' ? 'bg-purple-50 border-purple-400 ring-1 ring-purple-400' : 'bg-white border-slate-200 hover:bg-slate-50'}`}>
              <input type="radio" value="SITE_QA" name="role" className="mt-1 flex-shrink-0" checked={formData.role === 'SITE_QA'} onChange={e => setFormData({...formData, role: e.target.value})} />
              <div className="ml-3">
                <span className="block text-sm font-bold text-purple-800">Quality Assurance Officer</span>
                <span className="block text-xs text-purple-600 mt-1">Elevated privilege to legally terminate or approve Phase C gates and verify complex CAPA metrics.</span>
              </div>
            </label>
            
            <label className={`flex items-start p-4 border rounded-xl cursor-pointer transition-colors ${formData.role === 'HOD' ? 'bg-amber-50 border-amber-400 ring-1 ring-amber-400' : 'bg-white border-slate-200 hover:bg-slate-50'}`}>
              <input type="radio" value="HOD" name="role" className="mt-1 flex-shrink-0" checked={formData.role === 'HOD'} onChange={e => setFormData({...formData, role: e.target.value})} />
              <div className="ml-3">
                <span className="block text-sm font-bold text-amber-800">Head of Department</span>
                <span className="block text-xs text-amber-600 mt-1">Absolute maximum structural access. Possesses dual IT and QA signature override capabilities globally.</span>
              </div>
            </label>
          </div>
        </div>

        <div className="flex justify-between items-center pt-6 border-t border-slate-100">
          <p className="text-xs text-slate-500 italic max-w-sm">Generating a new user triggers an immutable Part 11 ledger entry attributing the active Administrator account.</p>
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="px-8 py-3.5 bg-slate-900 hover:bg-black text-white font-bold rounded-xl shadow-lg transition-all active:scale-95 disabled:opacity-50 flex items-center"
          >
            {isSubmitting ? "Provisioning Matrix..." : "Attest Role Binding"}
          </button>
        </div>
      </form>

      <ESignatureDialog 
        isOpen={isSignOpen}
        onClose={() => setIsSignOpen(false)}
        onSign={handleAuthenticatedSubmit}
        title="Part 11 Signature: Personnel Matrix"
        actionRequired={`Legally Bound Role Integration (${formData.role})`}
      />
    </>
  );
}

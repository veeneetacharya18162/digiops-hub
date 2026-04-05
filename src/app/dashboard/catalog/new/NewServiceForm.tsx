"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ESignatureDialog from "@/components/ESignatureDialog";
import { createServiceRequest } from "@/app/actions/catalogRoutes";

export default function NewServiceForm({ category, systems }: { category: string, systems: any[] }) {
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    isGxP: false,
    systemId: "",
    category: category
  });

  const [isSignOpen, setIsSignOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleValidationTrigger = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description) return alert("Required metrics are missing.");
    
    // Crucial ITIL Logic: If the request intersects GxP spaces, legally bind it. Otherwise, instantly deploy!
    if (formData.isGxP) {
      setIsSignOpen(true);
    } else {
      executeDeployment(null);
    }
  };

  const executeDeployment = async (signatureMeaning: string | null) => {
    setIsSignOpen(false);
    setIsSubmitting(true);
    
    try {
      await createServiceRequest(formData, signatureMeaning);
      router.push("/dashboard/requests");
    } catch (err: any) {
      alert(err.message || "Failed to initialize standard request.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <form onSubmit={handleValidationTrigger} className="bg-white p-6 md:p-8 rounded-2xl border border-slate-200 shadow-sm space-y-6">
        
        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Request Vector Header <span className="text-rose-500">*</span></label>
          <input type="text" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 shadow-sm" placeholder="e.g. Request License for Visual Studio" />
        </div>

        <div>
          <label className="block text-sm font-semibold text-slate-700 mb-1.5">Comprehensive Justification <span className="text-rose-500">*</span></label>
          <textarea required rows={4} value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 shadow-sm" placeholder="Elaborate on precise requirements and business justifications..." />
        </div>

        {category === "ACCESS" && (
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-1.5">Target CMDB Master System <span className="text-rose-500">*</span></label>
            <select title="Target System Selection" required value={formData.systemId} onChange={e => setFormData({...formData, systemId: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-white shadow-sm focus:ring-2 focus:ring-indigo-500 text-sm font-semibold">
              <option value="" disabled>--- SELECT GXP OR STANDARD SYSTEM ---</option>
              {systems.map(sys => (
                <option key={sys.id} value={sys.id}>{sys.name} (v{sys.version}) {sys.isGxPRelevant ? '[GXP REGULATED]' : ''}</option>
              ))}
            </select>
            <p className="text-xs text-slate-500 mt-1 uppercase tracking-wide font-bold">Binding an access request mathematically locks routing properties target logic.</p>
          </div>
        )}

        {/* The Dynamic GxP Risk Gateway */}
        <div className={`p-5 rounded-xl border-2 transition-all ${formData.isGxP ? 'bg-amber-50 border-amber-400 shadow-inner' : 'bg-slate-50 border-slate-200'}`}>
          <label className="flex items-center cursor-pointer">
            <input type="checkbox" checked={formData.isGxP} onChange={e => setFormData({...formData, isGxP: e.target.checked})} className="w-6 h-6 rounded border-slate-300 text-amber-500 focus:ring-amber-500 shadow-sm" />
            <div className="ml-4">
              <span className={`block font-bold ${formData.isGxP ? 'text-amber-800' : 'text-slate-700'}`}>Regulatory Target Vector (GxP Mode)</span>
              <span className={`block text-xs mt-0.5 ${formData.isGxP ? 'text-amber-700' : 'text-slate-500'}`}>
                {formData.isGxP ? 
                  "WARNING: Because this hardware/action enters a controlled zone, a strict Part 11 Electronic Signature is now MANDATORY to authorize this request." : 
                 "Does this action physically or logically intercept Pharmaceutical Execution structures? If NO, it bypasses Part 11 signature generation."}
              </span>
            </div>
          </label>
        </div>

        <div className="pt-6 border-t border-slate-100 flex justify-end">
          <button type="submit" disabled={isSubmitting} className={`px-8 py-3.5 font-bold rounded-xl shadow-lg transition-all active:scale-95 disabled:opacity-50 flex items-center text-white ${formData.isGxP ? 'bg-amber-600 hover:bg-amber-700' : 'bg-indigo-600 hover:bg-indigo-700'}`}>
             {isSubmitting ? "Compiling..." : formData.isGxP ? "Attest GxP Authorization Signature" : "Deploy Standard Request"}
          </button>
        </div>
      </form>

      <ESignatureDialog 
        isOpen={isSignOpen}
        onClose={() => setIsSignOpen(false)}
        onSign={executeDeployment}
        title="Part 11: Authorize GxP Scope Execution"
        actionRequired={`Sign to request formalized changes impacting physical/virtual execution environments.`}
      />
    </>
  );
}

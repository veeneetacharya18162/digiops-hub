"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ESignatureDialog from "@/components/ESignatureDialog";
import { createIncident } from "@/app/actions/incident";

interface System {
  id: string;
  name: string;
  version: string;
}

export default function IncidentForm({ systems }: { systems: System[] }) {
  const router = useRouter();
  
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    systemId: "",
    isGxP: false,
  });

  // Triage Matrix Answers
  const [triage, setTriage] = useState({
    financialImpact: "No",
    stopsProduction: "No",
    dataIntegrityRisk: "No"
  });

  const [isSignOpen, setIsSignOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Compute criticality dynamically based on the matrix!
  const calculateCriticality = () => {
    let score = 0;
    if (triage.financialImpact === "Yes") score += 1;
    if (triage.stopsProduction === "Yes") score += 2;
    if (triage.dataIntegrityRisk === "Yes") score += 2; // GxP heavy weight
    
    if (score >= 4) return "CRITICAL";
    if (score >= 2) return "HIGH";
    if (score === 1) return "MEDIUM";
    return "LOW";
  };

  const currentCriticality = calculateCriticality();

  const handleInitializeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.description) return alert("Please fill required fields.");
    setIsSignOpen(true); // Intercept standard HTML submission with our 21 CFR Part 11 Gateway!
  };

  const handleAuthenticatedSubmit = async (signatureMeaning: string) => {
    setIsSignOpen(false);
    setIsSubmitting(true);
    
    try {
      const payload = {
        ...formData,
        criticality: currentCriticality,
      };

      const result = await createIncident(payload, signatureMeaning);
      if (result.success) {
        router.push("/dashboard");
      }
    } catch (err) {
      alert("Failed to submit incident to server.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <form onSubmit={handleInitializeSubmit} className="space-y-8">
        
        {/* Basic Details Node */}
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800 mb-6 flex items-center">
            <span className="w-6 h-6 rounded-md bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs mr-3">1</span>
            Incident Details
          </h2>
          
          <div className="space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Issue Title</label>
              <input 
                type="text" 
                required
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow"
                value={formData.title}
                onChange={e => setFormData({...formData, title: e.target.value})}
                placeholder="Brief summary of the issue..."
              />
            </div>
            
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Detailed Description</label>
              <textarea 
                required
                rows={5}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 transition-shadow resize-none"
                value={formData.description}
                onChange={e => setFormData({...formData, description: e.target.value})}
                placeholder="Provide steps to reproduce, full error strings, etc..."
              ></textarea>
            </div>
          </div>
        </div>

        {/* System & Compliance Node */}
        <div className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm">
          <h2 className="text-lg font-semibold text-slate-800 mb-6 flex items-center">
            <span className="w-6 h-6 rounded-md bg-indigo-100 text-indigo-600 flex items-center justify-center text-xs mr-3">2</span>
            System Association
          </h2>
          
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Affected Application catalog</label>
              <select 
                className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 text-slate-700"
                value={formData.systemId}
                onChange={e => setFormData({...formData, systemId: e.target.value})}
              >
                <option value="">-- Generic IT Issue --</option>
                {systems.map(sys => (
                  <option key={sys.id} value={sys.id}>{sys.name} (v{sys.version})</option>
                ))}
              </select>
            </div>

            <div className="flex items-center pt-8">
              <input 
                type="checkbox" 
                id="gxpToggle"
                className="w-5 h-5 text-indigo-600 rounded border-slate-300 focus:ring-indigo-500"
                checked={formData.isGxP}
                onChange={e => setFormData({...formData, isGxP: e.target.checked})}
              />
              <label htmlFor="gxpToggle" className="ml-3 text-sm font-medium text-slate-700">
                Flag as GxP Relevant <span className="text-slate-400 font-normal">(Triggers strictly validated QA workflow)</span>
              </label>
            </div>
          </div>
        </div>

        {/* Business Continuity Triage Matrix */}
        <div className="bg-gradient-to-br from-slate-50 to-indigo-50/30 p-8 rounded-2xl border border-indigo-100/60 shadow-sm relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-20 pointer-events-none">
            <svg className="w-32 h-32 text-indigo-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="1" d="M13 10V3L4 14h7v7l9-11h-7z"></path></svg>
          </div>
          
          <div className="flex justify-between items-start mb-6">
            <h2 className="text-lg font-semibold text-slate-800 flex items-center">
              <span className="w-6 h-6 rounded-md bg-indigo-600 text-white flex items-center justify-center text-xs mr-3">3</span>
              Business Triage Matrix
            </h2>
            <div className={`px-4 py-1.5 rounded-full text-sm font-bold shadow-sm ${
              currentCriticality === 'CRITICAL' ? 'bg-rose-100 text-rose-700 border border-rose-200' :
              currentCriticality === 'HIGH' ? 'bg-orange-100 text-orange-700 border border-orange-200' :
              currentCriticality === 'MEDIUM' ? 'bg-amber-100 text-amber-700 border border-amber-200' :
              'bg-emerald-100 text-emerald-700 border border-emerald-200'
            }`}>
              Computed Severity: {currentCriticality}
            </div>
          </div>
          
          <div className="space-y-4 max-w-2xl relative z-10">
            {/* Question 1 */}
            <div className="flex items-center justify-between py-3 border-b border-indigo-100/50">
              <label className="text-sm font-medium text-slate-700">Does this issue incur immediate financial loss?</label>
              <select className="px-3 py-1 bg-white border border-slate-200 rounded-md text-sm" value={triage.financialImpact} onChange={e => setTriage({...triage, financialImpact: e.target.value})}>
                <option>No</option><option>Yes</option>
              </select>
            </div>
            
            {/* Question 2 */}
            <div className="flex items-center justify-between py-3 border-b border-indigo-100/50">
              <label className="text-sm font-medium text-slate-700">Is a manufacturing line down?</label>
              <select className="px-3 py-1 bg-white border border-slate-200 rounded-md text-sm" value={triage.stopsProduction} onChange={e => setTriage({...triage, stopsProduction: e.target.value})}>
                <option>No</option><option>Yes</option>
              </select>
            </div>

            {/* Question 3 */}
            <div className="flex items-center justify-between py-3">
              <label className="text-sm font-medium text-slate-700">Is Patient Safety or Data Integrity at risk?</label>
              <select className="px-3 py-1 bg-white border border-slate-200 rounded-md text-sm" value={triage.dataIntegrityRisk} onChange={e => setTriage({...triage, dataIntegrityRisk: e.target.value})}>
                <option>No</option><option>Yes</option>
              </select>
            </div>
          </div>
        </div>

        {/* Submit */}
        <div className="flex justify-end pt-4">
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="px-8 py-3 bg-slate-900 hover:bg-slate-800 text-white font-medium rounded-xl shadow-lg hover:shadow-xl transition-all active:scale-95 disabled:opacity-50"
          >
            {isSubmitting ? "Processing Transaction..." : "Route to Helpdesk"}
          </button>
        </div>
      </form>

      {/* 21 CFR Part 11 Electronic Signature Interceptor */}
      <ESignatureDialog 
        isOpen={isSignOpen}
        onClose={() => setIsSignOpen(false)}
        onSign={handleAuthenticatedSubmit}
        title="Electronic Signature: Log Incident"
        actionRequired="Submission"
      />
    </>
  );
}

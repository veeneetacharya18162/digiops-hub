"use client";

import { useState } from "react";
import { submitImpactAssessment, submitQaDecision } from "@/app/actions/changeControl";
import ESignatureDialog from "@/components/ESignatureDialog";

export default function PhaseGateEngine({ cr, isIT, isQA }: { cr: { id: string; status: string; isGxP: boolean; impactLevel?: string; requiresDowntime?: boolean; impactNotes?: string; targetDeadline?: string }, isIT: boolean, isQA: boolean }) {
  
  const [isSignOpen, setIsSignOpen] = useState(false);
  const [activeAction, setActiveAction] = useState<"IT" | "QA_APPROVE" | "QA_REJECT">("IT");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Phase B Form State
  const [impactData, setImpactData] = useState({
    impactLevel: "MINOR",
    requiresDowntime: false,
    impactNotes: "",
    targetDeadline: ""
  });

  // Phase C Form State
  const [qaNotes, setQaNotes] = useState("");

  const handleItSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActiveAction("IT");
    setIsSignOpen(true);
  };

  const handleQaSubmit = (decision: "QA_APPROVE" | "QA_REJECT") => {
    if (!qaNotes && decision === "QA_REJECT") return alert("Rejection requires mandatory QA Notes.");
    setActiveAction(decision);
    setIsSignOpen(true);
  };

  const executeAuthenticatedAction = async (signatureMeaning: string) => {
    setIsSignOpen(false);
    setIsSubmitting(true);

    try {
      if (activeAction === "IT") {
        await submitImpactAssessment(cr.id, impactData, signatureMeaning);
      } else if (activeAction === "QA_APPROVE") {
        await submitQaDecision(cr.id, "APPROVED", qaNotes, signatureMeaning);
      } else if (activeAction === "QA_REJECT") {
        await submitQaDecision(cr.id, "REJECTED", qaNotes, signatureMeaning);
      }
    } catch (err: unknown) {
      alert((err as Error)?.message || "Failed to execute transaction.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ----------------------------------------------------
  // Gate Renders based on Status
  // ----------------------------------------------------

  if (cr.status === "UNDER_ASSESSMENT") {
    // Show Phase B only if user is IT/HOD. Otherwise show Locked State.
    if (!isIT) {
      return (
        <div className="bg-blue-50 p-6 rounded-2xl border border-blue-200 shadow-sm text-center py-12">
          <svg className="w-12 h-12 text-blue-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
          <h3 className="text-lg font-bold text-blue-800">Locked: Phase B In Progress</h3>
          <p className="text-sm text-blue-600 mt-1 max-w-md mx-auto">This Change Request is currently locked under an active IT Impact Assessment. Only authorized IT/HOD personnel can execute this gateway.</p>
        </div>
      );
    }
    
    return (
      <div className="bg-white p-8 rounded-2xl border-2 border-blue-200 shadow-lg relative">
        <div className="absolute -top-3 left-6 px-3 py-0.5 bg-blue-600 text-white text-[10px] font-bold rounded-full uppercase tracking-wider shadow">Active Gateway</div>
        <h3 className="text-lg font-bold text-slate-800 mb-2 mt-2">Phase B: IT Impact Assessment</h3>
        <p className="text-sm text-slate-500 mb-6 border-b border-slate-100 pb-4">Determine the structural CSV impact and formally register the technical parameters.</p>
        
        <form onSubmit={handleItSubmit} className="space-y-6">
          <div className="grid grid-cols-2 gap-4">
             <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Calculated Impact Level</label>
                <select aria-label="Calculated Impact Level" className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm bg-slate-50 focus:bg-white" value={impactData.impactLevel} onChange={e => setImpactData({...impactData, impactLevel: e.target.value})}>
                   <option value="MINOR">MINOR - No Validation Impact</option>
                   <option value="MAJOR">MAJOR - Delta Validation Required</option>
                   <option value="CRITICAL">CRITICAL - Full Re-Validation Required</option>
                </select>
             </div>
             
             <div>
                <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Target SLA Deadline</label>
                <input aria-label="Target SLA Deadline" required type="datetime-local" className="w-full px-4 py-2 border border-slate-300 rounded-lg text-sm bg-slate-50 focus:bg-white" value={impactData.targetDeadline} onChange={e => setImpactData({...impactData, targetDeadline: e.target.value})} />
             </div>
             
             <div className="col-span-2">
                <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Logistical Flags</label>
                <label className="flex items-center inline-flex p-2.5 px-4 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50 bg-white">
                  <input type="checkbox" className="mr-3 w-5 h-5" checked={impactData.requiresDowntime} onChange={e => setImpactData({...impactData, requiresDowntime: e.target.checked})} />
                  <span className="text-sm font-semibold text-rose-700">Requires Active Server Downtime</span>
                </label>
             </div>
          </div>
          
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-2">IT Assessment Register <span className="text-rose-500">*</span></label>
            <textarea required rows={4} className="w-full px-4 py-3 border border-slate-300 rounded-lg text-sm shadow-inner focus:ring-2 focus:ring-blue-500" placeholder="Formal justification for chosen Impact Level..." value={impactData.impactNotes} onChange={e => setImpactData({...impactData, impactNotes: e.target.value})}></textarea>
          </div>

          <button type="submit" disabled={isSubmitting} className="w-full py-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl transition-all shadow-md active:scale-95 disabled:opacity-50">
            {isSubmitting ? 'Processing...' : `Attach Assessment & ${cr.isGxP ? 'Route to QA' : 'Approve Globally'}`}
          </button>
        </form>

        <ESignatureDialog isOpen={isSignOpen} onClose={() => setIsSignOpen(false)} onSign={executeAuthenticatedAction} title="Part 11 Signature: Impact Assessment" actionRequired="Execution of Technical Analysis" />
      </div>
    );
  }

  if (cr.status === "PENDING_QA") {
    if (!isQA) {
      return (
        <div className="bg-purple-50 p-6 rounded-2xl border border-purple-200 shadow-sm text-center py-12">
          <svg className="w-12 h-12 text-purple-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
          <h3 className="text-lg font-bold text-purple-800">Locked: Awaiting Final QA Gate</h3>
          <p className="text-sm text-purple-600 mt-1 max-w-md mx-auto">This GxP Change Request is currently locked in the final Corporate QA Terminal. Only authorized Quality Assurance officers can approve or reject.</p>
        </div>
      );
    }

    return (
      <div className="bg-white p-8 rounded-2xl border-2 border-purple-300 shadow-xl relative">
        <div className="absolute -top-3 left-6 px-3 py-0.5 bg-purple-600 text-white text-[10px] font-bold rounded-full uppercase tracking-wider shadow">Terminal Gateway</div>
        <h3 className="text-lg font-bold text-slate-800 mb-2 mt-2 flex items-center">
           Phase C: Quality Assurance Gate 
           <svg className="w-5 h-5 text-emerald-500 ml-2 shadow-sm rounded-full bg-emerald-50" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
        </h3>
        <p className="text-sm text-slate-500 mb-6 border-b border-slate-100 pb-4">Provide definitive Part 11 Terminal Sign-off enforcing compliance matrices.</p>

        <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 mb-6">
           <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Previous Gate: IT Assessment Output</h4>
           <div className="text-sm font-mono text-slate-700 bg-white p-3 rounded border border-slate-100 shadow-inner">
             {cr.impactNotes || "No notes provided by IT..."}
           </div>
        </div>

        <div className="space-y-6">
          <div>
            <label className="block text-xs font-bold text-slate-600 uppercase mb-2">QA Terminal Register</label>
            <textarea rows={4} className="w-full px-4 py-3 border border-slate-300 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 shadow-sm" placeholder="Formal QA Justification (Mandatory if Rejecting)..." value={qaNotes} onChange={e => setQaNotes(e.target.value)}></textarea>
          </div>

          <div className="flex gap-4">
            <button type="button" onClick={() => handleQaSubmit("QA_REJECT")} disabled={isSubmitting} className="flex-1 py-3 bg-white border-2 border-rose-500 text-rose-600 hover:bg-rose-50 font-bold rounded-xl transition-all shadow-sm active:scale-95 disabled:opacity-50">
              Reject CR
            </button>
            <button type="button" onClick={() => handleQaSubmit("QA_APPROVE")} disabled={isSubmitting} className="flex-[2] py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl transition-all shadow-md active:scale-95 disabled:opacity-50">
              Terminal QA Approve
            </button>
          </div>
        </div>

        <ESignatureDialog isOpen={isSignOpen} onClose={() => setIsSignOpen(false)} onSign={executeAuthenticatedAction} title="Definitive Part 11 QA Signature" actionRequired={activeAction === 'QA_REJECT' ? 'QA Rejection' : 'Corporate QA Approval'} />
      </div>
    );
  }

  // Display Final State Info (if Approved or Rejected)
  return (
    <div className={`p-6 rounded-2xl border-2 shadow-sm flex items-center ${
      cr.status === 'APPROVED' ? 'bg-emerald-50 border-emerald-200' : 'bg-rose-50 border-rose-200'
    }`}>
      <div className={`w-12 h-12 rounded-full flex items-center justify-center mr-4 shrink-0 ${
         cr.status === 'APPROVED' ? 'bg-emerald-200 text-emerald-700' : 'bg-rose-200 text-rose-700'
      }`}>
         <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d={cr.status === 'APPROVED' ? "M5 13l4 4L19 7" : "M6 18L18 6M6 6l12 12"}></path></svg>
      </div>
      <div>
         <h3 className={`text-lg font-bold ${cr.status === 'APPROVED' ? 'text-emerald-800' : 'text-rose-800'}`}>Workflow Authenticated: {cr.status}</h3>
         <p className={`text-sm mt-1 ${cr.status === 'APPROVED' ? 'text-emerald-600' : 'text-rose-600'}`}>This change request has successfully completed the GxP lifecycle routing matrices and is permanently sealed.</p>
      </div>
    </div>
  );
}

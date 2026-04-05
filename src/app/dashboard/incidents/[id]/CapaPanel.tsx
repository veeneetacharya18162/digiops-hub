"use client";

import { useState } from "react";
import { createCapaForm, verifyCapaCompletion } from "@/app/actions/capa";
import ESignatureDialog from "@/components/ESignatureDialog";

export default function CapaPanel({ incidentId, capa, canCreate, canVerify }: { incidentId: string, capa: any, canCreate: boolean, canVerify: boolean }) {
  
  const [isSignOpen, setIsSignOpen] = useState(false);
  const [actionType, setActionType] = useState<"CREATE" | "VERIFY">("CREATE");
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Form State
  const [capaData, setCapaData] = useState({
    rootCause: "",
    actionPlan: ""
  });
  const [verificationNotes, setVerificationNotes] = useState("");

  const handleCreateSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActionType("CREATE");
    setIsSignOpen(true);
  };

  const handleVerifySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setActionType("VERIFY");
    setIsSignOpen(true);
  };

  const executeAuthenticatedAction = async (signatureMeaning: string) => {
    setIsSignOpen(false);
    setIsSubmitting(true);

    try {
      if (actionType === "CREATE") {
        await createCapaForm(incidentId, capaData, signatureMeaning);
      } else {
        await verifyCapaCompletion(incidentId, verificationNotes, signatureMeaning);
      }
    } catch (err: any) {
      alert(err.message || "Failed CAPA transaction.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // ------------------------------------
  // Scenario 1: CAPA Doesn't Exist yet
  // ------------------------------------
  if (!capa) {
    if (!canCreate) {
      return (
         <div className="bg-rose-50 p-6 rounded-2xl border border-rose-200 shadow-inner text-center">
            <h4 className="text-rose-700 font-bold mb-1">CAPA Initiation Required</h4>
            <p className="text-sm text-rose-600 mb-3">Critical severity GxP incidents mathematically mandate a Corrective and Preventive Action module.</p>
            <p className="text-xs text-rose-500 font-semibold bg-rose-100 p-2 rounded w-fit mx-auto">Your Current Security Authorization (Initiator) is too low to draft a CAPA.</p>
         </div>
      );
    }

    return (
      <div className="bg-white p-8 rounded-2xl border-2 border-rose-200 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 bg-rose-600 text-white text-[10px] font-bold px-4 py-1 rounded-bl-xl uppercase shadow-md tracking-widest">Mandatory Compliance Action</div>
        <h3 className="text-xl font-bold text-slate-800 mb-1">Formalize CAPA Track</h3>
        <p className="text-sm text-slate-500 mb-6">Because this incident crosses critical GxP continuity levels, you must legally draft a Root Cause and Preventive logic model.</p>
        
        <form onSubmit={handleCreateSubmit} className="space-y-6">
          <div>
             <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Root Cause Analysis Framework</label>
             <textarea required rows={4} className="w-full px-4 py-3 border border-slate-300 rounded-lg text-sm shadow-sm focus:ring-2 focus:ring-rose-500" placeholder="Executing 5-Whys or Fishbone formulation block..." value={capaData.rootCause} onChange={e => setCapaData({...capaData, rootCause: e.target.value})}></textarea>
          </div>
          <div>
             <label className="block text-xs font-bold text-slate-600 uppercase mb-2">Preventive Action Plan</label>
             <textarea required rows={4} className="w-full px-4 py-3 border border-slate-300 rounded-lg text-sm shadow-sm focus:ring-2 focus:ring-rose-500" placeholder="Engineering matrices or process adjustments required to mathematically prevent recurrence..." value={capaData.actionPlan} onChange={e => setCapaData({...capaData, actionPlan: e.target.value})}></textarea>
          </div>

          <button type="submit" disabled={isSubmitting} className="w-full py-3.5 bg-rose-600 hover:bg-rose-700 text-white font-bold rounded-xl transition-all shadow-md active:scale-95 disabled:opacity-50">
            {isSubmitting ? 'Formalizing Ledger...' : 'Enforce E-Signature & Create CAPA'}
          </button>
        </form>

        <ESignatureDialog isOpen={isSignOpen} onClose={() => setIsSignOpen(false)} onSign={executeAuthenticatedAction} title="Initiate CAPA Investigation" actionRequired="Legally Attest Root Cause Formulation" />
      </div>
    );
  }

  // ------------------------------------
  // Scenario 2: CAPA Exists & Needs QA Verification
  // ------------------------------------
  if (capa && !capa.isVerified) {
    return (
       <div className="bg-white p-8 rounded-2xl border-2 border-purple-300 shadow-xl relative">
        <div className="absolute top-0 right-0 bg-purple-600 text-white text-[10px] font-bold px-4 py-1 rounded-bl-xl uppercase shadow-md tracking-widest">Active CAPA Trace</div>
        <h3 className="text-xl font-bold text-slate-800 mb-6">Investigative Tracking</h3>
        
        <div className="space-y-5 bg-slate-50 p-5 rounded-xl border border-slate-200 shadow-inner mb-6">
          <div>
            <p className="text-[10px] font-bold text-slate-500 uppercase">Established Root Cause</p>
            <p className="text-sm font-semibold text-slate-800 mt-1 whitespace-pre-wrap">{capa.rootCause}</p>
          </div>
          <hr className="border-slate-200" />
          <div>
            <p className="text-[10px] font-bold text-slate-500 uppercase">Action Plan Vector</p>
            <p className="text-sm font-semibold text-slate-800 mt-1 whitespace-pre-wrap">{capa.actionPlan}</p>
          </div>
        </div>

        {canVerify ? (
          <form onSubmit={handleVerifySubmit} className="space-y-6 pt-6 border-t border-slate-100">
            <h4 className="text-sm font-bold text-purple-800 flex items-center">
              <svg className="w-4 h-4 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
              Corporate Quality Assurance Final Verification
            </h4>
            <p className="text-xs text-slate-500">Provide final attestation that the action plan successfully mitigated the deviation without introducing peripheral defects.</p>
            
            <textarea required rows={3} className="w-full px-4 py-3 border border-purple-200 bg-purple-50 rounded-lg text-sm focus:ring-2 focus:ring-purple-500 shadow-sm" placeholder="Evidence of verification..." value={verificationNotes} onChange={e => setVerificationNotes(e.target.value)}></textarea>
            
            <button type="submit" disabled={isSubmitting} className="w-full py-3 bg-purple-600 hover:bg-purple-700 text-white font-bold rounded-xl transition-all shadow-md active:scale-95 disabled:opacity-50">
              {isSubmitting ? 'Verifying...' : 'Sign Effectiveness Gate & Close CAPA'}
            </button>
          </form>
        ) : (
          <div className="bg-purple-50 text-purple-800 p-4 border border-purple-200 rounded-xl text-center shadow-sm">
             <p className="text-sm font-semibold">Locked: QA Attention Required</p>
             <p className="text-xs mt-1">This CAPA requires formal SITE_QA effectiveness verification to proceed to Closure.</p>
          </div>
        )}

        <ESignatureDialog isOpen={isSignOpen} onClose={() => setIsSignOpen(false)} onSign={executeAuthenticatedAction} title="Part 11: Effectiveness Verifier" actionRequired="Terminal Sign-off" />
      </div>
    );
  }

  // ------------------------------------
  // Scenario 3: CAPA Verified and Closed
  // ------------------------------------
  return (
    <div className="bg-emerald-50 p-8 rounded-2xl border-2 border-emerald-200 shadow-sm flex items-center justify-between">
       <div>
          <h3 className="text-xl font-bold text-emerald-800 flex items-center">
            <svg className="w-6 h-6 mr-2 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path></svg>
            CAPA Formally Closed & Verified
          </h3>
          <p className="text-sm font-medium text-emerald-700 mt-2">Verification Registry: {capa.verificationNotes}</p>
       </div>
    </div>
  );
}

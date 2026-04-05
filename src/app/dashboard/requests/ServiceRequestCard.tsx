"use client";

import { useState } from "react";
import ESignatureDialog from "@/components/ESignatureDialog";
import { fulfillServiceRequest } from "@/app/actions/catalogRoutes";

type RequestType = {
  id: string;
  isGxP: boolean;
  category: string;
  title: string;
  description: string;
  requester?: { name?: string };
};

export default function ServiceRequestCard({ request, canFulfill, isFulfilled }: { request: RequestType, canFulfill: boolean, isFulfilled: boolean }) {
  
  const [isSignOpen, setIsSignOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleSignOperation = async (signatureMeaning: string) => {
    setIsSignOpen(false);
    setIsSubmitting(true);
    try {
      await fulfillServiceRequest(request.id, signatureMeaning);
    } catch (err: unknown) {
      alert((err as Error)?.message || "Failed Part 11 Escrow Execution.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className={`p-5 rounded-xl border relative transition-all duration-300 ${isFulfilled ? 'bg-slate-50 border-slate-200 opacity-70 hover:opacity-100' : 'bg-white border-slate-300 shadow-md hover:shadow-lg'}`}>
      
      {/* Visual Marker for Severity */}
      {request.isGxP && (
        <div className="absolute -top-2.5 -right-2.5">
           <span className="flex h-5 w-5 relative">
             {!isFulfilled && <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>}
             <span className="relative inline-flex rounded-full h-5 w-5 bg-amber-500 border-2 border-white shadow-sm" title="GxP Target Constraint Active"></span>
           </span>
        </div>
      )}

      <div className="flex justify-between items-start mb-2">
         <span className={`text-[9px] font-black tracking-widest px-1.5 py-0.5 rounded uppercase border ${
            request.category === 'HARDWARE' ? 'bg-blue-50 text-blue-700 border-blue-200' :
            request.category === 'SOFTWARE_LICENSE' ? 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200' :
            request.category === 'ACCESS' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
            'bg-slate-100 text-slate-700 border-slate-300'
         }`}>{request.category.replace('_', ' ')}</span>
         <span className="text-[10px] text-slate-400 font-mono font-bold tracking-tight">REQ-{request.id.substring(0,6).toUpperCase()}</span>
      </div>

      <h4 className="text-sm font-bold text-slate-800 leading-tight mb-2">{request.title}</h4>
      <p className="text-xs text-slate-500 leading-relaxed line-clamp-2 mb-4">{request.description}</p>

      <div className="flex justify-between items-center pt-3 border-t border-slate-100">
         <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded bg-slate-200 flex items-center justify-center text-[10px] font-black text-slate-500">{request.requester?.name?.[0] || 'U'}</div>
            <span className="text-[10px] font-bold text-slate-600 truncate max-w-[100px]">{request.requester?.name}</span>
         </div>
         
         {!isFulfilled && canFulfill && (
           <button onClick={() => setIsSignOpen(true)} disabled={isSubmitting} className="text-[10px] bg-slate-900 hover:bg-black text-white font-bold px-3 py-1.5 rounded shadow-sm transition-all active:scale-95 disabled:opacity-50">
             {isSubmitting ? "Locking..." : "Fulfill"}
           </button>
         )}
         {isFulfilled && (
           <span className="text-[10px] text-emerald-600 font-bold uppercase tracking-widest">Digitally Fulfilled</span>
         )}
      </div>

      <ESignatureDialog 
        isOpen={isSignOpen}
        onClose={() => setIsSignOpen(false)}
        onSign={handleSignOperation}
        title="Part 11: Finalize Fulfillment Ledger"
        actionRequired={`Cryptographically Escrow Fulfillment Verification`}
      />
    </div>
  );
}

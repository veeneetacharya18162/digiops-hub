"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ESignatureDialog from "@/components/ESignatureDialog";
import { createSystemInventory } from "@/app/actions/inventory";

export default function NewInventoryForm({ users }: { users: any[] }) {
  const router = useRouter();
  const [formData, setFormData] = useState({
    name: "",
    version: "",
    validationState: "VALIDATED" as "VALIDATED" | "PENDING" | "DECOMMISSIONED",
    isGxPRelevant: true,
    businessOwnerId: "",
    appType: "Enterprise",
    oem: "",
    supportPartner: "",
    location: "Global Data Center",
    certificateFileName: "",
    certificateData: ""
  });

  const [isSignOpen, setIsSignOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // File to Base64 Converter Mechanism for Native SQLite storage
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      alert("Please upload a file smaller than 2MB for this local sandbox.");
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setFormData(prev => ({
        ...prev,
        certificateFileName: file.name,
        certificateData: reader.result as string
      }));
    };
    reader.readAsDataURL(file);
  };

  const handleInitializeSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name || !formData.version) return alert("System requires a name and version marker.");
    setIsSignOpen(true); 
  };

  const handleAuthenticatedSubmit = async (signatureMeaning: string) => {
    setIsSignOpen(false);
    setIsSubmitting(true);
    
    try {
      const result = await createSystemInventory(formData, signatureMeaning);
      if (result.success) {
        router.push("/dashboard/inventory");
      }
    } catch (err) {
      alert("Failed to provision asset to database.");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <form onSubmit={handleInitializeSubmit} className="bg-white p-8 rounded-2xl border border-slate-200 shadow-sm space-y-8">
        
        {/* Core Identifiers */}
        <div>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">1. System Identity</h3>
          <div className="grid md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Application Name <span className="text-rose-500">*</span></label>
              <input type="text" required value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm" placeholder="e.g. SAP S/4HANA" />
            </div>
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Version / Build <span className="text-rose-500">*</span></label>
              <input type="text" required value={formData.version} onChange={e => setFormData({...formData, version: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 shadow-sm" placeholder="e.g. v2024.1.2" />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Application Classification</label>
              <select value={formData.appType} onChange={e => setFormData({...formData, appType: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 shadow-sm">
                <option value="Enterprise">Enterprise Architecture</option>
                <option value="COTS">COTS (Commercial Off-The-Shelf)</option>
                <option value="Stand Alone">Stand Alone Instrument</option>
                <option value="In-house">In-house Custom App</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Data Center / Location</label>
              <input type="text" value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg shadow-sm" placeholder="e.g. US-East-1 AWS" />
            </div>
          </div>
        </div>

        {/* Ownership Matrix */}
        <div>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">2. Corporate Ownership</h3>
          <div className="grid md:grid-cols-2 gap-6 bg-slate-50 p-5 rounded-xl border border-slate-100">
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Global Business Process Owner</label>
              <select value={formData.businessOwnerId} onChange={e => setFormData({...formData, businessOwnerId: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg shadow-sm">
                <option value="">-- Unassigned --</option>
                {users.map(u => (
                  <option key={u.id} value={u.id}>{u.email} ({u.role})</option>
                ))}
              </select>
              <p className="text-[10px] text-slate-500 mt-1">Legally accountable for system usage.</p>
            </div>
            
            <div>
              <div className="opacity-60">
                 <label className="block text-sm font-semibold text-slate-700 mb-1.5">IT System Owner</label>
                 <input type="text" disabled value="Provisioner (You)" className="w-full px-4 py-2 border border-slate-300 rounded-lg bg-slate-100 cursor-not-allowed" />
                 <p className="text-[10px] text-slate-500 mt-1">Automatically binds to your active cryptographic session.</p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">OEM (Original Equipment Manufacturer)</label>
              <input type="text" value={formData.oem} onChange={e => setFormData({...formData, oem: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg shadow-sm" placeholder="e.g. Microsoft" />
            </div>
            
            <div>
              <label className="block text-sm font-semibold text-slate-700 mb-1.5">Tier 2/3 Support Partner</label>
              <input type="text" value={formData.supportPartner} onChange={e => setFormData({...formData, supportPartner: e.target.value})} className="w-full px-4 py-2 border border-slate-300 rounded-lg shadow-sm" placeholder="e.g. Accenture" />
            </div>
          </div>
        </div>

        {/* Validation and GxP */}
        <div>
          <h3 className="text-sm font-bold text-slate-400 uppercase tracking-wider mb-4 border-b border-slate-100 pb-2">3. Compliance & Validation Vector</h3>
          
          <div className="grid grid-cols-3 gap-3 mb-6">
            {['VALIDATED', 'PENDING', 'DECOMMISSIONED'].map((state) => (
              <label 
                key={state} 
                className={`flex items-center justify-center px-4 py-3 rounded-lg border shadow-sm cursor-pointer transition-all ${
                  formData.validationState === state 
                    ? 'bg-blue-50 border-blue-500 ring-1 ring-blue-500' 
                    : 'bg-white border-slate-200 hover:bg-slate-50'
                }`}
              >
                <input 
                  type="radio" name="validationState" value={state} className="sr-only" checked={formData.validationState === state} onChange={(e) => setFormData({...formData, validationState: e.target.value as any})}
                />
                <span className={`text-sm font-semibold ${formData.validationState === state ? 'text-blue-700' : 'text-slate-600'}`}>{state}</span>
              </label>
            ))}
          </div>

          <div className="bg-gradient-to-br from-indigo-900 to-slate-900 p-6 rounded-xl border border-indigo-500/30 text-white relative overflow-hidden">
            <div className="absolute right-0 top-0 opacity-10 pointer-events-none">
               <svg className="w-48 h-48 transform translate-x-12 -translate-y-12" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2L2 7l10 5 10-5-10-5zm0 7.5l-10-5V12l10 5 10-5v-7.5l-10 5zm0 7.5L2 12v7.5l10 5 10-5V12l-10 5z"></path></svg>
            </div>

            <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
               <div className="flex-1">
                  <h4 className="text-base font-bold flex items-center">
                    <svg className="w-5 h-5 mr-2 text-indigo-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z"></path></svg>
                    GxP & Legal Validation Pack
                  </h4>
                  <p className="text-sm text-indigo-200 mt-1 max-w-sm">Does this application process Patient Safety or Product Quality data? If so, attach the approved CSV Certificate.</p>
               </div>

               <div className="flex items-center bg-slate-800/80 p-2 rounded-lg border border-slate-700 w-fit shrink-0">
                  <button type="button" onClick={() => setFormData({...formData, isGxPRelevant: true})} className={`px-6 py-2 rounded-md text-sm font-bold transition-all ${formData.isGxPRelevant ? 'bg-indigo-500 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}>GxP</button>
                  <button type="button" onClick={() => setFormData({...formData, isGxPRelevant: false})} className={`px-6 py-2 rounded-md text-sm font-bold transition-all ${!formData.isGxPRelevant ? 'bg-slate-600 text-white shadow-md' : 'text-slate-400 hover:text-white'}`}>Non-GxP</button>
               </div>
            </div>

            <div className="relative z-10 mt-6 bg-slate-800/50 rounded-xl p-5 border border-slate-700 border-dashed">
               <label className="block text-sm font-semibold text-slate-300 mb-3">Attach IQ/OQ/PQ Validation Certificate</label>
               <input 
                 type="file" 
                 accept=".pdf,.png,.jpg,.jpeg"
                 onChange={handleFileUpload}
                 className="block w-full text-sm text-slate-400 file:mr-4 file:py-2.5 file:px-6 file:rounded-lg file:border-0 file:text-sm file:font-semibold file:bg-indigo-600 file:text-white hover:file:bg-indigo-500 cursor-pointer"
               />
               <p className="text-[10px] text-slate-500 mt-2">Document will be Base64-encrypted and physically embedded into the SQLite ledger.</p>
               
               {formData.certificateFileName && (
                 <div className="mt-4 flex items-center px-4 py-2 bg-emerald-500/10 border border-emerald-500/20 rounded-lg w-fit">
                   <svg className="w-4 h-4 text-emerald-400 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></path></svg>
                   <span className="text-xs font-semibold text-emerald-300">{formData.certificateFileName} Ready for Embed</span>
                 </div>
               )}
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t border-slate-100">
          <button 
            type="submit" 
            disabled={isSubmitting}
            className="px-8 py-3.5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl shadow-lg hover:shadow-cyan-500/30 transition-all active:scale-95 disabled:opacity-50 flex items-center"
          >
            {isSubmitting ? "Executing Transaction..." : (
              <>
                <svg className="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
                Digitally Sign & Register Asset
              </>
            )}
          </button>
        </div>
      </form>

      <ESignatureDialog 
        isOpen={isSignOpen}
        onClose={() => setIsSignOpen(false)}
        onSign={handleAuthenticatedSubmit}
        title="Part 11 Signature: CMDB Provisioning"
        actionRequired="Registration & Embed"
      />
    </>
  );
}

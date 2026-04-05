"use client";

import { useState } from "react";
import ESignatureDialog from "@/components/ESignatureDialog";
import { verifyKnowledgeArticle } from "@/app/actions/knowledge";

export default function KEDBClientView({ articles, documents, canVerify }: { articles: any[], documents: any[], canVerify: boolean }) {
  const [activeTab, setActiveTab] = useState<"ARTICLES" | "DOCUMENTS">("ARTICLES");
  const [searchFilter, setSearchFilter] = useState("");
  
  const [isSignOpen, setIsSignOpen] = useState(false);
  const [targetVerifyId, setTargetVerifyId] = useState<string | null>(null);

  const filteredArticles = articles.filter(a => a.title.toLowerCase().includes(searchFilter.toLowerCase()) || a.symptoms.toLowerCase().includes(searchFilter.toLowerCase()));
  const filteredDocs = documents.filter(d => d.title.toLowerCase().includes(searchFilter.toLowerCase()) || d.documentID.toLowerCase().includes(searchFilter.toLowerCase()));

  const triggerVerification = (id: string) => {
    setTargetVerifyId(id);
    setIsSignOpen(true);
  };

  const executeVerification = async (signatureMeaning: string) => {
    if (!targetVerifyId) return;
    setIsSignOpen(false);
    try {
      await verifyKnowledgeArticle(targetVerifyId, signatureMeaning);
      alert("Workaround definitively verified and locked into strict GxP Escrow.");
    } catch (err: any) {
      alert(err.message || "Definitive verification failed.");
    }
  };

  return (
    <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
      
      {/* Search & Tabs Matrix */}
      <div className="p-4 border-b border-slate-200 bg-slate-50 flex flex-col md:flex-row gap-4 justify-between items-center">
         <div className="flex bg-slate-200/50 p-1 rounded-xl w-full md:w-auto">
            <button onClick={() => setActiveTab("ARTICLES")} className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'ARTICLES' ? 'bg-white text-slate-800 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-700'}`}>
              Known Errors & Root Causes
            </button>
            <button onClick={() => setActiveTab("DOCUMENTS")} className={`px-6 py-2 rounded-lg text-sm font-bold transition-all ${activeTab === 'DOCUMENTS' ? 'bg-white text-slate-800 shadow-sm border border-slate-200/50' : 'text-slate-500 hover:text-slate-700'}`}>
              CSV Protocol Documents
            </button>
         </div>

         <div className="relative w-full md:w-80">
            <input 
              type="text" 
              placeholder="Search Knowledge Base..." 
              value={searchFilter}
              onChange={e => setSearchFilter(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:ring-2 focus:ring-cyan-500 transition-shadow outline-none"
            />
            <svg className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
         </div>
      </div>

      <div className="p-6">
        {activeTab === "ARTICLES" && (
           <div className="space-y-6">
             {filteredArticles.length === 0 ? <p className="text-center text-slate-400 py-12 italic">No Known Errors tracked.</p> : null}
             
             {filteredArticles.map(article => (
               <div key={article.id} className="bg-white border-2 border-slate-100 rounded-2xl overflow-hidden hover:border-slate-300 transition-colors shadow-sm">
                 <div className="flex justify-between items-start p-6 bg-slate-50/50 border-b border-slate-100">
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        {article.isVerified ? (
                          <span className="bg-emerald-100 text-emerald-800 font-bold text-[10px] px-2 py-0.5 rounded border border-emerald-200 flex items-center">
                            <svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M6.267 3.455a3.066 3.066 0 001.745-.723 3.066 3.066 0 013.976 0 3.066 3.066 0 001.745.723 3.066 3.066 0 012.812 2.812c.051.643.304 1.254.723 1.745a3.066 3.066 0 010 3.976 3.066 3.066 0 00-.723 1.745 3.066 3.066 0 01-2.812 2.812 3.066 3.066 0 00-1.745.723 3.066 3.066 0 01-3.976 0 3.066 3.066 0 00-1.745-.723 3.066 3.066 0 01-2.812-2.812 3.066 3.066 0 00-.723-1.745 3.066 3.066 0 010-3.976 3.066 3.066 0 00.723-1.745 3.066 3.066 0 012.812-2.812zm7.44 5.252a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd"></path></svg>
                            VERIFIED ALGORITHM
                          </span>
                        ) : (
                          <span className="bg-amber-100 text-amber-800 font-bold text-[10px] px-2 py-0.5 rounded border border-amber-200 flex items-center animate-pulse">
                            ⚠️ UNVERIFIED PROTOCOL
                          </span>
                        )}
                        {article.system && <span className="bg-indigo-50 text-indigo-700 font-bold text-[10px] px-2 py-0.5 rounded border border-indigo-200">System: {article.system.name}</span>}
                      </div>
                      <h3 className="text-xl font-bold text-slate-800">{article.title}</h3>
                    </div>
                    {(!article.isVerified && canVerify) && (
                      <button onClick={() => triggerVerification(article.id)} className="bg-white hover:bg-emerald-50 text-emerald-600 px-4 py-2 text-xs font-bold border-2 border-emerald-200 hover:border-emerald-400 rounded-lg transition-colors shadow-sm">
                        Execute Verification
                      </button>
                    )}
                 </div>
                 <div className="p-6 grid md:grid-cols-2 gap-8">
                    <div>
                      <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-2">Manifested Symptoms</h4>
                      <p className="text-sm text-slate-600 bg-slate-50 p-4 rounded-xl border border-slate-100">{article.symptoms}</p>
                    </div>
                    <div>
                      <h4 className="text-[10px] font-bold text-indigo-400 uppercase tracking-wider mb-2">QA Verified Workaround</h4>
                      <p className="text-sm font-semibold text-slate-700 bg-indigo-50 p-4 rounded-xl border border-indigo-100">{article.workaround}</p>
                    </div>
                 </div>
               </div>
             ))}
           </div>
        )}

        {activeTab === "DOCUMENTS" && (
           <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
             {filteredDocs.length === 0 ? <p className="col-span-full text-center text-slate-400 py-12 italic">No CSV Trace Matrices injected into the system.</p> : null}
             
             {filteredDocs.map(doc => (
               <div key={doc.id} className="bg-white p-5 rounded-2xl border-2 border-slate-100 shadow-sm hover:shadow-md transition-shadow">
                  <div className="flex justify-between items-start mb-4">
                     <span className={`px-2 py-1 rounded text-[10px] font-bold shadow-sm border ${
                       doc.type === 'URS' ? 'bg-emerald-100 text-emerald-800 border-emerald-200' :
                       doc.type === 'IQ_OQ_PQ' ? 'bg-rose-100 text-rose-800 border-rose-200' :
                       'bg-cyan-100 text-cyan-800 border-cyan-200'
                     }`}>{doc.type.replace(/_/g, " ")}</span>
                     <span className="text-[10px] font-mono font-bold text-slate-400">{doc.documentID}</span>
                  </div>
                  <h3 className="font-bold text-slate-800 mb-1">{doc.title}</h3>
                  <p className="text-[10px] text-slate-500 font-medium">System Matrix: {doc.system?.name || 'Unbound'}</p>
                  
                  <div className="mt-6 pt-4 border-t border-slate-100 flex justify-between items-center">
                    <span className="text-xs font-semibold text-slate-600">v{doc.version}</span>
                    <button className="flex items-center text-xs font-bold text-cyan-600 hover:text-cyan-700 bg-cyan-50 hover:bg-cyan-100 px-3 py-1.5 rounded-lg transition-colors">
                      <svg className="w-4 h-4 mr-1.5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"></path></svg>
                      Extract Binary
                    </button>
                  </div>
               </div>
             ))}
           </div>
        )}
      </div>

      <ESignatureDialog isOpen={isSignOpen} onClose={() => setIsSignOpen(false)} onSign={executeVerification} title="Part 11 Database Verification" actionRequired="Cryptographic System Bypass" />
    </div>
  );
}

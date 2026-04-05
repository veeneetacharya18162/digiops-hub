"use client";

import { useState } from "react";
import { useSession } from "next-auth/react";

interface Props {
  isOpen: boolean;
  onClose: () => void;
  onSign: (meaning: string) => void;
  title?: string;
  actionRequired?: string;
}

export default function ESignatureDialog({ 
  isOpen, 
  onClose, 
  onSign, 
  title = "Electronic Signature Required",
  actionRequired = "Submission"
}: Props) {
  const { data: session } = useSession();
  const [password, setPassword] = useState("");
  const [meaning, setMeaning] = useState("Authored / Created");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  if (!isOpen) return null;

  const handleSign = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/auth/verify", {
        method: "POST",
        body: JSON.stringify({ password }),
        headers: { "Content-Type": "application/json" }
      });
      
      const data = await res.json();
      
      if (data.success) {
        onSign(meaning);
      } else {
        setError("Invalid credentials. Signature rejected.");
      }
    } catch {
      setError("Server error during verification.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden border border-slate-200">
        
        {/* Header */}
        <div className="bg-indigo-600 px-6 py-4 flex items-center">
          <svg className="w-5 h-5 text-indigo-100 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"></path></svg>
          <h3 className="text-lg font-semibold text-white">{title}</h3>
        </div>

        {/* Content */}
        <div className="p-6">
          <div className="mb-6 p-4 bg-amber-50 border border-amber-200 rounded-lg">
            <p className="text-sm text-amber-800 font-medium">
              By legally signing electronically below, you agree that your signature is the legally binding equivalent of your handwritten signature.
            </p>
          </div>

          <form onSubmit={handleSign} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Signer Identity</label>
              <input type="text" disabled value={session?.user?.email || ""} className="w-full px-3 py-2 bg-slate-100 border border-slate-200 rounded-md text-slate-500 cursor-not-allowed" />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Signature Meaning</label>
              <select 
                value={meaning} 
                onChange={(e) => setMeaning(e.target.value)}
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500 text-slate-700"
              >
                <option value="Authored / Created">Authored / Created</option>
                <option value="Approved for Distribution">Approved for Distribution</option>
                <option value="Reviewed">Reviewed</option>
                <option value="Acknowledged">Acknowledged</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">Password Verification</label>
              <input 
                type="password" 
                autoFocus
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter network password"
                className="w-full px-3 py-2 border border-slate-300 rounded-md focus:ring-indigo-500 focus:border-indigo-500"
              />
            </div>

            {error && <p className="text-rose-500 text-sm font-medium">{error}</p>}

            <div className="pt-4 flex justify-end gap-3 border-t border-slate-100">
              <button 
                type="button" 
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium text-slate-600 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button 
                type="submit" 
                disabled={loading}
                className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors shadow-sm disabled:opacity-50 flex items-center justify-center min-w-[120px]"
              >
                {loading ? "Verifying..." : `Sign ${actionRequired}`}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}

import { prisma } from "@/lib/prisma";
import IncidentForm from "./IncidentForm";

export default async function NewIncidentPage() {
  // Fetch available systems registered in our enterprise GxP catalog
  const systems = await prisma.systemInventory.findMany({
    orderBy: { name: 'asc' }
  });
  
  return (
    <div className="max-w-4xl mx-auto pb-12 animate-in slide-in-from-bottom-4 duration-500">
      <div className="border-b border-slate-200 pb-6 mb-8">
        <h1 className="text-2xl font-bold tracking-tight text-slate-900">Log Helpdesk Incident</h1>
        <p className="text-slate-500 mt-2">Execute formal Helpdesk Triage protocols to categorize and route impact appropriately.</p>
      </div>
      
      <IncidentForm systems={systems} />
    </div>
  );
}

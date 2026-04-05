import { prisma } from "@/lib/prisma";
import NewInventoryForm from "./NewInventoryForm";

export default async function NewInventoryPage() {
  // Fetch users to populate the "Business Process Owner" dropdown securely
  const users = await prisma.user.findMany({
    orderBy: { email: 'asc' }
  });

  return (
    <div className="max-w-4xl mx-auto pb-12 animate-in slide-in-from-bottom-4 duration-500">
      <div className="border-b border-slate-200 pb-6 mb-8 flex justify-between items-end">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">Provision Enterprise IT Asset</h1>
          <p className="text-slate-500 mt-2 max-w-2xl text-sm">Registering a new system configuration securely into the CMDB. This enforces Validation lifecycles and establishes exact 21 CFR Part 11 auditing matrices.</p>
        </div>
      </div>

      <NewInventoryForm users={users} />
    </div>
  );
}

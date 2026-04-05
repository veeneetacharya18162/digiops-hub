import { prisma } from "@/lib/prisma";
import NewServiceForm from "./NewServiceForm";

export default async function RequestCatalogPage(props: any) {
  const searchParams = await props.searchParams;
  const category = searchParams.cat || "GENERAL";
  
  // Load CMDB systems for Access allocation
  const systems = await prisma.systemInventory.findMany({
    orderBy: { name: 'asc' }
  });

  return (
    <div className="max-w-3xl mx-auto pb-12 animate-in slide-in-from-bottom-4 duration-500">
      <div className="mb-6 flex items-center gap-3">
        <span className="bg-indigo-100 text-indigo-800 text-[10px] font-black tracking-widest px-2 py-0.5 rounded border border-indigo-200 uppercase">Service Engine</span>
        <h1 className="text-2xl font-bold tracking-tight text-slate-800">Initiate {category.replace('_', ' ')} Routine</h1>
      </div>
      
      <NewServiceForm category={category} systems={systems} />
    </div>
  );
}

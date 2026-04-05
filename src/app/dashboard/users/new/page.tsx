import NewUserForm from "./NewUserForm";

export default function ProvisionUserPage() {
  return (
    <div className="max-w-4xl mx-auto pb-12 animate-in slide-in-from-bottom-4 duration-500">
      <div className="border-b border-slate-200 pb-6 mb-8 flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3 mb-2">
            <span className="bg-slate-200 text-slate-700 text-xs font-bold px-2 py-1 rounded border border-slate-300">Administrative Gate</span>
            <h1 className="text-2xl font-bold tracking-tight text-slate-800">Provision Validated Personnel</h1>
          </div>
          <p className="text-slate-500 text-sm max-w-2xl">Create formalized operating identities within the GxP environment. Strict regulatory controls are enforced over Corporate Roles.</p>
        </div>
      </div>

      <NewUserForm />
    </div>
  );
}

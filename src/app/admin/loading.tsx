export default function AdminLoading() {
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      <div className="h-14 bg-[#0f2a57]" />
      <div className="flex flex-1">
        <div className="w-60 bg-white border-r border-slate-200 hidden md:block p-4 space-y-3 animate-pulse">
          <div className="h-8 bg-slate-200 rounded" />
          <div className="h-8 bg-slate-100 rounded" />
          <div className="h-8 bg-slate-100 rounded" />
          <div className="h-8 bg-slate-100 rounded" />
          <div className="h-8 bg-slate-100 rounded" />
        </div>
        <div className="flex-1 p-6 space-y-5 animate-pulse">
          <div className="h-8 bg-slate-200 rounded w-64" />
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="h-24 bg-white rounded-lg border border-slate-200" />
            <div className="h-24 bg-white rounded-lg border border-slate-200" />
            <div className="h-24 bg-white rounded-lg border border-slate-200" />
            <div className="h-24 bg-white rounded-lg border border-slate-200" />
          </div>
          <div className="h-64 bg-white rounded-lg border border-slate-200" />
        </div>
      </div>
    </div>
  );
}

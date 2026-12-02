export default function PublicLoading() {
  return (
    <div className="min-h-screen bg-white flex flex-col">
      <div className="h-10 bg-[#0f2a57]" />
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-6 w-full space-y-6 animate-pulse">
        <div className="h-12 bg-slate-200 rounded-md w-1/3" />
        <div className="h-36 bg-slate-100 rounded-lg" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-44 bg-slate-100 rounded-lg" />
          <div className="h-44 bg-slate-100 rounded-lg" />
          <div className="h-44 bg-slate-100 rounded-lg" />
          <div className="h-44 bg-slate-100 rounded-lg" />
        </div>
      </div>
    </div>
  );
}

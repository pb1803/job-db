export default function Loading() {
  return (
    <div className="space-y-6">
      <div>
        <div className="h-8 w-40 bg-slate-200 rounded animate-pulse" />
        <div className="mt-2 h-4 w-64 bg-slate-100 rounded animate-pulse" />
      </div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {Array.from({ length: 8 }).map((_, i) => (
          <div key={i} className="h-20 bg-slate-100 rounded-lg animate-pulse" />
        ))}
      </div>
      <div className="mt-8">
        <div className="h-5 w-32 bg-slate-200 rounded animate-pulse mb-4" />
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div className="h-12 bg-slate-100 rounded-lg animate-pulse" />
          <div className="h-12 bg-slate-100 rounded-lg animate-pulse" />
        </div>
      </div>
    </div>
  );
}

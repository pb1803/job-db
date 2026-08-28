export default function Loading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="h-8 w-36 bg-slate-200 rounded animate-pulse" />
          <div className="mt-2 h-4 w-48 bg-slate-100 rounded animate-pulse" />
        </div>
        <div className="h-9 w-32 bg-slate-100 rounded-lg animate-pulse" />
      </div>
      <div className="h-12 bg-slate-100 rounded-lg animate-pulse" />
      <div className="space-y-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <div key={i} className="h-20 bg-slate-100 rounded-lg animate-pulse" />
        ))}
      </div>
    </div>
  );
}

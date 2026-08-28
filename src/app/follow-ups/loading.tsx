export default function Loading() {
  return (
    <div className="space-y-6">
      <div>
        <div className="h-8 w-44 bg-slate-200 rounded animate-pulse" />
        <div className="mt-2 h-4 w-72 bg-slate-100 rounded animate-pulse" />
      </div>
      <div className="space-y-3">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={i} className="h-20 bg-slate-100 rounded-lg animate-pulse" />
        ))}
      </div>
    </div>
  );
}

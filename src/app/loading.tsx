export default function Loading() {
  return (
    <div
      className="space-y-6 animate-pulse"
      aria-busy="true"
      aria-label="Loading page content"
    >
      {/* Editorial page header skeleton */}
      <div className="space-y-3 border-b border-border pb-6">
        <div className="h-3 w-28 rounded bg-surface-2" />
        <div className="h-8 w-64 max-w-full rounded-lg bg-surface-2" />
        <div className="h-4 w-96 max-w-full rounded bg-surface-2" />
      </div>

      {/* Stat / summary cards skeleton */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {[0, 1, 2, 3].map((idx) => (
          <div
            key={idx}
            className="rounded-xl border border-border bg-surface p-4 space-y-3"
          >
            <div className="h-3 w-24 rounded bg-surface-2" />
            <div className="h-6 w-16 rounded bg-surface-2" />
            <div className="h-2.5 w-32 rounded bg-surface-2" />
          </div>
        ))}
      </div>

      {/* Primary content blocks skeleton */}
      <div className="space-y-4">
        {[0, 1].map((idx) => (
          <div
            key={idx}
            className="rounded-xl border border-border bg-surface p-5 space-y-4"
          >
            <div className="flex items-center justify-between gap-4">
              <div className="h-5 w-44 rounded bg-surface-2" />
              <div className="h-5 w-20 rounded-full bg-surface-2" />
            </div>
            <div className="space-y-2.5">
              <div className="h-11 w-full rounded-lg bg-surface-2" />
              <div className="h-11 w-full rounded-lg bg-surface-2" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

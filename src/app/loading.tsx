export default function Loading() {
  return (
    <div
      role="status"
      aria-live="polite"
      aria-label="Carregando conteúdo"
      className="space-y-6"
    >
      <span className="sr-only">Carregando conteúdo...</span>

      {/* Page Header Skeleton */}
      <div className="pb-5 border-b border-[var(--border-subtle)] space-y-2.5">
        <div className="h-3 w-28 rounded bg-[#151820] animate-pulse" />
        <div className="h-7 w-72 max-w-[75%] rounded bg-[#151820] animate-pulse" />
        <div className="h-4 w-[440px] max-w-full rounded bg-[#151820] animate-pulse" />
      </div>

      {/* Metrics Hairline Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="rounded-lg bg-[#0F1116] border border-[var(--border-subtle)] p-4 space-y-3"
          >
            <div className="h-3 w-20 rounded bg-[#151820] animate-pulse" />
            <div className="h-6 w-14 rounded bg-[#151820] animate-pulse" />
            <div className="h-2.5 w-28 rounded bg-[#151820] animate-pulse" />
          </div>
        ))}
      </div>

      {/* Main Content Hairline List */}
      <div className="rounded-lg bg-[#0F1116] border border-[var(--border-subtle)] overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-[var(--border-subtle)]">
          <div className="h-3 w-36 rounded bg-[#151820] animate-pulse" />
          <div className="h-3 w-16 rounded bg-[#151820] animate-pulse" />
        </div>
        <div className="divide-y divide-[var(--border-subtle)]">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="flex items-center justify-between gap-4 px-4 py-3.5"
            >
              <div className="flex items-center gap-3 min-w-0 flex-1">
                <div className="h-2 w-2 rounded-full bg-[#151820] shrink-0" />
                <div className="space-y-1.5 flex-1 max-w-[420px]">
                  <div className="h-3.5 w-48 max-w-[70%] rounded bg-[#151820] animate-pulse" />
                  <div className="h-3 w-full rounded bg-[#151820] animate-pulse" />
                </div>
              </div>
              <div className="hidden sm:block h-5 w-20 rounded bg-[#151820] shrink-0 animate-pulse" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function SkeletonLoader() {
  return (
    <div
      role="status"
      aria-label="Loading page"
      className="mx-auto max-w-5xl px-4 py-16 sm:px-6"
    >
      <div className="space-y-6 rounded-[var(--rs-radius-lg)] border border-[var(--rs-glass-border)] bg-[var(--rs-glass-bg)] p-8">
        <div className="h-4 w-36 rounded-[var(--rs-radius-pill)] bg-[var(--rs-dark-pill)] opacity-80" />
        <div className="h-10 w-3/4 rounded-[var(--rs-radius-sm)] bg-[var(--rs-dark-pill)] opacity-90" />
        <div className="h-5 w-2/3 rounded-[var(--rs-radius-sm)] bg-[var(--rs-dark-pill)] opacity-65" />
        <div className="grid gap-4 pt-4 sm:grid-cols-3">
          <div className="h-32 rounded-[var(--rs-radius-md)] bg-[var(--rs-dark-pill)] opacity-70" />
          <div className="h-32 rounded-[var(--rs-radius-md)] bg-[var(--rs-dark-pill)] opacity-70" />
          <div className="h-32 rounded-[var(--rs-radius-md)] bg-[var(--rs-dark-pill)] opacity-70" />
        </div>
      </div>
    </div>
  );
}

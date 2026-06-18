export function LoadingSkeleton({
  className = '',
}: {
  className?: string
}) {
  return (
    <div
      className={`animate-pulse rounded-3xl border border-white/6 bg-white/6 ${className}`}
    />
  )
}

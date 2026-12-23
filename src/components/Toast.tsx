export function Toast({ message }: { message: string | null }) {
  if (!message) return null
  return (
    <div className="pointer-events-none fixed inset-x-0 top-[max(12px,env(safe-area-inset-top))] z-50 flex justify-center px-4">
      <div className="rounded-full bg-ink px-4 py-2 text-sm font-semibold text-white shadow-lg">
        {message}
      </div>
    </div>
  )
}

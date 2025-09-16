import { GlassCard } from "@/components/ui/glass-card"

export default function AuditoriaLoading() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div className="space-y-2">
          <div className="h-8 bg-white/20 rounded w-48 animate-pulse"></div>
          <div className="h-4 bg-white/10 rounded w-64 animate-pulse"></div>
        </div>
      </div>

      <GlassCard className="p-6">
        <div className="animate-pulse space-y-4">
          <div className="flex gap-4">
            <div className="h-10 bg-white/20 rounded flex-1"></div>
            <div className="h-10 bg-white/20 rounded w-32"></div>
            <div className="h-10 bg-white/20 rounded w-32"></div>
          </div>
          <div className="h-64 bg-white/10 rounded"></div>
        </div>
      </GlassCard>
    </div>
  )
}

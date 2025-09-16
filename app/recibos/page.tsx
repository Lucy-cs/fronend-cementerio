import { Suspense } from "react"
import { RecibosContent } from "@/components/recibos/recibos-content"
import { GlassCard } from "@/components/ui/glass-card"

export default function RecibosPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Recibos</h1>
          <p className="text-muted-foreground">Gestión de recibos y historial de pagos</p>
        </div>
      </div>

      <Suspense
        fallback={
          <GlassCard className="p-6">
            <div className="animate-pulse space-y-4">
              <div className="h-4 bg-white/20 rounded w-1/4"></div>
              <div className="h-32 bg-white/10 rounded"></div>
            </div>
          </GlassCard>
        }
      >
        <RecibosContent />
      </Suspense>
    </div>
  )
}

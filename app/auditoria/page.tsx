import { Suspense } from "react"
import { AuditoriaContent } from "@/components/auditoria/auditoria-content"
import { GlassCard } from "@/components/ui/glass-card"

export default function AuditoriaPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Auditoría del Sistema</h1>
          <p className="text-muted-foreground">Registro de actividades y cambios en el sistema</p>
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
        <AuditoriaContent />
      </Suspense>
    </div>
  )
}

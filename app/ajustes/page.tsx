import { Suspense } from "react"
import { AjustesContent } from "@/components/ajustes/ajustes-content"
import { GlassCard } from "@/components/ui/glass-card"

export default function AjustesPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Ajustes del Sistema</h1>
          <p className="text-muted-foreground">Configuración y administración del sistema</p>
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
        <AjustesContent />
      </Suspense>
    </div>
  )
}

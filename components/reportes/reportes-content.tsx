"use client"
import { useState } from "react"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/ui/glass-card"
import { RefreshCw, Download } from "lucide-react"
import { NichosDisponiblesReport } from "./nichos-disponibles-report"
import { ContratosPorVencerReport } from "./contratos-por-vencer-report"
import { HistorialPagosReport } from "./historial-pagos-report"
import { TraspasosReport } from "./traspasos-report"

export function ReportesContent() {
  const [activeTab, setActiveTab] = useState("nichos-disponibles")
  const [lastRefresh, setLastRefresh] = useState(new Date())

  const handleRefreshAll = () => {
    setLastRefresh(new Date())
    // Trigger refresh for all report components
    window.dispatchEvent(new CustomEvent("refreshReports"))
  }

  const handleExportAll = () => {
    window.dispatchEvent(new CustomEvent("exportAllReports"))
  }

  return (
    <GlassCard className="p-6">
      <div className="flex justify-between items-center mb-6">
        <div>
          <h2 className="text-xl font-semibold">Reportes del Sistema</h2>
          <p className="text-sm text-muted-foreground">Última actualización: {lastRefresh.toLocaleTimeString()}</p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={handleRefreshAll} className="bg-white/5 border-white/10">
            <RefreshCw className="h-4 w-4 mr-2" />
            Actualizar Todo
          </Button>
          <Button variant="outline" onClick={handleExportAll} className="bg-white/5 border-white/10">
            <Download className="h-4 w-4 mr-2" />
            Exportar Todo
          </Button>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4 bg-white/5 border-white/10">
          <TabsTrigger
            value="nichos-disponibles"
            className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
          >
            Nichos Disponibles
          </TabsTrigger>
          <TabsTrigger
            value="contratos-vencer"
            className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
          >
            Por Vencer
          </TabsTrigger>
          <TabsTrigger
            value="historial-pagos"
            className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
          >
            Historial Pagos
          </TabsTrigger>
          <TabsTrigger value="traspasos" className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
            Traspasos
          </TabsTrigger>
        </TabsList>

        <TabsContent value="nichos-disponibles" className="space-y-4">
          <NichosDisponiblesReport key={lastRefresh.getTime()} />
        </TabsContent>

        <TabsContent value="contratos-vencer" className="space-y-4">
          <ContratosPorVencerReport key={lastRefresh.getTime()} />
        </TabsContent>

        <TabsContent value="historial-pagos" className="space-y-4">
          <HistorialPagosReport key={lastRefresh.getTime()} />
        </TabsContent>

        <TabsContent value="traspasos" className="space-y-4">
          <TraspasosReport key={lastRefresh.getTime()} />
        </TabsContent>
      </Tabs>
    </GlassCard>
  )
}

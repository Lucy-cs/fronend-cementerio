"use client"

import { useState, useEffect } from "react"
import { useQuery } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RemoteSelect } from "@/components/ui/remote-select"
import { Badge } from "@/components/ui/badge"
import { Download, Search, RefreshCw, BarChart3 } from "lucide-react"
import { api } from "@/lib/api"
import type { ReporteNichosDisponibles } from "@/lib/types"
import { useToast } from "@/hooks/use-toast"

export function NichosDisponiblesReport() {
  const [manzanaId, setManzanaId] = useState<string>("")
  const [autoRefresh, setAutoRefresh] = useState(false)
  const { toast } = useToast()

  const {
    data: reportData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["reportes", "nichos-disponibles", manzanaId],
    queryFn: () =>
      api.get("/reportes/nichos-disponibles", {
        params: manzanaId ? { manzanaId } : {},
      }),
    enabled: true,
    refetchInterval: autoRefresh ? 5 * 60 * 1000 : false,
  })

  const reportes: ReporteNichosDisponibles[] = reportData || []

  const handleExport = () => {
    try {
      const csvContent = [
        ["Manzana", "Número Nicho", "Estado"].join(","),
        ...reportes.flatMap((reporte) =>
          reporte.nichos.map((nicho) => [reporte.manzana, nicho.numero, nicho.estado].join(",")),
        ),
      ].join("\n")

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `nichos_disponibles_${new Date().toISOString().split("T")[0]}.csv`
      a.click()
      window.URL.revokeObjectURL(url)

      toast({
        title: "Exportación exitosa",
        description: "El reporte ha sido descargado como archivo CSV.",
      })
    } catch (error) {
      toast({
        title: "Error en exportación",
        description: "No se pudo exportar el reporte.",
        variant: "destructive",
      })
    }
  }

  useEffect(() => {
    const handleRefresh = () => refetch()
    const handleExportAll = () => handleExport()

    window.addEventListener("refreshReports", handleRefresh)
    window.addEventListener("exportAllReports", handleExportAll)

    return () => {
      window.removeEventListener("refreshReports", handleRefresh)
      window.removeEventListener("exportAllReports", handleExportAll)
    }
  }, [refetch])

  const totalNichos = reportes.reduce((sum, reporte) => sum + reporte.nichos.length, 0)
  const disponibles = reportes.reduce(
    (sum, reporte) => sum + reporte.nichos.filter((n) => n.estado === "Disponible").length,
    0,
  )
  const ocupados = reportes.reduce(
    (sum, reporte) => sum + reporte.nichos.filter((n) => n.estado === "Ocupado").length,
    0,
  )

  return (
    <div className="space-y-6">
      <div className="flex items-end gap-4">
        <div className="flex-1 space-y-2">
          <Label>Filtrar por Manzana</Label>
          <RemoteSelect
            endpoint="/manzanas"
            searchParam="q"
            placeholder="Todas las manzanas"
            value={manzanaId}
            onValueChange={setManzanaId}
            displayField={(item) => item.nombre}
            className="bg-white/5 border-white/10"
            allowClear
          />
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant={autoRefresh ? "default" : "outline"}
            size="sm"
            onClick={() => setAutoRefresh(!autoRefresh)}
            className={autoRefresh ? "bg-emerald-600 hover:bg-emerald-700" : "bg-white/5 border-white/10"}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${autoRefresh ? "animate-spin" : ""}`} />
            Auto-actualizar
          </Button>
        </div>
        <Button onClick={() => refetch()} className="bg-emerald-600 hover:bg-emerald-700">
          <Search className="h-4 w-4 mr-2" />
          Generar Reporte
        </Button>
        <Button
          variant="outline"
          onClick={handleExport}
          disabled={reportes.length === 0}
          className="bg-white/5 border-white/10"
        >
          <Download className="h-4 w-4 mr-2" />
          Exportar CSV
        </Button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-white/5 rounded-lg p-4 border border-white/10">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-blue-500" />
            <span className="text-sm font-medium">Total Nichos</span>
          </div>
          <div className="text-2xl font-bold text-blue-600 mt-1">{totalNichos}</div>
        </div>
        <div className="bg-emerald-50/10 border border-emerald-200/20 rounded-lg p-4">
          <div className="text-sm font-medium text-emerald-700">Disponibles</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">{disponibles}</div>
          <div className="text-xs text-emerald-600">
            {totalNichos > 0 ? `${((disponibles / totalNichos) * 100).toFixed(1)}%` : "0%"}
          </div>
        </div>
        <div className="bg-red-50/10 border border-red-200/20 rounded-lg p-4">
          <div className="text-sm font-medium text-red-700">Ocupados</div>
          <div className="text-2xl font-bold text-red-600 mt-1">{ocupados}</div>
          <div className="text-xs text-red-600">
            {totalNichos > 0 ? `${((ocupados / totalNichos) * 100).toFixed(1)}%` : "0%"}
          </div>
        </div>
        <div className="bg-yellow-50/10 border border-yellow-200/20 rounded-lg p-4">
          <div className="text-sm font-medium text-yellow-700">Otros Estados</div>
          <div className="text-2xl font-bold text-yellow-600 mt-1">{totalNichos - disponibles - ocupados}</div>
        </div>
      </div>

      {/* Resultados */}
      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...Array(6)].map((_, i) => (
            <div key={i} className="bg-white/5 rounded-lg p-4 animate-pulse">
              <div className="h-4 bg-white/20 rounded w-1/2 mb-3"></div>
              <div className="space-y-2">
                <div className="h-3 bg-white/10 rounded"></div>
                <div className="h-3 bg-white/10 rounded w-3/4"></div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {reportes.map((reporte, index) => (
            <div key={index} className="bg-white/5 rounded-lg p-4 border border-white/10">
              <h3 className="font-semibold text-lg mb-3">Manzana {reporte.manzana}</h3>
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Total disponibles:</span>
                  <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                    {reporte.nichos.filter((n) => n.estado === "Disponible").length}
                  </Badge>
                </div>
                <div className="grid grid-cols-5 gap-1 mt-3">
                  {reporte.nichos.map((nicho, nichoIndex) => (
                    <div
                      key={nichoIndex}
                      className={`
                        text-xs p-1 rounded text-center font-mono
                        ${
                          nicho.estado === "Disponible"
                            ? "bg-emerald-100 text-emerald-800 border border-emerald-200"
                            : "bg-gray-100 text-gray-500 border border-gray-200"
                        }
                      `}
                      title={`Nicho ${nicho.numero} - ${nicho.estado}`}
                    >
                      {nicho.numero}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {!isLoading && reportes.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">No se encontraron datos para el reporte</div>
      )}
    </div>
  )
}

"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { DataTable } from "@/components/ui/data-table"
import { Download, Search, TrendingUp } from "lucide-react"
import { api } from "@/lib/api"
import type { ReporteTraspasos } from "@/lib/types"
import { formatCurrency, formatDate } from "@/lib/utils"

export function TraspasosReport() {
  const [dateRange, setDateRange] = useState<{
    desde?: string
    hasta?: string
  }>({})

  const {
    data: reportData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["reportes", "traspasos", dateRange],
    queryFn: () =>
      api.get("/reportes/traspasos", {
        params: dateRange,
      }),
    enabled: true,
  })

  const traspasos: ReporteTraspasos[] = reportData || []

  const handleExport = () => {
    // Implementar exportación CSV
    const csvContent = [
      ["Fecha", "Nicho", "Propietario Anterior", "Nuevo Propietario", "Monto"].join(","),
      ...traspasos.map((t) =>
        [formatDate(t.fecha), t.nicho, t.propietario_anterior, t.nuevo_propietario, t.monto.toString()].join(","),
      ),
    ].join("\n")

    const blob = new Blob([csvContent], { type: "text/csv" })
    const url = window.URL.createObjectURL(blob)
    const a = document.createElement("a")
    a.href = url
    a.download = `traspasos_${dateRange.desde || "todos"}_${dateRange.hasta || "todos"}.csv`
    a.click()
    window.URL.revokeObjectURL(url)
  }

  const totalMonto = traspasos.reduce((sum, traspaso) => sum + traspaso.monto, 0)

  const columns = [
    {
      key: "fecha",
      label: "Fecha",
      render: (traspaso: ReporteTraspasos) => <span className="font-mono">{formatDate(traspaso.fecha)}</span>,
    },
    {
      key: "nicho",
      label: "Nicho",
      render: (traspaso: ReporteTraspasos) => <span className="font-medium">{traspaso.nicho}</span>,
    },
    {
      key: "propietario_anterior",
      label: "Propietario Anterior",
      render: (traspaso: ReporteTraspasos) => <span className="text-sm">{traspaso.propietario_anterior}</span>,
    },
    {
      key: "nuevo_propietario",
      label: "Nuevo Propietario",
      render: (traspaso: ReporteTraspasos) => <span className="text-sm font-medium">{traspaso.nuevo_propietario}</span>,
    },
    {
      key: "monto",
      label: "Monto",
      render: (traspaso: ReporteTraspasos) => (
        <span className="font-semibold text-emerald-600">{formatCurrency(traspaso.monto)}</span>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Filtros */}
      <div className="flex items-end gap-4">
        <div className="flex-1 space-y-2">
          <Label>Rango de Fechas</Label>
          <DateRangePicker value={dateRange} onChange={setDateRange} className="bg-white/5 border-white/10" />
        </div>
        <Button onClick={() => refetch()} className="bg-emerald-600 hover:bg-emerald-700">
          <Search className="h-4 w-4 mr-2" />
          Generar Reporte
        </Button>
        <Button
          variant="outline"
          onClick={handleExport}
          disabled={traspasos.length === 0}
          className="bg-white/5 border-white/10"
        >
          <Download className="h-4 w-4 mr-2" />
          Exportar CSV
        </Button>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-white/5 rounded-lg p-4 border border-white/10">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-emerald-500" />
            <span className="text-sm font-medium">Total Traspasos</span>
          </div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">{traspasos.length}</div>
        </div>
        <div className="bg-white/5 rounded-lg p-4 border border-white/10">
          <div className="text-sm font-medium text-muted-foreground">Monto Total</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">{formatCurrency(totalMonto)}</div>
        </div>
        <div className="bg-white/5 rounded-lg p-4 border border-white/10">
          <div className="text-sm font-medium text-muted-foreground">Promedio por Traspaso</div>
          <div className="text-2xl font-bold text-emerald-600 mt-1">
            {formatCurrency(traspasos.length > 0 ? totalMonto / traspasos.length : 0)}
          </div>
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-white/5 rounded-lg border border-white/10">
        <DataTable data={traspasos} columns={columns} loading={isLoading} />
      </div>

      {!isLoading && traspasos.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          No se encontraron traspasos en el rango de fechas seleccionado
        </div>
      )}
    </div>
  )
}

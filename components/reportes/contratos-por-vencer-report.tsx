"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Badge } from "@/components/ui/badge"
import { DataTable } from "@/components/ui/data-table"
import { Download, Search, AlertTriangle } from "lucide-react"
import { api } from "@/lib/api"
import type { ReporteContratosPorVencer } from "@/lib/types"
import { formatDate } from "@/lib/utils"

export function ContratosPorVencerReport() {
  const [dias, setDias] = useState<number>(30)

  const {
    data: reportData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["reportes", "contratos-por-vencer", dias],
    queryFn: () =>
      api.get("/reportes/contratos-por-vencer", {
        params: { dias },
      }),
    enabled: true,
  })

  const contratos: ReporteContratosPorVencer[] = reportData || []

  const handleExport = () => {
    // Implementar exportación CSV
    console.log("Exportar contratos por vencer")
  }

  const columns = [
    {
      key: "nicho",
      label: "Nicho",
      render: (contrato: ReporteContratosPorVencer) => (
        <div>
          <div className="font-medium">
            Mz. {contrato.nicho.manzana} - #{contrato.nicho.numero}
          </div>
        </div>
      ),
    },
    {
      key: "propietario",
      label: "Propietario",
      render: (contrato: ReporteContratosPorVencer) => (
        <div>
          <div className="font-medium">{contrato.propietario.nombre}</div>
          <div className="text-sm text-muted-foreground">DPI: {contrato.propietario.dpi}</div>
        </div>
      ),
    },
    {
      key: "fecha_fin",
      label: "Fecha Vencimiento",
      render: (contrato: ReporteContratosPorVencer) => (
        <span className="font-mono">{formatDate(contrato.fecha_fin)}</span>
      ),
    },
    {
      key: "dias_restantes",
      label: "Días Restantes",
      render: (contrato: ReporteContratosPorVencer) => (
        <Badge
          variant="outline"
          className={`
            ${
              contrato.dias_restantes <= 7
                ? "bg-red-50 text-red-700 border-red-200"
                : contrato.dias_restantes <= 30
                  ? "bg-yellow-50 text-yellow-700 border-yellow-200"
                  : "bg-blue-50 text-blue-700 border-blue-200"
            }
          `}
        >
          {contrato.dias_restantes <= 0 ? "VENCIDO" : `${contrato.dias_restantes} días`}
        </Badge>
      ),
    },
    {
      key: "urgencia",
      label: "Urgencia",
      render: (contrato: ReporteContratosPorVencer) => (
        <div className="flex items-center">
          {contrato.dias_restantes <= 7 && <AlertTriangle className="h-4 w-4 text-red-500" />}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Filtros */}
      <div className="flex items-end gap-4">
        <div className="space-y-2">
          <Label htmlFor="dias">Días de anticipación</Label>
          <Input
            id="dias"
            type="number"
            value={dias}
            onChange={(e) => setDias(Number(e.target.value))}
            className="w-32 bg-white/5 border-white/10"
            min="1"
            max="365"
          />
        </div>
        <Button onClick={() => refetch()} className="bg-emerald-600 hover:bg-emerald-700">
          <Search className="h-4 w-4 mr-2" />
          Generar Reporte
        </Button>
        <Button variant="outline" onClick={handleExport} className="bg-white/5 border-white/10">
          <Download className="h-4 w-4 mr-2" />
          Exportar CSV
        </Button>
      </div>

      {/* Estadísticas rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-red-50/10 border border-red-200/20 rounded-lg p-4">
          <div className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            <span className="text-sm font-medium text-red-700">Críticos (≤7 días)</span>
          </div>
          <div className="text-2xl font-bold text-red-600 mt-1">
            {contratos.filter((c) => c.dias_restantes <= 7).length}
          </div>
        </div>
        <div className="bg-yellow-50/10 border border-yellow-200/20 rounded-lg p-4">
          <div className="text-sm font-medium text-yellow-700">Próximos (≤30 días)</div>
          <div className="text-2xl font-bold text-yellow-600 mt-1">
            {contratos.filter((c) => c.dias_restantes <= 30 && c.dias_restantes > 7).length}
          </div>
        </div>
        <div className="bg-blue-50/10 border border-blue-200/20 rounded-lg p-4">
          <div className="text-sm font-medium text-blue-700">Total</div>
          <div className="text-2xl font-bold text-blue-600 mt-1">{contratos.length}</div>
        </div>
      </div>

      {/* Tabla */}
      <div className="bg-white/5 rounded-lg border border-white/10">
        <DataTable data={contratos} columns={columns} loading={isLoading} />
      </div>

      {!isLoading && contratos.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">
          No hay contratos próximos a vencer en los próximos {dias} días
        </div>
      )}
    </div>
  )
}

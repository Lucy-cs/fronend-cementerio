"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { RemoteSelect } from "@/components/ui/remote-select"
import { Badge } from "@/components/ui/badge"
import { Download, Search, Calendar, DollarSign } from "lucide-react"
import { api } from "@/lib/api"
import type { ReporteHistorialPagos } from "@/lib/types"
import { formatCurrency, formatDate } from "@/lib/utils"

export function HistorialPagosReport() {
  const [predioId, setPredioId] = useState<string>("")

  const {
    data: reportData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["reportes", "historial-pagos", predioId],
    queryFn: () =>
      api.get("/reportes/historial-pagos", {
        params: predioId ? { predioId } : {},
      }),
    enabled: !!predioId,
  })

  const reporte: ReporteHistorialPagos | null = reportData || null

  const handleExport = () => {
    // Implementar exportación CSV
    console.log("Exportar historial de pagos")
  }

  const totalPagos = reporte?.pagos.reduce((sum, pago) => sum + pago.monto, 0) || 0

  return (
    <div className="space-y-6">
      {/* Filtros */}
      <div className="flex items-end gap-4">
        <div className="flex-1 space-y-2">
          <Label>Seleccionar Nicho</Label>
          <RemoteSelect
            endpoint="/nichos"
            searchParam="q"
            placeholder="Buscar nicho por número o propietario..."
            value={predioId}
            onValueChange={setPredioId}
            displayField={(item) =>
              `Mz. ${item.manzana?.nombre} - #${item.numero} (${item.propietario_actual?.nombre || "Sin propietario"})`
            }
            className="bg-white/5 border-white/10"
          />
        </div>
        <Button onClick={() => refetch()} disabled={!predioId} className="bg-emerald-600 hover:bg-emerald-700">
          <Search className="h-4 w-4 mr-2" />
          Generar Reporte
        </Button>
        <Button variant="outline" onClick={handleExport} disabled={!reporte} className="bg-white/5 border-white/10">
          <Download className="h-4 w-4 mr-2" />
          Exportar CSV
        </Button>
      </div>

      {/* Información del Nicho */}
      {reporte && (
        <div className="bg-white/5 rounded-lg p-6 border border-white/10">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <h3 className="font-semibold text-lg mb-2">Información del Nicho</h3>
              <div className="space-y-1 text-sm">
                <div>
                  <span className="text-muted-foreground">Manzana:</span> {reporte.nicho.manzana}
                </div>
                <div>
                  <span className="text-muted-foreground">Número:</span> #{reporte.nicho.numero}
                </div>
                <div>
                  <span className="text-muted-foreground">Estado:</span>
                  <Badge variant="outline" className="ml-2">
                    {reporte.nicho.estado}
                  </Badge>
                </div>
              </div>
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-2">Resumen de Pagos</h3>
              <div className="space-y-1 text-sm">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Total de pagos:</span>
                  <span className="font-medium">{reporte.pagos.length}</span>
                </div>
                <div className="flex items-center gap-2">
                  <DollarSign className="h-4 w-4 text-muted-foreground" />
                  <span className="text-muted-foreground">Monto total:</span>
                  <span className="font-semibold text-emerald-600">{formatCurrency(totalPagos)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Timeline de Pagos */}
      {reporte && reporte.pagos.length > 0 && (
        <div className="bg-white/5 rounded-lg p-6 border border-white/10">
          <h3 className="font-semibold text-lg mb-4">Historial de Pagos</h3>
          <div className="space-y-4">
            {reporte.pagos.map((pago, index) => (
              <div key={index} className="flex items-center gap-4 p-4 bg-white/5 rounded-lg border border-white/10">
                <div className="flex-shrink-0">
                  <div className="w-3 h-3 bg-emerald-500 rounded-full"></div>
                </div>
                <div className="flex-1 grid grid-cols-1 md:grid-cols-4 gap-4">
                  <div>
                    <div className="text-sm text-muted-foreground">Fecha</div>
                    <div className="font-medium">{formatDate(pago.fecha)}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Recibo</div>
                    <div className="font-mono text-sm">{pago.numero_recibo}</div>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Concepto</div>
                    <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                      {pago.concepto}
                    </Badge>
                  </div>
                  <div>
                    <div className="text-sm text-muted-foreground">Monto</div>
                    <div className="font-semibold text-emerald-600">{formatCurrency(pago.monto)}</div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {!predioId && (
        <div className="text-center py-8 text-muted-foreground">Selecciona un nicho para ver su historial de pagos</div>
      )}

      {predioId && !isLoading && !reporte && (
        <div className="text-center py-8 text-muted-foreground">
          No se encontró información de pagos para el nicho seleccionado
        </div>
      )}
    </div>
  )
}

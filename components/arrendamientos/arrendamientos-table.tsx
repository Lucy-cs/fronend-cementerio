"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ChevronLeft, ChevronRight, Eye, RotateCcw, XCircle, User, Building2 } from "lucide-react"
import type { PaginatedResponse, Arrendamiento, ArrendamientosFilterData } from "@/lib/types"
import { formatDate, formatMoney } from "@/lib/api"

interface ArrendamientosTableProps {
  data?: PaginatedResponse<Arrendamiento>
  isLoading: boolean
  error: Error | null
  filters: ArrendamientosFilterData
  onFiltersChange: (filters: Partial<ArrendamientosFilterData>) => void
  onRenewArrendamiento: (id: string) => void
  onCancelArrendamiento: (id: string) => void
}

const estadoColors = {
  Activo: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  Vencido: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  Cancelado: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
}

export function ArrendamientosTable({
  data,
  isLoading,
  error,
  filters,
  onFiltersChange,
  onRenewArrendamiento,
  onCancelArrendamiento,
}: ArrendamientosTableProps) {
  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Error al cargar los arrendamientos: {error.message}</AlertDescription>
      </Alert>
    )
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="rounded-lg border glass">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Nicho</TableHead>
                <TableHead>Propietario</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Fecha Inicio</TableHead>
                <TableHead>Fecha Fin</TableHead>
                <TableHead>Difunto</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: filters.pageSize || 10 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell>
                    <Skeleton className="h-4 w-16" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-32" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-6 w-20" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-8 w-32" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    )
  }

  const arrendamientos = data?.data || []
  const pagination = data?.pagination

  const handlePageChange = (newPage: number) => {
    onFiltersChange({ page: newPage })
  }

  const getDaysUntilExpiry = (fechaFin: string) => {
    const today = new Date()
    const expiryDate = new Date(fechaFin)
    const diffTime = expiryDate.getTime() - today.getTime()
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    return diffDays
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border glass">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nicho</TableHead>
              <TableHead>Propietario</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Fecha Inicio</TableHead>
              <TableHead>Fecha Fin</TableHead>
              <TableHead>Difunto</TableHead>
              <TableHead>Último Pago</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {arrendamientos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                  No se encontraron arrendamientos con los filtros aplicados
                </TableCell>
              </TableRow>
            ) : (
              arrendamientos.map((arrendamiento) => {
                const daysUntilExpiry = getDaysUntilExpiry(arrendamiento.fecha_fin)
                const isExpiringSoon = daysUntilExpiry <= 30 && daysUntilExpiry > 0
                const isExpired = daysUntilExpiry <= 0
                const lastRecibo = arrendamiento.recibos?.[arrendamiento.recibos.length - 1]

                return (
                  <TableRow
                    key={arrendamiento.id}
                    className={`hover:bg-muted/50 ${isExpiringSoon ? "bg-amber-50/50 dark:bg-amber-900/10" : ""} ${isExpired ? "bg-red-50/50 dark:bg-red-900/10" : ""}`}
                  >
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                        <span className="font-mono font-medium">
                          {arrendamiento.nicho.manzana}-{arrendamiento.nicho.numero}
                        </span>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <User className="h-3 w-3 text-muted-foreground" />
                          <span className="font-medium">{arrendamiento.propietario.nombre}</span>
                        </div>
                        <div className="text-xs text-muted-foreground font-mono">
                          DPI: {arrendamiento.propietario.dpi}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1">
                        <Badge className={estadoColors[arrendamiento.estado]}>{arrendamiento.estado}</Badge>
                        {isExpiringSoon && (
                          <div className="text-xs text-amber-600">Vence en {daysUntilExpiry} días</div>
                        )}
                        {isExpired && (
                          <div className="text-xs text-red-600">Vencido hace {Math.abs(daysUntilExpiry)} días</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm">{formatDate(arrendamiento.fecha_inicio)}</TableCell>
                    <TableCell className="text-sm">{formatDate(arrendamiento.fecha_fin)}</TableCell>
                    <TableCell>
                      {arrendamiento.nombre_difunto ? (
                        <span className="text-sm">{arrendamiento.nombre_difunto}</span>
                      ) : (
                        <span className="text-muted-foreground text-sm">No especificado</span>
                      )}
                    </TableCell>
                    <TableCell>
                      {lastRecibo ? (
                        <div className="text-sm">
                          <div className="font-medium">{formatMoney(lastRecibo.monto)}</div>
                          <div className="text-xs text-muted-foreground">{formatDate(lastRecibo.fecha_pago)}</div>
                        </div>
                      ) : (
                        <span className="text-muted-foreground text-sm">Sin pagos</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button variant="outline" size="sm" className="glass-button bg-transparent">
                          <Eye className="h-4 w-4" />
                        </Button>
                        {arrendamiento.estado === "Activo" && (
                          <>
                            <Button
                              variant="outline"
                              size="sm"
                              className="glass-button bg-transparent"
                              onClick={() => onRenewArrendamiento(arrendamiento.id)}
                            >
                              <RotateCcw className="h-4 w-4" />
                            </Button>
                            <Button
                              variant="outline"
                              size="sm"
                              className="glass-button text-red-600 hover:text-red-700 bg-transparent"
                              onClick={() => onCancelArrendamiento(arrendamiento.id)}
                            >
                              <XCircle className="h-4 w-4" />
                            </Button>
                          </>
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                )
              })
            )}
          </TableBody>
        </Table>
      </div>

      {pagination && pagination.totalPages > 1 && (
        <div className="flex items-center justify-between">
          <div className="text-sm text-muted-foreground">
            Mostrando {(pagination.page - 1) * pagination.pageSize + 1} a{" "}
            {Math.min(pagination.page * pagination.pageSize, pagination.total)} de {pagination.total} resultados
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(pagination.page - 1)}
              disabled={pagination.page <= 1}
              className="glass-button"
            >
              <ChevronLeft className="h-4 w-4" />
              Anterior
            </Button>
            <div className="flex items-center gap-1">
              {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                const pageNum = i + 1
                return (
                  <Button
                    key={pageNum}
                    variant={pagination.page === pageNum ? "default" : "outline"}
                    size="sm"
                    onClick={() => handlePageChange(pageNum)}
                    className={pagination.page === pageNum ? "" : "glass-button"}
                  >
                    {pageNum}
                  </Button>
                )
              })}
            </div>
            <Button
              variant="outline"
              size="sm"
              onClick={() => handlePageChange(pagination.page + 1)}
              disabled={pagination.page >= pagination.totalPages}
              className="glass-button"
            >
              Siguiente
              <ChevronRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      )}
    </div>
  )
}

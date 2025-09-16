"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ChevronLeft, ChevronRight, Eye, Building2, User, ArrowRight, Receipt } from "lucide-react"
import type { PaginatedResponse, Traspaso, TraspasosFilterData } from "@/lib/types"
import { formatDate, formatMoney } from "@/lib/api"

interface TraspasosTableProps {
  data?: PaginatedResponse<Traspaso>
  isLoading: boolean
  error: Error | null
  filters: TraspasosFilterData
  onFiltersChange: (filters: Partial<TraspasosFilterData>) => void
}

export function TraspasosTable({ data, isLoading, error, filters, onFiltersChange }: TraspasosTableProps) {
  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Error al cargar los traspasos: {error.message}</AlertDescription>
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
                <TableHead>Propietario Anterior</TableHead>
                <TableHead>Nuevo Propietario</TableHead>
                <TableHead>Fecha Traspaso</TableHead>
                <TableHead>Monto</TableHead>
                <TableHead>Observaciones</TableHead>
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
                    <Skeleton className="h-4 w-32" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-20" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-8 w-16" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    )
  }

  const traspasos = data?.data || []
  const pagination = data?.pagination

  const handlePageChange = (newPage: number) => {
    onFiltersChange({ page: newPage })
  }

  return (
    <div className="space-y-4">
      <div className="rounded-lg border glass">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Nicho</TableHead>
              <TableHead>Propietario Anterior</TableHead>
              <TableHead>Nuevo Propietario</TableHead>
              <TableHead>Fecha Traspaso</TableHead>
              <TableHead>Recibo</TableHead>
              <TableHead>Observaciones</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {traspasos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  No se encontraron traspasos con los filtros aplicados
                </TableCell>
              </TableRow>
            ) : (
              traspasos.map((traspaso) => (
                <TableRow key={traspaso.id} className="hover:bg-muted/50">
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Building2 className="h-4 w-4 text-muted-foreground" />
                      <span className="font-mono font-medium">
                        {traspaso.nicho.manzana}-{traspaso.nicho.numero}
                      </span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <User className="h-3 w-3 text-muted-foreground" />
                        <span className="font-medium">{traspaso.propietario_anterior.nombre}</span>
                      </div>
                      <div className="text-xs text-muted-foreground font-mono">
                        DPI: {traspaso.propietario_anterior.dpi}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <ArrowRight className="h-3 w-3 text-primary" />
                        <span className="font-medium text-primary">{traspaso.nuevo_propietario.nombre}</span>
                      </div>
                      <div className="text-xs text-muted-foreground font-mono">
                        DPI: {traspaso.nuevo_propietario.dpi}
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm">{formatDate(traspaso.fecha_traspaso)}</TableCell>
                  <TableCell>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <Receipt className="h-3 w-3 text-muted-foreground" />
                        <span className="font-medium">{formatMoney(traspaso.recibo.monto)}</span>
                      </div>
                      <div className="text-xs text-muted-foreground font-mono">{traspaso.recibo.numero_recibo}</div>
                      <div className="text-xs text-muted-foreground">{formatDate(traspaso.recibo.fecha_pago)}</div>
                    </div>
                  </TableCell>
                  <TableCell>
                    {traspaso.observaciones ? (
                      <div className="max-w-xs">
                        <p className="text-sm truncate" title={traspaso.observaciones}>
                          {traspaso.observaciones}
                        </p>
                      </div>
                    ) : (
                      <span className="text-muted-foreground text-sm">Sin observaciones</span>
                    )}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" className="glass-button bg-transparent">
                        <Eye className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))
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

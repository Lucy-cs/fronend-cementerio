"use client"

import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { ChevronLeft, ChevronRight, Eye, FileText, ArrowRightLeft } from "lucide-react"
import type { PaginatedResponse, Nicho, NichosFilterData } from "@/lib/types"
import { formatDate } from "@/lib/api"

interface NichosTableProps {
  data?: PaginatedResponse<Nicho>
  isLoading: boolean
  error: Error | null
  filters: NichosFilterData
  onFiltersChange: (filters: Partial<NichosFilterData>) => void
}

const estadoColors = {
  Disponible: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200",
  Ocupado: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200",
  Reservado: "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200",
  Mantenimiento: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200",
}

export function NichosTable({ data, isLoading, error, filters, onFiltersChange }: NichosTableProps) {
  if (error) {
    return (
      <Alert variant="destructive">
        <AlertDescription>Error al cargar los nichos: {error.message}</AlertDescription>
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
                <TableHead>Manzana</TableHead>
                <TableHead>Número</TableHead>
                <TableHead>Estado</TableHead>
                <TableHead>Propietario Actual</TableHead>
                <TableHead>DPI</TableHead>
                <TableHead>Acciones</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {Array.from({ length: filters.pageSize || 10 }).map((_, i) => (
                <TableRow key={i}>
                  <TableCell>
                    <Skeleton className="h-4 w-8" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-12" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-6 w-20" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-32" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-4 w-24" />
                  </TableCell>
                  <TableCell>
                    <Skeleton className="h-8 w-24" />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      </div>
    )
  }

  const nichos = data?.data || []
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
              <TableHead>Manzana</TableHead>
              <TableHead>Número</TableHead>
              <TableHead>Estado</TableHead>
              <TableHead>Propietario Actual</TableHead>
              <TableHead>DPI</TableHead>
              <TableHead>Fecha Registro</TableHead>
              <TableHead>Acciones</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {nichos.length === 0 ? (
              <TableRow>
                <TableCell colSpan={7} className="text-center py-8 text-muted-foreground">
                  No se encontraron nichos con los filtros aplicados
                </TableCell>
              </TableRow>
            ) : (
              nichos.map((nicho) => (
                <TableRow key={nicho.id} className="hover:bg-muted/50">
                  <TableCell className="font-medium text-lg">{nicho.manzana}</TableCell>
                  <TableCell className="font-mono text-lg">{nicho.numero}</TableCell>
                  <TableCell>
                    <Badge className={estadoColors[nicho.estado]}>{nicho.estado}</Badge>
                  </TableCell>
                  <TableCell>
                    {nicho.propietario_actual ? (
                      <div>
                        <div className="font-medium">{nicho.propietario_actual.nombre}</div>
                      </div>
                    ) : (
                      <span className="text-muted-foreground">Sin propietario</span>
                    )}
                  </TableCell>
                  <TableCell>
                    {nicho.propietario_actual ? (
                      <span className="font-mono text-sm">{nicho.propietario_actual.dpi}</span>
                    ) : (
                      <span className="text-muted-foreground">-</span>
                    )}
                  </TableCell>
                  <TableCell className="text-sm text-muted-foreground">{formatDate(nicho.created_at)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" className="glass-button bg-transparent">
                        <Eye className="h-4 w-4" />
                      </Button>
                      {nicho.estado === "Disponible" && (
                        <Button variant="outline" size="sm" className="glass-button bg-transparent">
                          <FileText className="h-4 w-4" />
                        </Button>
                      )}
                      {nicho.estado === "Ocupado" && (
                        <Button variant="outline" size="sm" className="glass-button bg-transparent">
                          <ArrowRightLeft className="h-4 w-4" />
                        </Button>
                      )}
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

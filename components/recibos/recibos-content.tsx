"use client"

import { useState } from "react"
import { Plus, Search, Filter, Eye, Download } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { GlassCard } from "@/components/ui/glass-card"
import { DataTable } from "@/components/ui/data-table"
import { Badge } from "@/components/ui/badge"
import { CreateReciboDialog } from "./create-recibo-dialog"
import { ReciboDetailDrawer } from "./recibo-detail-drawer"
import { useRecibos } from "@/hooks/use-api"
import type { Recibo, RecibosFilterData } from "@/lib/types"
import { formatCurrency, formatDate } from "@/lib/utils"

export function RecibosContent() {
  const [filters, setFilters] = useState<RecibosFilterData>({
    page: 1,
    pageSize: 10,
  })
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [selectedRecibo, setSelectedRecibo] = useState<Recibo | null>(null)
  const [detailDrawerOpen, setDetailDrawerOpen] = useState(false)

  const { data: recibosData, isLoading, refetch } = useRecibos(filters)

  const recibos = recibosData?.data || []
  const pagination = recibosData?.pagination

  const handleViewRecibo = async (recibo: Recibo) => {
    try {
      setSelectedRecibo(recibo)
      setDetailDrawerOpen(true)
    } catch (error) {
      console.error("Error loading recibo details:", error)
    }
  }

  const handleDownloadRecibo = async (recibo: Recibo) => {
    try {
      // TODO: Implement PDF download functionality
      console.log("Downloading receipt:", recibo.numero_recibo)
    } catch (error) {
      console.error("Error downloading receipt:", error)
    }
  }

  const columns = [
    {
      key: "numero_recibo",
      label: "Número",
      render: (recibo: Recibo) => <span className="font-mono font-medium">{recibo.numero_recibo}</span>,
    },
    {
      key: "nicho",
      label: "Nicho",
      render: (recibo: Recibo) => (
        <div>
          {recibo.nicho ? (
            <div className="font-medium">
              Mz. {recibo.nicho.manzana?.nombre || "N/A"} - #{recibo.nicho.numero}
            </div>
          ) : (
            <span className="text-muted-foreground">Sin nicho</span>
          )}
        </div>
      ),
    },
    {
      key: "propietario",
      label: "Propietario",
      render: (recibo: Recibo) => (
        <div>
          {recibo.propietario ? (
            <>
              <div className="font-medium">{recibo.propietario.nombre}</div>
              <div className="text-sm text-muted-foreground">DPI: {recibo.propietario.dpi}</div>
            </>
          ) : (
            <span className="text-muted-foreground">Sin propietario</span>
          )}
        </div>
      ),
    },
    {
      key: "monto",
      label: "Monto",
      render: (recibo: Recibo) => (
        <span className="font-semibold text-emerald-600">{formatCurrency(recibo.monto)}</span>
      ),
    },
    {
      key: "fecha_pago",
      label: "Fecha de Pago",
      render: (recibo: Recibo) => formatDate(recibo.fecha_pago),
    },
    {
      key: "concepto",
      label: "Concepto",
      render: (recibo: Recibo) => (
        <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
          {recibo.concepto || "Pago de arrendamiento"}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Acciones",
      render: (recibo: Recibo) => (
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => handleViewRecibo(recibo)} className="h-8 w-8 p-0">
            <Eye className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="sm" onClick={() => handleDownloadRecibo(recibo)} className="h-8 w-8 p-0">
            <Download className="h-4 w-4" />
          </Button>
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Filtros */}
      <GlassCard className="p-6">
        <div className="flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
              <Input
                placeholder="Buscar por número de recibo, nicho o propietario..."
                value={filters.q || ""}
                onChange={(e) => setFilters((prev) => ({ ...prev, q: e.target.value, page: 1 }))}
                className="pl-10 bg-white/5 border-white/10"
              />
            </div>
          </div>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" className="bg-white/5 border-white/10">
              <Filter className="h-4 w-4 mr-2" />
              Filtros
            </Button>
            <Button onClick={() => setCreateDialogOpen(true)} className="bg-emerald-600 hover:bg-emerald-700">
              <Plus className="h-4 w-4 mr-2" />
              Nuevo Recibo
            </Button>
          </div>
        </div>
      </GlassCard>

      {/* Tabla */}
      <GlassCard className="p-6">
        <DataTable
          data={recibos}
          columns={columns}
          loading={isLoading}
          pagination={
            pagination
              ? {
                  page: pagination.page,
                  pageSize: pagination.pageSize,
                  total: pagination.total,
                  onPageChange: (page) => setFilters((prev) => ({ ...prev, page })),
                  onPageSizeChange: (pageSize) => setFilters((prev) => ({ ...prev, pageSize, page: 1 })),
                }
              : undefined
          }
        />
      </GlassCard>

      {/* Dialogs */}
      <CreateReciboDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={() => {
          refetch()
          setCreateDialogOpen(false)
        }}
      />

      <ReciboDetailDrawer recibo={selectedRecibo} open={detailDrawerOpen} onOpenChange={setDetailDrawerOpen} />
    </div>
  )
}

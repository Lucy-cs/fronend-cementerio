"use client"

import { useState } from "react"
import { useQuery } from "@tanstack/react-query"
import { Plus, Edit, Trash2, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { GlassCard } from "@/components/ui/glass-card"
import { DataTable } from "@/components/ui/data-table"
import { Badge } from "@/components/ui/badge"
import { CreateTarifaDialog } from "./create-tarifa-dialog"
import { EditTarifaDialog } from "./edit-tarifa-dialog"
import { ConfirmDialog } from "@/components/ui/confirm-dialog"
import { api } from "@/lib/api"
import type { Tarifa } from "@/lib/types"
import { formatCurrency, formatDate } from "@/lib/utils"
import { toast } from "@/hooks/use-toast"

export function TarifasContent() {
  const [createDialogOpen, setCreateDialogOpen] = useState(false)
  const [editDialogOpen, setEditDialogOpen] = useState(false)
  const [confirmDialogOpen, setConfirmDialogOpen] = useState(false)
  const [selectedTarifa, setSelectedTarifa] = useState<Tarifa | null>(null)

  const {
    data: tarifasData,
    isLoading,
    refetch,
  } = useQuery({
    queryKey: ["catalogs", "tarifas"],
    queryFn: () => api.get("/catalogs/tarifas"),
  })

  const tarifas: Tarifa[] = tarifasData || []

  const handleEdit = (tarifa: Tarifa) => {
    setSelectedTarifa(tarifa)
    setEditDialogOpen(true)
  }

  const handleDeactivate = (tarifa: Tarifa) => {
    setSelectedTarifa(tarifa)
    setConfirmDialogOpen(true)
  }

  const confirmDeactivate = async () => {
    if (!selectedTarifa) return

    try {
      await api.patch(`/catalogs/tarifas/${selectedTarifa.id}/desactivar`)
      toast({
        title: "Tarifa desactivada",
        description: "La tarifa se ha desactivado correctamente.",
      })
      refetch()
    } catch (error: any) {
      toast({
        title: "Error",
        description: error.response?.data?.message || "Error al desactivar la tarifa",
        variant: "destructive",
      })
    } finally {
      setConfirmDialogOpen(false)
      setSelectedTarifa(null)
    }
  }

  const columns = [
    {
      key: "concepto",
      label: "Concepto",
      render: (tarifa: Tarifa) => (
        <div>
          <div className="font-medium">
            {tarifa.concepto === "ARRIENDO_7A"
              ? "Arriendo 7 años"
              : tarifa.concepto === "COMPRA"
                ? "Compra de nicho"
                : "Licencia"}
          </div>
          <div className="text-sm text-muted-foreground">Alcance: {tarifa.alcance}</div>
        </div>
      ),
    },
    {
      key: "monto",
      label: "Monto",
      render: (tarifa: Tarifa) => (
        <span className="font-semibold text-emerald-600">{formatCurrency(tarifa.monto)}</span>
      ),
    },
    {
      key: "vigencia",
      label: "Vigencia",
      render: (tarifa: Tarifa) => (
        <div className="text-sm">
          <div>Desde: {formatDate(tarifa.vigencia_desde)}</div>
          {tarifa.vigencia_hasta ? (
            <div>Hasta: {formatDate(tarifa.vigencia_hasta)}</div>
          ) : (
            <div className="text-emerald-600 font-medium">Vigencia abierta</div>
          )}
        </div>
      ),
    },
    {
      key: "estado",
      label: "Estado",
      render: (tarifa: Tarifa) => (
        <Badge
          variant="outline"
          className={
            tarifa.activo
              ? "bg-emerald-50 text-emerald-700 border-emerald-200"
              : "bg-gray-50 text-gray-700 border-gray-200"
          }
        >
          {tarifa.activo ? "Activa" : "Inactiva"}
        </Badge>
      ),
    },
    {
      key: "actions",
      label: "Acciones",
      render: (tarifa: Tarifa) => (
        <div className="flex gap-2">
          <Button variant="ghost" size="sm" onClick={() => handleEdit(tarifa)} className="h-8 w-8 p-0">
            <Edit className="h-4 w-4" />
          </Button>
          {tarifa.activo && (
            <Button
              variant="ghost"
              size="sm"
              onClick={() => handleDeactivate(tarifa)}
              className="h-8 w-8 p-0 text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4" />
            </Button>
          )}
        </div>
      ),
    },
  ]

  return (
    <div className="space-y-6">
      {/* Header con botón crear */}
      <GlassCard className="p-6">
        <div className="flex justify-between items-center">
          <div>
            <h2 className="text-xl font-semibold">Catálogo de Tarifas</h2>
            <p className="text-sm text-muted-foreground mt-1">
              Gestiona las tarifas para arrendamientos, compras y licencias
            </p>
          </div>
          <Button onClick={() => setCreateDialogOpen(true)} className="bg-emerald-600 hover:bg-emerald-700">
            <Plus className="h-4 w-4 mr-2" />
            Nueva Tarifa
          </Button>
        </div>
      </GlassCard>

      {/* Información importante */}
      <GlassCard className="p-4 border-amber-200/20 bg-amber-50/5">
        <div className="flex items-start gap-3">
          <AlertCircle className="h-5 w-5 text-amber-500 flex-shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-medium text-amber-700">Información importante:</p>
            <ul className="mt-1 text-amber-600 space-y-1">
              <li>
                • Al crear una nueva tarifa activa, las tarifas previas del mismo concepto/alcance se cerrarán
                automáticamente
              </li>
              <li>• Solo puede haber una tarifa activa por concepto y alcance</li>
              <li>• Las tarifas desactivadas no se pueden reactivar</li>
            </ul>
          </div>
        </div>
      </GlassCard>

      {/* Tabla */}
      <GlassCard className="p-6">
        <DataTable data={tarifas} columns={columns} loading={isLoading} />
      </GlassCard>

      {/* Dialogs */}
      <CreateTarifaDialog
        open={createDialogOpen}
        onOpenChange={setCreateDialogOpen}
        onSuccess={() => {
          refetch()
          setCreateDialogOpen(false)
        }}
      />

      <EditTarifaDialog
        tarifa={selectedTarifa}
        open={editDialogOpen}
        onOpenChange={setEditDialogOpen}
        onSuccess={() => {
          refetch()
          setEditDialogOpen(false)
          setSelectedTarifa(null)
        }}
      />

      <ConfirmDialog
        open={confirmDialogOpen}
        onOpenChange={setConfirmDialogOpen}
        onConfirm={confirmDeactivate}
        title="Desactivar Tarifa"
        description={`¿Estás seguro de que deseas desactivar la tarifa de ${selectedTarifa?.concepto}? Esta acción no se puede deshacer.`}
        confirmText="Desactivar"
        variant="destructive"
      />
    </div>
  )
}

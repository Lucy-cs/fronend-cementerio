"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { Header } from "@/components/layout/header"
import { Sidebar } from "@/components/layout/sidebar"
import { ArrendamientosTable } from "@/components/arrendamientos/arrendamientos-table"
import { ArrendamientosFilters } from "@/components/arrendamientos/arrendamientos-filters"
import { ArrendamientosStats } from "@/components/arrendamientos/arrendamientos-stats"
import { CreateArrendamientoDialog } from "@/components/arrendamientos/create-arrendamiento-dialog"
import { RenewArrendamientoDialog } from "@/components/arrendamientos/renew-arrendamiento-dialog"
import { CancelArrendamientoDialog } from "@/components/arrendamientos/cancel-arrendamiento-dialog"
import { Button } from "@/components/ui/button"
import { useArrendamientos } from "@/hooks/use-api"
import { Plus } from "lucide-react"
import type { ArrendamientosFilterData } from "@/lib/types"

export default function ArrendamientosPage() {
  const searchParams = useSearchParams()
  const [filters, setFilters] = useState<ArrendamientosFilterData>({
    page: 1,
    pageSize: 10,
  })

  const [createDialogOpen, setCreateDialogOpen] = useState(searchParams.get("action") === "create")
  const [renewDialog, setRenewDialog] = useState<{ open: boolean; arrendamientoId?: string }>({ open: false })
  const [cancelDialog, setCancelDialog] = useState<{ open: boolean; arrendamientoId?: string }>({ open: false })

  const { data, isLoading, error } = useArrendamientos(filters)

  const handleFiltersChange = (newFilters: Partial<ArrendamientosFilterData>) => {
    setFilters((prev) => ({
      ...prev,
      ...newFilters,
      page: newFilters.page || 1,
    }))
  }

  const handleRenewArrendamiento = (arrendamientoId: string) => {
    setRenewDialog({ open: true, arrendamientoId })
  }

  const handleCancelArrendamiento = (arrendamientoId: string) => {
    setCancelDialog({ open: true, arrendamientoId })
  }

  return (
    <div className="min-h-screen">
      <Sidebar />
      <Header />
      <main className="lg:pl-64">
        <div className="p-4 pt-0 space-y-6">
          <div className="glass-card p-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-primary">Gestión de Arrendamientos</h1>
                <p className="text-muted-foreground">
                  Administra contratos de arrendamiento de 7 años con renovaciones y cancelaciones
                </p>
              </div>
              <Button onClick={() => setCreateDialogOpen(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                Nuevo Arrendamiento
              </Button>
            </div>
          </div>

          <ArrendamientosStats />

          <div className="glass-card p-6 space-y-6">
            <ArrendamientosFilters filters={filters} onFiltersChange={handleFiltersChange} />

            <ArrendamientosTable
              data={data}
              isLoading={isLoading}
              error={error}
              filters={filters}
              onFiltersChange={handleFiltersChange}
              onRenewArrendamiento={handleRenewArrendamiento}
              onCancelArrendamiento={handleCancelArrendamiento}
            />
          </div>
        </div>
      </main>

      <CreateArrendamientoDialog open={createDialogOpen} onOpenChange={setCreateDialogOpen} />

      <RenewArrendamientoDialog
        open={renewDialog.open}
        onOpenChange={(open) => setRenewDialog({ open, arrendamientoId: renewDialog.arrendamientoId })}
        arrendamientoId={renewDialog.arrendamientoId}
      />

      <CancelArrendamientoDialog
        open={cancelDialog.open}
        onOpenChange={(open) => setCancelDialog({ open, arrendamientoId: cancelDialog.arrendamientoId })}
        arrendamientoId={cancelDialog.arrendamientoId}
      />
    </div>
  )
}

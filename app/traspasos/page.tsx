"use client"

import { useState } from "react"
import { useSearchParams } from "next/navigation"
import { Header } from "@/components/layout/header"
import { Sidebar } from "@/components/layout/sidebar"
import { TraspasosTable } from "@/components/traspasos/traspasos-table"
import { TraspasosFilters } from "@/components/traspasos/traspasos-filters"
import { TraspasosStats } from "@/components/traspasos/traspasos-stats"
import { CreateTraspasoDialog } from "@/components/traspasos/create-traspaso-dialog"
import { Button } from "@/components/ui/button"
import { useTraspasos } from "@/hooks/use-api"
import { ArrowRightLeft } from "lucide-react"
import type { TraspasosFilterData } from "@/lib/types"

export default function TraspasosPage() {
  const searchParams = useSearchParams()
  const [filters, setFilters] = useState<TraspasosFilterData>({
    page: 1,
    pageSize: 10,
  })

  const [createDialogOpen, setCreateDialogOpen] = useState(searchParams.get("action") === "create")

  const { data, isLoading, error } = useTraspasos(filters)

  const handleFiltersChange = (newFilters: Partial<TraspasosFilterData>) => {
    setFilters((prev) => ({
      ...prev,
      ...newFilters,
      page: newFilters.page || 1,
    }))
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
                <h1 className="text-2xl font-bold text-primary">Gestión de Traspasos</h1>
                <p className="text-muted-foreground">Administra traspasos de derechos de nichos entre propietarios</p>
              </div>
              <Button onClick={() => setCreateDialogOpen(true)} className="gap-2">
                <ArrowRightLeft className="h-4 w-4" />
                Ejecutar Traspaso
              </Button>
            </div>
          </div>

          <TraspasosStats />

          <div className="glass-card p-6 space-y-6">
            <TraspasosFilters filters={filters} onFiltersChange={handleFiltersChange} />

            <TraspasosTable
              data={data}
              isLoading={isLoading}
              error={error}
              filters={filters}
              onFiltersChange={handleFiltersChange}
            />
          </div>
        </div>
      </main>

      <CreateTraspasoDialog open={createDialogOpen} onOpenChange={setCreateDialogOpen} />
    </div>
  )
}

"use client"

import { useState } from "react"
import { Header } from "@/components/layout/header"
import { Sidebar } from "@/components/layout/sidebar"
import { NichosTable } from "@/components/nichos/nichos-table"
import { NichosFilters } from "@/components/nichos/nichos-filters"
import { NichosStats } from "@/components/nichos/nichos-stats"
import { useNichos } from "@/hooks/use-api"
import type { NichosFilterData } from "@/lib/types"

export default function NichosPage() {
  const [filters, setFilters] = useState<NichosFilterData>({
    page: 1,
    pageSize: 10,
  })

  const { data, isLoading, error } = useNichos(filters)

  const handleFiltersChange = (newFilters: Partial<NichosFilterData>) => {
    setFilters((prev) => ({
      ...prev,
      ...newFilters,
      page: newFilters.page || 1, // Reset to page 1 when filters change (except pagination)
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
                <h1 className="text-2xl font-bold text-primary">Gestión de Nichos</h1>
                <p className="text-muted-foreground">Administra el inventario de nichos del cementerio</p>
              </div>
            </div>
          </div>

          <NichosStats />

          <div className="glass-card p-6 space-y-6">
            <NichosFilters filters={filters} onFiltersChange={handleFiltersChange} />

            <NichosTable
              data={data}
              isLoading={isLoading}
              error={error}
              filters={filters}
              onFiltersChange={handleFiltersChange}
            />
          </div>
        </div>
      </main>
    </div>
  )
}

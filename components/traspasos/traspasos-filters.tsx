"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Search, X, Calendar } from "lucide-react"
import type { TraspasosFilterData } from "@/lib/types"

interface TraspasosFiltersProps {
  filters: TraspasosFilterData
  onFiltersChange: (filters: Partial<TraspasosFilterData>) => void
}

export function TraspasosFilters({ filters, onFiltersChange }: TraspasosFiltersProps) {
  const handleClearFilters = () => {
    onFiltersChange({
      q: undefined,
      page: 1,
    })
  }

  const hasActiveFilters = filters.q

  // Quick filter buttons
  const handleThisMonthFilter = () => {
    const thisMonth = new Date()
    thisMonth.setDate(1)
    const dateString = thisMonth.toISOString().split("T")[0]
    onFiltersChange({ desde: dateString })
  }

  const handleThisYearFilter = () => {
    const thisYear = new Date()
    thisYear.setMonth(0, 1)
    const dateString = thisYear.toISOString().split("T")[0]
    onFiltersChange({ desde: dateString })
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-lg font-semibold">Filtros de Búsqueda</h3>
        {hasActiveFilters && (
          <Button variant="outline" size="sm" onClick={handleClearFilters} className="glass-button bg-transparent">
            <X className="h-4 w-4 mr-2" />
            Limpiar Filtros
          </Button>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="space-y-2">
          <Label htmlFor="search">Búsqueda General</Label>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="search"
              placeholder="Nicho, propietario, DPI..."
              value={filters.q || ""}
              onChange={(e) => onFiltersChange({ q: e.target.value || undefined })}
              className="pl-10 glass bg-input/50"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="pageSize">Resultados por página</Label>
          <Select
            value={filters.pageSize?.toString() || "10"}
            onValueChange={(value) => onFiltersChange({ pageSize: Number.parseInt(value), page: 1 })}
          >
            <SelectTrigger className="glass bg-input/50">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="glass-card">
              <SelectItem value="10">10 por página</SelectItem>
              <SelectItem value="25">25 por página</SelectItem>
              <SelectItem value="50">50 por página</SelectItem>
              <SelectItem value="100">100 por página</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label>Filtros Rápidos</Label>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={handleThisMonthFilter}
              className="glass-button text-xs bg-transparent"
            >
              Este Mes
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={handleThisYearFilter}
              className="glass-button text-xs bg-transparent"
            >
              Este Año
            </Button>
          </div>
        </div>

        <div className="space-y-2">
          <Label>Exportar</Label>
          <Button
            variant="outline"
            size="sm"
            className="glass-button w-full bg-transparent"
            onClick={() => {
              // TODO: Implement CSV export
              console.log("Export CSV functionality")
            }}
          >
            <Calendar className="h-4 w-4 mr-2" />
            Exportar CSV
          </Button>
        </div>
      </div>
    </div>
  )
}

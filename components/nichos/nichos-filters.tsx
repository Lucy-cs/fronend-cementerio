"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Search, X } from "lucide-react"
import type { NichosFilterData } from "@/lib/types"

interface NichosFiltersProps {
  filters: NichosFilterData
  onFiltersChange: (filters: Partial<NichosFilterData>) => void
}

// Mock data for manzanas - in real app this would come from API
const manzanas = [
  { id: "A", name: "Manzana A" },
  { id: "B", name: "Manzana B" },
  { id: "C", name: "Manzana C" },
  { id: "D", name: "Manzana D" },
]

const estados = [
  { value: "Disponible", label: "Disponible" },
  { value: "Ocupado", label: "Ocupado" },
  { value: "Reservado", label: "Reservado" },
  { value: "Mantenimiento", label: "Mantenimiento" },
]

export function NichosFilters({ filters, onFiltersChange }: NichosFiltersProps) {
  const handleClearFilters = () => {
    onFiltersChange({
      manzanaId: undefined,
      estado: undefined,
      q: undefined,
      page: 1,
    })
  }

  const hasActiveFilters = filters.manzanaId || filters.estado || filters.q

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
              placeholder="Número de nicho, nombre, DPI..."
              value={filters.q || ""}
              onChange={(e) => onFiltersChange({ q: e.target.value || undefined })}
              className="pl-10 glass bg-input/50"
            />
          </div>
        </div>

        <div className="space-y-2">
          <Label htmlFor="manzana">Manzana</Label>
          <Select
            value={filters.manzanaId || "all"}
            onValueChange={(value) => onFiltersChange({ manzanaId: value === "all" ? undefined : value })}
          >
            <SelectTrigger className="glass bg-input/50">
              <SelectValue placeholder="Todas las manzanas" />
            </SelectTrigger>
            <SelectContent className="glass-card">
              <SelectItem value="all">Todas las manzanas</SelectItem>
              {manzanas.map((manzana) => (
                <SelectItem key={manzana.id} value={manzana.id}>
                  {manzana.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="estado">Estado</Label>
          <Select
            value={filters.estado || "all"}
            onValueChange={(value) => onFiltersChange({ estado: value === "all" ? undefined : value })}
          >
            <SelectTrigger className="glass bg-input/50">
              <SelectValue placeholder="Todos los estados" />
            </SelectTrigger>
            <SelectContent className="glass-card">
              <SelectItem value="all">Todos los estados</SelectItem>
              {estados.map((estado) => (
                <SelectItem key={estado.value} value={estado.value}>
                  {estado.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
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
      </div>
    </div>
  )
}

"use client"

import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Button } from "@/components/ui/button"
import { Search, X, Calendar } from "lucide-react"
import type { ArrendamientosFilterData } from "@/lib/types"

interface ArrendamientosFiltersProps {
  filters: ArrendamientosFilterData
  onFiltersChange: (filters: Partial<ArrendamientosFilterData>) => void
}

const estados = [
  { value: "Activo", label: "Activo" },
  { value: "Vencido", label: "Vencido" },
  { value: "Cancelado", label: "Cancelado" },
]

export function ArrendamientosFilters({ filters, onFiltersChange }: ArrendamientosFiltersProps) {
  const handleClearFilters = () => {
    onFiltersChange({
      estado: undefined,
      venceAntesDe: undefined,
      q: undefined,
      page: 1,
    })
  }

  const hasActiveFilters = filters.estado || filters.venceAntesDe || filters.q

  // Calculate default date for "vence antes de" (30 days from now)
  const defaultVenceAntesDe = new Date()
  defaultVenceAntesDe.setDate(defaultVenceAntesDe.getDate() + 30)
  const defaultDateString = defaultVenceAntesDe.toISOString().split("T")[0]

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

      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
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
          <Label htmlFor="venceAntesDe">Vence Antes De</Label>
          <div className="relative">
            <Calendar className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              id="venceAntesDe"
              type="date"
              value={filters.venceAntesDe || ""}
              onChange={(e) => onFiltersChange({ venceAntesDe: e.target.value || undefined })}
              className="pl-10 glass bg-input/50"
              placeholder={defaultDateString}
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
          <Label>Acciones Rápidas</Label>
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => onFiltersChange({ venceAntesDe: defaultDateString })}
              className="glass-button text-xs"
            >
              Por Vencer (30d)
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}

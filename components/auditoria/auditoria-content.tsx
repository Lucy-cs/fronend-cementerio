"use client"

import { useState, useEffect } from "react"
import { Search, Filter, Download, ChevronDown, ChevronRight, AlertTriangle, Shield, Activity } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { GlassCard } from "@/components/ui/glass-card"
import { Badge } from "@/components/ui/badge"
import { DateRangePicker } from "@/components/ui/date-range-picker"
import { useAuditoria } from "@/hooks/use-api"
import type { AuditoriaEntry, AuditoriaFilterData } from "@/lib/types"
import { formatDate } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"

export function AuditoriaContent() {
  const [filters, setFilters] = useState<AuditoriaFilterData>({
    page: 1,
    pageSize: 20,
  })
  const [expandedRows, setExpandedRows] = useState<Set<string>>(new Set())
  const [autoRefresh, setAutoRefresh] = useState(false)
  const { toast } = useToast()

  const { data: auditoriaData, isLoading, refetch } = useAuditoria(filters)

  const entries: AuditoriaEntry[] = auditoriaData?.data || []
  const pagination = auditoriaData?.pagination

  useEffect(() => {
    if (!autoRefresh) return

    const interval = setInterval(() => {
      refetch()
    }, 30000) // Refresh every 30 seconds

    return () => clearInterval(interval)
  }, [autoRefresh, refetch])

  const toggleRowExpansion = (id: string) => {
    const newExpanded = new Set(expandedRows)
    if (newExpanded.has(id)) {
      newExpanded.delete(id)
    } else {
      newExpanded.add(id)
    }
    setExpandedRows(newExpanded)
  }

  const handleExport = async () => {
    try {
      const csvContent = [
        ["Fecha", "Hora", "Usuario", "Email", "Acción", "Tabla", "Registro ID", "IP", "Navegador"].join(","),
        ...entries.map((entry) =>
          [
            formatDate(entry.created_at),
            new Date(entry.created_at).toLocaleTimeString(),
            `"${entry.usuario.nombre}"`,
            entry.usuario.email,
            entry.accion,
            entry.tabla,
            entry.registro_id,
            entry.ip_address || "",
            `"${entry.user_agent?.split(" ")[0] || ""}"`,
          ].join(","),
        ),
      ].join("\n")

      const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" })
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement("a")
      a.href = url
      a.download = `auditoria_${new Date().toISOString().split("T")[0]}.csv`
      a.click()
      window.URL.revokeObjectURL(url)

      toast({
        title: "Exportación exitosa",
        description: "El registro de auditoría ha sido descargado como archivo CSV.",
      })
    } catch (error) {
      toast({
        title: "Error en exportación",
        description: "No se pudo exportar el registro de auditoría.",
        variant: "destructive",
      })
    }
  }

  const getActionColor = (accion: string) => {
    switch (accion.toLowerCase()) {
      case "create":
      case "crear":
        return "bg-green-50 text-green-700 border-green-200"
      case "update":
      case "actualizar":
        return "bg-blue-50 text-blue-700 border-blue-200"
      case "delete":
      case "eliminar":
        return "bg-red-50 text-red-700 border-red-200"
      case "login":
      case "logout":
        return "bg-purple-50 text-purple-700 border-purple-200"
      default:
        return "bg-gray-50 text-gray-700 border-gray-200"
    }
  }

  const getSuspiciousActivities = () => {
    const now = new Date()
    const oneHourAgo = new Date(now.getTime() - 60 * 60 * 1000)

    return entries.filter((entry) => {
      const entryDate = new Date(entry.created_at)
      return (
        entryDate > oneHourAgo &&
        (entry.accion.toLowerCase() === "delete" || (entry.ip_address && !entry.ip_address.startsWith("192.168.")))
      )
    })
  }

  const suspiciousActivities = getSuspiciousActivities()

  const activityStats = {
    total: entries.length,
    creates: entries.filter((e) => e.accion.toLowerCase() === "create").length,
    updates: entries.filter((e) => e.accion.toLowerCase() === "update").length,
    deletes: entries.filter((e) => e.accion.toLowerCase() === "delete").length,
    logins: entries.filter((e) => e.accion.toLowerCase() === "login").length,
  }

  const expandedRowRender = (entry: AuditoriaEntry) => (
    <div className="p-4 bg-white/5 rounded-lg border border-white/10 space-y-4">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {entry.datos_anteriores && (
          <div>
            <h4 className="font-medium text-sm mb-2 text-red-600">Datos Anteriores:</h4>
            <pre className="text-xs bg-red-50/10 p-3 rounded border border-red-200/20 overflow-auto max-h-40">
              {JSON.stringify(entry.datos_anteriores, null, 2)}
            </pre>
          </div>
        )}
        {entry.datos_nuevos && (
          <div>
            <h4 className="font-medium text-sm mb-2 text-green-600">Datos Nuevos:</h4>
            <pre className="text-xs bg-green-50/10 p-3 rounded border border-green-200/20 overflow-auto max-h-40">
              {JSON.stringify(entry.datos_nuevos, null, 2)}
            </pre>
          </div>
        )}
      </div>
      {entry.user_agent && (
        <div>
          <h4 className="font-medium text-sm mb-2">User Agent Completo:</h4>
          <p className="text-xs text-muted-foreground bg-white/5 p-2 rounded border border-white/10">
            {entry.user_agent}
          </p>
        </div>
      )}
    </div>
  )

  return (
    <div className="space-y-6">
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <div className="bg-white/5 rounded-lg p-4 border border-white/10">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-blue-500" />
            <span className="text-sm font-medium">Total</span>
          </div>
          <div className="text-2xl font-bold text-blue-600 mt-1">{activityStats.total}</div>
        </div>
        <div className="bg-green-50/10 border border-green-200/20 rounded-lg p-4">
          <div className="text-sm font-medium text-green-700">Creaciones</div>
          <div className="text-2xl font-bold text-green-600 mt-1">{activityStats.creates}</div>
        </div>
        <div className="bg-blue-50/10 border border-blue-200/20 rounded-lg p-4">
          <div className="text-sm font-medium text-blue-700">Actualizaciones</div>
          <div className="text-2xl font-bold text-blue-600 mt-1">{activityStats.updates}</div>
        </div>
        <div className="bg-red-50/10 border border-red-200/20 rounded-lg p-4">
          <div className="text-sm font-medium text-red-700">Eliminaciones</div>
          <div className="text-2xl font-bold text-red-600 mt-1">{activityStats.deletes}</div>
        </div>
        <div className="bg-purple-50/10 border border-purple-200/20 rounded-lg p-4">
          <div className="text-sm font-medium text-purple-700">Inicios de Sesión</div>
          <div className="text-2xl font-bold text-purple-600 mt-1">{activityStats.logins}</div>
        </div>
      </div>

      {suspiciousActivities.length > 0 && (
        <div className="bg-red-50/10 border border-red-200/20 rounded-lg p-4">
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="h-5 w-5 text-red-500" />
            <span className="font-medium text-red-700">Actividades Sospechosas Detectadas</span>
          </div>
          <p className="text-sm text-red-600">
            Se detectaron {suspiciousActivities.length} actividades sospechosas en la última hora.
          </p>
        </div>
      )}

      {/* Filtros */}
      <GlassCard className="p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Filter className="h-5 w-5 text-muted-foreground" />
              <h3 className="font-medium">Filtros de Búsqueda</h3>
            </div>
            <Button
              variant={autoRefresh ? "default" : "outline"}
              size="sm"
              onClick={() => setAutoRefresh(!autoRefresh)}
              className={autoRefresh ? "bg-emerald-600 hover:bg-emerald-700" : "bg-white/5 border-white/10"}
            >
              <Shield className={`h-4 w-4 mr-2 ${autoRefresh ? "animate-pulse" : ""}`} />
              Monitoreo en Tiempo Real
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="space-y-2">
              <Label>Rango de Fechas</Label>
              <DateRangePicker
                value={{ desde: filters.desde, hasta: filters.hasta }}
                onChange={(range) =>
                  setFilters((prev) => ({ ...prev, desde: range.desde, hasta: range.hasta, page: 1 }))
                }
                className="bg-white/5 border-white/10"
              />
            </div>

            <div className="space-y-2">
              <Label>Acción</Label>
              <Select
                value={filters.accion || "all"}
                onValueChange={(value) =>
                  setFilters((prev) => ({ ...prev, accion: value === "all" ? undefined : value, page: 1 }))
                }
              >
                <SelectTrigger className="bg-white/5 border-white/10">
                  <SelectValue placeholder="Todas las acciones" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">Todas las acciones</SelectItem>
                  <SelectItem value="CREATE">Crear</SelectItem>
                  <SelectItem value="UPDATE">Actualizar</SelectItem>
                  <SelectItem value="DELETE">Eliminar</SelectItem>
                  <SelectItem value="LOGIN">Iniciar sesión</SelectItem>
                  <SelectItem value="LOGOUT">Cerrar sesión</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Usuario ID</Label>
              <Input
                placeholder="ID del usuario"
                value={filters.usuarioId || ""}
                onChange={(e) => setFilters((prev) => ({ ...prev, usuarioId: e.target.value || undefined, page: 1 }))}
                className="bg-white/5 border-white/10"
              />
            </div>

            <div className="space-y-2">
              <Label>Búsqueda Libre</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
                <Input
                  placeholder="Buscar en registros..."
                  value={filters.q || ""}
                  onChange={(e) => setFilters((prev) => ({ ...prev, q: e.target.value || undefined, page: 1 }))}
                  className="pl-10 bg-white/5 border-white/10"
                />
              </div>
            </div>
          </div>

          <div className="flex gap-2">
            <Button onClick={() => refetch()} className="bg-emerald-600 hover:bg-emerald-700">
              <Search className="h-4 w-4 mr-2" />
              Buscar
            </Button>
            <Button
              variant="outline"
              onClick={handleExport}
              disabled={entries.length === 0}
              className="bg-white/5 border-white/10"
            >
              <Download className="h-4 w-4 mr-2" />
              Exportar
            </Button>
          </div>
        </div>
      </GlassCard>

      {/* Tabla con filas expandibles */}
      <GlassCard className="p-6">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="font-medium">Registro de Auditoría</h3>
            <div className="text-sm text-muted-foreground">
              {pagination?.total || 0} registro{(pagination?.total || 0) !== 1 ? "s" : ""} encontrado
              {(pagination?.total || 0) !== 1 ? "s" : ""}
            </div>
          </div>

          <div className="space-y-2">
            {isLoading ? (
              <div className="space-y-2">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-16 bg-white/5 rounded animate-pulse"></div>
                ))}
              </div>
            ) : (
              <>
                {/* Header */}
                <div className="grid grid-cols-12 gap-4 p-3 bg-white/5 rounded-lg font-medium text-sm">
                  <div className="col-span-1"></div>
                  <div className="col-span-2">Fecha y Hora</div>
                  <div className="col-span-2">Usuario</div>
                  <div className="col-span-2">Acción</div>
                  <div className="col-span-3">Entidad</div>
                  <div className="col-span-2">IP / Navegador</div>
                </div>

                {/* Rows */}
                {entries.map((entry) => (
                  <div key={entry.id} className="space-y-2">
                    <div className="grid grid-cols-12 gap-4 p-3 bg-white/5 rounded-lg hover:bg-white/10 transition-colors">
                      <div className="col-span-1">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => toggleRowExpansion(entry.id)}
                          className="h-8 w-8 p-0"
                        >
                          {expandedRows.has(entry.id) ? (
                            <ChevronDown className="h-4 w-4" />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </Button>
                      </div>
                      <div className="col-span-2 text-sm">
                        <div className="font-mono">{formatDate(entry.created_at)}</div>
                        <div className="text-muted-foreground text-xs">
                          {new Date(entry.created_at).toLocaleTimeString()}
                        </div>
                      </div>
                      <div className="col-span-2">
                        <div className="font-medium text-sm">{entry.usuario.nombre}</div>
                        <div className="text-xs text-muted-foreground">{entry.usuario.email}</div>
                      </div>
                      <div className="col-span-2">
                        <Badge variant="outline" className={getActionColor(entry.accion)}>
                          {entry.accion}
                        </Badge>
                      </div>
                      <div className="col-span-3">
                        <div className="font-medium text-sm">{entry.tabla}</div>
                        <div className="text-xs text-muted-foreground font-mono">ID: {entry.registro_id}</div>
                      </div>
                      <div className="col-span-2 text-sm">
                        {entry.ip_address && <div className="font-mono">{entry.ip_address}</div>}
                        {entry.user_agent && (
                          <div className="text-muted-foreground text-xs truncate" title={entry.user_agent}>
                            {entry.user_agent.split(" ")[0]}
                          </div>
                        )}
                      </div>
                    </div>

                    {expandedRows.has(entry.id) && expandedRowRender(entry)}
                  </div>
                ))}
              </>
            )}
          </div>

          {/* Paginación */}
          {pagination && pagination.total > pagination.pageSize && (
            <div className="flex justify-between items-center pt-4 border-t border-white/10">
              <div className="text-sm text-muted-foreground">
                Mostrando {(pagination.page - 1) * pagination.pageSize + 1} a{" "}
                {Math.min(pagination.page * pagination.pageSize, pagination.total)} de {pagination.total} registros
              </div>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setFilters((prev) => ({ ...prev, page: prev.page - 1 }))}
                  disabled={pagination.page === 1}
                  className="bg-white/5 border-white/10"
                >
                  Anterior
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setFilters((prev) => ({ ...prev, page: prev.page + 1 }))}
                  disabled={pagination.page * pagination.pageSize >= pagination.total}
                  className="bg-white/5 border-white/10"
                >
                  Siguiente
                </Button>
              </div>
            </div>
          )}
        </div>
      </GlassCard>

      {!isLoading && entries.length === 0 && (
        <div className="text-center py-8 text-muted-foreground">No se encontraron registros de auditoría</div>
      )}
    </div>
  )
}

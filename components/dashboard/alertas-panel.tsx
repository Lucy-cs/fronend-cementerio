"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { useAlertasVencimiento } from "@/hooks/use-api"
import { formatDate } from "@/lib/api"
import { AlertTriangle, Calendar, User, Building2, Clock } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import Link from "next/link"

export function AlertasPanel() {
  const { data: alertas, isLoading, error } = useAlertasVencimiento()

  if (isLoading) {
    return (
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Contratos por Vencer
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {Array.from({ length: 3 }).map((_, i) => (
            <div key={i} className="flex items-center justify-between p-3 rounded-lg border">
              <div className="space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-6 w-16" />
            </div>
          ))}
        </CardContent>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="glass-card">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <AlertTriangle className="h-5 w-5 text-amber-500" />
            Contratos por Vencer
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-destructive text-sm">Error al cargar alertas</p>
        </CardContent>
      </Card>
    )
  }

  const alertasUrgentes = alertas?.filter((alerta) => alerta.dias_restantes <= 7) || []
  const alertasProximas = alertas?.filter((alerta) => alerta.dias_restantes > 7 && alerta.dias_restantes <= 30) || []

  return (
    <Card className="glass-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-amber-500" />
          Contratos por Vencer
          {alertas && alertas.length > 0 && (
            <Badge variant="destructive" className="ml-2">
              {alertas.length}
            </Badge>
          )}
        </CardTitle>
        <Button variant="outline" size="sm" asChild>
          <Link href="/reportes?tab=vencimientos">Ver Todos</Link>
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {!alertas || alertas.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground">
            <Calendar className="h-12 w-12 mx-auto mb-4 opacity-50" />
            <p>No hay contratos próximos a vencer</p>
          </div>
        ) : (
          <>
            {alertasUrgentes.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-destructive flex items-center gap-2">
                  <AlertTriangle className="h-4 w-4" />
                  Urgente (≤7 días)
                </h4>
                {alertasUrgentes.slice(0, 3).map((alerta) => (
                  <div
                    key={alerta.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-destructive/20 bg-destructive/5"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm font-medium">
                        <Building2 className="h-4 w-4" />
                        Nicho {alerta.nicho.manzana}-{alerta.nicho.numero}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <User className="h-3 w-3" />
                        {alerta.propietario.nombre}
                      </div>
                      <div className="text-xs text-muted-foreground">Vence: {formatDate(alerta.fecha_fin)}</div>
                    </div>
                    <Badge variant="destructive">{alerta.dias_restantes} días</Badge>
                  </div>
                ))}
              </div>
            )}

            {alertasProximas.length > 0 && (
              <div className="space-y-2">
                <h4 className="text-sm font-semibold text-amber-600 flex items-center gap-2">
                  <Clock className="h-4 w-4" />
                  Próximos (8-30 días)
                </h4>
                {alertasProximas.slice(0, 2).map((alerta) => (
                  <div
                    key={alerta.id}
                    className="flex items-center justify-between p-3 rounded-lg border border-amber-200 bg-amber-50 dark:border-amber-800 dark:bg-amber-900/10"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 text-sm font-medium">
                        <Building2 className="h-4 w-4" />
                        Nicho {alerta.nicho.manzana}-{alerta.nicho.numero}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <User className="h-3 w-3" />
                        {alerta.propietario.nombre}
                      </div>
                      <div className="text-xs text-muted-foreground">Vence: {formatDate(alerta.fecha_fin)}</div>
                    </div>
                    <Badge
                      variant="secondary"
                      className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-200"
                    >
                      {alerta.dias_restantes} días
                    </Badge>
                  </div>
                ))}
              </div>
            )}
          </>
        )}
      </CardContent>
    </Card>
  )
}

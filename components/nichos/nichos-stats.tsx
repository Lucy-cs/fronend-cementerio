"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useNichos } from "@/hooks/use-api"
import { Building2, CheckCircle, Clock, AlertTriangle } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"

export function NichosStats() {
  // Get stats by fetching all nichos without filters
  const { data, isLoading } = useNichos({ page: 1, pageSize: 1000 })

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i} className="glass-card">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <Skeleton className="h-4 w-20" />
              <Skeleton className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16 mb-1" />
              <Skeleton className="h-3 w-24" />
            </CardContent>
          </Card>
        ))}
      </div>
    )
  }

  const nichos = data?.data || []
  const total = nichos.length
  const disponibles = nichos.filter((n) => n.estado === "Disponible").length
  const ocupados = nichos.filter((n) => n.estado === "Ocupado").length
  const reservados = nichos.filter((n) => n.estado === "Reservado").length
  const mantenimiento = nichos.filter((n) => n.estado === "Mantenimiento").length

  const statsData = [
    {
      title: "Total de Nichos",
      value: total,
      icon: Building2,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Disponibles",
      value: disponibles,
      icon: CheckCircle,
      color: "text-green-600",
      bgColor: "bg-green-100 dark:bg-green-900/20",
    },
    {
      title: "Ocupados",
      value: ocupados,
      icon: Clock,
      color: "text-blue-600",
      bgColor: "bg-blue-100 dark:bg-blue-900/20",
    },
    {
      title: "En Mantenimiento",
      value: mantenimiento,
      icon: AlertTriangle,
      color: "text-amber-600",
      bgColor: "bg-amber-100 dark:bg-amber-900/20",
    },
  ]

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statsData.map((stat, index) => (
        <Card key={index} className="glass-card hover:shadow-lg transition-shadow">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium text-muted-foreground">{stat.title}</CardTitle>
            <div className={`p-2 rounded-lg ${stat.bgColor}`}>
              <stat.icon className={`h-4 w-4 ${stat.color}`} />
            </div>
          </CardHeader>
          <CardContent>
            <div className={`text-2xl font-bold ${stat.color}`}>{stat.value}</div>
            <p className="text-xs text-muted-foreground mt-1">
              {total > 0 ? `${((stat.value / total) * 100).toFixed(1)}% del total` : "Sin datos"}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

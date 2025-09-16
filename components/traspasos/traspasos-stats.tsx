"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useTraspasos } from "@/hooks/use-api"
import { ArrowRightLeft, TrendingUp, Calendar, DollarSign } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { formatMoney } from "@/lib/api"

export function TraspasosStats() {
  // Get stats by fetching all traspasos without filters
  const { data, isLoading } = useTraspasos({ page: 1, pageSize: 1000 })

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

  const traspasos = data?.data || []
  const total = traspasos.length

  // Calculate stats
  const thisMonth = new Date()
  thisMonth.setDate(1)
  const traspasosThisMonth = traspasos.filter((t) => new Date(t.fecha_traspaso) >= thisMonth).length

  const thisYear = new Date()
  thisYear.setMonth(0, 1)
  const traspasosThisYear = traspasos.filter((t) => new Date(t.fecha_traspaso) >= thisYear).length

  const totalIngresos = traspasos.reduce((sum, t) => sum + t.recibo.monto, 0)

  const statsData = [
    {
      title: "Total Traspasos",
      value: total,
      icon: ArrowRightLeft,
      color: "text-primary",
      bgColor: "bg-primary/10",
    },
    {
      title: "Este Mes",
      value: traspasosThisMonth,
      icon: Calendar,
      color: "text-blue-600",
      bgColor: "bg-blue-100 dark:bg-blue-900/20",
    },
    {
      title: "Este Año",
      value: traspasosThisYear,
      icon: TrendingUp,
      color: "text-green-600",
      bgColor: "bg-green-100 dark:bg-green-900/20",
    },
    {
      title: "Ingresos Totales",
      value: formatMoney(totalIngresos),
      icon: DollarSign,
      color: "text-emerald-600",
      bgColor: "bg-emerald-100 dark:bg-emerald-900/20",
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
              {index < 3 && total > 0 ? `${((Number(stat.value) / total) * 100).toFixed(1)}% del total` : "Actualizado"}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  )
}

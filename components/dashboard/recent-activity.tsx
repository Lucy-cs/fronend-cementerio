"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { formatDateTime } from "@/lib/api"
import { Activity, ArrowRightLeft, Receipt, FileText, Building2 } from "lucide-react"
import Link from "next/link"

// Mock data for recent activity - in real app this would come from API
const recentActivities = [
  {
    id: "1",
    type: "arrendamiento",
    action: "Nuevo arrendamiento creado",
    details: "Nicho A-15 arrendado a María González",
    timestamp: new Date().toISOString(),
    icon: FileText,
    color: "text-blue-600",
  },
  {
    id: "2",
    type: "traspaso",
    action: "Traspaso ejecutado",
    details: "Nicho B-23: Juan Pérez → Ana López",
    timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
    icon: ArrowRightLeft,
    color: "text-purple-600",
  },
  {
    id: "3",
    type: "recibo",
    action: "Pago registrado",
    details: "Recibo PAY-0700-2024-0001 por Q700",
    timestamp: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
    icon: Receipt,
    color: "text-green-600",
  },
  {
    id: "4",
    type: "renovacion",
    action: "Arrendamiento renovado",
    details: "Nicho C-08 renovado por 7 años más",
    timestamp: new Date(Date.now() - 6 * 60 * 60 * 1000).toISOString(),
    icon: Building2,
    color: "text-emerald-600",
  },
]

export function RecentActivity() {
  return (
    <Card className="glass-card">
      <CardHeader className="flex flex-row items-center justify-between">
        <CardTitle className="flex items-center gap-2">
          <Activity className="h-5 w-5 text-primary" />
          Actividad Reciente
        </CardTitle>
        <Button variant="outline" size="sm" asChild>
          <Link href="/auditoria">Ver Auditoría</Link>
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {recentActivities.map((activity) => (
          <div
            key={activity.id}
            className="flex items-start gap-3 p-3 rounded-lg border bg-card/50 hover:bg-card/80 transition-colors"
          >
            <div className={`p-2 rounded-lg bg-muted/50`}>
              <activity.icon className={`h-4 w-4 ${activity.color}`} />
            </div>
            <div className="flex-1 space-y-1">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium">{activity.action}</p>
                <Badge variant="outline" className="text-xs">
                  {activity.type}
                </Badge>
              </div>
              <p className="text-xs text-muted-foreground">{activity.details}</p>
              <p className="text-xs text-muted-foreground">{formatDateTime(activity.timestamp)}</p>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

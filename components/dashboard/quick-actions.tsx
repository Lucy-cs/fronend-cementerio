"use client"

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Plus, Search, FileText, ArrowRightLeft, Receipt, BarChart3 } from "lucide-react"
import Link from "next/link"

const quickActions = [
  {
    title: "Nuevo Arrendamiento",
    description: "Crear un nuevo contrato de arrendamiento",
    href: "/arrendamientos?action=create",
    icon: Plus,
    color: "text-primary",
    bgColor: "bg-primary/10",
  },
  {
    title: "Buscar Nicho",
    description: "Buscar nichos disponibles",
    href: "/nichos",
    icon: Search,
    color: "text-blue-600",
    bgColor: "bg-blue-100 dark:bg-blue-900/20",
  },
  {
    title: "Registrar Pago",
    description: "Registrar un nuevo recibo de pago",
    href: "/recibos?action=create",
    icon: Receipt,
    color: "text-green-600",
    bgColor: "bg-green-100 dark:bg-green-900/20",
  },
  {
    title: "Ejecutar Traspaso",
    description: "Realizar traspaso de derechos",
    href: "/traspasos?action=create",
    icon: ArrowRightLeft,
    color: "text-purple-600",
    bgColor: "bg-purple-100 dark:bg-purple-900/20",
  },
  {
    title: "Ver Reportes",
    description: "Consultar reportes y estadísticas",
    href: "/reportes",
    icon: BarChart3,
    color: "text-amber-600",
    bgColor: "bg-amber-100 dark:bg-amber-900/20",
  },
  {
    title: "Contratos por Vencer",
    description: "Revisar contratos próximos a vencer",
    href: "/reportes?tab=vencimientos",
    icon: FileText,
    color: "text-red-600",
    bgColor: "bg-red-100 dark:bg-red-900/20",
  },
]

export function QuickActions() {
  return (
    <Card className="glass-card">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Plus className="h-5 w-5 text-primary" />
          Acciones Rápidas
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-3">
        {quickActions.map((action, index) => (
          <Button key={index} variant="ghost" className="w-full justify-start h-auto p-3 glass-button" asChild>
            <Link href={action.href}>
              <div className="flex items-center gap-3 w-full">
                <div className={`p-2 rounded-lg ${action.bgColor}`}>
                  <action.icon className={`h-4 w-4 ${action.color}`} />
                </div>
                <div className="text-left">
                  <div className="font-medium text-sm">{action.title}</div>
                  <div className="text-xs text-muted-foreground">{action.description}</div>
                </div>
              </div>
            </Link>
          </Button>
        ))}
      </CardContent>
    </Card>
  )
}

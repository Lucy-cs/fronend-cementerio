"use client"

import { Header } from "@/components/layout/header"
import { Sidebar } from "@/components/layout/sidebar"
import { DashboardStats } from "@/components/dashboard/dashboard-stats"
import { AlertasPanel } from "@/components/dashboard/alertas-panel"
import { RecentActivity } from "@/components/dashboard/recent-activity"
import { QuickActions } from "@/components/dashboard/quick-actions"
import { ProtectedRoute } from "@/components/auth/protected-route"

export default function HomePage() {
  return (
    <ProtectedRoute>
      <div className="min-h-screen">
        <Sidebar />
        <Header />
        <main className="lg:pl-64">
          <div className="p-4 pt-0 space-y-6">
            <div className="glass-card p-6">
              <div className="text-center space-y-2">
                <h1 className="text-3xl font-bold text-primary">Sistema de Gestión de Cementerio</h1>
                <p className="text-muted-foreground">
                  Plataforma integral para la administración de nichos, arrendamientos y traspasos
                </p>
              </div>
            </div>

            <DashboardStats />

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                <AlertasPanel />
                <RecentActivity />
              </div>
              <div>
                <QuickActions />
              </div>
            </div>
          </div>
        </main>
      </div>
    </ProtectedRoute>
  )
}

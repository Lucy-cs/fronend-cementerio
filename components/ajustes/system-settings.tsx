"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { GlassCard } from "@/components/ui/glass-card"
import { Settings, Database, Bell, Shield } from "lucide-react"
import { toast } from "@/hooks/use-toast"

export function SystemSettings() {
  const [settings, setSettings] = useState({
    apiTimeout: 30000,
    enableNotifications: true,
    autoRefresh: true,
    refreshInterval: 30,
    pageSize: 10,
    dateFormat: "DD/MM/YYYY",
    enableAuditLog: true,
    maxRetries: 3,
  })

  const handleSave = () => {
    // Guardar configuraciones en localStorage
    localStorage.setItem("system_settings", JSON.stringify(settings))
    toast({
      title: "Configuración guardada",
      description: "Los ajustes del sistema se han guardado correctamente",
    })
  }

  const handleReset = () => {
    const defaultSettings = {
      apiTimeout: 30000,
      enableNotifications: true,
      autoRefresh: true,
      refreshInterval: 30,
      pageSize: 10,
      dateFormat: "DD/MM/YYYY",
      enableAuditLog: true,
      maxRetries: 3,
    }
    setSettings(defaultSettings)
    localStorage.removeItem("system_settings")
    toast({
      title: "Configuración restablecida",
      description: "Se han restaurado los valores por defecto",
    })
  }

  return (
    <div className="space-y-6">
      {/* API Configuration */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Database className="h-5 w-5 text-emerald-500" />
          <h3 className="text-lg font-semibold">Configuración de API</h3>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-2">
            <Label htmlFor="apiTimeout">Timeout de API (ms)</Label>
            <Input
              id="apiTimeout"
              type="number"
              value={settings.apiTimeout}
              onChange={(e) => setSettings((prev) => ({ ...prev, apiTimeout: Number(e.target.value) }))}
              className="bg-white/5 border-white/10"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="maxRetries">Máximo de Reintentos</Label>
            <Input
              id="maxRetries"
              type="number"
              min="1"
              max="10"
              value={settings.maxRetries}
              onChange={(e) => setSettings((prev) => ({ ...prev, maxRetries: Number(e.target.value) }))}
              className="bg-white/5 border-white/10"
            />
          </div>
        </div>
      </GlassCard>

      {/* Interface Settings */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Settings className="h-5 w-5 text-emerald-500" />
          <h3 className="text-lg font-semibold">Configuración de Interfaz</h3>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Actualización Automática</Label>
              <p className="text-sm text-muted-foreground">Refrescar datos automáticamente</p>
            </div>
            <Switch
              checked={settings.autoRefresh}
              onCheckedChange={(checked) => setSettings((prev) => ({ ...prev, autoRefresh: checked }))}
            />
          </div>

          {settings.autoRefresh && (
            <div className="space-y-2">
              <Label htmlFor="refreshInterval">Intervalo de Actualización (segundos)</Label>
              <Input
                id="refreshInterval"
                type="number"
                min="10"
                max="300"
                value={settings.refreshInterval}
                onChange={(e) => setSettings((prev) => ({ ...prev, refreshInterval: Number(e.target.value) }))}
                className="bg-white/5 border-white/10"
              />
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Elementos por Página</Label>
              <Select
                value={settings.pageSize.toString()}
                onValueChange={(value) => setSettings((prev) => ({ ...prev, pageSize: Number(value) }))}
              >
                <SelectTrigger className="bg-white/5 border-white/10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="5">5</SelectItem>
                  <SelectItem value="10">10</SelectItem>
                  <SelectItem value="20">20</SelectItem>
                  <SelectItem value="50">50</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Formato de Fecha</Label>
              <Select
                value={settings.dateFormat}
                onValueChange={(value) => setSettings((prev) => ({ ...prev, dateFormat: value }))}
              >
                <SelectTrigger className="bg-white/5 border-white/10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DD/MM/YYYY">DD/MM/YYYY</SelectItem>
                  <SelectItem value="MM/DD/YYYY">MM/DD/YYYY</SelectItem>
                  <SelectItem value="YYYY-MM-DD">YYYY-MM-DD</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Notifications */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Bell className="h-5 w-5 text-emerald-500" />
          <h3 className="text-lg font-semibold">Notificaciones</h3>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Habilitar Notificaciones</Label>
              <p className="text-sm text-muted-foreground">Mostrar notificaciones del sistema</p>
            </div>
            <Switch
              checked={settings.enableNotifications}
              onCheckedChange={(checked) => setSettings((prev) => ({ ...prev, enableNotifications: checked }))}
            />
          </div>
        </div>
      </GlassCard>

      {/* Security */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Shield className="h-5 w-5 text-emerald-500" />
          <h3 className="text-lg font-semibold">Seguridad</h3>
        </div>

        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <Label>Registro de Auditoría</Label>
              <p className="text-sm text-muted-foreground">Habilitar logging de acciones</p>
            </div>
            <Switch
              checked={settings.enableAuditLog}
              onCheckedChange={(checked) => setSettings((prev) => ({ ...prev, enableAuditLog: checked }))}
            />
          </div>
        </div>
      </GlassCard>

      {/* Actions */}
      <div className="flex gap-3">
        <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700">
          Guardar Configuración
        </Button>
        <Button variant="outline" onClick={handleReset} className="bg-white/5 border-white/10">
          Restablecer Valores por Defecto
        </Button>
      </div>
    </div>
  )
}

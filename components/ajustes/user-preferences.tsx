"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { GlassCard } from "@/components/ui/glass-card"
import { User, Palette, Monitor } from "lucide-react"
import { toast } from "@/hooks/use-toast"

export function UserPreferences() {
  const [preferences, setPreferences] = useState({
    theme: "system",
    language: "es",
    compactMode: false,
    showWelcome: true,
    enableAnimations: true,
    highContrast: false,
  })

  const handleSave = () => {
    localStorage.setItem("user_preferences", JSON.stringify(preferences))
    toast({
      title: "Preferencias guardadas",
      description: "Tus preferencias se han guardado correctamente",
    })
  }

  const handleReset = () => {
    const defaultPreferences = {
      theme: "system",
      language: "es",
      compactMode: false,
      showWelcome: true,
      enableAnimations: true,
      highContrast: false,
    }
    setPreferences(defaultPreferences)
    localStorage.removeItem("user_preferences")
    toast({
      title: "Preferencias restablecidas",
      description: "Se han restaurado las preferencias por defecto",
    })
  }

  return (
    <div className="space-y-6">
      {/* Appearance */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Palette className="h-5 w-5 text-emerald-500" />
          <h3 className="text-lg font-semibold">Apariencia</h3>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Tema</Label>
            <Select
              value={preferences.theme}
              onValueChange={(value) => setPreferences((prev) => ({ ...prev, theme: value }))}
            >
              <SelectTrigger className="bg-white/5 border-white/10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="light">Claro</SelectItem>
                <SelectItem value="dark">Oscuro</SelectItem>
                <SelectItem value="system">Sistema</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Modo Compacto</Label>
              <p className="text-sm text-muted-foreground">Interfaz más densa</p>
            </div>
            <Switch
              checked={preferences.compactMode}
              onCheckedChange={(checked) => setPreferences((prev) => ({ ...prev, compactMode: checked }))}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Alto Contraste</Label>
              <p className="text-sm text-muted-foreground">Mejorar legibilidad</p>
            </div>
            <Switch
              checked={preferences.highContrast}
              onCheckedChange={(checked) => setPreferences((prev) => ({ ...prev, highContrast: checked }))}
            />
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Animaciones</Label>
              <p className="text-sm text-muted-foreground">Habilitar transiciones</p>
            </div>
            <Switch
              checked={preferences.enableAnimations}
              onCheckedChange={(checked) => setPreferences((prev) => ({ ...prev, enableAnimations: checked }))}
            />
          </div>
        </div>
      </GlassCard>

      {/* Interface */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <Monitor className="h-5 w-5 text-emerald-500" />
          <h3 className="text-lg font-semibold">Interfaz</h3>
        </div>

        <div className="space-y-4">
          <div className="space-y-2">
            <Label>Idioma</Label>
            <Select
              value={preferences.language}
              onValueChange={(value) => setPreferences((prev) => ({ ...prev, language: value }))}
            >
              <SelectTrigger className="bg-white/5 border-white/10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="es">Español</SelectItem>
                <SelectItem value="en">English</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="flex items-center justify-between">
            <div>
              <Label>Mostrar Bienvenida</Label>
              <p className="text-sm text-muted-foreground">Pantalla de bienvenida al iniciar</p>
            </div>
            <Switch
              checked={preferences.showWelcome}
              onCheckedChange={(checked) => setPreferences((prev) => ({ ...prev, showWelcome: checked }))}
            />
          </div>
        </div>
      </GlassCard>

      {/* User Info */}
      <GlassCard className="p-6">
        <div className="flex items-center gap-2 mb-4">
          <User className="h-5 w-5 text-emerald-500" />
          <h3 className="text-lg font-semibold">Información del Usuario</h3>
        </div>

        <div className="space-y-3 text-sm">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Sesión iniciada:</span>
            <span>{new Date().toLocaleString()}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Navegador:</span>
            <span>{navigator.userAgent.split(" ")[0]}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Resolución:</span>
            <span>
              {screen.width}x{screen.height}
            </span>
          </div>
        </div>
      </GlassCard>

      {/* Actions */}
      <div className="flex gap-3">
        <Button onClick={handleSave} className="bg-emerald-600 hover:bg-emerald-700">
          Guardar Preferencias
        </Button>
        <Button variant="outline" onClick={handleReset} className="bg-white/5 border-white/10">
          Restablecer por Defecto
        </Button>
      </div>
    </div>
  )
}

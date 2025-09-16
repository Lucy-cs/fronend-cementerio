"use client"

import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { GlassCard } from "@/components/ui/glass-card"
import { TokenPanel } from "./token-panel"
import { SystemSettings } from "./system-settings"
import { UserPreferences } from "./user-preferences"

export function AjustesContent() {
  return (
    <GlassCard className="p-6">
      <Tabs defaultValue="token" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3 bg-white/5 border-white/10">
          <TabsTrigger value="token" className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
            Token de Acceso
          </TabsTrigger>
          <TabsTrigger value="system" className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white">
            Sistema
          </TabsTrigger>
          <TabsTrigger
            value="preferences"
            className="data-[state=active]:bg-emerald-600 data-[state=active]:text-white"
          >
            Preferencias
          </TabsTrigger>
        </TabsList>

        <TabsContent value="token" className="space-y-4">
          <TokenPanel />
        </TabsContent>

        <TabsContent value="system" className="space-y-4">
          <SystemSettings />
        </TabsContent>

        <TabsContent value="preferences" className="space-y-4">
          <UserPreferences />
        </TabsContent>
      </Tabs>
    </GlassCard>
  )
}

"use client"

import { Sheet, SheetContent, SheetHeader, SheetTitle } from "@/components/ui/sheet"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Download, Printer } from "lucide-react"
import type { Recibo } from "@/lib/types"
import { formatCurrency, formatDate } from "@/lib/utils"

interface ReciboDetailDrawerProps {
  recibo: Recibo | null
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function ReciboDetailDrawer({ recibo, open, onOpenChange }: ReciboDetailDrawerProps) {
  if (!recibo) return null

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent className="w-[400px] sm:w-[540px] bg-white/10 backdrop-blur-xl border-white/20">
        <SheetHeader>
          <SheetTitle className="text-xl font-semibold">Recibo {recibo.numero_recibo}</SheetTitle>
        </SheetHeader>

        <div className="mt-6 space-y-6">
          {/* Información del Recibo */}
          <div className="space-y-4">
            <h3 className="text-lg font-medium">Información del Recibo</h3>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground">Número</p>
                <p className="font-mono font-medium">{recibo.numero_recibo}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Fecha de Pago</p>
                <p className="font-medium">{formatDate(recibo.fecha_pago)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Monto</p>
                <p className="text-lg font-semibold text-emerald-600">{formatCurrency(recibo.monto)}</p>
              </div>
              <div>
                <p className="text-sm text-muted-foreground">Concepto</p>
                <Badge variant="outline" className="bg-emerald-50 text-emerald-700 border-emerald-200">
                  {recibo.concepto || "Pago de arrendamiento"}
                </Badge>
              </div>
            </div>
          </div>

          {/* Información del Nicho */}
          {recibo.nicho && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Nicho</h3>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-muted-foreground">Manzana</p>
                  <p className="font-medium">{recibo.nicho.manzana?.nombre}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Número</p>
                  <p className="font-medium">#{recibo.nicho.numero}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">Estado</p>
                  <Badge variant="outline">{recibo.nicho.estado}</Badge>
                </div>
              </div>
            </div>
          )}

          {/* Información del Propietario */}
          {recibo.propietario && (
            <div className="space-y-4">
              <h3 className="text-lg font-medium">Propietario</h3>
              <div className="space-y-2">
                <div>
                  <p className="text-sm text-muted-foreground">Nombre</p>
                  <p className="font-medium">{recibo.propietario.nombre}</p>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground">DPI</p>
                  <p className="font-mono">{recibo.propietario.dpi}</p>
                </div>
                {recibo.propietario.telefono && (
                  <div>
                    <p className="text-sm text-muted-foreground">Teléfono</p>
                    <p className="font-mono">{recibo.propietario.telefono}</p>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Observaciones */}
          {recibo.observaciones && (
            <div className="space-y-2">
              <h3 className="text-lg font-medium">Observaciones</h3>
              <p className="text-sm text-muted-foreground bg-white/5 p-3 rounded-lg">{recibo.observaciones}</p>
            </div>
          )}

          {/* Acciones */}
          <div className="flex gap-3 pt-4 border-t border-white/10">
            <Button variant="outline" className="flex-1 bg-white/5 border-white/10">
              <Download className="h-4 w-4 mr-2" />
              Descargar PDF
            </Button>
            <Button variant="outline" className="flex-1 bg-white/5 border-white/10">
              <Printer className="h-4 w-4 mr-2" />
              Imprimir
            </Button>
          </div>
        </div>
      </SheetContent>
    </Sheet>
  )
}

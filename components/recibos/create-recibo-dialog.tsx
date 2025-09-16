"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { RemoteSelect } from "@/components/ui/remote-select"
import { MoneyInput } from "@/components/ui/money-input"
import { useCreateRecibo } from "@/hooks/use-api"
import { reciboSchema, type ReciboFormData } from "@/lib/validators"

interface CreateReciboDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function CreateReciboDialog({ open, onOpenChange, onSuccess }: CreateReciboDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)
  const createMutation = useCreateRecibo()

  const form = useForm<ReciboFormData>({
    resolver: zodResolver(reciboSchema),
    defaultValues: {
      numero_recibo: "",
      nicho_id: "",
      propietario_id: "",
      monto: 0,
      fecha_pago: new Date().toISOString().split("T")[0],
      concepto: "Pago de arrendamiento",
      observaciones: "",
    },
  })

  const onSubmit = async (data: ReciboFormData) => {
    setIsSubmitting(true)
    try {
      await createMutation.mutateAsync(data)
      form.reset()
      onSuccess()
    } catch (error) {
      // Error is handled in the mutation
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] bg-white/10 backdrop-blur-xl border-white/20">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Registrar Nuevo Recibo</DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="numero_recibo">Número de Recibo *</Label>
              <Input
                id="numero_recibo"
                {...form.register("numero_recibo")}
                className="bg-white/5 border-white/10"
                placeholder="Ej: REC-001"
              />
              {form.formState.errors.numero_recibo && (
                <p className="text-sm text-red-400">{form.formState.errors.numero_recibo.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="fecha_pago">Fecha de Pago *</Label>
              <Input
                id="fecha_pago"
                type="date"
                {...form.register("fecha_pago")}
                className="bg-white/5 border-white/10"
              />
              {form.formState.errors.fecha_pago && (
                <p className="text-sm text-red-400">{form.formState.errors.fecha_pago.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label>Nicho</Label>
            <RemoteSelect
              endpoint="/nichos"
              searchParam="q"
              placeholder="Buscar nicho..."
              value={form.watch("nicho_id") || ""}
              onValueChange={(value) => form.setValue("nicho_id", value)}
              displayField={(item) => `Mz. ${item.manzana?.nombre || "N/A"} - #${item.numero}`}
              className="bg-white/5 border-white/10"
            />
            {form.formState.errors.nicho_id && (
              <p className="text-sm text-red-400">{form.formState.errors.nicho_id.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label>Propietario</Label>
            <RemoteSelect
              endpoint="/propietarios"
              searchParam="q"
              placeholder="Buscar propietario..."
              value={form.watch("propietario_id") || ""}
              onValueChange={(value) => form.setValue("propietario_id", value)}
              displayField={(item) => `${item.nombre} (${item.dpi})`}
              className="bg-white/5 border-white/10"
            />
            {form.formState.errors.propietario_id && (
              <p className="text-sm text-red-400">{form.formState.errors.propietario_id.message}</p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="monto">Monto *</Label>
              <MoneyInput
                value={form.watch("monto")}
                onChange={(value) => form.setValue("monto", value)}
                className="bg-white/5 border-white/10"
                placeholder="0.00"
              />
              {form.formState.errors.monto && (
                <p className="text-sm text-red-400">{form.formState.errors.monto.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="concepto">Concepto</Label>
              <Input
                id="concepto"
                {...form.register("concepto")}
                className="bg-white/5 border-white/10"
                placeholder="Pago de arrendamiento"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="observaciones">Observaciones</Label>
            <Textarea
              id="observaciones"
              {...form.register("observaciones")}
              className="bg-white/5 border-white/10"
              placeholder="Observaciones adicionales..."
              rows={3}
            />
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              className="bg-white/5 border-white/10"
            >
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={isSubmitting || createMutation.isPending}
              className="bg-emerald-600 hover:bg-emerald-700"
            >
              {isSubmitting || createMutation.isPending ? "Registrando..." : "Registrar Recibo"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

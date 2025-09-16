"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useMutation } from "@tanstack/react-query"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { MoneyInput } from "@/components/ui/money-input"
import { toast } from "@/hooks/use-toast"
import { api } from "@/lib/api"
import type { Tarifa } from "@/lib/types"

const editTarifaSchema = z.object({
  concepto: z.enum(["ARRIENDO_7A", "COMPRA", "LICENCIA"]),
  alcance: z.string().min(1, "Alcance requerido"),
  monto: z.number().min(0.01, "Monto debe ser mayor a 0"),
  vigencia_desde: z.string().min(1, "Fecha de vigencia requerida"),
  vigencia_hasta: z.string().optional(),
})

type EditTarifaForm = z.infer<typeof editTarifaSchema>

interface EditTarifaDialogProps {
  tarifa: Tarifa | null
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function EditTarifaDialog({ tarifa, open, onOpenChange, onSuccess }: EditTarifaDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<EditTarifaForm>({
    resolver: zodResolver(editTarifaSchema),
  })

  useEffect(() => {
    if (tarifa && open) {
      form.reset({
        concepto: tarifa.concepto,
        alcance: tarifa.alcance,
        monto: tarifa.monto,
        vigencia_desde: tarifa.vigencia_desde.split("T")[0],
        vigencia_hasta: tarifa.vigencia_hasta?.split("T")[0] || "",
      })
    }
  }, [tarifa, open, form])

  const editMutation = useMutation({
    mutationFn: (data: EditTarifaForm) => api.put(`/catalogs/tarifas/${tarifa?.id}`, data),
    onSuccess: () => {
      toast({
        title: "Tarifa actualizada",
        description: "Los cambios se han guardado correctamente.",
      })
      onSuccess()
    },
    onError: (error: any) => {
      if (error.response?.status === 409) {
        toast({
          title: "Conflicto de tarifas",
          description: "Ya existe otra tarifa abierta para este concepto y alcance.",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Error",
          description: error.response?.data?.message || "Error al actualizar la tarifa",
          variant: "destructive",
        })
      }
    },
    onSettled: () => {
      setIsSubmitting(false)
    },
  })

  const onSubmit = (data: EditTarifaForm) => {
    setIsSubmitting(true)
    // Remove empty vigencia_hasta
    const submitData = {
      ...data,
      vigencia_hasta: data.vigencia_hasta || undefined,
    }
    editMutation.mutate(submitData)
  }

  const conceptoOptions = [
    { value: "ARRIENDO_7A", label: "Arriendo 7 años" },
    { value: "COMPRA", label: "Compra de nicho" },
    { value: "LICENCIA", label: "Licencia" },
  ]

  if (!tarifa) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] bg-white/10 backdrop-blur-xl border-white/20">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Editar Tarifa</DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Concepto *</Label>
              <Select value={form.watch("concepto")} onValueChange={(value: any) => form.setValue("concepto", value)}>
                <SelectTrigger className="bg-white/5 border-white/10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {conceptoOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="alcance">Alcance *</Label>
              <Input id="alcance" {...form.register("alcance")} className="bg-white/5 border-white/10" />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="monto">Monto *</Label>
            <MoneyInput
              value={form.watch("monto")}
              onChange={(value) => form.setValue("monto", value)}
              className="bg-white/5 border-white/10"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="vigencia_desde">Vigencia Desde *</Label>
              <Input
                id="vigencia_desde"
                type="date"
                {...form.register("vigencia_desde")}
                className="bg-white/5 border-white/10"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="vigencia_hasta">Vigencia Hasta</Label>
              <Input
                id="vigencia_hasta"
                type="date"
                {...form.register("vigencia_hasta")}
                className="bg-white/5 border-white/10"
                placeholder="Dejar vacío para vigencia abierta"
              />
            </div>
          </div>

          <div className="bg-amber-50/10 border border-amber-200/20 rounded-lg p-4">
            <div className="text-sm text-amber-700">
              <p className="font-medium">Advertencia:</p>
              <p className="mt-1">
                Si esta tarifa queda activa y abierta, se cerrarán automáticamente otras tarifas del mismo concepto y
                alcance.
              </p>
            </div>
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
            <Button type="submit" disabled={isSubmitting} className="bg-emerald-600 hover:bg-emerald-700">
              {isSubmitting ? "Guardando..." : "Guardar Cambios"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

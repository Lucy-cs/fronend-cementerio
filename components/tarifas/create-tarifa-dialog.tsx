"use client"

import { useState } from "react"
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

const createTarifaSchema = z.object({
  concepto: z.enum(["ARRIENDO_7A", "COMPRA", "LICENCIA"], {
    required_error: "Concepto requerido",
  }),
  alcance: z.string().min(1, "Alcance requerido"),
  monto: z.number().min(0.01, "Monto debe ser mayor a 0"),
  vigencia_desde: z.string().min(1, "Fecha de vigencia requerida"),
})

type CreateTarifaForm = z.infer<typeof createTarifaSchema>

interface CreateTarifaDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onSuccess: () => void
}

export function CreateTarifaDialog({ open, onOpenChange, onSuccess }: CreateTarifaDialogProps) {
  const [isSubmitting, setIsSubmitting] = useState(false)

  const form = useForm<CreateTarifaForm>({
    resolver: zodResolver(createTarifaSchema),
    defaultValues: {
      concepto: "ARRIENDO_7A",
      alcance: "GLOBAL",
      monto: 0,
      vigencia_desde: new Date().toISOString().split("T")[0],
    },
  })

  const createMutation = useMutation({
    mutationFn: (data: CreateTarifaForm) => api.post("/catalogs/tarifas", data),
    onSuccess: () => {
      toast({
        title: "Tarifa creada",
        description: "La nueva tarifa se ha registrado correctamente.",
      })
      form.reset()
      onSuccess()
    },
    onError: (error: any) => {
      if (error.response?.status === 409) {
        toast({
          title: "Conflicto de tarifas",
          description:
            "Ya existe una tarifa activa para este concepto y alcance. La tarifa anterior se cerrará automáticamente.",
          variant: "destructive",
        })
      } else {
        toast({
          title: "Error",
          description: error.response?.data?.message || "Error al crear la tarifa",
          variant: "destructive",
        })
      }
    },
    onSettled: () => {
      setIsSubmitting(false)
    },
  })

  const onSubmit = (data: CreateTarifaForm) => {
    setIsSubmitting(true)
    createMutation.mutate(data)
  }

  const conceptoOptions = [
    { value: "ARRIENDO_7A", label: "Arriendo 7 años" },
    { value: "COMPRA", label: "Compra de nicho" },
    { value: "LICENCIA", label: "Licencia" },
  ]

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px] bg-white/10 backdrop-blur-xl border-white/20">
        <DialogHeader>
          <DialogTitle className="text-xl font-semibold">Crear Nueva Tarifa</DialogTitle>
        </DialogHeader>

        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Concepto *</Label>
              <Select value={form.watch("concepto")} onValueChange={(value: any) => form.setValue("concepto", value)}>
                <SelectTrigger className="bg-white/5 border-white/10">
                  <SelectValue placeholder="Seleccionar concepto" />
                </SelectTrigger>
                <SelectContent>
                  {conceptoOptions.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {form.formState.errors.concepto && (
                <p className="text-sm text-red-400">{form.formState.errors.concepto.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="alcance">Alcance *</Label>
              <Input
                id="alcance"
                {...form.register("alcance")}
                className="bg-white/5 border-white/10"
                placeholder="GLOBAL"
              />
              {form.formState.errors.alcance && (
                <p className="text-sm text-red-400">{form.formState.errors.alcance.message}</p>
              )}
            </div>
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
              <Label htmlFor="vigencia_desde">Vigencia Desde *</Label>
              <Input
                id="vigencia_desde"
                type="date"
                {...form.register("vigencia_desde")}
                className="bg-white/5 border-white/10"
              />
              {form.formState.errors.vigencia_desde && (
                <p className="text-sm text-red-400">{form.formState.errors.vigencia_desde.message}</p>
              )}
            </div>
          </div>

          <div className="bg-blue-50/10 border border-blue-200/20 rounded-lg p-4">
            <div className="text-sm text-blue-700">
              <p className="font-medium">Nota:</p>
              <p className="mt-1">
                Esta tarifa se creará como activa con vigencia abierta. Si existe otra tarifa activa para el mismo
                concepto y alcance, se cerrará automáticamente.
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
              {isSubmitting ? "Creando..." : "Crear Tarifa"}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}

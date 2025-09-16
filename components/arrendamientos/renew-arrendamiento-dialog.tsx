"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { useArrendamiento, useRenewArrendamiento } from "@/hooks/use-api"
import { arrendamientoRenewalSchema, type ArrendamientoRenewalData } from "@/lib/validators"
import { generateReceiptNumber, formatDate } from "@/lib/api"
import { RotateCcw, Receipt } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"

interface RenewArrendamientoDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  arrendamientoId?: string
}

export function RenewArrendamientoDialog({ open, onOpenChange, arrendamientoId }: RenewArrendamientoDialogProps) {
  const { data: arrendamiento, isLoading } = useArrendamiento(arrendamientoId || "")
  const renewArrendamiento = useRenewArrendamiento()

  const form = useForm<ArrendamientoRenewalData>({
    resolver: zodResolver(arrendamientoRenewalSchema),
    defaultValues: {
      recibo: {
        numero_recibo: "",
        monto: 700,
        fecha_pago: new Date().toISOString().split("T")[0],
      },
      observaciones: "",
    },
  })

  const handleGenerateReceiptNumber = () => {
    const numero = generateReceiptNumber("REN")
    form.setValue("recibo.numero_recibo", numero)
  }

  const onSubmit = (data: ArrendamientoRenewalData) => {
    if (!arrendamientoId) return

    renewArrendamiento.mutate(
      { id: arrendamientoId, data },
      {
        onSuccess: () => {
          form.reset()
          onOpenChange(false)
        },
      },
    )
  }

  // Calculate new end date (7 years from current end date)
  const nuevaFechaFin = arrendamiento?.fecha_fin
    ? new Date(new Date(arrendamiento.fecha_fin).setFullYear(new Date(arrendamiento.fecha_fin).getFullYear() + 7))
        .toISOString()
        .split("T")[0]
    : ""

  if (!open) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <RotateCcw className="h-5 w-5 text-primary" />
            Renovar Arrendamiento
          </DialogTitle>
          <DialogDescription>Renovar el contrato por 7 años adicionales</DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : arrendamiento ? (
          <div className="space-y-4">
            <div className="p-4 rounded-lg border glass bg-muted/20">
              <h4 className="font-semibold mb-2">Información del Contrato</h4>
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-muted-foreground">Nicho:</span>
                  <div className="font-medium">
                    {arrendamiento.nicho.manzana}-{arrendamiento.nicho.numero}
                  </div>
                </div>
                <div>
                  <span className="text-muted-foreground">Propietario:</span>
                  <div className="font-medium">{arrendamiento.propietario.nombre}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Fecha Fin Actual:</span>
                  <div className="font-medium">{formatDate(arrendamiento.fecha_fin)}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Nueva Fecha Fin:</span>
                  <div className="font-medium text-primary">{formatDate(nuevaFechaFin)}</div>
                </div>
              </div>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <div className="space-y-4 p-4 rounded-lg border glass">
                  <h4 className="font-semibold flex items-center gap-2">
                    <Receipt className="h-4 w-4" />
                    Recibo de Renovación
                  </h4>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="recibo.numero_recibo"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Número de Recibo</FormLabel>
                          <div className="flex gap-2">
                            <FormControl>
                              <Input placeholder="REN-2024-0001" className="glass bg-input/50" {...field} />
                            </FormControl>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={handleGenerateReceiptNumber}
                              className="glass-button bg-transparent"
                            >
                              Generar
                            </Button>
                          </div>
                          <FormMessage />
                        </FormItem>
                      )}
                    />

                    <FormField
                      control={form.control}
                      name="recibo.fecha_pago"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Fecha de Pago</FormLabel>
                          <FormControl>
                            <Input type="date" className="glass bg-input/50" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>

                  <FormField
                    control={form.control}
                    name="recibo.monto"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Monto de Renovación</FormLabel>
                        <FormControl>
                          <Input
                            type="number"
                            min="1"
                            step="0.01"
                            placeholder="700.00"
                            className="glass bg-input/50"
                            {...field}
                            onChange={(e) => field.onChange(Number.parseFloat(e.target.value) || 0)}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <FormField
                  control={form.control}
                  name="observaciones"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Observaciones (Opcional)</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Comentarios adicionales sobre la renovación..."
                          className="glass bg-input/50"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-3">
                  <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="glass-button">
                    Cancelar
                  </Button>
                  <Button type="submit" disabled={renewArrendamiento.isPending}>
                    {renewArrendamiento.isPending ? "Renovando..." : "Renovar Contrato"}
                  </Button>
                </div>
              </form>
            </Form>
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground">
            No se pudo cargar la información del arrendamiento
          </div>
        )}
      </DialogContent>
    </Dialog>
  )
}

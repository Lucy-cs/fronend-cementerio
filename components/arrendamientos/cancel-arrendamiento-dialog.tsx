"use client"

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import { useArrendamiento, useCancelArrendamiento } from "@/hooks/use-api"
import { arrendamientoCancellationSchema, type ArrendamientoCancellationData } from "@/lib/validators"
import { formatDate } from "@/lib/api"
import { XCircle, AlertTriangle } from "lucide-react"
import { Skeleton } from "@/components/ui/skeleton"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface CancelArrendamientoDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  arrendamientoId?: string
}

export function CancelArrendamientoDialog({ open, onOpenChange, arrendamientoId }: CancelArrendamientoDialogProps) {
  const { data: arrendamiento, isLoading } = useArrendamiento(arrendamientoId || "")
  const cancelArrendamiento = useCancelArrendamiento()

  const form = useForm<ArrendamientoCancellationData>({
    resolver: zodResolver(arrendamientoCancellationSchema),
    defaultValues: {
      motivo: "",
      liberarNicho: false,
    },
  })

  const onSubmit = (data: ArrendamientoCancellationData) => {
    if (!arrendamientoId) return

    cancelArrendamiento.mutate(
      { id: arrendamientoId, data },
      {
        onSuccess: () => {
          form.reset()
          onOpenChange(false)
        },
      },
    )
  }

  if (!open) return null

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card max-w-lg">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-destructive">
            <XCircle className="h-5 w-5" />
            Cancelar Arrendamiento
          </DialogTitle>
          <DialogDescription>Esta acción cancelará permanentemente el contrato de arrendamiento</DialogDescription>
        </DialogHeader>

        {isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-20 w-full" />
          </div>
        ) : arrendamiento ? (
          <div className="space-y-4">
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>
                <strong>Advertencia:</strong> Esta acción no se puede deshacer. El contrato será marcado como cancelado
                permanentemente.
              </AlertDescription>
            </Alert>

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
                  <span className="text-muted-foreground">Fecha Inicio:</span>
                  <div className="font-medium">{formatDate(arrendamiento.fecha_inicio)}</div>
                </div>
                <div>
                  <span className="text-muted-foreground">Fecha Fin:</span>
                  <div className="font-medium">{formatDate(arrendamiento.fecha_fin)}</div>
                </div>
                {arrendamiento.nombre_difunto && (
                  <div className="col-span-2">
                    <span className="text-muted-foreground">Difunto:</span>
                    <div className="font-medium">{arrendamiento.nombre_difunto}</div>
                  </div>
                )}
              </div>
            </div>

            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                <FormField
                  control={form.control}
                  name="motivo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Motivo de Cancelación *</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Especifica el motivo de la cancelación del contrato..."
                          className="glass bg-input/50"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="liberarNicho"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4 glass">
                      <div className="space-y-0.5">
                        <FormLabel className="text-base">Liberar Nicho</FormLabel>
                        <div className="text-sm text-muted-foreground">
                          Marcar el nicho como disponible para nuevos arrendamientos
                        </div>
                      </div>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <div className="flex justify-end gap-3">
                  <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="glass-button">
                    Cancelar
                  </Button>
                  <Button type="submit" variant="destructive" disabled={cancelArrendamiento.isPending}>
                    {cancelArrendamiento.isPending ? "Cancelando..." : "Cancelar Contrato"}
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

"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useCreateTraspaso } from "@/hooks/use-api"
import { traspasoSchema, type TraspasoFormData } from "@/lib/validators"
import { generateReceiptNumber } from "@/lib/api"
import { ArrowRightLeft, Receipt, User, Building2, ArrowRight, AlertCircle } from "lucide-react"
import { Alert, AlertDescription } from "@/components/ui/alert"

interface CreateTraspasoDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

// Mock data - in real app this would come from API
const mockPropietarios = [
  { id: "1", nombre: "María González", dpi: "1234567890101" },
  { id: "2", nombre: "Juan Pérez", dpi: "1234567890102" },
  { id: "3", nombre: "Ana López", dpi: "1234567890103" },
  { id: "4", nombre: "Carlos Rodríguez", dpi: "1234567890104" },
]

const mockNichosOcupados = [
  {
    id: "1",
    manzana: "A",
    numero: "15",
    estado: "Ocupado",
    propietario_actual: { id: "1", nombre: "María González", dpi: "1234567890101" },
  },
  {
    id: "2",
    manzana: "B",
    numero: "23",
    estado: "Ocupado",
    propietario_actual: { id: "2", nombre: "Juan Pérez", dpi: "1234567890102" },
  },
]

export function CreateTraspasoDialog({ open, onOpenChange }: CreateTraspasoDialogProps) {
  const [selectedNicho, setSelectedNicho] = useState<any>(null)
  const [selectedTarifa, setSelectedTarifa] = useState<number>(300) // Default tarifa for traspasos
  const createTraspaso = useCreateTraspaso()

  const form = useForm<TraspasoFormData>({
    resolver: zodResolver(traspasoSchema),
    defaultValues: {
      nicho_id: "",
      nuevo_propietario_id: "",
      recibo: {
        numero_recibo: "",
        monto: 300,
        fecha_pago: new Date().toISOString().split("T")[0],
      },
      observaciones: "",
    },
  })

  const handleGenerateReceiptNumber = () => {
    const numero = generateReceiptNumber("TRA")
    form.setValue("recibo.numero_recibo", numero)
  }

  const handleNichoChange = (nichoId: string) => {
    const nicho = mockNichosOcupados.find((n) => n.id === nichoId)
    setSelectedNicho(nicho)
    form.setValue("nicho_id", nichoId)
  }

  const handleTarifaChange = (monto: number) => {
    setSelectedTarifa(monto)
    form.setValue("recibo.monto", monto)
    // Auto-generate receipt number with new amount
    const numero = generateReceiptNumber("TRA")
    form.setValue("recibo.numero_recibo", numero)
  }

  const onSubmit = (data: TraspasoFormData) => {
    createTraspaso.mutate(data, {
      onSuccess: () => {
        form.reset()
        setSelectedNicho(null)
        onOpenChange(false)
      },
    })
  }

  const watchedNuevoPropietario = form.watch("nuevo_propietario_id")
  const nuevoPropietario = mockPropietarios.find((p) => p.id === watchedNuevoPropietario)

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ArrowRightLeft className="h-5 w-5 text-primary" />
            Ejecutar Traspaso de Derechos
          </DialogTitle>
          <DialogDescription>Transferir los derechos de un nicho de un propietario a otro</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Importante:</strong> El traspaso de derechos es una operación permanente que cambiará la
                propiedad del nicho.
              </AlertDescription>
            </Alert>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="nicho_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <Building2 className="h-4 w-4" />
                      Nicho a Traspasar
                    </FormLabel>
                    <Select onValueChange={handleNichoChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="glass bg-input/50">
                          <SelectValue placeholder="Seleccionar nicho ocupado" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="glass-card">
                        {mockNichosOcupados.map((nicho) => (
                          <SelectItem key={nicho.id} value={nicho.id}>
                            <div>
                              <div className="font-medium">
                                {nicho.manzana}-{nicho.numero}
                              </div>
                              <div className="text-xs text-muted-foreground">
                                Propietario: {nicho.propietario_actual?.nombre}
                              </div>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="nuevo_propietario_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Nuevo Propietario
                    </FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="glass bg-input/50">
                          <SelectValue placeholder="Seleccionar nuevo propietario" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="glass-card">
                        {mockPropietarios
                          .filter((p) => p.id !== selectedNicho?.propietario_actual?.id)
                          .map((propietario) => (
                            <SelectItem key={propietario.id} value={propietario.id}>
                              <div>
                                <div className="font-medium">{propietario.nombre}</div>
                                <div className="text-xs text-muted-foreground">DPI: {propietario.dpi}</div>
                              </div>
                            </SelectItem>
                          ))}
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {selectedNicho && nuevoPropietario && (
              <Card className="glass-card">
                <CardHeader>
                  <CardTitle className="text-lg flex items-center gap-2">
                    <ArrowRightLeft className="h-5 w-5" />
                    Resumen del Traspaso
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between p-4 rounded-lg border glass bg-muted/20">
                    <div className="text-center">
                      <div className="text-sm text-muted-foreground">Propietario Actual</div>
                      <div className="font-semibold">{selectedNicho.propietario_actual?.nombre}</div>
                      <div className="text-xs text-muted-foreground font-mono">
                        DPI: {selectedNicho.propietario_actual?.dpi}
                      </div>
                    </div>

                    <div className="flex flex-col items-center gap-2">
                      <ArrowRight className="h-8 w-8 text-primary" />
                      <div className="text-sm font-medium">
                        Nicho {selectedNicho.manzana}-{selectedNicho.numero}
                      </div>
                    </div>

                    <div className="text-center">
                      <div className="text-sm text-muted-foreground">Nuevo Propietario</div>
                      <div className="font-semibold text-primary">{nuevoPropietario.nombre}</div>
                      <div className="text-xs text-muted-foreground font-mono">DPI: {nuevoPropietario.dpi}</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}

            <div className="space-y-4 p-4 rounded-lg border glass">
              <h4 className="font-semibold flex items-center gap-2">
                <Receipt className="h-4 w-4" />
                Información del Recibo
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <FormLabel>Tarifa de Traspaso</FormLabel>
                  <Select
                    value={selectedTarifa.toString()}
                    onValueChange={(value) => handleTarifaChange(Number.parseInt(value))}
                  >
                    <SelectTrigger className="glass bg-input/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="glass-card">
                      <SelectItem value="300">Q300 - Traspaso Estándar</SelectItem>
                      <SelectItem value="500">Q500 - Traspaso Urgente</SelectItem>
                      <SelectItem value="700">Q700 - Traspaso con Servicios</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <FormField
                  control={form.control}
                  name="recibo.numero_recibo"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Número de Recibo</FormLabel>
                      <div className="flex gap-2">
                        <FormControl>
                          <Input placeholder="TRA-2024-0001" className="glass bg-input/50" {...field} />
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
                    <FormLabel>Monto del Traspaso</FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        min="1"
                        step="0.01"
                        placeholder="300.00"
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
                      placeholder="Comentarios adicionales sobre el traspaso..."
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
              <Button type="submit" disabled={createTraspaso.isPending}>
                {createTraspaso.isPending ? "Ejecutando..." : "Ejecutar Traspaso"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

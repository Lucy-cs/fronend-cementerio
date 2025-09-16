"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { useCreateArrendamiento } from "@/hooks/use-api"
import { arrendamientoCreateSchema, type ArrendamientoCreateData } from "@/lib/validators"
import { generateReceiptNumber } from "@/lib/api"
import { CalendarDays, Receipt, User, Building2 } from "lucide-react"

interface CreateArrendamientoDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
}

// Mock data - in real app this would come from API
const mockPropietarios = [
  { id: "1", nombre: "María González", dpi: "1234567890101" },
  { id: "2", nombre: "Juan Pérez", dpi: "1234567890102" },
  { id: "3", nombre: "Ana López", dpi: "1234567890103" },
]

const mockNichos = [
  { id: "1", manzana: "A", numero: "15", estado: "Disponible" },
  { id: "2", manzana: "B", numero: "23", estado: "Disponible" },
  { id: "3", manzana: "C", numero: "08", estado: "Disponible" },
]

export function CreateArrendamientoDialog({ open, onOpenChange }: CreateArrendamientoDialogProps) {
  const [selectedTarifa, setSelectedTarifa] = useState<number>(700) // Default tarifa
  const createArrendamiento = useCreateArrendamiento()

  const form = useForm<ArrendamientoCreateData>({
    resolver: zodResolver(arrendamientoCreateSchema),
    defaultValues: {
      propietario_id: "",
      nicho_id: "",
      fecha_inicio: new Date().toISOString().split("T")[0],
      nombre_difunto: "",
      recibo: {
        numero_recibo: "",
        monto: 700,
        fecha_pago: new Date().toISOString().split("T")[0],
      },
    },
  })

  const handleGenerateReceiptNumber = () => {
    const numero = generateReceiptNumber("PAY", selectedTarifa)
    form.setValue("recibo.numero_recibo", numero)
  }

  const handleTarifaChange = (monto: number) => {
    setSelectedTarifa(monto)
    form.setValue("recibo.monto", monto)
    // Auto-generate receipt number with new amount
    const numero = generateReceiptNumber("PAY", monto)
    form.setValue("recibo.numero_recibo", numero)
  }

  const onSubmit = (data: ArrendamientoCreateData) => {
    createArrendamiento.mutate(data, {
      onSuccess: () => {
        form.reset()
        onOpenChange(false)
      },
    })
  }

  // Calculate end date (7 years from start date)
  const fechaInicio = form.watch("fecha_inicio")
  const fechaFin = fechaInicio
    ? new Date(new Date(fechaInicio).setFullYear(new Date(fechaInicio).getFullYear() + 7)).toISOString().split("T")[0]
    : ""

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="glass-card max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <CalendarDays className="h-5 w-5 text-primary" />
            Crear Nuevo Arrendamiento
          </DialogTitle>
          <DialogDescription>Crear un contrato de arrendamiento de 7 años con recibo de pago inicial</DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="propietario_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <User className="h-4 w-4" />
                      Propietario
                    </FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="glass bg-input/50">
                          <SelectValue placeholder="Seleccionar propietario" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="glass-card">
                        {mockPropietarios.map((propietario) => (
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

              <FormField
                control={form.control}
                name="nicho_id"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center gap-2">
                      <Building2 className="h-4 w-4" />
                      Nicho Disponible
                    </FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="glass bg-input/50">
                          <SelectValue placeholder="Seleccionar nicho" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent className="glass-card">
                        {mockNichos.map((nicho) => (
                          <SelectItem key={nicho.id} value={nicho.id}>
                            <div>
                              <div className="font-medium">
                                {nicho.manzana}-{nicho.numero}
                              </div>
                              <div className="text-xs text-muted-foreground">{nicho.estado}</div>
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

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="fecha_inicio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Fecha de Inicio</FormLabel>
                    <FormControl>
                      <Input type="date" className="glass bg-input/50" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <div className="space-y-2">
                <FormLabel>Fecha de Fin (Calculada)</FormLabel>
                <Input
                  value={fechaFin}
                  disabled
                  className="glass bg-muted/50 text-muted-foreground"
                  placeholder="Se calcula automáticamente (+7 años)"
                />
                <p className="text-xs text-muted-foreground">
                  El contrato será válido por 7 años desde la fecha de inicio
                </p>
              </div>
            </div>

            <FormField
              control={form.control}
              name="nombre_difunto"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Nombre del Difunto (Opcional)</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Nombre de la persona que ocupará el nicho"
                      className="glass bg-input/50"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="space-y-4 p-4 rounded-lg border glass">
              <h4 className="font-semibold flex items-center gap-2">
                <Receipt className="h-4 w-4" />
                Información del Recibo
              </h4>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <FormLabel>Tarifa</FormLabel>
                  <Select
                    value={selectedTarifa.toString()}
                    onValueChange={(value) => handleTarifaChange(Number.parseInt(value))}
                  >
                    <SelectTrigger className="glass bg-input/50">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="glass-card">
                      <SelectItem value="700">Q700 - Arrendamiento 7 años</SelectItem>
                      <SelectItem value="1300">Q1,300 - Compra</SelectItem>
                      <SelectItem value="300">Q300 - Licencia</SelectItem>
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
                          <Input placeholder="PAY-0700-2024-0001" className="glass bg-input/50" {...field} />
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
                    <FormLabel>Monto</FormLabel>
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

            <div className="flex justify-end gap-3">
              <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="glass-button">
                Cancelar
              </Button>
              <Button type="submit" disabled={createArrendamiento.isPending}>
                {createArrendamiento.isPending ? "Creando..." : "Crear Arrendamiento"}
              </Button>
            </div>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}

"use client"

import { useState } from "react"
import { Calendar } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { cn } from "@/lib/utils"

interface DateRange {
  desde?: string
  hasta?: string
}

interface DateRangePickerProps {
  value: DateRange
  onChange: (range: DateRange) => void
  className?: string
  placeholder?: string
}

export function DateRangePicker({
  value,
  onChange,
  className,
  placeholder = "Seleccionar rango",
}: DateRangePickerProps) {
  const [isOpen, setIsOpen] = useState(false)

  const formatDateRange = () => {
    if (value.desde && value.hasta) {
      return `${new Date(value.desde).toLocaleDateString()} - ${new Date(value.hasta).toLocaleDateString()}`
    }
    if (value.desde) {
      return `Desde ${new Date(value.desde).toLocaleDateString()}`
    }
    if (value.hasta) {
      return `Hasta ${new Date(value.hasta).toLocaleDateString()}`
    }
    return placeholder
  }

  const handleDesdeChange = (fecha: string) => {
    onChange({ ...value, desde: fecha })
  }

  const handleHastaChange = (fecha: string) => {
    onChange({ ...value, hasta: fecha })
  }

  const clearRange = () => {
    onChange({ desde: undefined, hasta: undefined })
    setIsOpen(false)
  }

  const applyRange = () => {
    setIsOpen(false)
  }

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          className={cn(
            "w-full justify-start text-left font-normal",
            !value.desde && !value.hasta && "text-muted-foreground",
            className,
          )}
        >
          <Calendar className="mr-2 h-4 w-4" />
          {formatDateRange()}
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-4 bg-white/10 backdrop-blur-xl border-white/20" align="start">
        <div className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="desde">Fecha Desde</Label>
            <Input
              id="desde"
              type="date"
              value={value.desde || ""}
              onChange={(e) => handleDesdeChange(e.target.value)}
              className="bg-white/5 border-white/10"
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor="hasta">Fecha Hasta</Label>
            <Input
              id="hasta"
              type="date"
              value={value.hasta || ""}
              onChange={(e) => handleHastaChange(e.target.value)}
              className="bg-white/5 border-white/10"
            />
          </div>
          <div className="flex gap-2">
            <Button onClick={applyRange} className="flex-1 bg-emerald-600 hover:bg-emerald-700">
              Aplicar
            </Button>
            <Button variant="outline" onClick={clearRange} className="flex-1 bg-white/5 border-white/10">
              Limpiar
            </Button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  )
}

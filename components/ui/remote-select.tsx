"use client"

import type React from "react"

import { useState, useEffect, useRef } from "react"
import { Check, ChevronDown, Search, X } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"
import { Command, CommandEmpty, CommandGroup, CommandItem, CommandList } from "@/components/ui/command"
import { cn } from "@/lib/utils"
import { api } from "@/lib/api"

interface RemoteSelectProps {
  endpoint: string
  searchParam?: string
  value?: string
  onValueChange: (value: string) => void
  displayField: (item: any) => string
  placeholder?: string
  className?: string
  allowClear?: boolean
  disabled?: boolean
}

export function RemoteSelect({
  endpoint,
  searchParam = "q",
  value,
  onValueChange,
  displayField,
  placeholder = "Seleccionar...",
  className,
  allowClear = false,
  disabled = false,
}: RemoteSelectProps) {
  const [open, setOpen] = useState(false)
  const [search, setSearch] = useState("")
  const [options, setOptions] = useState<any[]>([])
  const [loading, setLoading] = useState(false)
  const [selectedItem, setSelectedItem] = useState<any>(null)
  const debounceRef = useRef<NodeJS.Timeout>()

  // Fetch options from API
  const fetchOptions = async (searchTerm = "") => {
    setLoading(true)
    try {
  const params = searchTerm ? { [searchParam]: searchTerm } : {}
  const response = (await api.get<any>(endpoint, params)) as any
  setOptions(Array.isArray(response) ? response : (response?.data ?? []))
    } catch (error) {
      console.error("Error fetching options:", error)
      setOptions([])
    } finally {
      setLoading(false)
    }
  }

  // Debounced search
  useEffect(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current)
    }

    debounceRef.current = setTimeout(() => {
      fetchOptions(search)
    }, 300)

    return () => {
      if (debounceRef.current) {
        clearTimeout(debounceRef.current)
      }
    }
  }, [search, endpoint, searchParam])

  // Initial load
  useEffect(() => {
    if (open && options.length === 0) {
      fetchOptions()
    }
  }, [open])

  // Find selected item when value changes
  useEffect(() => {
    if (value && options.length > 0) {
      const item = options.find((option) => option.id === value)
      setSelectedItem(item)
    } else {
      setSelectedItem(null)
    }
  }, [value, options])

  const handleSelect = (item: any) => {
    onValueChange(item.id)
    setSelectedItem(item)
    setOpen(false)
    setSearch("")
  }

  const handleClear = (e: React.MouseEvent) => {
    e.stopPropagation()
    onValueChange("")
    setSelectedItem(null)
  }

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          role="combobox"
          aria-expanded={open}
          className={cn("w-full justify-between font-normal", !selectedItem && "text-muted-foreground", className)}
          disabled={disabled}
        >
          <span className="truncate">{selectedItem ? displayField(selectedItem) : placeholder}</span>
          <div className="flex items-center gap-1">
            {allowClear && selectedItem && <X className="h-4 w-4 opacity-50 hover:opacity-100" onClick={handleClear} />}
            <ChevronDown className="h-4 w-4 opacity-50" />
          </div>
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-[var(--radix-popover-trigger-width)] p-0 bg-white/10 backdrop-blur-xl border-white/20">
        <Command>
          <div className="flex items-center border-b border-white/10 px-3">
            <Search className="mr-2 h-4 w-4 shrink-0 opacity-50" />
            <Input
              placeholder="Buscar..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="border-0 bg-transparent focus-visible:ring-0 focus-visible:ring-offset-0"
            />
          </div>
          <CommandList>
            {loading ? (
              <div className="p-4 text-center text-sm text-muted-foreground">Cargando...</div>
            ) : (
              <>
                <CommandEmpty>No se encontraron resultados.</CommandEmpty>
                <CommandGroup>
                  {options.map((option) => (
                    <CommandItem
                      key={option.id}
                      value={option.id}
                      onSelect={() => handleSelect(option)}
                      className="cursor-pointer"
                    >
                      <Check
                        className={cn("mr-2 h-4 w-4", selectedItem?.id === option.id ? "opacity-100" : "opacity-0")}
                      />
                      <span className="truncate">{displayField(option)}</span>
                    </CommandItem>
                  ))}
                </CommandGroup>
              </>
            )}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  )
}

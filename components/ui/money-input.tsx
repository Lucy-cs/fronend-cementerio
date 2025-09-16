"use client"

import type React from "react"

import { forwardRef, useState } from "react"
import { Input } from "@/components/ui/input"
import { cn } from "@/lib/utils"

interface MoneyInputProps extends Omit<React.InputHTMLAttributes<HTMLInputElement>, "value" | "onChange"> {
  value: number
  onChange: (value: number) => void
  currency?: string
}

const MoneyInput = forwardRef<HTMLInputElement, MoneyInputProps>(
  ({ className, value, onChange, currency = "Q", ...props }, ref) => {
    const [displayValue, setDisplayValue] = useState(value.toFixed(2))

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      const inputValue = e.target.value

      // Remove currency symbol and spaces
      const cleanValue = inputValue.replace(/[^\d.]/g, "")

      // Update display value
      setDisplayValue(cleanValue)

      // Parse and call onChange
      const numericValue = Number.parseFloat(cleanValue) || 0
      onChange(numericValue)
    }

    const handleBlur = () => {
      // Format the display value on blur
      const numericValue = Number.parseFloat(displayValue) || 0
      setDisplayValue(numericValue.toFixed(2))
    }

    const handleFocus = (e: React.FocusEvent<HTMLInputElement>) => {
      // Select all text on focus for easy editing
      e.target.select()
    }

    return (
      <div className="relative">
        <span className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground text-sm">
          {currency}
        </span>
        <Input
          {...props}
          ref={ref}
          type="text"
          value={displayValue}
          onChange={handleChange}
          onBlur={handleBlur}
          onFocus={handleFocus}
          className={cn("pl-8 font-mono", className)}
          placeholder="0.00"
        />
      </div>
    )
  },
)

MoneyInput.displayName = "MoneyInput"

export { MoneyInput }

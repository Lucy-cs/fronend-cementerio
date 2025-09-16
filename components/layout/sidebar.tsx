"use client"

import { useState } from "react"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet"
import {
  LayoutDashboard,
  Building2,
  FileText,
  ArrowRightLeft,
  Receipt,
  BarChart3,
  DollarSign,
  Shield,
  Settings,
  Menu,
  TreePine,
} from "lucide-react"

const navigation = [
  {
    name: "Dashboard",
    href: "/",
    icon: LayoutDashboard,
  },
  {
    name: "Nichos",
    href: "/nichos",
    icon: Building2,
  },
  {
    name: "Arrendamientos",
    href: "/arrendamientos",
    icon: FileText,
  },
  {
    name: "Traspasos",
    href: "/traspasos",
    icon: ArrowRightLeft,
  },
  {
    name: "Recibos",
    href: "/recibos",
    icon: Receipt,
  },
  {
    name: "Reportes",
    href: "/reportes",
    icon: BarChart3,
  },
  {
    name: "Tarifas",
    href: "/tarifas",
    icon: DollarSign,
  },
  {
    name: "Auditoría",
    href: "/auditoria",
    icon: Shield,
  },
  {
    name: "Ajustes",
    href: "/ajustes",
    icon: Settings,
  },
]

function SidebarContent() {
  const pathname = usePathname()

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center gap-2 px-6 border-b border-white/10">
        <TreePine className="h-8 w-8 text-primary" />
        <div className="flex flex-col">
          <span className="text-lg font-semibold text-foreground">CementerioApp</span>
          <span className="text-xs text-muted-foreground">Gestión Integral</span>
        </div>
      </div>
      <ScrollArea className="flex-1 px-3">
        <div className="space-y-2 py-4">
          {navigation.map((item) => {
            const isActive = pathname === item.href
            return (
              <Link key={item.name} href={item.href}>
                <Button
                  variant={isActive ? "default" : "ghost"}
                  className={cn(
                    "w-full justify-start gap-3 h-11",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-md"
                      : "text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground glass-button",
                  )}
                >
                  <item.icon className="h-5 w-5" />
                  {item.name}
                </Button>
              </Link>
            )
          })}
        </div>
      </ScrollArea>
    </div>
  )
}

export function Sidebar() {
  return (
    <div className="hidden lg:flex lg:w-64 lg:flex-col lg:fixed lg:inset-y-0">
      <div className="glass-card m-4 mr-0 rounded-r-none border-r-0">
        <SidebarContent />
      </div>
    </div>
  )
}

export function MobileSidebar() {
  const [open, setOpen] = useState(false)

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="lg:hidden glass-button">
          <Menu className="h-6 w-6" />
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="w-64 p-0 glass-card">
        <SidebarContent />
      </SheetContent>
    </Sheet>
  )
}

"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Badge } from "@/components/ui/badge"
import { ModeToggle } from "@/components/mode-toggle"
import { MobileSidebar } from "./sidebar"
import { Search, Key, Trash2, LogOut, User, Settings } from "lucide-react"
import { useToast } from "@/hooks/use-toast"
import { useAuth } from "@/components/providers/auth-provider"

export function Header() {
  const [token, setToken] = useState("")
  const [isTokenDrawerOpen, setIsTokenDrawerOpen] = useState(false)
  const { toast } = useToast()
  const { user, logout, loginWithToken } = useAuth()

  const handleSaveToken = async () => {
    if (token.trim()) {
      try {
        await loginWithToken(token.trim())
        setIsTokenDrawerOpen(false)
      } catch (error) {
        // Error is handled in auth context
      }
    }
  }

  const handleClearToken = () => {
    logout()
    setToken("")
    setIsTokenDrawerOpen(false)
  }

  const loadToken = () => {
    const savedToken = localStorage.getItem("auth_token")
    if (savedToken) {
      setToken(savedToken)
    }
  }

  const getUserInitials = (name: string) => {
    return name
      .split(" ")
      .map((word) => word.charAt(0))
      .join("")
      .toUpperCase()
      .slice(0, 2)
  }

  return (
    <header className="lg:pl-64">
      <div className="glass-card m-4 mb-0 rounded-b-none border-b-0">
        <div className="flex h-16 items-center justify-between px-6">
          <div className="flex items-center gap-4">
            <MobileSidebar />
            <div className="relative">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
              <Input
                placeholder="Buscar nichos, propietarios, recibos... (Ctrl+K)"
                className="w-64 pl-10 glass bg-input/50 border-white/20"
              />
            </div>
          </div>

          <div className="flex items-center gap-2">
            {user && (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full glass-button">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={`https://avatar.vercel.sh/${user.email}`} alt={user.name} />
                      <AvatarFallback className="bg-primary/10 text-primary">
                        {getUserInitials(user.name)}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56 glass-card" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user.name}</p>
                      <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                      <Badge variant="outline" className="w-fit mt-1 text-xs">
                        {user.role}
                      </Badge>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem>
                    <User className="mr-2 h-4 w-4" />
                    <span>Perfil</span>
                  </DropdownMenuItem>
                  <DropdownMenuItem>
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Configuración</span>
                  </DropdownMenuItem>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={logout} className="text-red-600 focus:text-red-600">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>Cerrar Sesión</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
            )}

            <Sheet open={isTokenDrawerOpen} onOpenChange={setIsTokenDrawerOpen}>
              <SheetTrigger asChild>
                <Button variant="outline" size="icon" className="glass-button bg-transparent" onClick={loadToken}>
                  <Key className="h-4 w-4" />
                </Button>
              </SheetTrigger>
              <SheetContent className="glass-card">
                <SheetHeader>
                  <SheetTitle>Token de Autenticación</SheetTitle>
                  <SheetDescription>Configura tu token Bearer para acceder a la API</SheetDescription>
                </SheetHeader>
                <div className="space-y-4 py-4">
                  <div className="space-y-2">
                    <Label htmlFor="token">Token Bearer</Label>
                    <Input
                      id="token"
                      type="password"
                      value={token}
                      onChange={(e) => setToken(e.target.value)}
                      placeholder="Pega tu token aquí..."
                      className="glass bg-input/50"
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button onClick={handleSaveToken} className="flex-1">
                      Guardar Token
                    </Button>
                    <Button variant="destructive" size="icon" onClick={handleClearToken}>
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </SheetContent>
            </Sheet>

            <ModeToggle />
          </div>
        </div>
      </div>
    </header>
  )
}

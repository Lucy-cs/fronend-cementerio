"use client"

import { useState, useEffect } from "react"
import { useQueryClient } from "@tanstack/react-query"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Badge } from "@/components/ui/badge"
import { GlassCard } from "@/components/ui/glass-card"
import { Key, Trash2, RefreshCw, Eye, EyeOff, AlertCircle, CheckCircle } from "lucide-react"
import { toast } from "@/hooks/use-toast"

export function TokenPanel() {
  const [token, setToken] = useState("")
  const [showToken, setShowToken] = useState(false)
  const [isValidToken, setIsValidToken] = useState<boolean | null>(null)
  const [tokenInfo, setTokenInfo] = useState<any>(null)
  const queryClient = useQueryClient()

  useEffect(() => {
    // Cargar token desde localStorage al montar el componente
    const savedToken = localStorage.getItem("auth_token")
    if (savedToken) {
      setToken(savedToken)
      validateToken(savedToken)
    }
  }, [])

  const validateToken = async (tokenToValidate: string) => {
    if (!tokenToValidate.trim()) {
      setIsValidToken(null)
      setTokenInfo(null)
      return
    }

    try {
      // Simular validación del token (en producción sería una llamada al backend)
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001/api"}/auth/validate`,
        {
          headers: {
            Authorization: `Bearer ${tokenToValidate}`,
          },
        },
      )

      if (response.ok) {
        const data = await response.json()
        setIsValidToken(true)
        setTokenInfo(data)
      } else {
        setIsValidToken(false)
        setTokenInfo(null)
      }
    } catch (error) {
      setIsValidToken(false)
      setTokenInfo(null)
    }
  }

  const handleSaveToken = () => {
    if (!token.trim()) {
      toast({
        title: "Error",
        description: "Por favor ingresa un token válido",
        variant: "destructive",
      })
      return
    }

    localStorage.setItem("auth_token", token.trim())
    validateToken(token.trim())

    // Invalidar todas las queries para que se refresquen con el nuevo token
    queryClient.invalidateQueries()

    toast({
      title: "Token guardado",
      description: "El token de acceso se ha guardado correctamente",
    })
  }

  const handleRemoveToken = () => {
    localStorage.removeItem("auth_token")
    setToken("")
    setIsValidToken(null)
    setTokenInfo(null)

    // Invalidar todas las queries
    queryClient.invalidateQueries()

    toast({
      title: "Token eliminado",
      description: "El token de acceso se ha eliminado del sistema",
    })
  }

  const handleRefreshQueries = () => {
    queryClient.invalidateQueries()
    toast({
      title: "Datos actualizados",
      description: "Se han refrescado todos los datos del sistema",
    })
  }

  return (
    <div className="space-y-6">
      {/* Información del Token Panel */}
      <GlassCard className="p-6 border-blue-200/20 bg-blue-50/5">
        <div className="flex items-start gap-3">
          <Key className="h-5 w-5 text-blue-500 flex-shrink-0 mt-0.5" />
          <div>
            <h3 className="font-semibold text-blue-700 mb-2">Panel de Token de Acceso</h3>
            <p className="text-sm text-blue-600 mb-3">
              Configura el token de autorización para acceder a la API del sistema. Este token se incluirá
              automáticamente en todas las peticiones HTTP.
            </p>
            <ul className="text-sm text-blue-600 space-y-1">
              <li>• El token se almacena localmente en tu navegador</li>
              <li>• Se incluye automáticamente en el header Authorization: Bearer</li>
              <li>• Al cambiar el token, todos los datos se refrescan automáticamente</li>
            </ul>
          </div>
        </div>
      </GlassCard>

      {/* Configuración del Token */}
      <GlassCard className="p-6">
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-lg font-semibold">Token de Autorización</h3>
            {isValidToken !== null && (
              <Badge
                variant="outline"
                className={
                  isValidToken ? "bg-green-50 text-green-700 border-green-200" : "bg-red-50 text-red-700 border-red-200"
                }
              >
                {isValidToken ? (
                  <>
                    <CheckCircle className="h-3 w-3 mr-1" />
                    Token Válido
                  </>
                ) : (
                  <>
                    <AlertCircle className="h-3 w-3 mr-1" />
                    Token Inválido
                  </>
                )}
              </Badge>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="token">Token JWT</Label>
            <div className="relative">
              <Textarea
                id="token"
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Pega aquí tu token JWT..."
                className="bg-white/5 border-white/10 font-mono text-sm min-h-[100px] pr-10"
                type={showToken ? "text" : "password"}
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={() => setShowToken(!showToken)}
                className="absolute right-2 top-2 h-8 w-8 p-0"
              >
                {showToken ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </Button>
            </div>
          </div>

          <div className="flex gap-3">
            <Button onClick={handleSaveToken} className="bg-emerald-600 hover:bg-emerald-700">
              <Key className="h-4 w-4 mr-2" />
              Guardar Token
            </Button>
            <Button
              variant="outline"
              onClick={handleRemoveToken}
              className="bg-white/5 border-white/10 text-red-600 hover:text-red-700"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Eliminar Token
            </Button>
            <Button variant="outline" onClick={handleRefreshQueries} className="bg-white/5 border-white/10">
              <RefreshCw className="h-4 w-4 mr-2" />
              Refrescar Datos
            </Button>
          </div>
        </div>
      </GlassCard>

      {/* Información del Token */}
      {tokenInfo && (
        <GlassCard className="p-6">
          <h3 className="text-lg font-semibold mb-4">Información del Token</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm text-muted-foreground">Usuario</Label>
              <p className="font-medium">{tokenInfo.user?.name || tokenInfo.user?.email || "N/A"}</p>
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Rol</Label>
              <p className="font-medium">{tokenInfo.user?.role || "N/A"}</p>
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Expira</Label>
              <p className="font-medium">{tokenInfo.exp ? new Date(tokenInfo.exp * 1000).toLocaleString() : "N/A"}</p>
            </div>
            <div>
              <Label className="text-sm text-muted-foreground">Emisor</Label>
              <p className="font-medium">{tokenInfo.iss || "N/A"}</p>
            </div>
          </div>
        </GlassCard>
      )}

      {/* Estado de la API */}
      <GlassCard className="p-6">
        <h3 className="text-lg font-semibold mb-4">Estado de la API</h3>
        <div className="space-y-3">
          <div className="flex justify-between items-center">
            <span className="text-sm">URL Base:</span>
            <code className="text-sm bg-white/10 px-2 py-1 rounded">
              {process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001/api"}
            </code>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm">Token Configurado:</span>
            <Badge
              variant="outline"
              className={
                token ? "bg-green-50 text-green-700 border-green-200" : "bg-gray-50 text-gray-700 border-gray-200"
              }
            >
              {token ? "Sí" : "No"}
            </Badge>
          </div>
          <div className="flex justify-between items-center">
            <span className="text-sm">Estado de Validación:</span>
            <Badge
              variant="outline"
              className={
                isValidToken === null
                  ? "bg-gray-50 text-gray-700 border-gray-200"
                  : isValidToken
                    ? "bg-green-50 text-green-700 border-green-200"
                    : "bg-red-50 text-red-700 border-red-200"
              }
            >
              {isValidToken === null ? "No validado" : isValidToken ? "Válido" : "Inválido"}
            </Badge>
          </div>
        </div>
      </GlassCard>
    </div>
  )
}

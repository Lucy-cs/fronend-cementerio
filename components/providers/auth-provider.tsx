"use client"

import type React from "react"
import { createContext, useContext, useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { useToast } from "@/hooks/use-toast"

interface User {
  id: string
  name: string
  email: string
  role: string
}

interface AuthContextType {
  user: User | null
  token: string | null
  isLoading: boolean
  isAuthenticated: boolean
  login: (email: string, password: string) => Promise<void>
  loginWithToken: (token: string) => Promise<void>
  logout: () => void
  validateToken: () => Promise<boolean>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [token, setToken] = useState<string | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const router = useRouter()
  const { toast } = useToast()

  const isAuthenticated = !!token

  // Load token from localStorage on mount
  useEffect(() => {
    const savedToken = localStorage.getItem("auth_token")
    if (savedToken) {
      setToken(savedToken)
      validateToken(savedToken)
    } else {
      setIsLoading(false)
    }
  }, [])

  const validateToken = async (
    tokenToValidate?: string,
    options?: { logoutOnFail?: boolean },
  ): Promise<boolean> => {
    const currentToken = tokenToValidate || token
    if (!currentToken) {
      setIsLoading(false)
      return false
    }

    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001"}/auth/validate`,
        {
          headers: {
            Authorization: `Bearer ${currentToken}`,
          },
        },
      )

      if (response.ok) {
        const data = await response.json()
        setUser(data.user)
        setToken(currentToken)
        localStorage.setItem("auth_token", currentToken)
        setIsLoading(false)
        return true
      } else {
        // Token is invalid
        if (options?.logoutOnFail !== false) {
          logout()
        }
        return false
      }
    } catch (error) {
      console.error("Token validation failed:", error)
      if (options?.logoutOnFail !== false) {
        logout()
      }
      return false
    }
  }

  const login = async (email: string, password: string): Promise<void> => {
    setIsLoading(true)
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_API_BASE_URL || "http://localhost:3001"}/auth/login`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          // Backend espera { correo, password }
          body: JSON.stringify({ correo: email, password }),
        },
      )

      if (response.ok) {
        const data = await response.json()
        const receivedToken = data.access_token || data.token
        // Si la respuesta no trae user, lo pedimos vía /auth/validate
    if (receivedToken) {
          setToken(receivedToken)
          localStorage.setItem("auth_token", receivedToken)
          // Intentar obtener el usuario
          try {
      const ok = await validateToken(receivedToken, { logoutOnFail: false })
            if (!ok) throw new Error("No se pudo validar el token")
          } catch {
            // Continuar sin bloquear el login si el backend no expone /auth/validate
          }
        }

        toast({
          title: "Inicio de sesión exitoso",
    description: `Bienvenido`,
        })

        router.push("/")
      } else {
        const errorData = await response.json()
        throw new Error(errorData.message || "Credenciales inválidas")
      }
    } catch (error) {
      toast({
        title: "Error de autenticación",
        description: error instanceof Error ? error.message : "Error desconocido",
        variant: "destructive",
      })
      throw error
    } finally {
      setIsLoading(false)
    }
  }

  const loginWithToken = async (newToken: string): Promise<void> => {
    setIsLoading(true)
    try {
      const isValid = await validateToken(newToken)
      if (!isValid) {
        throw new Error("Token inválido")
      }

      toast({
        title: "Token configurado",
        description: "Autenticación exitosa con token",
      })
    } catch (error) {
      toast({
        title: "Error de token",
        description: error instanceof Error ? error.message : "Token inválido",
        variant: "destructive",
      })
      throw error
    }
  }

  const logout = (): void => {
    setUser(null)
    setToken(null)
    localStorage.removeItem("auth_token")
    setIsLoading(false)

    toast({
      title: "Sesión cerrada",
      description: "Has cerrado sesión exitosamente",
    })

    router.push("/login")
  }

  const value: AuthContextType = {
    user,
    token,
    isLoading,
    isAuthenticated,
    login,
    loginWithToken,
    logout,
    validateToken: () => validateToken(),
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}

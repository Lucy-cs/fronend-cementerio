"use client"

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { api, type PaginatedResponse, withRetry } from "@/lib/api"
import { useToast } from "@/hooks/use-toast"
import type {
  Nicho,
  Arrendamiento,
  Traspaso,
  Recibo,
  Tarifa,
  AuditoriaEntry,
  AlertaVencimiento,
  DashboardStats,
  NichosFilterData,
  ArrendamientosFilterData,
  RecibosFilterData,
  TraspasosFilterData,
  AuditoriaFilterData,
  ArrendamientoCreateData,
  ArrendamientoRenewalData,
  ArrendamientoCancellationData,
  TraspasoFormData,
  TarifaFormData,
  ReciboFormData,
} from "@/lib/types"

// Dashboard
export function useDashboardStats() {
  return useQuery({
    queryKey: ["dashboard-stats"],
    queryFn: () => withRetry(() => api.get<DashboardStats>("/dashboard/stats")),
    refetchInterval: 30000, // Refresh every 30 seconds
  })
}

// Nichos
export function useNichos(filters: NichosFilterData) {
  return useQuery({
    queryKey: ["nichos", filters],
    queryFn: () => withRetry(() => api.get<PaginatedResponse<Nicho>>("/nichos", filters)),
  })
}

export function useNicho(id: string) {
  return useQuery({
    queryKey: ["nicho", id],
    queryFn: () => withRetry(() => api.get<Nicho>(`/nichos/${id}`)),
    enabled: !!id,
  })
}

// Arrendamientos
export function useArrendamientos(filters: ArrendamientosFilterData) {
  return useQuery({
    queryKey: ["arrendamientos", filters],
    queryFn: () => withRetry(() => api.get<PaginatedResponse<Arrendamiento>>("/arrendamientos", filters)),
  })
}

export function useArrendamiento(id: string) {
  return useQuery({
    queryKey: ["arrendamiento", id],
    queryFn: () => withRetry(() => api.get<Arrendamiento>(`/arrendamientos/${id}`)),
    enabled: !!id,
  })
}

export function useCreateArrendamiento() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: (data: ArrendamientoCreateData) => withRetry(() => api.post<Arrendamiento>("/arrendamientos", data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["arrendamientos"] })
      queryClient.invalidateQueries({ queryKey: ["nichos"] })
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] })
      toast({
        title: "Arrendamiento creado",
        description: "El arrendamiento ha sido creado exitosamente.",
      })
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    },
  })
}

export function useRenewArrendamiento() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ArrendamientoRenewalData }) =>
      withRetry(() => api.patch<Arrendamiento>(`/arrendamientos/${id}/renovar`, data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["arrendamientos"] })
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] })
      toast({
        title: "Arrendamiento renovado",
        description: "El arrendamiento ha sido renovado por 7 años más.",
      })
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    },
  })
}

export function useCancelArrendamiento() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: ArrendamientoCancellationData }) =>
      withRetry(() => api.patch<Arrendamiento>(`/arrendamientos/${id}/cancelar`, data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["arrendamientos"] })
      queryClient.invalidateQueries({ queryKey: ["nichos"] })
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] })
      toast({
        title: "Arrendamiento cancelado",
        description: "El arrendamiento ha sido cancelado.",
      })
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    },
  })
}

// Alertas
export function useAlertasVencimiento() {
  return useQuery({
    queryKey: ["alertas-vencimiento"],
    queryFn: () => withRetry(() => api.get<AlertaVencimiento[]>("/alertas/vencimientos")),
    refetchInterval: 60000, // Refresh every minute
  })
}

// Traspasos
export function useTraspasos(filters: TraspasosFilterData) {
  return useQuery({
    queryKey: ["traspasos", filters],
    queryFn: () => withRetry(() => api.get<PaginatedResponse<Traspaso>>("/traspasos", filters)),
  })
}

export function useTraspaso(id: string) {
  return useQuery({
    queryKey: ["traspaso", id],
    queryFn: () => withRetry(() => api.get<Traspaso>(`/traspasos/${id}`)),
    enabled: !!id,
  })
}

export function useCreateTraspaso() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: (data: TraspasoFormData) => withRetry(() => api.post<Traspaso>("/traspasos", data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["traspasos"] })
      queryClient.invalidateQueries({ queryKey: ["nichos"] })
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] })
      toast({
        title: "Traspaso ejecutado",
        description: "El traspaso de derechos ha sido ejecutado exitosamente.",
      })
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    },
  })
}

// Recibos
export function useRecibos(filters: RecibosFilterData) {
  return useQuery({
    queryKey: ["recibos", filters],
    queryFn: () => withRetry(() => api.get<PaginatedResponse<Recibo>>("/recibos", filters)),
  })
}

export function useRecibo(id: string) {
  return useQuery({
    queryKey: ["recibo", id],
    queryFn: () => withRetry(() => api.get<Recibo>(`/recibos/${id}`)),
    enabled: !!id,
  })
}

export function useCreateRecibo() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: (data: ReciboFormData) => withRetry(() => api.post<Recibo>("/recibos", data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["recibos"] })
      queryClient.invalidateQueries({ queryKey: ["dashboard-stats"] })
      toast({
        title: "Recibo registrado",
        description: "El recibo ha sido registrado exitosamente.",
      })
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    },
  })
}

// Tarifas
export function useTarifas() {
  return useQuery({
    queryKey: ["tarifas"],
    queryFn: () => withRetry(() => api.get<Tarifa[]>("/catalogs/tarifas")),
  })
}

export function useCreateTarifa() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: (data: TarifaFormData) => withRetry(() => api.post<Tarifa>("/catalogs/tarifas", data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tarifas"] })
      toast({
        title: "Tarifa creada",
        description: "La tarifa ha sido creada exitosamente.",
      })
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    },
  })
}

export function useUpdateTarifa() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: ({ id, data }: { id: string; data: TarifaFormData }) =>
      withRetry(() => api.put<Tarifa>(`/catalogs/tarifas/${id}`, data)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tarifas"] })
      toast({
        title: "Tarifa actualizada",
        description: "La tarifa ha sido actualizada exitosamente.",
      })
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    },
  })
}

export function useDeactivateTarifa() {
  const queryClient = useQueryClient()
  const { toast } = useToast()

  return useMutation({
    mutationFn: (id: string) => withRetry(() => api.patch<Tarifa>(`/catalogs/tarifas/${id}/desactivar`)),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tarifas"] })
      toast({
        title: "Tarifa desactivada",
        description: "La tarifa ha sido desactivada.",
      })
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      })
    },
  })
}

// Auditoría
export function useAuditoria(filters: AuditoriaFilterData) {
  return useQuery({
    queryKey: ["auditoria", filters],
    queryFn: () => withRetry(() => api.get<PaginatedResponse<AuditoriaEntry>>("/auditoria", filters)),
  })
}

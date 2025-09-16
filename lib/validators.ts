import { z } from "zod"

// Recibo validator
export const reciboSchema = z.object({
  numero_recibo: z.string().min(1, "Número de recibo requerido"),
  monto: z.number().min(1, "El monto debe ser mayor a 0"),
  fecha_pago: z.string().min(1, "Fecha de pago requerida"),
  concepto: z.string().optional(),
  observaciones: z.string().optional(),
  nicho_id: z.string().optional(),
  propietario_id: z.string().optional(),
  arrendamiento_id: z.string().optional(),
  traspaso_id: z.string().optional(),
})

export type ReciboFormData = z.infer<typeof reciboSchema>

// Arrendamiento creation validator
export const arrendamientoCreateSchema = z.object({
  propietario_id: z.string().min(1, "Propietario requerido"),
  nicho_id: z.string().min(1, "Nicho requerido"),
  fecha_inicio: z.string().min(1, "Fecha de inicio requerida"),
  nombre_difunto: z.string().optional(),
  recibo: reciboSchema,
})

export type ArrendamientoCreateData = z.infer<typeof arrendamientoCreateSchema>

// Arrendamiento renewal validator
export const arrendamientoRenewalSchema = z.object({
  recibo: reciboSchema,
  observaciones: z.string().optional(),
})

export type ArrendamientoRenewalData = z.infer<typeof arrendamientoRenewalSchema>

// Arrendamiento cancellation validator
export const arrendamientoCancellationSchema = z.object({
  motivo: z.string().min(1, "Motivo de cancelación requerido"),
  liberarNicho: z.boolean().default(false),
})

export type ArrendamientoCancellationData = z.infer<typeof arrendamientoCancellationSchema>

// Traspaso validator
export const traspasoSchema = z.object({
  nicho_id: z.string().min(1, "Nicho requerido"),
  nuevo_propietario_id: z.string().min(1, "Nuevo propietario requerido"),
  recibo: reciboSchema,
  observaciones: z.string().optional(),
})

export type TraspasoFormData = z.infer<typeof traspasoSchema>

// Tarifa validator
export const tarifaSchema = z.object({
  concepto: z.enum(["ARRIENDO_7A", "COMPRA", "LICENCIA"], {
    required_error: "Concepto requerido",
  }),
  alcance: z.enum(["GLOBAL"], {
    required_error: "Alcance requerido",
  }),
  monto: z.number().min(1, "El monto debe ser mayor a 0"),
  vigencia_desde: z.string().min(1, "Fecha de vigencia requerida"),
  vigencia_hasta: z.string().optional(),
  activo: z.boolean().default(true),
})

export type TarifaFormData = z.infer<typeof tarifaSchema>

// Search filters
export const nichosFilterSchema = z.object({
  manzanaId: z.string().optional(),
  estado: z.enum(["Disponible", "Ocupado", "Reservado", "Mantenimiento"]).optional(),
  q: z.string().optional(),
  page: z.number().min(1).default(1),
  pageSize: z.number().min(1).max(100).default(10),
})

export type NichosFilterData = z.infer<typeof nichosFilterSchema>

export const arrendamientosFilterSchema = z.object({
  estado: z.enum(["Activo", "Vencido", "Cancelado"]).optional(),
  venceAntesDe: z.string().optional(),
  q: z.string().optional(),
  page: z.number().min(1).default(1),
  pageSize: z.number().min(1).max(100).default(10),
})

export type ArrendamientosFilterData = z.infer<typeof arrendamientosFilterSchema>

export const recibosFilterSchema = z.object({
  nicho_id: z.string().optional(),
  propietario_id: z.string().optional(),
  q: z.string().optional(),
  page: z.number().min(1).default(1),
  pageSize: z.number().min(1).max(100).default(10),
})

export type RecibosFilterData = z.infer<typeof recibosFilterSchema>

export const traspasosFilterSchema = z.object({
  q: z.string().optional(),
  page: z.number().min(1).default(1),
  pageSize: z.number().min(1).max(100).default(10),
})

export type TraspasosFilterData = z.infer<typeof traspasosFilterSchema>

export const auditoriaFilterSchema = z.object({
  desde: z.string().optional(),
  hasta: z.string().optional(),
  usuarioId: z.string().optional(),
  accion: z.string().optional(),
  q: z.string().optional(),
  page: z.number().min(1).default(1),
  pageSize: z.number().min(1).max(100).default(10),
})

export type AuditoriaFilterData = z.infer<typeof auditoriaFilterSchema>

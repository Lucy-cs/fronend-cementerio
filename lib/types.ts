export interface Nicho {
  id: string
  manzana: string
  numero: string
  estado: "Disponible" | "Ocupado" | "Reservado" | "Mantenimiento"
  propietario_actual?: {
    id: string
    nombre: string
    dpi: string
  }
  created_at: string
  updated_at: string
}

export interface Propietario {
  id: string
  nombre: string
  dpi: string
  telefono?: string
  direccion?: string
  email?: string
  created_at: string
  updated_at: string
}

export interface Recibo {
  id: string
  numero_recibo: string
  monto: number
  fecha_pago: string
  concepto?: string
  observaciones?: string
  nicho_id?: string
  propietario_id?: string
  arrendamiento_id?: string
  traspaso_id?: string
  nicho?: {
    id: string
    numero: string
    manzana?: {
      nombre: string
    }
    estado: string
  }
  propietario?: {
    id: string
    nombre: string
    dpi: string
    telefono?: string
  }
  created_at: string
  updated_at: string
}

export interface Arrendamiento {
  id: string
  propietario_id: string
  nicho_id: string
  fecha_inicio: string
  fecha_fin: string
  estado: "Activo" | "Vencido" | "Cancelado"
  nombre_difunto?: string
  motivo_cancelacion?: string
  propietario: Propietario
  nicho: Nicho
  recibos: Recibo[]
  created_at: string
  updated_at: string
}

export interface Traspaso {
  id: string
  nicho_id: string
  propietario_anterior_id: string
  nuevo_propietario_id: string
  fecha_traspaso: string
  observaciones?: string
  nicho: Nicho
  propietario_anterior: Propietario
  nuevo_propietario: Propietario
  recibo: Recibo
  created_at: string
  updated_at: string
}

export interface Tarifa {
  id: string
  concepto: "ARRIENDO_7A" | "COMPRA" | "LICENCIA"
  alcance: "GLOBAL"
  monto: number
  vigencia_desde: string
  vigencia_hasta?: string
  activo: boolean
  created_at: string
  updated_at: string
}

export interface AuditoriaEntry {
  id: string
  usuario_id: string
  accion: string
  tabla: string
  registro_id: string
  datos_anteriores?: any
  datos_nuevos?: any
  ip_address?: string
  user_agent?: string
  created_at: string
  usuario: {
    id: string
    nombre: string
    email: string
  }
}

export interface AlertaVencimiento {
  id: string
  nicho: Nicho
  propietario: Propietario
  fecha_fin: string
  dias_restantes: number
}

export interface DashboardStats {
  nichos_disponibles: number
  contratos_por_vencer: number
  traspasos_mes: number
  pagos_hoy: number
  ingresos_mes: number
}

export interface NichosFilterData {
  manzanaId?: string
  estado?: "Disponible" | "Ocupado" | "Reservado" | "Mantenimiento"
  q?: string
  page: number
  pageSize: number
}

export interface ArrendamientosFilterData {
  estado?: "Activo" | "Vencido" | "Cancelado"
  venceAntesDe?: string
  q?: string
  page: number
  pageSize: number
}

export interface TraspasosFilterData {
  q?: string
  desde?: string
  hasta?: string
  page: number
  pageSize: number
}

// Report interfaces
export interface ReporteNichosDisponibles {
  manzana: string
  nichos: Array<{
    numero: string
    estado: string
  }>
}

export interface ReporteContratosPorVencer {
  nicho: Nicho
  propietario: Propietario
  fecha_fin: string
  dias_restantes: number
}

export interface ReporteHistorialPagos {
  nicho: Nicho
  pagos: Array<{
    fecha: string
    monto: number
    numero_recibo: string
    concepto: string
  }>
}

export interface ReporteTraspasos {
  id: string
  fecha: string
  nicho: string
  propietario_anterior: string
  nuevo_propietario: string
  monto: number
}

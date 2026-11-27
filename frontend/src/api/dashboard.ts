import api from './axios'

// Estadísticas generales de los activos.
export interface EstadisticasDashboard {
  total: number
  bueno: number
  regular: number
  malo: number
  en_reparacion: number
  dado_de_baja: number
}

// Cantidad de activos por categoría.
export interface CategoriaDashboard {
  nombre: string
  cantidad: number | string
}

// Información de los movimientos recientes.
export interface MovimientoDashboard {
  id: number
  tipo: string
  fecha: string
  activo: string
  codigo_activo: string
  origen: string
  destino: string
  usuario: string
}

// Alertas del sistema.
export interface AlertasDashboard {
  mantenimientos_pendientes: number
  activos_malos: number
  activos_en_reparacion: number
}

// Estructura completa de la respuesta del Dashboard.
export interface ResumenDashboard {
  estadisticas: EstadisticasDashboard
  categorias: CategoriaDashboard[]
  movimientos_recientes: MovimientoDashboard[]
  alertas: AlertasDashboard
}

// Consulta el resumen general del sistema.
export const obtenerResumenDashboard = async (): Promise<ResumenDashboard> => {
  const respuesta = await api.get<ResumenDashboard>('/dashboard/resumen')

  return respuesta.data
}

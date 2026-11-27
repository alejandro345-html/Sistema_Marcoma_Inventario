import api from './axios'

// Tipos de movimientos permitidos por el backend.
export type TipoMovimiento = 'Traslado' | 'Asignación' | 'Devolución'

// Estructura de ubicación devuelta por NestJS.
export interface UbicacionMovimiento {
  id: number
  nombre: string
}

// Estructura del responsable devuelta por NestJS.
export interface ResponsableMovimiento {
  id: number
  nombres: string
  apellidos: string
}

// Estructura del activo devuelta por NestJS.
export interface ActivoMovimiento {
  id: number
  codigo: string
  nombre: string
}

// Estructura del usuario que registra el movimiento.
export interface UsuarioMovimiento {
  id: number
  nombre_usuario?: string
  nombreUsuario?: string
}

// Estructura de un movimiento registrado.
export interface Movimiento {
  id: number
  activo: ActivoMovimiento
  ubicacion_origen: UbicacionMovimiento | null
  ubicacion_destino: UbicacionMovimiento
  responsable_origen: ResponsableMovimiento | null
  responsable_destino: ResponsableMovimiento | null
  tipo: TipoMovimiento
  motivo: string
  fecha_movimiento: string
  usuario: UsuarioMovimiento
}

// Datos necesarios para registrar un movimiento.
export interface CrearMovimiento {
  id_activo: number
  id_ubicacion_destino: number
  id_usuario: number
  tipo: TipoMovimiento
  motivo: string
  id_ubicacion_origen?: number
  id_responsable_destino?: number
}

// Obtener todos los movimientos registrados.
export const obtenerMovimientos = async (): Promise<Movimiento[]> => {
  const respuesta = await api.get('/movimientos')
  return respuesta.data
}

// Obtener un movimiento específico.
export const obtenerMovimiento = async (id: number): Promise<Movimiento> => {
  const respuesta = await api.get(`/movimientos/${id}`)
  return respuesta.data
}

// Registrar un nuevo movimiento.
export const registrarMovimiento = async (datos: CrearMovimiento): Promise<Movimiento> => {
  const respuesta = await api.post('/movimientos', datos)
  return respuesta.data
}

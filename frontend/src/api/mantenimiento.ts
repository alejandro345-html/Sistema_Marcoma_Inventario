import api from './axios'

// Tipos de mantenimiento.
export type TipoMantenimiento = 'Preventivo' | 'Correctivo'

// Estados de un mantenimiento.
export type EstadoMantenimiento = 'Pendiente' | 'En proceso' | 'Finalizado'

// Información del activo relacionado.
export interface ActivoMantenimiento {
  id: number
  codigo: string
  nombre: string
}

// Información del usuario que registra el mantenimiento.
export interface UsuarioMantenimiento {
  id: number
  usuario: string
  email?: string
  rol?: string
}

// Estructura de un mantenimiento recuperado del backend.
export interface Mantenimiento {
  id: number
  descripcion: string
  fecha_mantenimiento: string
  costo: number | string
  tipo: TipoMantenimiento
  estado: EstadoMantenimiento

  activo: ActivoMantenimiento
  usuario: UsuarioMantenimiento | null

  fecha_registro: string
}

// Datos para registrar un mantenimiento.
export interface CrearMantenimiento {
  id_activo: number
  id_usuario: number
  descripcion: string
  fecha_mantenimiento: string
  costo: number
  tipo: TipoMantenimiento
  estado: EstadoMantenimiento
}

// Datos para actualizar un mantenimiento.
// No incluye id_usuario: se conserva el usuario original.
export type ActualizarMantenimiento = Partial<Omit<CrearMantenimiento, 'id_usuario'>>

// Consulta todos los mantenimientos registrados.
export const obtenerMantenimientos = async (): Promise<Mantenimiento[]> => {
  const respuesta = await api.get<Mantenimiento[]>('/mantenimientos')
  return respuesta.data
}

// Consulta un mantenimiento por su identificador.
export const obtenerMantenimientoPorId = async (id: number): Promise<Mantenimiento> => {
  const respuesta = await api.get<Mantenimiento>(`/mantenimientos/${id}`)
  return respuesta.data
}

// Registra un nuevo mantenimiento.
export const registrarMantenimiento = async (datos: CrearMantenimiento) => {
  const respuesta = await api.post('/mantenimientos', datos)
  return respuesta.data
}

// Actualiza un mantenimiento existente.
export const actualizarMantenimiento = async (id: number, datos: ActualizarMantenimiento) => {
  const respuesta = await api.patch(`/mantenimientos/${id}`, datos)
  return respuesta.data
}

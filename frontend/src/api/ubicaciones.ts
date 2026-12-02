import api from './axios'

// Interfaz de ubicación
export interface Ubicacion {
  id: number
  nombre: string
  tipo: string
  descripcion: string | null
  totalActivos?: number
}

// Datos para registrar una ubicación
export interface CrearUbicacionDto {
  nombre: string
  tipo: string
  descripcion?: string
}

// Datos para actualizar una ubicación
export type ActualizarUbicacionDto = Partial<CrearUbicacionDto>

// Obtener todas las ubicaciones
export const obtenerUbicaciones = async (): Promise<Ubicacion[]> => {
  const respuesta = await api.get<Ubicacion[]>('/ubicaciones')
  return respuesta.data
}

// Obtener una ubicación por ID
export const obtenerUbicacionPorId = async (id: number): Promise<Ubicacion> => {
  const respuesta = await api.get<Ubicacion>(`/ubicaciones/${id}`)
  return respuesta.data
}

// Registrar una ubicación
export const registrarUbicacion = async (datos: CrearUbicacionDto): Promise<Ubicacion> => {
  const respuesta = await api.post<Ubicacion>('/ubicaciones', datos)
  return respuesta.data
}

// Actualizar una ubicación
export const actualizarUbicacion = async (
  id: number,
  datos: ActualizarUbicacionDto,
): Promise<Ubicacion> => {
  const respuesta = await api.patch<Ubicacion>(`/ubicaciones/${id}`, datos)
  return respuesta.data
}

// Eliminar una ubicación
export const eliminarUbicacion = async (id: number): Promise<void> => {
  await api.delete(`/ubicaciones/${id}`)
}

import api from './axios'

export interface Ubicacion {
  id: number
  nombre: string
  tipo: string
}

// Obtiene las ubicaciones registradas.
export const obtenerUbicaciones = async (): Promise<Ubicacion[]> => {
  const respuesta = await api.get<Ubicacion[]>('/ubicaciones')
  return respuesta.data
}

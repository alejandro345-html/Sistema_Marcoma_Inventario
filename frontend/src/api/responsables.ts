import api from './axios'

export interface Responsable {
  id: number
  nombres: string
  apellidos: string
  cargo: string
  telefono?: string
  email?: string
}

// Obtiene los responsables registrados.
export const obtenerResponsables = async (): Promise<Responsable[]> => {
  const respuesta = await api.get<Responsable[]>('/responsables')
  return respuesta.data
}

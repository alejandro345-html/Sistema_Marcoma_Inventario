import api from './axios'

// Representa un registro de baja obtenido desde el backend.
export interface Baja {
  id: number
  motivo: string
  observaciones?: string | null
  fecha_baja: string
  fecha_registro: string

  activo: {
    id: number
    codigo?: string
    nombre?: string
    denominacion?: string
    estado?: string
  }

  usuario: {
    id: number
    nombreUsuario?: string
    nombre_usuario?: string
    usuario?: string
  }
}

// Datos que se envían al backend para registrar una baja.
export interface CrearBaja {
  id_activo: number
  motivo: string
  observaciones?: string
  fecha_baja: string
  id_usuario: number
}

// Obtiene todos los registros de bajas.
export const obtenerBajas = async (): Promise<Baja[]> => {
  const respuesta = await api.get('/bajas')
  return respuesta.data
}

// Obtiene el detalle de una baja por su ID.
export const obtenerBajaPorId = async (id: number): Promise<Baja> => {
  const respuesta = await api.get(`/bajas/${id}`)
  return respuesta.data
}

// Registra una baja y el backend actualiza el estado del activo.
export const registrarBaja = async (datos: CrearBaja): Promise<Baja> => {
  const respuesta = await api.post('/bajas', datos)
  return respuesta.data
}

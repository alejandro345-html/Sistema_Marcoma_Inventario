import api from './axios'

// Estados de conservación de los activos.
export type EstadoActivo = 'Bueno' | 'Regular' | 'Malo' | 'En reparación' | 'Dado de baja'

// Información de una categoría relacionada.
export interface CategoriaActivo {
  id: number
  nombre: string
}

// Información de una ubicación relacionada.
export interface UbicacionActivo {
  id: number
  nombre: string
}

// Información de un responsable relacionado.
export interface ResponsableActivo {
  id: number
  nombres: string
  apellidos: string
}

// Estructura de un activo recuperado del backend.
export interface Activo {
  id: number
  codigo: string
  nombre: string
  descripcion: string | null
  marca: string | null
  modelo: string | null
  numero_serie: string | null
  fecha_adquisicion: string | null
  valor: number | string | null
  estado: EstadoActivo

  categoria: CategoriaActivo
  ubicacion: UbicacionActivo
  responsable: ResponsableActivo | null

  fecha_registro: string
}

// Consulta todos los activos registrados.
export const obtenerActivos = async (buscar?: string): Promise<Activo[]> => {
  const respuesta = await api.get<Activo[]>('/activos', {
    params: buscar ? { buscar } : {},
  })

  return respuesta.data
}

// Consulta un activo por su identificador.
export const obtenerActivoPorId = async (id: number): Promise<Activo> => {
  const respuesta = await api.get<Activo>(`/activos/${id}`)

  return respuesta.data
}

// Registra un nuevo activo.
export const registrarActivo = async (datos: object) => {
  const respuesta = await api.post('/activos', datos)

  return respuesta.data
}

// Actualiza un activo existente.
export const actualizarActivo = async (id: number, datos: object) => {
  const respuesta = await api.patch(`/activos/${id}`, datos)

  return respuesta.data
}

// Elimina un activo.
export const eliminarActivo = async (id: number) => {
  const respuesta = await api.delete(`/activos/${id}`)

  return respuesta.data
}

import api from './axios'

export interface Categoria {
  id: number
  nombre: string
}

// Obtiene las categorías registradas.
export const obtenerCategorias = async (): Promise<Categoria[]> => {
  const respuesta = await api.get<Categoria[]>('/categorias')
  return respuesta.data
}

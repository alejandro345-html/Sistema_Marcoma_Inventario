import api from './axios'

// ==========================================
// INTERFACES
// ==========================================

export interface Categoria {
  id: number
  nombre: string
  descripcion: string | null
  totalActivos?: number
}

// Datos para registrar una categoría.
export interface CrearCategoriaDto {
  nombre: string
  descripcion?: string
}

// Datos para actualizar una categoría.
export type ActualizarCategoriaDto = Partial<CrearCategoriaDto>

// ==========================================
// LISTAR CATEGORÍAS
// GET /categorias
// ==========================================

export const obtenerCategorias = async (): Promise<Categoria[]> => {
  const respuesta = await api.get<Categoria[]>('/categorias')

  return respuesta.data
}

// ==========================================
// BUSCAR CATEGORÍA POR ID
// GET /categorias/:id
// ==========================================

export const obtenerCategoriaPorId = async (id: number): Promise<Categoria> => {
  const respuesta = await api.get<Categoria>(`/categorias/${id}`)

  return respuesta.data
}

// ==========================================
// REGISTRAR CATEGORÍA
// POST /categorias
// ==========================================

export const registrarCategoria = async (datos: CrearCategoriaDto): Promise<Categoria> => {
  const respuesta = await api.post<Categoria>('/categorias', datos)

  return respuesta.data
}

// ==========================================
// ACTUALIZAR CATEGORÍA
// PATCH /categorias/:id
// ==========================================

export const actualizarCategoria = async (
  id: number,
  datos: ActualizarCategoriaDto,
): Promise<Categoria> => {
  const respuesta = await api.patch<Categoria>(`/categorias/${id}`, datos)

  return respuesta.data
}

// ==========================================
// ELIMINAR CATEGORÍA
// DELETE /categorias/:id
// ==========================================

export const eliminarCategoria = async (id: number): Promise<void> => {
  await api.delete(`/categorias/${id}`)
}

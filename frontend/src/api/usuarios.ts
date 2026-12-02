import api from './axios'

// Roles disponibles en el sistema
export type RolUsuario = 'Administrador' | 'Director' | 'Encargado'

// Datos que devuelve el backend
export interface Usuario {
  id: number
  usuario: string
  email: string
  rol: RolUsuario
  estado: boolean
  fecha_creacion: string
}

// Datos para registrar un usuario
export interface CrearUsuarioDto {
  usuario: string
  clave: string
  email: string
  rol: RolUsuario
}

// Datos para actualizar un usuario
export interface ActualizarUsuarioDto {
  usuario?: string
  clave?: string
  email?: string
  rol?: RolUsuario
}

// Obtener todos los usuarios
export const obtenerUsuarios = async (): Promise<Usuario[]> => {
  const respuesta = await api.get<Usuario[]>('/usuarios')
  return respuesta.data
}

// Obtener un usuario por ID
export const obtenerUsuarioPorId = async (id: number): Promise<Usuario> => {
  const respuesta = await api.get<Usuario>(`/usuarios/${id}`)
  return respuesta.data
}

// Registrar un usuario
export const registrarUsuario = async (datos: CrearUsuarioDto): Promise<Usuario> => {
  const respuesta = await api.post<Usuario>('/usuarios', datos)
  return respuesta.data
}

// Actualizar un usuario
export const actualizarUsuario = async (
  id: number,
  datos: ActualizarUsuarioDto,
): Promise<Usuario> => {
  const respuesta = await api.patch<Usuario>(`/usuarios/${id}`, datos)
  return respuesta.data
}

// Desactivar un usuario
export const desactivarUsuario = async (id: number) => {
  const respuesta = await api.delete(`/usuarios/${id}`)
  return respuesta.data
}

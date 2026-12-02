import { computed, ref } from 'vue'
import { defineStore } from 'pinia'
import api from '@/api/axios'

export interface UsuarioAutenticado {
  id: number
  usuario: string
  email: string
  rol: 'Administrador' | 'Director' | 'Encargado'
}

interface RespuestaLogin {
  access_token: string
  usuario: UsuarioAutenticado
}

const CLAVE_TOKEN = 'marcoma_token'
const CLAVE_USUARIO = 'marcoma_usuario'

export const useAuthStore = defineStore('auth', () => {
  const token = ref<string | null>(localStorage.getItem(CLAVE_TOKEN))

  const usuario = ref<UsuarioAutenticado | null>(null)

  const sesionVerificada = ref(false)

  const autenticado = computed(() => !!token.value && !!usuario.value)

  // Iniciar sesión
  const iniciarSesion = async (nombreUsuario: string, clave: string) => {
    const respuesta = await api.post<RespuestaLogin>('/auth/login', {
      usuario: nombreUsuario,
      clave,
    })

    token.value = respuesta.data.access_token
    usuario.value = respuesta.data.usuario

    localStorage.setItem(CLAVE_TOKEN, respuesta.data.access_token)
    localStorage.setItem(CLAVE_USUARIO, JSON.stringify(respuesta.data.usuario))

    sesionVerificada.value = true

    return respuesta.data.usuario
  }

  // Recuperar y verificar una sesión existente
  const verificarSesion = async (): Promise<boolean> => {
    if (sesionVerificada.value) {
      return autenticado.value
    }

    if (!token.value) {
      sesionVerificada.value = true
      return false
    }

    try {
      const respuesta = await api.get<UsuarioAutenticado>('/auth/perfil')

      usuario.value = respuesta.data

      localStorage.setItem(CLAVE_USUARIO, JSON.stringify(respuesta.data))

      sesionVerificada.value = true

      return true
    } catch {
      cerrarSesion()
      sesionVerificada.value = true
      return false
    }
  }

  // Cerrar sesión
  const cerrarSesion = () => {
    token.value = null
    usuario.value = null

    localStorage.removeItem(CLAVE_TOKEN)
    localStorage.removeItem(CLAVE_USUARIO)

    sesionVerificada.value = true
  }

  return {
    token,
    usuario,
    autenticado,
    sesionVerificada,
    iniciarSesion,
    verificarSesion,
    cerrarSesion,
  }
})

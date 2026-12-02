import axios from 'axios'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Enviar automáticamente el token en las peticiones
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('marcoma_token')

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

// Gestionar sesiones expiradas
api.interceptors.response.use(
  (respuesta) => respuesta,
  (error) => {
    const esLogin = error.config?.url?.includes('/auth/login')

    if (error.response?.status === 401 && !esLogin && window.location.pathname !== '/login') {
      localStorage.removeItem('marcoma_token')
      localStorage.removeItem('marcoma_usuario')

      window.location.assign('/login')
    }

    return Promise.reject(error)
  },
)

export default api

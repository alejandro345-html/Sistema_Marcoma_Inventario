import { createRouter, createWebHistory } from 'vue-router'

import { useAuthStore } from '@/stores/auth'

import MainLayout from '@/layouts/MainLayout.vue'
import LoginView from '@/views/LoginView.vue'

import DashboardView from '@/views/DashboardView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [
    {
      path: '/login',
      name: 'login',
      component: LoginView,
    },

    {
      path: '/',
      component: MainLayout,
      meta: { requiereAutenticacion: true },

      children: [
        {
          path: '',
          name: 'dashboard',
          component: DashboardView,
        },
        {
          path: 'activos',
          name: 'activos',
          component: () => import('../views/ActivosView.vue'),
        },
        {
          path: '/categorias',
          name: 'Categorias',
          component: () => import('../views/CategoriasView.vue'),
        },
        {
          path: 'ubicaciones',
          name: 'ubicaciones',
          component: () => import('../views/UbicacionesView.vue'),
        },
        {
          path: 'responsables',
          name: 'responsables',
          component: () => import('../views/ResponsablesView.vue'),
        },
        {
          path: 'movimientos',
          name: 'movimientos',
          component: () => import('../views/MovimientosView.vue'),
        },
        {
          path: 'mantenimientos',
          name: 'mantenimientos',
          component: () => import('../views/MantenimientosView.vue'),
        },
        {
          path: 'bajas',
          name: 'bajas',
          component: () => import('../views/BajasView.vue'),
        },
        {
          path: 'usuarios',
          name: 'usuarios',
          component: () => import('../views/UsuariosView.vue'),
        },
      ],
    },
  ],
})

// Protección de rutas
router.beforeEach(async (to) => {
  const authStore = useAuthStore()

  const requiereAutenticacion = to.matched.some((registro) => registro.meta.requiereAutenticacion)

  const sesionValida = await authStore.verificarSesion()

  if (requiereAutenticacion && !sesionValida) {
    return {
      name: 'login',
      query: { redirect: to.fullPath },
    }
  }

  if (to.name === 'login' && sesionValida) {
    return { name: 'dashboard' }
  }

  return true
})

export default router

import { createRouter, createWebHistory } from 'vue-router'
import MainLayout from '../layouts/MainLayout.vue'
import DashboardView from '../views/DashboardView.vue'
import PlaceholderView from '../views/PlaceholderView.vue'
import ActivosView from '../views/ActivosView.vue'
import MovimientosView from '../views/MovimientosView.vue'
import BajasView from '@/views/BajasView.vue'
import ResponsablesView from '@/views/ResponsablesView.vue'

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),

  routes: [
    {
      path: '/',
      component: MainLayout,
      children: [
        {
          path: '',
          name: 'dashboard',
          component: DashboardView,
        },
        {
          path: 'activos',
          name: 'activos',
          component: ActivosView,
        },
        {
          path: 'categorias',
          name: 'categorias',
          component: PlaceholderView,
          meta: { titulo: 'Categorías' },
        },
        {
          path: 'ubicaciones',
          name: 'ubicaciones',
          component: PlaceholderView,
          meta: { titulo: 'Ubicaciones' },
        },
        {
          path: 'responsables',
          name: 'responsables',
          component: ResponsablesView,
        },
        {
          path: 'movimientos',
          name: 'movimientos',
          component: MovimientosView,
        },
        {
          path: 'mantenimientos',
          name: 'mantenimientos',
          component: PlaceholderView,
          meta: { titulo: 'Mantenimientos' },
        },
        {
          path: 'bajas',
          name: 'bajas',
          component: BajasView,
        },
        {
          path: 'usuarios',
          name: 'usuarios',
          component: PlaceholderView,
          meta: { titulo: 'Usuarios' },
        },
      ],
    },
  ],
})

export default router

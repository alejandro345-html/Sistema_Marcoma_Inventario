<script setup lang="ts">
import { ref } from 'vue'
import { RouterLink, RouterView, useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

// Sesión del usuario
const authStore = useAuthStore()
const router = useRouter()

// Controla el menú en pantallas pequeñas
const menuAbierto = ref(false)

// Cerrar el menú móvil
const cerrarMenu = () => {
  menuAbierto.value = false
}

// Cerrar sesión
const salir = () => {
  authStore.cerrarSesion()
  router.replace('/login')
}
</script>

<template>
  <div class="layout">
    <!-- Fondo para cerrar el menú en móviles -->
    <div v-if="menuAbierto" class="overlay" @click="cerrarMenu"></div>

    <!-- Menú lateral -->
    <aside class="sidebar" :class="{ 'sidebar-abierto': menuAbierto }">
      <!-- Identidad del sistema -->
      <div class="sidebar-brand">
        <img src="/public/Logo.ico" alt="Logo de Marcoma" class="brand-logo" />

        <div class="brand-text">
          <h2>Marcoma</h2>
          <span>Gestión de activos</span>
        </div>
      </div>

      <!-- Navegación -->
      <nav class="sidebar-nav">
        <span class="nav-label">GENERAL</span>

        <RouterLink
          to="/"
          class="nav-item"
          exact-active-class="router-link-active"
          @click="cerrarMenu"
        >
          <span class="nav-icon">▦</span>
          <span>Estadistica</span>
        </RouterLink>

        <span class="nav-label">ADMINISTRACIÓN</span>

        <RouterLink to="/activos" class="nav-item" @click="cerrarMenu">
          <span class="nav-icon">▣</span>
          <span>Activos</span>
        </RouterLink>

        <RouterLink to="/categorias" class="nav-item" @click="cerrarMenu">
          <span class="nav-icon">▤</span>
          <span>Categorías</span>
        </RouterLink>

        <RouterLink to="/ubicaciones" class="nav-item" @click="cerrarMenu">
          <span class="nav-icon">⌖</span>
          <span>Ubicaciones</span>
        </RouterLink>

        <RouterLink to="/responsables" class="nav-item" @click="cerrarMenu">
          <span class="nav-icon">♙</span>
          <span>Responsables</span>
        </RouterLink>

        <span class="nav-label">GESTIÓN</span>

        <RouterLink to="/movimientos" class="nav-item" @click="cerrarMenu">
          <span class="nav-icon">⇄</span>
          <span>Movimientos</span>
        </RouterLink>

        <RouterLink to="/mantenimientos" class="nav-item" @click="cerrarMenu">
          <span class="nav-icon">⚙</span>
          <span>Mantenimientos</span>
        </RouterLink>

        <RouterLink to="/bajas" class="nav-item" @click="cerrarMenu">
          <span class="nav-icon">⊗</span>
          <span>Bajas</span>
        </RouterLink>

        <span class="nav-label">SISTEMA</span>

        <RouterLink to="/usuarios" class="nav-item" @click="cerrarMenu">
          <span class="nav-icon">♙</span>
          <span>Usuarios</span>
        </RouterLink>
      </nav>

      <!-- Información inferior -->
      <div class="sidebar-footer">
        <div class="footer-indicator"></div>

        <div>
          <strong>Sistema de activos</strong>
          <span>Unidad Educativa Marcoma</span>
        </div>
      </div>
    </aside>

    <!-- Área principal -->
    <div class="main-area">
      <!-- Barra superior -->
      <header class="topbar">
        <button class="btn-menu" @click="menuAbierto = !menuAbierto" aria-label="Abrir menú">
          ☰
        </button>

        <div class="topbar-title">
          <span>Unidad Educativa Marcoma</span>
        </div>

        <div class="topbar-user">
          <div class="avatar">
            {{ authStore.usuario?.usuario?.charAt(0).toUpperCase() || 'U' }}
          </div>

          <div class="user-info">
            <strong>{{ authStore.usuario?.usuario }}</strong>
            <span>{{ authStore.usuario?.rol }}</span>
          </div>

          <button class="btn-cerrar-sesion" type="button" title="Cerrar sesión" @click="salir">
            <i class="bi bi-box-arrow-right"></i>
            <span>Salir</span>
          </button>
        </div>
      </header>

      <!-- Contenido de las rutas -->
      <div class="content">
        <RouterView />
      </div>
    </div>
  </div>
</template>

<style scoped>
/* Estructura general */
.layout {
  min-height: 100vh;
  display: flex;
  background: #f1f4f7;
  color: #243447;
}

/* Menú lateral */
.sidebar {
  width: 260px;
  min-width: 260px;
  background: #243447;
  color: white;
  display: flex;
  flex-direction: column;
  min-height: 100vh;
  position: sticky;
  top: 0;
  height: 100vh;
}

/* Identidad */
.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 26px 22px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

/* Identidad del sistema */
.sidebar-brand {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 20px 22px;
  border-bottom: 1px solid rgba(255, 255, 255, 0.08);
}

.brand-logo {
  width: 52px;
  height: 52px;
  object-fit: contain;
  flex-shrink: 0;
}

.brand-text h2 {
  margin: 0 0 4px;
  font-size: 18px;
}

.brand-text span {
  font-size: 11px;
  color: #aab8c8;
}

.brand-text h2 {
  margin: 0 0 4px;
  font-size: 18px;
}

.brand-text span {
  font-size: 11px;
  color: #aab8c8;
}

/* Navegación */
.sidebar-nav {
  flex: 1;
  padding: 20px 14px;
  overflow-y: auto;

  /* Estilizado de la barra de desplazamiento */
  scrollbar-width: thin;
  scrollbar-color: rgba(255, 255, 255, 0.18) transparent;
}

/* Chrome, Edge y navegadores basados en Chromium */
.sidebar-nav::-webkit-scrollbar {
  width: 5px;
}

.sidebar-nav::-webkit-scrollbar-track {
  background: transparent;
}

.sidebar-nav::-webkit-scrollbar-thumb {
  background: rgba(255, 255, 255, 0.18);
  border-radius: 10px;
}

.sidebar-nav::-webkit-scrollbar-thumb:hover {
  background: rgba(255, 255, 255, 0.35);
}

.nav-label {
  display: block;
  color: #8fa0b3;
  font-size: 10px;
  font-weight: 700;
  letter-spacing: 1.1px;
  padding: 18px 10px 10px;
}

.nav-item {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 12px 14px;
  color: #c8d3df;
  text-decoration: none;
  border-radius: 8px;
  font-size: 14px;
  margin-bottom: 4px;
  transition: 0.2s;
}

.nav-item:hover {
  background: rgba(255, 255, 255, 0.08);
  color: white;
}

.nav-item.router-link-active {
  background: #e0a458;
  color: #243447;
  font-weight: 700;
}

.nav-icon {
  width: 22px;
  text-align: center;
  font-size: 18px;
}

/* Pie del menú */
.sidebar-footer {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 18px;
  border-top: 1px solid rgba(255, 255, 255, 0.08);
}

.footer-indicator {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: #65c18c;
}

.sidebar-footer div:last-child {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.sidebar-footer strong {
  font-size: 12px;
}

.sidebar-footer span {
  font-size: 10px;
  color: #aab8c8;
}

/* Área central */
.main-area {
  flex: 1;
  min-width: 0;
}

/* Barra superior */
.topbar {
  height: 76px;
  background: white;
  border-bottom: 1px solid #e5eaf0;
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 30px;
}

.topbar-title {
  font-size: 14px;
  font-weight: 600;
  color: #536477;
}

.topbar-user {
  display: flex;
  align-items: center;
  gap: 12px;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  background: #e8edf3;
  color: #243447;
  display: grid;
  place-items: center;
  font-weight: 700;
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.user-info strong {
  font-size: 13px;
}

.user-info span {
  font-size: 11px;
  color: #94a3b8;
}

/* Contenido */
.content {
  min-height: calc(100vh - 76px);
}

/* Botón móvil */
.btn-menu {
  display: none;
  border: none;
  background: none;
  font-size: 23px;
  cursor: pointer;
  color: #243447;
}

/* Overlay */
.overlay {
  display: none;
}

/* Responsive */
@media (max-width: 850px) {
  .sidebar {
    position: fixed;
    left: -260px;
    top: 0;
    z-index: 100;
    transition: left 0.25s ease;
  }

  .sidebar.sidebar-abierto {
    left: 0;
  }

  .btn-menu {
    display: block;
  }

  .topbar {
    padding: 0 18px;
    gap: 15px;
  }

  .overlay {
    display: block;
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.45);
    z-index: 99;
  }
}

@media (max-width: 500px) {
  .topbar-title {
    display: none;
  }

  .user-info {
    display: none;
  }
}

.btn-cerrar-sesion {
  display: inline-flex;
  align-items: center;
  gap: 7px;
  padding: 9px 12px;
  margin-left: 12px;
  border: 1px solid #e2e8ef;
  border-radius: 8px;
  background: white;
  color: #a33a32;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}

.btn-cerrar-sesion:hover {
  background: #fff1f0;
  border-color: #f3d1ce;
}

.btn-cerrar-sesion i {
  font-size: 16px;
}

@media (max-width: 500px) {
  .btn-cerrar-sesion {
    padding: 9px;
    margin-left: 0;
  }

  .btn-cerrar-sesion span {
    display: none;
  }
}
</style>

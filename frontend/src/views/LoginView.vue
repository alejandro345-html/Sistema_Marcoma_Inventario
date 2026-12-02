<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from '@/stores/auth'

const router = useRouter()
const authStore = useAuthStore()

const usuario = ref('')
const clave = ref('')

const cargando = ref(false)
const mostrarClave = ref(false)
const error = ref('')

const iniciarSesion = async () => {
  error.value = ''

  if (!usuario.value.trim() || !clave.value) {
    error.value = 'Ingresa tu usuario y contraseña.'
    return
  }

  cargando.value = true

  try {
    await authStore.iniciarSesion(usuario.value.trim(), clave.value)

    await router.replace('/')
  } catch (err: any) {
    error.value =
      err.response?.data?.message || 'No fue posible iniciar sesión. Verifica tus credenciales.'
  } finally {
    cargando.value = false
  }
}
</script>

<template>
  <main class="login-page">
    <section class="login-card">
      <div class="login-brand">
        <img src="/public/Logo.ico" alt="Logo de la Unidad Educativa Marcoma" class="login-logo" />

        <h1>Marcoma</h1>
        <p>Sistema de Gestión de Activos Fijos</p>
      </div>

      <div class="login-heading">
        <h2>Iniciar sesión</h2>
        <p>Ingresa tus credenciales para acceder al sistema.</p>
      </div>

      <form @submit.prevent="iniciarSesion">
        <div class="campo">
          <label for="usuario">Nombre de usuario</label>

          <div class="input-icono">
            <i class="bi bi-person"></i>

            <input
              id="usuario"
              v-model="usuario"
              type="text"
              placeholder="Ingresa tu usuario"
              autocomplete="username"
              maxlength="50"
              required
            />
          </div>
        </div>

        <div class="campo">
          <label for="clave">Contraseña</label>

          <div class="input-icono">
            <i class="bi bi-lock"></i>

            <input
              id="clave"
              v-model="clave"
              :type="mostrarClave ? 'text' : 'password'"
              placeholder="Ingresa tu contraseña"
              autocomplete="current-password"
              required
            />

            <button
              type="button"
              class="btn-mostrar"
              @click="mostrarClave = !mostrarClave"
              :aria-label="mostrarClave ? 'Ocultar contraseña' : 'Mostrar contraseña'"
            >
              <i :class="mostrarClave ? 'bi bi-eye-slash' : 'bi bi-eye'"></i>
            </button>
          </div>
        </div>

        <div v-if="error" class="mensaje-error">
          <i class="bi bi-exclamation-circle"></i>
          {{ error }}
        </div>

        <button class="btn-login" type="submit" :disabled="cargando">
          <i v-if="cargando" class="bi bi-arrow-repeat"></i>

          {{ cargando ? 'Verificando...' : 'Ingresar al sistema' }}
        </button>
      </form>

      <div class="login-footer">Unidad Educativa Marcoma</div>
    </section>
  </main>
</template>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 24px;
  box-sizing: border-box;
  background: #f1f4f7;
}

.login-card {
  width: 100%;
  max-width: 430px;
  padding: 38px;
  box-sizing: border-box;
  background: white;
  border: 1px solid #e2e8ef;
  border-radius: 15px;
  box-shadow: 0 12px 35px rgba(36, 52, 71, 0.08);
}

.login-brand {
  text-align: center;
  margin-bottom: 35px;
}

.login-logo {
  width: 100px;
  height: 100px;
  margin: 0 auto 14px;
  display: block;
  object-fit: contain;
}

.login-brand h1 {
  margin: 0;
  font-size: 25px;
  font-weight: 800;
  color: #243447;
}

.login-brand p {
  margin: 7px 0 0;
  color: #718096;
  font-size: 13px;
}

.login-heading {
  margin-bottom: 25px;
}

.login-heading h2 {
  margin: 0 0 7px;
  font-size: 21px;
  color: #243447;
  font-weight: 700;
}

.login-heading p {
  margin: 0;
  font-size: 13px;
  color: #718096;
}

.campo {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 19px;
}

.campo label {
  font-size: 13px;
  font-weight: 600;
  color: #243447;
}

.input-icono {
  height: 46px;
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 0 13px;
  border: 1px solid #dce3eb;
  border-radius: 8px;
}

.input-icono:focus-within {
  border-color: #e0a458;
  box-shadow: 0 0 0 3px rgba(224, 164, 88, 0.15);
}

.input-icono > i {
  color: #718096;
  font-size: 17px;
}

.input-icono input {
  width: 100%;
  min-width: 0;
  border: none;
  outline: none;
  color: #243447;
  font-size: 14px;
}

.btn-mostrar {
  border: none;
  background: transparent;
  color: #718096;
  cursor: pointer;
  font-size: 17px;
}

.mensaje-error {
  display: flex;
  gap: 9px;
  align-items: center;
  padding: 12px;
  margin-bottom: 17px;
  border: 1px solid #f3d1ce;
  border-radius: 8px;
  background: #fff1f0;
  color: #a33a32;
  font-size: 12px;
}

.btn-login {
  width: 100%;
  height: 46px;
  border: 1px solid #e0a458;
  border-radius: 8px;
  background: #e0a458;
  color: #243447;
  font-size: 14px;
  font-weight: 700;
  cursor: pointer;
  transition: 0.2s;
}

.btn-login:hover:not(:disabled) {
  background: #d29143;
}

.btn-login:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.login-footer {
  margin-top: 28px;
  padding-top: 18px;
  border-top: 1px solid #edf1f5;
  text-align: center;
  color: #94a3b8;
  font-size: 12px;
}

@media (max-width: 480px) {
  .login-card {
    padding: 25px 20px;
  }
}
</style>

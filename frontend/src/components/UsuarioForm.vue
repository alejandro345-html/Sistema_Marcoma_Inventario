<script setup lang="ts">
import { computed, reactive, watch } from 'vue'
import type { Usuario, RolUsuario } from '@/api/usuarios'

interface Props {
  mostrar: boolean
  usuario?: Usuario | null
  guardando?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  usuario: null,
  guardando: false,
})

interface DatosFormulario {
  usuario: string
  email: string
  clave?: string
  rol: RolUsuario
}

const emit = defineEmits<{
  (e: 'guardar', datos: DatosFormulario): void
  (e: 'cerrar'): void
}>()

const esEdicion = computed(() => !!props.usuario)

const formulario = reactive({
  usuario: '',
  email: '',
  clave: '',
  rol: 'Encargado' as RolUsuario,
})

// Limpiar los campos
const limpiarFormulario = () => {
  formulario.usuario = ''
  formulario.email = ''
  formulario.clave = ''
  formulario.rol = 'Encargado'
}

// Cargar los datos del usuario seleccionado
const cargarUsuario = () => {
  if (props.usuario) {
    formulario.usuario = props.usuario.usuario
    formulario.email = props.usuario.email
    formulario.clave = ''
    formulario.rol = props.usuario.rol
  } else {
    limpiarFormulario()
  }
}

// Preparar el formulario al abrirlo
watch(
  () => props.mostrar,
  (visible) => {
    if (visible) cargarUsuario()
  },
)

watch(
  () => props.usuario,
  () => {
    if (props.mostrar) cargarUsuario()
  },
)

// Enviar los datos al componente principal
const enviarFormulario = () => {
  const datos: DatosFormulario = {
    usuario: formulario.usuario.trim(),
    email: formulario.email.trim(),
    rol: formulario.rol,
  }

  // Enviar contraseña solamente si se escribió
  if (formulario.clave.trim()) {
    datos.clave = formulario.clave
  }

  emit('guardar', datos)
}
</script>

<template>
  <div v-if="mostrar" class="modal-overlay" @click.self="emit('cerrar')">
    <div class="modal-usuario">
      <!-- Encabezado -->
      <div class="modal-encabezado">
        <div>
          <h2>{{ esEdicion ? 'Editar usuario' : 'Nuevo usuario' }}</h2>
          <p>
            {{
              esEdicion
                ? 'Modifica los datos de la cuenta de acceso.'
                : 'Registra una nueva cuenta de acceso al sistema.'
            }}
          </p>
        </div>

        <button
          class="btn-cerrar"
          type="button"
          title="Cerrar"
          :disabled="guardando"
          @click="emit('cerrar')"
        >
          <i class="bi bi-x-lg"></i>
        </button>
      </div>

      <!-- Formulario -->
      <form @submit.prevent="enviarFormulario">
        <div class="formulario-grid">
          <div class="campo">
            <label for="usuario">Nombre de usuario</label>
            <input
              id="usuario"
              v-model="formulario.usuario"
              type="text"
              placeholder="Ej. administrador"
              maxlength="50"
              autocomplete="username"
              required
            />
          </div>

          <div class="campo">
            <label for="email">Correo electrónico</label>
            <input
              id="email"
              v-model="formulario.email"
              type="email"
              placeholder="Ej. usuario@correo.com"
              maxlength="100"
              autocomplete="email"
              required
            />
          </div>

          <div class="campo">
            <label for="clave">
              Contraseña
              <span v-if="esEdicion">(Opcional)</span>
            </label>

            <input
              id="clave"
              v-model="formulario.clave"
              type="password"
              :placeholder="esEdicion ? 'Dejar vacío para mantener' : 'Ingrese una contraseña'"
              :required="!esEdicion"
              minlength="6"
              maxlength="100"
              :autocomplete="esEdicion ? 'new-password' : 'new-password'"
            />

            <small v-if="esEdicion"> Solo ingresa una contraseña si deseas cambiarla. </small>
          </div>

          <div class="campo">
            <label for="rol">Rol de usuario</label>
            <select id="rol" v-model="formulario.rol" required>
              <option value="Administrador">Administrador</option>
              <option value="Director">Director</option>
              <option value="Encargado">Encargado</option>
            </select>
          </div>
        </div>

        <!-- Botones -->
        <div class="modal-footer">
          <button type="button" class="btn-cancelar" :disabled="guardando" @click="emit('cerrar')">
            Cancelar
          </button>

          <button type="submit" class="btn-guardar" :disabled="guardando">
            <i class="bi bi-check-lg"></i>
            {{
              guardando ? 'Guardando...' : esEdicion ? 'Actualizar usuario' : 'Registrar usuario'
            }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<style scoped>
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(22, 33, 46, 0.55);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  z-index: 1000;
  overflow-y: auto;
}

.modal-usuario {
  width: 100%;
  max-width: 650px;
  background: white;
  border-radius: 14px;
  box-shadow: 0 15px 40px rgba(0, 0, 0, 0.2);
  overflow: hidden;
  margin: auto;
}

.modal-encabezado {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 24px;
  border-bottom: 1px solid #e2e8ef;
}

.modal-encabezado h2 {
  margin: 0 0 6px;
  font-size: 21px;
  font-weight: 700;
  color: #243447;
}

.modal-encabezado p {
  margin: 0;
  color: #718096;
  font-size: 14px;
}

.btn-cerrar {
  width: 35px;
  height: 35px;
  border: none;
  border-radius: 8px;
  background: #f1f4f7;
  color: #243447;
  cursor: pointer;
}

.btn-cerrar:hover {
  background: #e2e8ef;
}

.formulario-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
  padding: 24px;
}

.campo {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.campo label {
  font-size: 13px;
  font-weight: 600;
  color: #243447;
}

.campo label span {
  color: #718096;
  font-weight: 400;
}

.campo input,
.campo select {
  width: 100%;
  box-sizing: border-box;
  padding: 10px 12px;
  border: 1px solid #dce3eb;
  border-radius: 8px;
  outline: none;
  font-size: 14px;
  background: white;
  color: #243447;
}

.campo input:focus,
.campo select:focus {
  border-color: #e0a458;
  box-shadow: 0 0 0 3px rgba(224, 164, 88, 0.15);
}

.campo small {
  font-size: 12px;
  color: #718096;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 20px 24px;
  border-top: 1px solid #e2e8ef;
  background: #f1f4f7;
}

.btn-cancelar,
.btn-guardar {
  padding: 10px 16px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}

.btn-cancelar {
  background: white;
  color: #243447;
  border: 1px solid #dce3eb;
}

.btn-cancelar:hover {
  background: #edf1f5;
}

.btn-guardar {
  background: #e0a458;
  color: #243447;
  border: 1px solid #e0a458;
}

.btn-guardar:hover {
  background: #d29143;
}

.btn-guardar:disabled,
.btn-cancelar:disabled,
.btn-cerrar:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

@media (max-width: 600px) {
  .formulario-grid {
    grid-template-columns: 1fr;
    padding: 18px;
  }

  .modal-encabezado {
    padding: 18px;
  }

  .modal-footer {
    padding: 16px 18px;
  }
}
</style>

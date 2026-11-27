<template>
  <!-- FONDO DEL MODAL -->
  <div class="modal-overlay" @click.self="cerrar">
    <!-- FORMULARIO -->
    <div class="modal-formulario">
      <!-- ENCABEZADO -->
      <div class="form-header">
        <div>
          <h2>{{ responsable ? 'Editar responsable' : 'Nuevo responsable' }}</h2>
          <p>
            {{
              responsable
                ? 'Modifique los datos del responsable.'
                : 'Complete los datos para registrar un responsable.'
            }}
          </p>
        </div>

        <button type="button" class="btn-cerrar" @click="cerrar">×</button>
      </div>

      <!-- FORMULARIO -->
      <form @submit.prevent="guardar">
        <div class="form-body">
          <!-- NOMBRES -->
          <div class="campo">
            <label for="nombres">Nombres <span>*</span></label>
            <input
              id="nombres"
              v-model.trim="form.nombres"
              type="text"
              placeholder="Ingrese los nombres"
              maxlength="100"
              required
            />
          </div>

          <!-- APELLIDOS -->
          <div class="campo">
            <label for="apellidos">Apellidos <span>*</span></label>
            <input
              id="apellidos"
              v-model.trim="form.apellidos"
              type="text"
              placeholder="Ingrese los apellidos"
              maxlength="100"
              required
            />
          </div>

          <!-- CARGO -->
          <div class="campo">
            <label for="cargo">Cargo <span>*</span></label>
            <input
              id="cargo"
              v-model.trim="form.cargo"
              type="text"
              placeholder="Ej. Director, Profesor"
              maxlength="100"
              required
            />
          </div>

          <!-- TELÉFONO -->
          <div class="campo">
            <label for="telefono">Teléfono</label>
            <input
              id="telefono"
              v-model.trim="form.telefono"
              type="text"
              placeholder="Ej. 72456789"
              maxlength="20"
            />
          </div>

          <!-- CORREO -->
          <div class="campo campo-completo">
            <label for="email">Correo electrónico</label>
            <input
              id="email"
              v-model.trim="form.email"
              type="email"
              placeholder="Ej. responsable@correo.com"
              maxlength="150"
            />
          </div>

          <!-- ERROR -->
          <div v-if="errorFormulario" class="mensaje-error-formulario">
            {{ errorFormulario }}
          </div>
        </div>

        <!-- PIE -->
        <div class="form-footer">
          <button type="button" class="btn-cancelar" @click="cerrar" :disabled="guardando">
            Cancelar
          </button>

          <button type="submit" class="btn-guardar" :disabled="guardando">
            {{
              guardando ? 'Guardando...' : responsable ? 'Guardar cambios' : 'Registrar responsable'
            }}
          </button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue'

interface Responsable {
  id: number
  nombres: string
  apellidos: string
  cargo: string
  telefono?: string | null
  email?: string | null
  estado: boolean
}

interface ResponsablePayload {
  nombres: string
  apellidos: string
  cargo: string
  telefono: string | null
  email: string | null
}

const props = defineProps<{
  responsable: Responsable | null
  guardando?: boolean
}>()

const emit = defineEmits<{
  guardar: [datos: ResponsablePayload]
  cerrar: []
}>()

const errorFormulario = ref('')

const form = reactive({
  nombres: '',
  apellidos: '',
  cargo: '',
  telefono: '',
  email: '',
})

// =====================================================
// CARGAR DATOS AL EDITAR
// =====================================================
function cargarDatos() {
  errorFormulario.value = ''

  form.nombres = props.responsable?.nombres || ''
  form.apellidos = props.responsable?.apellidos || ''
  form.cargo = props.responsable?.cargo || ''
  form.telefono = props.responsable?.telefono || ''
  form.email = props.responsable?.email || ''
}

watch(
  () => props.responsable,
  () => cargarDatos(),
  { immediate: true },
)

// =====================================================
// GUARDAR
// =====================================================
function guardar() {
  errorFormulario.value = ''

  if (!form.nombres || !form.apellidos || !form.cargo) {
    errorFormulario.value = 'Complete los campos obligatorios.'
    return
  }

  const datos: ResponsablePayload = {
    nombres: form.nombres,
    apellidos: form.apellidos,
    cargo: form.cargo,
    telefono: form.telefono || null,
    email: form.email || null,
  }

  emit('guardar', datos)
}

// =====================================================
// CERRAR
// =====================================================
function cerrar() {
  emit('cerrar')
}
</script>

<style scoped>
/* =====================================================
   FONDO
===================================================== */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(19, 31, 45, 0.55);
  display: grid;
  place-items: center;
  padding: 20px;
  z-index: 3000;
  overflow-y: auto;
}

/* =====================================================
   VENTANA
===================================================== */
.modal-formulario {
  width: 100%;
  max-width: 600px;
  background: white;
  border-radius: 14px;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
  overflow: hidden;
  margin: auto;
}

/* =====================================================
   ENCABEZADO
===================================================== */
.form-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 15px;
  padding: 22px;
  border-bottom: 1px solid #e2e8f0;
}

.form-header h2 {
  margin: 0 0 6px;
  color: #243447;
  font-size: 20px;
  font-weight: 700;
}

.form-header p {
  margin: 0;
  font-size: 13px;
  color: #64748b;
}

.btn-cerrar {
  border: none;
  background: transparent;
  color: #64748b;
  font-size: 28px;
  cursor: pointer;
  line-height: 1;
}

/* =====================================================
   CUERPO
===================================================== */
.form-body {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 20px;
  padding: 24px;
}

.campo {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.campo-completo {
  grid-column: 1 / -1;
}

.campo label {
  font-size: 13px;
  font-weight: 600;
  color: #243447;
}

.campo label span {
  color: #c04444;
}

.campo input {
  width: 100%;
  box-sizing: border-box;
  padding: 12px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 13px;
  outline: none;
  transition: 0.2s;
  color: #243447;
  background: white;
}

.campo input:focus {
  border-color: #e0a458;
  box-shadow: 0 0 0 3px rgba(224, 164, 88, 0.12);
}

.campo input::placeholder {
  color: #94a3b8;
}

/* =====================================================
   ERROR
===================================================== */
.mensaje-error-formulario {
  grid-column: 1 / -1;
  padding: 12px;
  border-radius: 8px;
  background: #fceaea;
  color: #a83232;
  font-size: 13px;
}

/* =====================================================
   PIE
===================================================== */
.form-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 18px 22px;
  border-top: 1px solid #e2e8f0;
}

.btn-cancelar,
.btn-guardar {
  padding: 11px 16px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}

.btn-cancelar {
  background: white;
  color: #475569;
  border: 1px solid #cbd5e1;
}

.btn-cancelar:hover {
  background: #f1f4f7;
}

.btn-guardar {
  background: #243447;
  color: white;
  border: 1px solid #243447;
}

.btn-guardar:hover {
  background: #344b63;
}

.btn-guardar:disabled,
.btn-cancelar:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* =====================================================
   RESPONSIVE
===================================================== */
@media (max-width: 600px) {
  .form-body {
    grid-template-columns: 1fr;
  }

  .campo-completo {
    grid-column: auto;
  }

  .form-footer {
    flex-direction: column-reverse;
  }

  .form-footer button {
    width: 100%;
  }
}
</style>

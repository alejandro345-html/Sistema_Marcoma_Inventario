<template>
  <Teleport to="body">
    <div class="ubicacion-modal-overlay" @click.self="cerrar">
      <div class="ubicacion-modal-window">
        <!-- ENCABEZADO -->
        <div class="modal-header">
          <div>
            <h2>{{ ubicacion ? 'Editar ubicación' : 'Registrar ubicación' }}</h2>
            <p>
              {{
                ubicacion
                  ? 'Modifique la información de la ubicación seleccionada.'
                  : 'Complete los datos para registrar una nueva ubicación.'
              }}
            </p>
          </div>

          <button class="btn-cerrar" type="button" @click="cerrar" aria-label="Cerrar formulario">
            &times;
          </button>
        </div>

        <!-- INFORMACIÓN DE LA UBICACIÓN -->
        <div v-if="ubicacion" class="ubicacion-seleccionada">
          <div class="icono-ubicacion">
            <span>⌂</span>
          </div>

          <div class="info-ubicacion">
            <span class="etiqueta">Ubicación seleccionada</span>
            <h3>{{ ubicacion.nombre }}</h3>
            <p>ID de registro: {{ ubicacion.id }}</p>
          </div>
        </div>

        <!-- FORMULARIO -->
        <form @submit.prevent="guardar">
          <div class="form-grid">
            <!-- NOMBRE -->
            <div class="campo campo-completo">
              <label for="nombre">Nombre de la ubicación *</label>

              <input
                id="nombre"
                v-model="form.nombre"
                type="text"
                maxlength="100"
                placeholder="Ej. Laboratorio de Informática"
                autocomplete="off"
                required
              />

              <span class="texto-ayuda">
                Ingrese el nombre del ambiente físico. Máximo 100 caracteres.
              </span>
            </div>

            <!-- TIPO -->
            <div class="campo campo-completo">
              <label for="tipo">Tipo de ubicación *</label>

              <select id="tipo" v-model="form.tipo" required>
                <option value="" disabled>Seleccione el tipo de ubicación</option>
                <option value="Aula">Aula</option>
                <option value="Laboratorio">Laboratorio</option>
                <option value="Oficina">Oficina</option>
                <option value="Dirección">Dirección</option>
                <option value="Biblioteca">Biblioteca</option>
                <option value="Depósito">Depósito</option>
                <option value="Internado">Internado</option>
                <option value="Cocina">Cocina</option>
                <option value="Patio">Patio</option>
                <option value="Otro">Otro</option>
              </select>

              <span class="texto-ayuda">
                Seleccione el tipo de ambiente donde se encuentran los activos.
              </span>
            </div>

            <!-- DESCRIPCIÓN -->
            <div class="campo campo-completo">
              <label for="descripcion">Descripción</label>

              <textarea
                id="descripcion"
                v-model="form.descripcion"
                rows="4"
                placeholder="Ingrese una descripción de la ubicación..."
              ></textarea>

              <span class="texto-ayuda"> Este campo es opcional. </span>
            </div>
          </div>

          <!-- INFORMACIÓN ADICIONAL -->
          <div v-if="ubicacion" class="informacion-edicion">
            <strong>Información:</strong>
            Los activos asociados a esta ubicación conservarán su relación después de actualizar sus
            datos.
          </div>

          <!-- ERROR -->
          <div v-if="errorFormulario" class="mensaje-error">
            {{ errorFormulario }}
          </div>

          <!-- BOTONES -->
          <div class="modal-footer">
            <button type="button" class="btn-cancelar" @click="cerrar" :disabled="guardando">
              Cancelar
            </button>

            <button
              type="submit"
              class="btn-guardar"
              :disabled="guardando || !form.nombre.trim() || !form.tipo"
            >
              <span v-if="guardando" class="spinner"></span>

              {{
                guardando ? 'Guardando...' : ubicacion ? 'Guardar cambios' : 'Registrar ubicación'
              }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { reactive, ref, watch } from 'vue'

import type { Ubicacion, CrearUbicacionDto } from '../api/ubicaciones'

// ==========================================
// PROPIEDADES
// ==========================================

const props = defineProps<{
  ubicacion: Ubicacion | null
  guardando: boolean
}>()

// ==========================================
// EVENTOS
// ==========================================

const emit = defineEmits<{
  (e: 'guardar', datos: CrearUbicacionDto): void
  (e: 'cerrar'): void
}>()

// ==========================================
// FORMULARIO
// ==========================================

const form = reactive({
  nombre: '',
  tipo: '',
  descripcion: '',
})

const errorFormulario = ref('')

// ==========================================
// CARGAR DATOS DE LA UBICACIÓN
// ==========================================

watch(
  () => props.ubicacion,
  (ubicacion) => {
    errorFormulario.value = ''

    if (ubicacion) {
      form.nombre = ubicacion.nombre
      form.tipo = ubicacion.tipo
      form.descripcion = ubicacion.descripcion ?? ''
    } else {
      limpiarFormulario()
    }
  },
  { immediate: true },
)

// ==========================================
// LIMPIAR FORMULARIO
// ==========================================

function limpiarFormulario() {
  form.nombre = ''
  form.tipo = ''
  form.descripcion = ''
  errorFormulario.value = ''
}

// ==========================================
// CERRAR MODAL
// ==========================================

function cerrar() {
  if (props.guardando) return

  emit('cerrar')
}

// ==========================================
// GUARDAR UBICACIÓN
// ==========================================

function guardar() {
  errorFormulario.value = ''

  const nombre = form.nombre.trim()
  const tipo = form.tipo.trim()
  const descripcion = form.descripcion.trim()

  if (!nombre) {
    errorFormulario.value = 'Debe ingresar el nombre de la ubicación.'
    return
  }

  if (nombre.length > 100) {
    errorFormulario.value = 'El nombre no puede superar los 100 caracteres.'
    return
  }

  if (!tipo) {
    errorFormulario.value = 'Debe seleccionar el tipo de ubicación.'
    return
  }

  if (tipo.length > 50) {
    errorFormulario.value = 'El tipo no puede superar los 50 caracteres.'
    return
  }

  const datos: CrearUbicacionDto = {
    nombre,
    tipo,
    descripcion: descripcion || undefined,
  }

  emit('guardar', datos)
}
</script>

<style scoped>
/* ==========================================
   FONDO DEL MODAL
========================================== */

.ubicacion-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(19, 31, 45, 0.58);

  display: flex;
  justify-content: center;
  align-items: center;

  padding: 20px;
  box-sizing: border-box;

  z-index: 99999;
  overflow-y: auto;
}

/* ==========================================
   VENTANA
========================================== */

.ubicacion-modal-window {
  width: 100%;
  max-width: 620px;

  background: #ffffff;
  border-radius: 14px;
  padding: 28px;

  box-sizing: border-box;

  box-shadow: 0 15px 45px rgba(0, 0, 0, 0.2);

  margin: auto;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
}

/* ==========================================
   ENCABEZADO
========================================== */

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;

  gap: 15px;
  margin-bottom: 22px;
}

.modal-header h2 {
  color: #243447;
  font-size: 22px;
  margin: 0 0 6px;
}

.modal-header p {
  color: #778494;
  font-size: 13px;
  margin: 0;
}

.btn-cerrar {
  border: none;
  background: transparent;

  font-size: 28px;
  color: #8a94a2;

  cursor: pointer;
  line-height: 1;
}

.btn-cerrar:hover {
  color: #243447;
}

/* ==========================================
   UBICACIÓN SELECCIONADA
========================================== */

.ubicacion-seleccionada {
  display: flex;
  align-items: center;
  gap: 14px;

  padding: 16px;
  margin-bottom: 24px;

  background: #f1f4f7;
  border: 1px solid #e1e6ec;
  border-radius: 10px;
}

.icono-ubicacion {
  width: 45px;
  height: 45px;

  background: #e0e8f0;
  color: #243447;

  border-radius: 10px;

  display: flex;
  justify-content: center;
  align-items: center;

  font-size: 23px;
}

.info-ubicacion .etiqueta {
  color: #778494;
  font-size: 11px;
}

.info-ubicacion h3 {
  margin: 4px 0;
  color: #243447;
  font-size: 16px;
}

.info-ubicacion p {
  margin: 0;
  font-size: 12px;
  color: #64748b;
}

/* ==========================================
   FORMULARIO
========================================== */

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}

.campo {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.campo-completo {
  grid-column: 1 / -1;
}

.campo label {
  font-size: 13px;
  font-weight: 600;
  color: #243447;
}

.campo input,
.campo select,
.campo textarea {
  width: 100%;
  box-sizing: border-box;

  padding: 11px 12px;

  border: 1px solid #d6dde5;
  border-radius: 8px;

  font-size: 13px;
  font-family: inherit;

  outline: none;
  background: #ffffff;
  color: #243447;

  transition:
    border-color 0.2s,
    box-shadow 0.2s;
}

.campo input,
.campo select {
  height: 43px;
}

.campo textarea {
  resize: vertical;
  min-height: 100px;
}

.campo input:focus,
.campo select:focus,
.campo textarea:focus {
  border-color: #243447;
  box-shadow: 0 0 0 3px rgba(36, 52, 71, 0.1);
}

.campo input::placeholder,
.campo textarea::placeholder {
  color: #a0aab6;
}

.texto-ayuda {
  font-size: 12px;
  color: #64748b;
}

/* ==========================================
   INFORMACIÓN DE EDICIÓN
========================================== */

.informacion-edicion {
  margin-top: 22px;
  padding: 14px;

  background: #f1f4f7;
  border: 1px solid #e1e6ec;
  border-radius: 8px;

  color: #526174;
  font-size: 12px;
  line-height: 1.6;
}

/* ==========================================
   MENSAJE DE ERROR
========================================== */

.mensaje-error {
  margin-top: 16px;
  padding: 12px;

  background: #fff1f0;
  color: #b42318;

  border: 1px solid #f2c5c2;
  border-radius: 8px;

  font-size: 13px;
}

/* ==========================================
   BOTONES
========================================== */

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;

  margin-top: 26px;
}

.btn-cancelar,
.btn-guardar {
  padding: 11px 18px;
  border-radius: 8px;

  font-size: 13px;
  font-weight: 600;

  cursor: pointer;
  transition: 0.2s;
}

.btn-cancelar {
  background: #ffffff;
  color: #243447;

  border: 1px solid #d6dde5;
}

.btn-cancelar:hover:not(:disabled) {
  background: #f1f4f7;
}

.btn-guardar {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 9px;

  background: #243447;
  color: #ffffff;

  border: 1px solid #243447;
}

.btn-guardar:hover:not(:disabled) {
  background: #31465e;
}

.btn-cancelar:disabled,
.btn-guardar:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

/* ==========================================
   INDICADOR DE CARGA
========================================== */

.spinner {
  width: 14px;
  height: 14px;

  border: 2px solid rgba(255, 255, 255, 0.4);
  border-top-color: #ffffff;

  border-radius: 50%;
  animation: girar 0.7s linear infinite;
}

@keyframes girar {
  to {
    transform: rotate(360deg);
  }
}

/* ==========================================
   RESPONSIVE
========================================== */

@media (max-width: 600px) {
  .ubicacion-modal-window {
    padding: 20px;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .campo-completo {
    grid-column: auto;
  }

  .modal-footer {
    flex-direction: column-reverse;
  }

  .modal-footer button {
    width: 100%;
  }
}
</style>

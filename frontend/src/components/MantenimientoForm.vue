<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import { obtenerActivos, type Activo } from '@/api/activos'
import {
  registrarMantenimiento,
  actualizarMantenimiento,
  type Mantenimiento,
  type TipoMantenimiento,
  type EstadoMantenimiento,
} from '@/api/mantenimiento'
import { useAuthStore } from '@/stores/auth'

const authStore = useAuthStore()

const props = defineProps<{
  mostrar: boolean
  mantenimiento?: Mantenimiento | null
}>()

const emit = defineEmits<{
  cerrar: []
  guardar: []
}>()

// Activos disponibles.
const activos = ref<Activo[]>([])

// Datos del formulario.
const idActivo = ref<number | null>(null)
const tipo = ref<TipoMantenimiento>('Preventivo')
const descripcion = ref('')
const fechaMantenimiento = ref('')
const costo = ref(0)
const estado = ref<EstadoMantenimiento>('Pendiente')

// Estado de envío.
const guardando = ref(false)
const error = ref('')

// Determina si el formulario está editando.
const editando = computed(() => !!props.mantenimiento)

// Título del modal.
const titulo = computed(() => (editando.value ? 'Editar mantenimiento' : 'Registrar mantenimiento'))

// Cargar activos.
const cargarActivos = async () => {
  try {
    activos.value = await obtenerActivos()
  } catch (err) {
    console.error(err)
    error.value = 'No se pudieron cargar los activos.'
  }
}

// Fecha actual para el formulario.
const obtenerFechaActual = () => {
  const fecha = new Date()
  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

// Reiniciar formulario.
const reiniciarFormulario = () => {
  idActivo.value = null
  tipo.value = 'Preventivo'
  descripcion.value = ''
  fechaMantenimiento.value = obtenerFechaActual()
  costo.value = 0
  estado.value = 'Pendiente'
  error.value = ''
}

// Cargar los datos para editar.
const cargarDatosEdicion = () => {
  const m = props.mantenimiento

  if (!m) {
    reiniciarFormulario()
    return
  }

  idActivo.value = m.activo?.id ?? null
  tipo.value = m.tipo
  descripcion.value = m.descripcion
  fechaMantenimiento.value = m.fecha_mantenimiento?.substring(0, 10) ?? ''
  costo.value = Number(m.costo) || 0
  estado.value = m.estado
  error.value = ''
}

// Inicializar modal cuando se abre.
watch(
  () => props.mostrar,
  (abierto) => {
    if (abierto) {
      cargarDatosEdicion()
    }
  },
)

// Actualizar datos si cambia el mantenimiento.
watch(
  () => props.mantenimiento,
  () => {
    if (props.mostrar) {
      cargarDatosEdicion()
    }
  },
)

// Guardar mantenimiento.
// Guardar mantenimiento.
const guardarFormulario = async () => {
  error.value = ''

  if (!idActivo.value) {
    error.value = 'Debe seleccionar un activo.'
    return
  }

  if (!descripcion.value.trim()) {
    error.value = 'La descripción es obligatoria.'
    return
  }

  if (!fechaMantenimiento.value) {
    error.value = 'Debe seleccionar una fecha.'
    return
  }

  if (costo.value < 0 || !Number.isFinite(costo.value)) {
    error.value = 'El costo no puede ser negativo.'
    return
  }

  // Datos comunes del mantenimiento.
  const datos = {
    id_activo: idActivo.value,
    tipo: tipo.value,
    descripcion: descripcion.value.trim(),
    fecha_mantenimiento: fechaMantenimiento.value,
    costo: costo.value,
    estado: estado.value,
  }

  guardando.value = true

  try {
    if (props.mantenimiento) {
      // Editar: conservar el usuario que realizó el registro original.
      await actualizarMantenimiento(props.mantenimiento.id, datos)
    } else {
      // Registrar: obtener automáticamente el usuario de la sesión.
      const idUsuario = authStore.usuario?.id

      if (!idUsuario) {
        error.value = 'No se identificó al usuario autenticado.'
        return
      }

      await registrarMantenimiento({
        ...datos,
        id_usuario: idUsuario,
      })
    }

    emit('guardar')
    emit('cerrar')
  } catch (err: any) {
    console.error('Error al guardar mantenimiento:', err)

    error.value =
      err?.response?.data?.message instanceof Array
        ? err.response.data.message.join(', ')
        : err?.response?.data?.message || 'No se pudo guardar el mantenimiento.'
  } finally {
    guardando.value = false
  }
}

onMounted(() => {
  cargarActivos()
})

watch(
  () => props.mostrar,
  (abierto) => {
    if (abierto && !props.mantenimiento) {
      reiniciarFormulario()
    }
  },
)
</script>

<template>
  <Teleport to="body">
    <div v-if="mostrar" class="modal-overlay" @click.self="emit('cerrar')">
      <div class="modal-mantenimiento">
        <!-- Encabezado -->
        <div class="modal-header">
          <div>
            <h2>{{ titulo }}</h2>
            <p>Complete los datos del mantenimiento.</p>
          </div>

          <button class="btn-cerrar" type="button" @click="emit('cerrar')">
            <i class="bi bi-x-lg"></i>
          </button>
        </div>

        <!-- Formulario -->
        <form @submit.prevent="guardarFormulario">
          <div class="formulario-grid">
            <!-- Activo -->
            <div class="campo campo-completo">
              <label for="activo">Activo <span>*</span></label>

              <select id="activo" v-model="idActivo" required>
                <option :value="null" disabled>Seleccione un activo</option>

                <option
                  v-for="activo in activos.filter((a) => a.estado !== 'Dado de baja')"
                  :key="activo.id"
                  :value="activo.id"
                >
                  {{ activo.codigo }} - {{ activo.nombre }}
                </option>
              </select>
            </div>

            <!-- Tipo -->
            <div class="campo">
              <label for="tipo">Tipo <span>*</span></label>

              <select id="tipo" v-model="tipo" required>
                <option value="Preventivo">Preventivo</option>
                <option value="Correctivo">Correctivo</option>
              </select>
            </div>

            <!-- Estado -->
            <div class="campo">
              <label for="estado">Estado <span>*</span></label>

              <select id="estado" v-model="estado" required>
                <option value="Pendiente">Pendiente</option>
                <option value="En proceso">En proceso</option>
                <option value="Finalizado">Finalizado</option>
              </select>
            </div>

            <!-- Fecha -->
            <div class="campo">
              <label for="fecha">Fecha <span>*</span></label>

              <input id="fecha" v-model="fechaMantenimiento" type="date" required />
            </div>

            <!-- Costo -->
            <div class="campo">
              <label for="costo">Costo (Bs.)</label>

              <input
                id="costo"
                v-model.number="costo"
                type="number"
                min="0"
                step="0.01"
                placeholder="0.00"
              />
            </div>

            <!-- Descripción -->
            <div class="campo campo-completo">
              <label for="descripcion"> Descripción <span>*</span> </label>

              <textarea
                id="descripcion"
                v-model="descripcion"
                rows="4"
                placeholder="Detalle el mantenimiento realizado o programado..."
                required
              ></textarea>
            </div>
          </div>

          <!-- Error -->
          <div v-if="error" class="mensaje-error-formulario">
            <i class="bi bi-exclamation-circle"></i>
            {{ error }}
          </div>

          <!-- Acciones -->
          <div class="modal-footer">
            <button
              type="button"
              class="btn-cancelar"
              @click="emit('cerrar')"
              :disabled="guardando"
            >
              Cancelar
            </button>

            <button type="submit" class="btn-guardar" :disabled="guardando">
              <i class="bi bi-check-circle"></i>

              {{ guardando ? 'Guardando...' : 'Guardar mantenimiento' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
/* Fondo del modal */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 9999;
}

/* Modal */
.modal-mantenimiento {
  width: 100%;
  max-width: 650px;
  max-height: 90vh;
  overflow-y: auto;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 15px 45px rgba(0, 0, 0, 0.2);
}

/* Encabezado */
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  padding: 24px;
  border-bottom: 1px solid #e2e8ef;
  gap: 15px;
}

.modal-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #243447;
}

.modal-header p {
  margin: 6px 0 0;
  font-size: 13px;
  color: #718096;
}

.btn-cerrar {
  width: 36px;
  height: 36px;
  border: 1px solid #dce3eb;
  background: #ffffff;
  color: #718096;
  border-radius: 7px;
  cursor: pointer;
}

.btn-cerrar:hover {
  background: #f1f4f7;
  color: #243447;
}

/* Grid */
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

.campo-completo {
  grid-column: 1 / -1;
}

.campo label {
  font-size: 13px;
  font-weight: 600;
  color: #243447;
}

.campo label span {
  color: #c0392b;
}

.campo input,
.campo select,
.campo textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 11px 12px;
  border: 1px solid #dce3eb;
  border-radius: 8px;
  background: #ffffff;
  color: #243447;
  font-size: 13px;
  outline: none;
  transition: 0.2s;
}

.campo input:focus,
.campo select:focus,
.campo textarea:focus {
  border-color: #e0a458;
  box-shadow: 0 0 0 3px rgba(224, 164, 88, 0.15);
}

.campo textarea {
  resize: vertical;
  min-height: 100px;
}

/* Error */
.mensaje-error-formulario {
  margin: 0 24px 20px;
  display: flex;
  align-items: flex-start;
  gap: 8px;
  padding: 12px;
  background: #fff1f0;
  border: 1px solid #f3d1ce;
  border-radius: 8px;
  color: #a33a32;
  font-size: 13px;
}

/* Footer */
.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid #e2e8ef;
}

.btn-cancelar,
.btn-guardar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 18px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}

.btn-cancelar {
  background: #ffffff;
  border: 1px solid #dce3eb;
  color: #526174;
}

.btn-cancelar:hover {
  background: #f1f4f7;
}

.btn-guardar {
  background: #e0a458;
  border: 1px solid #e0a458;
  color: #243447;
}

.btn-guardar:hover {
  background: #d29143;
}

.btn-cancelar:disabled,
.btn-guardar:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Responsive */
@media (max-width: 600px) {
  .modal-overlay {
    padding: 10px;
  }

  .formulario-grid {
    grid-template-columns: 1fr;
    padding: 18px;
  }

  .campo-completo {
    grid-column: auto;
  }

  .modal-header {
    padding: 18px;
  }

  .modal-footer {
    padding: 18px;
    flex-direction: column-reverse;
  }

  .btn-cancelar,
  .btn-guardar {
    width: 100%;
  }
}
</style>

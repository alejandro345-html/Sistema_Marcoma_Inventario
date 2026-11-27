<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import api from '../api/axios'
import { registrarMovimiento } from '../api/movimientos'
import type { TipoMovimiento, CrearMovimiento } from '../api/movimientos'

interface ActivoItem {
  id: number
  codigo: string
  nombre: string
  estado: string
  ubicacion?: { id: number; nombre: string }
  responsable?: {
    id: number
    nombres?: string
    apellidos?: string
    nombre?: string
    apellido?: string
  } | null
}

interface UbicacionItem {
  id: number
  nombre: string
}

interface ResponsableItem {
  id: number
  nombres?: string
  apellidos?: string
  nombre?: string
  apellido?: string
}

interface UsuarioItem {
  id: number
  nombreUsuario?: string
  nombre_usuario?: string
  usuario?: string
  nombres?: string
  apellidos?: string
  nombre?: string
}

const emit = defineEmits<{
  cerrar: []
  registrado: []
}>()

// Listas obtenidas desde el backend.
const activos = ref<ActivoItem[]>([])
const ubicaciones = ref<UbicacionItem[]>([])
const responsables = ref<ResponsableItem[]>([])
const usuarios = ref<UsuarioItem[]>([])

// Control de carga.
const cargandoListas = ref(false)
const guardando = ref(false)
const error = ref('')
const errorCarga = ref('')

// Datos del formulario.
const formulario = ref({
  tipo: 'Traslado' as TipoMovimiento,
  id_activo: '',
  id_ubicacion_destino: '',
  id_responsable_destino: '',
  id_usuario: '',
  motivo: '',
})

// Activo seleccionado.
const activoSeleccionado = computed(() => {
  return activos.value.find((activo) => activo.id === Number(formulario.value.id_activo)) ?? null
})

// Obtiene el nombre completo del responsable.
const nombreResponsable = (responsable: ResponsableItem | null | undefined) => {
  if (!responsable) return 'Sin responsable'

  const nombres = responsable.nombres ?? responsable.nombre ?? ''

  const apellidos = responsable.apellidos ?? responsable.apellido ?? ''

  const nombreCompleto = `${nombres} ${apellidos}`.trim()

  return nombreCompleto || 'Sin nombre registrado'
}

// Obtiene un nombre legible del usuario.
const nombreUsuario = (usuario: UsuarioItem) => {
  const nombreCompleto = `${usuario.nombres ?? ''} ${usuario.apellidos ?? ''}`.trim()

  return (
    nombreCompleto ||
    usuario.nombre ||
    usuario.nombreUsuario ||
    usuario.nombre_usuario ||
    usuario.usuario ||
    `Usuario ${usuario.id}`
  )
}

// Carga las listas necesarias para el formulario.
const cargarListas = async () => {
  cargandoListas.value = true
  errorCarga.value = ''

  try {
    const [respuestaActivos, respuestaUbicaciones, respuestaResponsables, respuestaUsuarios] =
      await Promise.all([
        api.get('/activos'),
        api.get('/ubicaciones'),
        api.get('/responsables'),
        api.get('/usuarios'),
      ])

    // Se excluyen activos dados de baja.
    activos.value = respuestaActivos.data.filter(
      (activo: ActivoItem) => activo.estado !== 'Dado de baja',
    )

    ubicaciones.value = respuestaUbicaciones.data
    responsables.value = respuestaResponsables.data
    usuarios.value = respuestaUsuarios.data
  } catch (err: any) {
    console.error('Error al cargar listas del movimiento:', err)

    errorCarga.value = err?.response?.data?.message || 'No se pudieron cargar los datos necesarios.'
  } finally {
    cargandoListas.value = false
  }
}

// Limpia los datos relacionados al cambiar de activo.
const cambiarActivo = () => {
  formulario.value.id_ubicacion_destino = ''
  formulario.value.id_responsable_destino = ''
}

// Registra el movimiento.
const guardarMovimiento = async () => {
  error.value = ''

  // Validaciones del formulario.
  if (!formulario.value.id_activo) {
    error.value = 'Seleccione un activo.'
    return
  }

  if (!formulario.value.id_ubicacion_destino) {
    error.value = 'Seleccione una ubicación de destino.'
    return
  }

  if (!formulario.value.id_usuario) {
    error.value = 'Seleccione el usuario que registra.'
    return
  }

  if (!formulario.value.motivo.trim()) {
    error.value = 'Ingrese el motivo del movimiento.'
    return
  }

  const activo = activoSeleccionado.value

  if (!activo) {
    error.value = 'El activo seleccionado no es válido.'
    return
  }

  guardando.value = true

  try {
    const datos: CrearMovimiento = {
      id_activo: Number(formulario.value.id_activo),
      id_ubicacion_destino: Number(formulario.value.id_ubicacion_destino),
      id_usuario: Number(formulario.value.id_usuario),
      tipo: formulario.value.tipo,
      motivo: formulario.value.motivo.trim(),
      id_ubicacion_origen: activo.ubicacion?.id,
      id_responsable_destino: formulario.value.id_responsable_destino
        ? Number(formulario.value.id_responsable_destino)
        : undefined,
    }

    await registrarMovimiento(datos)

    emit('registrado')
    emit('cerrar')
  } catch (err: any) {
    console.error('Error al registrar movimiento:', err)

    const mensaje = err?.response?.data?.message

    error.value = Array.isArray(mensaje)
      ? mensaje.join(', ')
      : mensaje || 'No se pudo registrar el movimiento.'
  } finally {
    guardando.value = false
  }
}

onMounted(cargarListas)
</script>

<template>
  <!-- Fondo modal -->
  <div class="mov-modal-overlay" @click.self="emit('cerrar')">
    <!-- Ventana modal -->
    <div class="mov-modal">
      <!-- Encabezado -->
      <header class="mov-modal-header">
        <div>
          <h2>Registrar movimiento</h2>
          <p>Registre el traslado, asignación o devolución de un activo.</p>
        </div>

        <button class="mov-btn-cerrar" @click="emit('cerrar')" title="Cerrar">&times;</button>
      </header>

      <!-- Contenido -->
      <div class="mov-modal-contenido">
        <!-- Error de carga -->
        <div v-if="errorCarga" class="mov-error">
          {{ errorCarga }}
          <button @click="cargarListas">Reintentar</button>
        </div>

        <div v-else-if="cargandoListas" class="mov-cargando">Cargando datos del formulario...</div>

        <template v-else>
          <!-- Tipo de movimiento -->
          <div class="mov-campo">
            <label>Tipo de movimiento <span>*</span></label>

            <select v-model="formulario.tipo">
              <option value="Traslado">Traslado</option>
              <option value="Asignación">Asignación</option>
              <option value="Devolución">Devolución</option>
            </select>
          </div>

          <!-- Activo -->
          <div class="mov-campo">
            <label>Activo <span>*</span></label>

            <select v-model="formulario.id_activo" @change="cambiarActivo">
              <option value="">Seleccione un activo</option>

              <option v-for="activo in activos" :key="activo.id" :value="String(activo.id)">
                {{ activo.codigo }} - {{ activo.nombre }}
              </option>
            </select>
          </div>

          <!-- Información del activo seleccionado -->
          <div v-if="activoSeleccionado" class="mov-info-activo">
            <div class="mov-info-titulo">Información actual del activo</div>

            <div class="mov-info-grid">
              <div>
                <label>Código</label>
                <strong>{{ activoSeleccionado.codigo }}</strong>
              </div>

              <div>
                <label>Estado</label>
                <strong>{{ activoSeleccionado.estado }}</strong>
              </div>

              <div>
                <label>Ubicación de origen</label>
                <strong>
                  {{ activoSeleccionado.ubicacion?.nombre || 'Sin ubicación' }}
                </strong>
              </div>

              <div>
                <label>Responsable de origen</label>
                <strong>
                  {{ nombreResponsable(activoSeleccionado.responsable) }}
                </strong>
              </div>
            </div>
          </div>

          <!-- Destino -->
          <div class="mov-campo">
            <label>Ubicación de destino <span>*</span></label>

            <select v-model="formulario.id_ubicacion_destino">
              <option value="">Seleccione una ubicación</option>

              <option
                v-for="ubicacion in ubicaciones"
                :key="ubicacion.id"
                :value="String(ubicacion.id)"
              >
                {{ ubicacion.nombre }}
              </option>
            </select>
          </div>

          <!-- Responsable de destino -->
          <div class="mov-campo">
            <label>Responsable de destino</label>

            <select v-model="formulario.id_responsable_destino">
              <option value="">Sin cambio de responsable</option>

              <option
                v-for="responsable in responsables"
                :key="responsable.id"
                :value="String(responsable.id)"
              >
                {{ nombreResponsable(responsable) }}
              </option>
            </select>

            <small> Si no selecciona uno, se conservará el responsable actual. </small>
          </div>

          <!-- Motivo -->
          <div class="mov-campo">
            <label>Motivo del movimiento <span>*</span></label>

            <textarea
              v-model="formulario.motivo"
              rows="3"
              maxlength="500"
              placeholder="Describa el motivo del movimiento..."
            ></textarea>
          </div>

          <!-- Usuario -->
          <div class="mov-campo">
            <label>Usuario que registra <span>*</span></label>

            <select v-model="formulario.id_usuario">
              <option value="">Seleccione un usuario</option>

              <option v-for="usuario in usuarios" :key="usuario.id" :value="String(usuario.id)">
                {{ nombreUsuario(usuario) }}
              </option>
            </select>
          </div>

          <!-- Errores -->
          <div v-if="error" class="mov-error">
            {{ error }}
          </div>
        </template>
      </div>

      <!-- Pie -->
      <footer class="mov-modal-footer">
        <button class="mov-btn-cancelar" @click="emit('cerrar')" :disabled="guardando">
          Cancelar
        </button>

        <button
          class="mov-btn-guardar"
          @click="guardarMovimiento"
          :disabled="guardando || cargandoListas || !!errorCarga"
        >
          {{ guardando ? 'Guardando...' : 'Registrar movimiento' }}
        </button>
      </footer>
    </div>
  </div>
</template>

<style scoped>
/* Fondo de la ventana modal */
.mov-modal-overlay {
  position: fixed !important;
  inset: 0 !important;
  width: 100vw;
  height: 100vh;
  background: rgba(19, 31, 45, 0.55);
  z-index: 9999;
  overflow-y: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  box-sizing: border-box;
}

/* Ventana principal */
.mov-modal {
  width: 100%;
  max-width: 760px;
  max-height: 92vh;
  background: #ffffff;
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

/* Encabezado */
.mov-modal-header {
  padding: 24px 28px;
  background: #243447;
  color: #ffffff;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
}

.mov-modal-header h2 {
  margin: 0;
  font-size: 21px;
}

.mov-modal-header p {
  margin: 6px 0 0;
  font-size: 13px;
  color: #dce3eb;
}

.mov-btn-cerrar {
  width: 38px;
  height: 38px;
  border: none;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.12);
  color: #ffffff;
  font-size: 26px;
  cursor: pointer;
}

/* Contenido */
.mov-modal-contenido {
  padding: 24px 28px;
  overflow-y: auto;
}

/* Campos */
.mov-campo {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 18px;
}

.mov-campo label {
  font-size: 13px;
  color: #243447;
  font-weight: 600;
}

.mov-campo label span {
  color: #d97706;
}

.mov-campo select,
.mov-campo textarea {
  width: 100%;
  padding: 11px 12px;
  border: 1px solid #dce3eb;
  border-radius: 8px;
  color: #243447;
  background: #ffffff;
  font-size: 13px;
  outline: none;
  box-sizing: border-box;
  transition:
    border 0.2s,
    box-shadow 0.2s;
}

.mov-campo select:focus,
.mov-campo textarea:focus {
  border-color: #e0a458;
  box-shadow: 0 0 0 3px rgba(224, 164, 88, 0.12);
}

.mov-campo textarea {
  resize: vertical;
  min-height: 90px;
}

.mov-campo small {
  font-size: 11px;
  color: #718096;
}

/* Información del activo */
.mov-info-activo {
  background: #f1f4f7;
  border: 1px solid #dce3eb;
  border-radius: 10px;
  padding: 16px;
  margin-bottom: 18px;
}

.mov-info-titulo {
  font-size: 13px;
  font-weight: 700;
  color: #243447;
  margin-bottom: 14px;
}

.mov-info-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 15px;
}

.mov-info-grid > div {
  display: flex;
  flex-direction: column;
  gap: 5px;
  min-width: 0;
}

.mov-info-grid label {
  color: #718096;
  font-size: 11px;
  font-weight: 600;
}

.mov-info-grid strong {
  color: #243447;
  font-size: 13px;
  overflow-wrap: anywhere;
}

/* Cargando */
.mov-cargando {
  text-align: center;
  padding: 35px;
  color: #718096;
}

/* Error */
.mov-error {
  background: #fff1f0;
  border: 1px solid #f3d1ce;
  border-radius: 8px;
  padding: 13px;
  margin-bottom: 15px;
  color: #a33a32;
  font-size: 13px;
}

/* Pie */
.mov-modal-footer {
  padding: 16px 28px;
  border-top: 1px solid #e2e8ef;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.mov-btn-cancelar,
.mov-btn-guardar {
  padding: 11px 18px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}

.mov-btn-cancelar {
  background: #ffffff;
  color: #718096;
  border: 1px solid #dce3eb;
}

.mov-btn-cancelar:hover {
  background: #f1f4f7;
}

.mov-btn-guardar {
  background: #e0a458;
  color: #243447;
  border: 1px solid #e0a458;
}

.mov-btn-guardar:hover {
  background: #d29143;
}

.mov-btn-guardar:disabled,
.mov-btn-cancelar:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Adaptación móvil */
@media (max-width: 600px) {
  .mov-modal-overlay {
    padding: 10px;
  }

  .mov-modal {
    max-height: 96vh;
  }

  .mov-modal-header {
    padding: 18px;
  }

  .mov-modal-header h2 {
    font-size: 18px;
  }

  .mov-modal-contenido {
    padding: 18px;
  }

  .mov-info-grid {
    grid-template-columns: 1fr;
  }

  .mov-modal-footer {
    padding: 14px 18px;
    flex-direction: column-reverse;
  }

  .mov-modal-footer button {
    width: 100%;
  }
}
</style>

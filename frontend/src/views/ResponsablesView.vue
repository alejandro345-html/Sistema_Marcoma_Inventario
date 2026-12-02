<template>
  <div class="responsables-pagina">
    <!-- ENCABEZADO -->
    <header class="encabezado-pagina">
      <div>
        <h1>Gestión de Responsables</h1>
        <p>Administración del personal responsable de los bienes institucionales.</p>
      </div>

      <button class="btn-nuevo" @click="abrirFormulario"><span>+</span> Nuevo responsable</button>
    </header>

    <!-- ESTADÍSTICAS -->
    <section class="estadisticas">
      <article class="tarjeta-estadistica">
        <div class="estadistica-icono icono-total">♙</div>
        <div>
          <p>Total responsables</p>
          <h2>{{ responsables.length }}</h2>
        </div>
      </article>

      <article class="tarjeta-estadistica">
        <div class="estadistica-icono icono-activo">✓</div>
        <div>
          <p>Responsables activos</p>
          <h2>{{ responsablesActivos }}</h2>
        </div>
      </article>

      <article class="tarjeta-estadistica">
        <div class="estadistica-icono icono-inactivo">–</div>
        <div>
          <p>Responsables inactivos</p>
          <h2>{{ responsablesInactivos }}</h2>
        </div>
      </article>
    </section>

    <!-- PANEL PRINCIPAL -->
    <section class="panel-responsables">
      <div class="panel-header">
        <div>
          <h2>Listado de responsables</h2>
          <p>Consulta y administra los responsables registrados.</p>
        </div>

        <button class="btn-actualizar" @click="cargarResponsables" :disabled="cargando">
          {{ cargando ? 'Cargando...' : '↻ Actualizar' }}
        </button>
      </div>

      <!-- BUSCADOR -->
      <div class="buscador-contenedor">
        <div class="buscador">
          <span class="icono-busqueda">⌕</span>
          <input
            v-model="busqueda"
            type="text"
            placeholder="Buscar por nombre, apellido, cargo o teléfono..."
          />
        </div>
      </div>

      <!-- CARGANDO -->
      <div v-if="cargando" class="mensaje-estado">Cargando responsables...</div>

      <!-- ERROR -->
      <div v-else-if="errorCarga" class="mensaje-error">
        <p>{{ errorCarga }}</p>
        <button class="btn-reintentar" @click="cargarResponsables">Reintentar</button>
      </div>

      <!-- TABLA -->
      <div v-else class="tabla-contenedor">
        <table v-if="responsablesFiltrados.length > 0">
          <thead>
            <tr>
              <th>N°</th>
              <th>Responsable</th>
              <th>Cargo</th>
              <th>Teléfono</th>
              <th>Correo electrónico</th>
              <th>Estado</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(responsable, index) in responsablesFiltrados" :key="responsable.id">
              <td>{{ index + 1 }}</td>

              <td>
                <div class="celda-responsable">
                  <div class="avatar-responsable">
                    {{ iniciales(responsable) }}
                  </div>

                  <div class="datos-responsable">
                    <strong> {{ responsable.nombres }} {{ responsable.apellidos }} </strong>
                    <span>ID: {{ responsable.id }}</span>
                  </div>
                </div>
              </td>

              <td>{{ responsable.cargo }}</td>

              <td>{{ responsable.telefono || 'No registrado' }}</td>

              <td>{{ responsable.email || 'No registrado' }}</td>

              <td>
                <span
                  class="estado"
                  :class="responsable.estado ? 'estado-activo' : 'estado-inactivo'"
                >
                  {{ responsable.estado ? 'Activo' : 'Inactivo' }}
                </span>
              </td>

              <td>
                <div class="acciones">
                  <button
                    class="btn-accion btn-editar"
                    title="Editar responsable"
                    @click="editarResponsable(responsable)"
                  >
                    ✎
                  </button>

                  <button
                    class="btn-accion"
                    :class="responsable.estado ? 'btn-desactivar' : 'btn-reactivar'"
                    :title="responsable.estado ? 'Desactivar responsable' : 'Reactivar responsable'"
                    @click="solicitarCambioEstado(responsable)"
                  >
                    {{ responsable.estado ? '⊖' : '✓' }}
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- SIN RESULTADOS -->
        <div v-else class="mensaje-vacio">
          <div class="vacio-icono">♙</div>
          <h3>No se encontraron responsables</h3>
          <p>
            {{
              busqueda
                ? 'No existen responsables que coincidan con la búsqueda.'
                : 'Todavía no se han registrado responsables.'
            }}
          </p>
        </div>
      </div>

      <!-- PIE -->
      <div v-if="!cargando && !errorCarga && responsablesFiltrados.length > 0" class="panel-footer">
        Mostrando {{ responsablesFiltrados.length }} de {{ responsables.length }} responsables
      </div>
    </section>

    <!-- FORMULARIO -->
    <ResponsableForm
      v-if="mostrarFormulario"
      :responsable="responsableSeleccionado"
      :guardando="guardando"
      @guardar="guardarResponsable"
      @cerrar="cerrarFormulario"
    />

    <!-- CONFIRMACIÓN DE CAMBIO DE ESTADO -->
    <Teleport to="body">
      <div
        v-if="mostrarConfirmacionEstado"
        class="modal-estado-overlay"
        @click.self="cerrarConfirmacionEstado"
      >
        <div class="modal-estado">
          <h2>
            {{
              responsableSeleccionado?.estado ? 'Desactivar responsable' : 'Reactivar responsable'
            }}
          </h2>

          <p class="texto-confirmacion">
            ¿Estás seguro de que deseas
            {{ responsableSeleccionado?.estado ? 'desactivar' : 'reactivar' }}
            a
            <strong>
              {{ responsableSeleccionado?.nombres }}
              {{ responsableSeleccionado?.apellidos }} </strong
            >?
          </p>

          <p v-if="responsableSeleccionado?.estado" class="advertencia desactivar">
            El responsable dejará de estar activo en el sistema.
          </p>

          <p v-else class="advertencia reactivar">
            El responsable volverá a estar activo en el sistema.
          </p>

          <p v-if="errorEstado" class="error-estado">
            {{ errorEstado }}
          </p>

          <div class="acciones-modal">
            <button
              class="btn-cancelar"
              @click="cerrarConfirmacionEstado"
              :disabled="cambiandoEstado"
            >
              Cancelar
            </button>

            <button
              class="btn-confirmar"
              :class="
                responsableSeleccionado?.estado ? 'confirmar-desactivar' : 'confirmar-reactivar'
              "
              @click="confirmarCambioEstado"
              :disabled="cambiandoEstado"
            >
              {{
                cambiandoEstado
                  ? 'Procesando...'
                  : responsableSeleccionado?.estado
                    ? 'Desactivar'
                    : 'Reactivar'
              }}
            </button>
          </div>
        </div>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import api from '@/api/axios'
import ResponsableForm from '@/components/ResponsableForm.vue'

// =====================================================
// INTERFAZ RESPONSABLE
// =====================================================
interface Responsable {
  id: number
  nombres: string
  apellidos: string
  cargo: string
  telefono: string | null
  email: string | null
  estado: boolean
}

// =====================================================
// DATOS Y ESTADOS
// =====================================================
const responsables = ref<Responsable[]>([])
const busqueda = ref('')

const cargando = ref(false)
const guardando = ref(false)
const errorCarga = ref('')
const mostrarFormulario = ref(false)

const responsableSeleccionado = ref<Responsable | null>(null)

// =====================================================
// ESTADOS DE CONFIRMACIÓN
// =====================================================
const mostrarConfirmacionEstado = ref(false)
const cambiandoEstado = ref(false)
const errorEstado = ref('')

// =====================================================
// MENSAJES DE ERROR
// =====================================================
function obtenerMensajeError(error: any): string {
  const mensaje = error?.response?.data?.message

  if (Array.isArray(mensaje)) {
    return mensaje.join(', ')
  }

  if (typeof mensaje === 'string') {
    return mensaje
  }

  if (!error?.response) {
    return 'No se pudo conectar con el servidor. Verifique que el backend esté ejecutándose.'
  }

  return 'Ocurrió un error al procesar la solicitud.'
}

// =====================================================
// ESTADÍSTICAS
// =====================================================
const responsablesActivos = computed(
  () => responsables.value.filter((r) => r.estado === true).length,
)

const responsablesInactivos = computed(
  () => responsables.value.filter((r) => r.estado === false).length,
)

// =====================================================
// FILTRADO DE RESPONSABLES
// =====================================================
const responsablesFiltrados = computed(() => {
  const texto = busqueda.value.trim().toLowerCase()

  if (!texto) {
    return responsables.value
  }

  return responsables.value.filter((r) => {
    const nombreCompleto = `${r.nombres} ${r.apellidos}`.toLowerCase()
    const cargo = (r.cargo || '').toLowerCase()
    const telefono = (r.telefono || '').toLowerCase()
    const email = (r.email || '').toLowerCase()

    return (
      nombreCompleto.includes(texto) ||
      cargo.includes(texto) ||
      telefono.includes(texto) ||
      email.includes(texto)
    )
  })
})

// =====================================================
// CARGAR RESPONSABLES
// =====================================================
async function cargarResponsables() {
  cargando.value = true
  errorCarga.value = ''

  try {
    const respuesta = await api.get<Responsable[]>('/responsables')

    if (!Array.isArray(respuesta.data)) {
      throw new Error('La respuesta del servidor no tiene el formato esperado.')
    }

    responsables.value = respuesta.data
  } catch (error: any) {
    console.error('Error al cargar responsables:', error)

    errorCarga.value = obtenerMensajeError(error)
    responsables.value = []
  } finally {
    cargando.value = false
  }
}

// =====================================================
// REGISTRAR Y EDITAR RESPONSABLE
// =====================================================
async function guardarResponsable(datos: {
  nombres: string
  apellidos: string
  cargo: string
  telefono: string | null
  email: string | null
}) {
  if (guardando.value) return

  guardando.value = true

  try {
    if (responsableSeleccionado.value) {
      // Actualizar responsable existente.
      await api.patch(`/responsables/${responsableSeleccionado.value.id}`, datos)
    } else {
      // Registrar nuevo responsable.
      await api.post('/responsables', datos)
    }

    cerrarFormulario()
    await cargarResponsables()
  } catch (error: any) {
    console.error('Error al guardar responsable:', error)

    alert(obtenerMensajeError(error))
  } finally {
    guardando.value = false
  }
}

// =====================================================
// ABRIR FORMULARIO DE REGISTRO
// =====================================================
function abrirFormulario() {
  responsableSeleccionado.value = null
  mostrarFormulario.value = true
}

// =====================================================
// EDITAR RESPONSABLE
// =====================================================
function editarResponsable(responsable: Responsable) {
  responsableSeleccionado.value = { ...responsable }
  mostrarFormulario.value = true
}

// =====================================================
// CERRAR FORMULARIO
// =====================================================
function cerrarFormulario() {
  if (guardando.value) return

  mostrarFormulario.value = false
  responsableSeleccionado.value = null
}

// =====================================================
// SOLICITAR CAMBIO DE ESTADO
// =====================================================
function solicitarCambioEstado(responsable: Responsable) {
  responsableSeleccionado.value = responsable
  errorEstado.value = ''
  mostrarConfirmacionEstado.value = true
}

// =====================================================
// CERRAR CONFIRMACIÓN
// =====================================================
function cerrarConfirmacionEstado() {
  if (cambiandoEstado.value) return

  mostrarConfirmacionEstado.value = false
  errorEstado.value = ''
  responsableSeleccionado.value = null
}

// =====================================================
// DESACTIVAR / REACTIVAR RESPONSABLE
// =====================================================
async function confirmarCambioEstado() {
  if (!responsableSeleccionado.value || cambiandoEstado.value) return

  cambiandoEstado.value = true
  errorEstado.value = ''

  try {
    const id = responsableSeleccionado.value.id
    const nuevoEstado = !responsableSeleccionado.value.estado

    await api.patch(`/responsables/${id}`, {
      estado: nuevoEstado,
    })

    mostrarConfirmacionEstado.value = false
    responsableSeleccionado.value = null

    await cargarResponsables()
  } catch (error: any) {
    console.error('Error al cambiar estado del responsable:', error)

    errorEstado.value = obtenerMensajeError(error)
  } finally {
    cambiandoEstado.value = false
  }
}

// =====================================================
// GENERAR INICIALES
// =====================================================
function iniciales(responsable: Responsable): string {
  const nombre = responsable.nombres?.trim().charAt(0) || ''
  const apellido = responsable.apellidos?.trim().charAt(0) || ''

  return (nombre + apellido).toUpperCase()
}

// =====================================================
// INICIALIZACIÓN
// =====================================================
onMounted(() => {
  cargarResponsables()
})
</script>

<style scoped>
/* PÁGINA */
.responsables-pagina {
  width: 100%;
  min-height: 100%;
  padding: 28px;
  box-sizing: border-box;
  color: #243447;
  background: #f1f4f7;
}

/* ENCABEZADO */
.encabezado-pagina {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 28px;
}

.encabezado-pagina h1 {
  margin: 0 0 8px;
  color: #243447;
  font-size: 27px;
  font-weight: 700;
}

.encabezado-pagina p {
  margin: 0;
  color: #64748b;
  font-size: 14px;
}

/* BOTÓN NUEVO */
.btn-nuevo {
  display: flex;
  align-items: center;
  gap: 9px;
  padding: 12px 18px;
  border: none;
  border-radius: 9px;
  background: #243447;
  color: white;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}

.btn-nuevo:hover {
  background: #344b63;
}

.btn-nuevo span {
  font-size: 20px;
}

/* ESTADÍSTICAS */
.estadisticas {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  margin-bottom: 25px;
}

.tarjeta-estadistica {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 22px;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 5px rgba(36, 52, 71, 0.04);
}

.estadistica-icono {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 48px;
  height: 48px;
  border-radius: 12px;
  font-size: 23px;
  font-weight: 700;
}

.icono-total {
  background: #e8edf3;
  color: #243447;
}

.icono-activo {
  background: #e4f3ea;
  color: #27804e;
}

.icono-inactivo {
  background: #f1f1f1;
  color: #64748b;
}

.tarjeta-estadistica p {
  margin: 0 0 5px;
  color: #64748b;
  font-size: 13px;
}

.tarjeta-estadistica h2 {
  margin: 0;
  color: #243447;
  font-size: 26px;
  font-weight: 700;
}

/* PANEL */
.panel-responsables {
  overflow: hidden;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  background: white;
  box-shadow: 0 2px 5px rgba(36, 52, 71, 0.04);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  padding: 22px;
  border-bottom: 1px solid #e2e8f0;
}

.panel-header h2 {
  margin: 0 0 5px;
  color: #243447;
  font-size: 18px;
  font-weight: 700;
}

.panel-header p {
  margin: 0;
  color: #64748b;
  font-size: 13px;
}

/* ACTUALIZAR */
.btn-actualizar {
  padding: 10px 14px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: white;
  color: #243447;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.btn-actualizar:hover {
  background: #f1f4f7;
}

.btn-actualizar:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

/* BUSCADOR */
.buscador-contenedor {
  padding: 20px 22px;
}

.buscador {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  max-width: 450px;
  padding: 0 14px;
  border: 1px solid #cbd5e1;
  border-radius: 9px;
  background: white;
  transition: 0.2s;
}

.buscador:focus-within {
  border-color: #e0a458;
  box-shadow: 0 0 0 3px rgba(224, 164, 88, 0.12);
}

.icono-busqueda {
  color: #64748b;
  font-size: 22px;
}

.buscador input {
  width: 100%;
  padding: 12px 0;
  border: none;
  outline: none;
  background: transparent;
  color: #243447;
  font-size: 13px;
}

.buscador input::placeholder {
  color: #94a3b8;
}

/* TABLA */
.tabla-contenedor {
  overflow-x: auto;
}

table {
  width: 100%;
  min-width: 950px;
  border-collapse: collapse;
}

thead {
  background: #f8fafc;
}

th {
  padding: 14px 18px;
  border-bottom: 1px solid #e2e8f0;
  color: #64748b;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.4px;
  text-align: left;
  text-transform: uppercase;
  white-space: nowrap;
}

td {
  padding: 16px 18px;
  border-bottom: 1px solid #edf1f5;
  color: #475569;
  font-size: 13px;
}

tbody tr:hover {
  background: #fafbfd;
}

tbody tr:last-child td {
  border-bottom: none;
}

/* DATOS DEL RESPONSABLE */
.celda-responsable {
  display: flex;
  align-items: center;
  gap: 12px;
}

.avatar-responsable {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 38px;
  min-width: 38px;
  height: 38px;
  border-radius: 50%;
  background: #e8edf3;
  color: #243447;
  font-size: 13px;
  font-weight: 700;
}

.datos-responsable {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.datos-responsable strong {
  color: #243447;
  font-size: 13px;
  font-weight: 600;
}

.datos-responsable span {
  color: #94a3b8;
  font-size: 11px;
}

/* ESTADOS */
.estado {
  display: inline-flex;
  align-items: center;
  padding: 6px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
}

.estado-activo {
  background: #e4f3ea;
  color: #27804e;
}

.estado-inactivo {
  background: #f1f1f1;
  color: #64748b;
}

/* ACCIONES */
.acciones {
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-accion {
  display: flex;
  align-items: center;
  justify-content: center;
  width: 34px;
  height: 34px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: white;
  font-size: 15px;
  cursor: pointer;
  transition: 0.2s;
}

.btn-editar {
  color: #475569;
}

.btn-editar:hover {
  border-color: #cbd5e1;
  background: #e8edf3;
}

.btn-desactivar {
  color: #b77924;
}

.btn-desactivar:hover {
  border-color: #e0a458;
  background: #fff3df;
}

.btn-reactivar {
  color: #27804e;
}

.btn-reactivar:hover {
  border-color: #9ad0ae;
  background: #e4f3ea;
}

/* MENSAJES */
.mensaje-estado {
  padding: 40px;
  color: #64748b;
  font-size: 14px;
  text-align: center;
}

.mensaje-error {
  margin: 20px;
  padding: 16px;
  border-radius: 9px;
  background: #fceaea;
  color: #a83232;
  font-size: 14px;
}

.mensaje-error p {
  margin: 0 0 10px;
}

.btn-reintentar {
  padding: 8px 13px;
  border: 1px solid #e5b6b6;
  border-radius: 7px;
  background: white;
  color: #a83232;
  cursor: pointer;
}

.btn-reintentar:hover {
  background: #fff5f5;
}

.mensaje-vacio {
  padding: 55px 20px;
  text-align: center;
}

.vacio-icono {
  margin-bottom: 12px;
  color: #94a3b8;
  font-size: 38px;
}

.mensaje-vacio h3 {
  margin: 0 0 8px;
  color: #243447;
  font-size: 16px;
}

.mensaje-vacio p {
  margin: 0;
  color: #64748b;
  font-size: 13px;
}

/* PIE DEL PANEL */
.panel-footer {
  padding: 15px 22px;
  border-top: 1px solid #e2e8f0;
  color: #64748b;
  font-size: 12px;
}

/* MODAL DE ESTADO */
.modal-estado-overlay {
  position: fixed;
  inset: 0;
  z-index: 99999;
  display: grid;
  place-items: center;
  overflow-y: auto;
  padding: 20px;
  box-sizing: border-box;
  background: rgba(19, 31, 45, 0.6);
}

.modal-estado {
  position: relative;
  width: 450px;
  max-width: 100%;
  padding: 30px;
  border-radius: 16px;
  background: white;
  color: #243447;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
}

.modal-estado h2 {
  margin: 0 0 15px;
  color: #243447;
  font-size: 20px;
}

.texto-confirmacion {
  color: #64748b;
  line-height: 1.6;
}

.advertencia {
  padding: 12px;
  border-radius: 8px;
  font-size: 13px;
}

.advertencia.desactivar {
  background: #fff7ed;
  color: #9a3412;
}

.advertencia.reactivar {
  background: #ecfdf5;
  color: #166534;
}

.error-estado {
  margin-top: 15px;
  color: #dc2626;
  font-size: 13px;
}

.acciones-modal {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  margin-top: 25px;
}

.btn-cancelar {
  padding: 10px 18px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  background: white;
  color: #334155;
  cursor: pointer;
}

.btn-cancelar:hover {
  background: #f1f4f7;
}

.btn-confirmar {
  padding: 10px 18px;
  border: none;
  border-radius: 8px;
  color: white;
  cursor: pointer;
}

.confirmar-desactivar {
  background: #dc2626;
}

.confirmar-reactivar {
  background: #16a34a;
}

.btn-confirmar:disabled,
.btn-cancelar:disabled {
  cursor: not-allowed;
  opacity: 0.6;
}

/* RESPONSIVE */
@media (max-width: 900px) {
  .estadisticas {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .responsables-pagina {
    padding: 18px;
  }

  .encabezado-pagina {
    flex-direction: column;
    align-items: flex-start;
  }

  .btn-nuevo {
    width: 100%;
    justify-content: center;
  }

  .panel-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .btn-actualizar {
    width: 100%;
  }

  .buscador {
    max-width: none;
  }

  .modal-estado {
    padding: 22px;
  }
}
</style>

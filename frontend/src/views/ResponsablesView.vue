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
        <div class="estadistica-icono icono-total">
          <span>♙</span>
        </div>
        <div>
          <p>Total responsables</p>
          <h2>{{ responsables.length }}</h2>
        </div>
      </article>

      <article class="tarjeta-estadistica">
        <div class="estadistica-icono icono-activo">
          <span>✓</span>
        </div>
        <div>
          <p>Responsables activos</p>
          <h2>{{ responsablesActivos }}</h2>
        </div>
      </article>

      <article class="tarjeta-estadistica">
        <div class="estadistica-icono icono-inactivo">
          <span>–</span>
        </div>
        <div>
          <p>Responsables inactivos</p>
          <h2>{{ responsablesInactivos }}</h2>
        </div>
      </article>
    </section>

    <!-- PANEL PRINCIPAL -->
    <section class="panel-responsables">
      <!-- CABECERA DEL PANEL -->
      <div class="panel-header">
        <div>
          <h2>Listado de responsables</h2>
          <p>Consulta y administra los responsables registrados.</p>
        </div>

        <button class="btn-actualizar" @click="cargarResponsables">↻ Actualizar</button>
      </div>

      <!-- BUSCADOR -->
      <div class="buscador-contenedor">
        <div class="buscador">
          <span class="icono-busqueda">⌕</span>
          <input
            type="text"
            v-model="busqueda"
            placeholder="Buscar por nombre, apellido, cargo o teléfono..."
          />
        </div>
      </div>

      <!-- MENSAJE DE CARGA -->
      <div v-if="cargando" class="mensaje-estado">Cargando responsables...</div>

      <!-- ERROR -->
      <div v-else-if="errorCarga" class="mensaje-error">
        {{ errorCarga }}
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

              <td>
                {{ responsable.telefono || 'No registrado' }}
              </td>

              <td>
                {{ responsable.email || 'No registrado' }}
              </td>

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
                  <!-- EDITAR -->
                  <button
                    class="btn-accion btn-editar"
                    title="Editar responsable"
                    @click="editarResponsable(responsable)"
                  >
                    ✎
                  </button>

                  <!-- DESACTIVAR / REACTIVAR -->
                  <button
                    class="btn-accion"
                    :class="responsable.estado ? 'btn-desactivar' : 'btn-reactivar'"
                    :title="responsable.estado ? 'Desactivar responsable' : 'Reactivar responsable'"
                    @click="cambiarEstado(responsable)"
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
      <div class="panel-footer" v-if="!cargando && responsablesFiltrados.length > 0">
        <span>
          Mostrando {{ responsablesFiltrados.length }} de {{ responsables.length }} responsables
        </span>
      </div>
    </section>

    <!-- FORMULARIO DE RESPONSABLE -->
    <ResponsableForm
      v-if="mostrarFormulario"
      :responsable="responsableSeleccionado"
      :guardando="guardando"
      @guardar="guardarResponsable"
      @cerrar="cerrarFormulario"
    />

    <!-- CONFIRMACIÓN DE ELIMINACIÓN -->
    <!-- CONFIRMACIÓN DE CAMBIO DE ESTADO -->
    <!-- CONFIRMACIÓN DE CAMBIO DE ESTADO -->
    <Teleport to="body">
      <div
        v-if="mostrarConfirmacionEstado"
        class="modal-estado-overlay"
        @click.self="cerrarConfirmacionEstado"
      >
        <div
          style="
            background: white;
            color: #243447;
            width: 450px;
            max-width: 100%;
            padding: 30px;
            border-radius: 16px;
            position: relative;
            z-index: 100000;
            box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
          "
        >
          <h2 style="margin-top: 0; color: #243447">
            {{
              responsableSeleccionado?.estado ? 'Desactivar responsable' : 'Reactivar responsable'
            }}
          </h2>

          <p style="color: #64748b; line-height: 1.6">
            ¿Estás seguro de que deseas
            {{ responsableSeleccionado?.estado ? 'desactivar' : 'reactivar' }}
            a
            <strong>
              {{ responsableSeleccionado?.nombres }}
              {{ responsableSeleccionado?.apellidos }} </strong
            >?
          </p>

          <p
            v-if="responsableSeleccionado?.estado"
            style="background: #fff7ed; color: #9a3412; padding: 12px; border-radius: 8px"
          >
            El responsable dejará de estar activo en el sistema.
          </p>

          <p v-else style="background: #ecfdf5; color: #166534; padding: 12px; border-radius: 8px">
            El responsable volverá a estar activo en el sistema.
          </p>

          <p v-if="errorEstado" style="color: #dc2626; margin-top: 15px">
            {{ errorEstado }}
          </p>

          <div style="display: flex; justify-content: flex-end; gap: 12px; margin-top: 25px">
            <button
              @click="cerrarConfirmacionEstado"
              :disabled="cambiandoEstado"
              style="
                padding: 10px 18px;
                border: 1px solid #cbd5e1;
                background: white;
                color: #334155;
                border-radius: 8px;
                cursor: pointer;
              "
            >
              Cancelar
            </button>

            <button
              @click="confirmarCambioEstado"
              :disabled="cambiandoEstado"
              :style="{
                padding: '10px 18px',
                border: 'none',
                background: responsableSeleccionado?.estado ? '#dc2626' : '#16a34a',
                color: 'white',
                borderRadius: '8px',
                cursor: cambiandoEstado ? 'not-allowed' : 'pointer',
                opacity: cambiandoEstado ? 0.6 : 1,
              }"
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
import axios from 'axios'
import ResponsableForm from '../components/ResponsableForm.vue'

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
  guardando.value = true

  try {
    if (responsableSeleccionado.value) {
      // EDITAR RESPONSABLE
      await axios.patch(
        `http://localhost:3000/responsables/${responsableSeleccionado.value.id}`,
        datos,
      )
    } else {
      // REGISTRAR RESPONSABLE
      await axios.post('http://localhost:3000/responsables', datos)
    }

    // CERRAR FORMULARIO
    cerrarFormulario()

    // ACTUALIZAR LISTADO
    await cargarResponsables()
  } catch (error: any) {
    console.error('Error al guardar responsable:', error)

    const mensaje = error?.response?.data?.message || 'No fue posible guardar al responsable.'

    alert(Array.isArray(mensaje) ? mensaje.join(', ') : mensaje)
  } finally {
    guardando.value = false
  }
}

// =====================================================
// INTERFAZ RESPONSABLE
// =====================================================
interface Responsable {
  id: number
  nombres: string
  apellidos: string
  cargo: string
  telefono?: string | null
  email?: string | null
  estado: boolean
}

// =====================================================
// VARIABLES
// =====================================================
const responsables = ref<Responsable[]>([])
const busqueda = ref('')

const guardando = ref(false)

const cargando = ref(false)
const errorCarga = ref('')

const mostrarFormulario = ref(false)

const responsableSeleccionado = ref<Responsable | null>(null)

// =====================================================
// CAMBIO DE ESTADO
// =====================================================
const mostrarConfirmacionEstado = ref(false)
const cambiandoEstado = ref(false)
const errorEstado = ref('')

// =====================================================
// CERRAR CONFIRMACIÓN DE CAMBIO DE ESTADO
// =====================================================
function cerrarConfirmacionEstado() {
  if (cambiandoEstado.value) return

  mostrarConfirmacionEstado.value = false
  errorEstado.value = ''
  responsableSeleccionado.value = null
}

// =====================================================
// SOLICITAR CAMBIO DE ESTADO
// =====================================================
function cambiarEstado(responsable: Responsable) {
  console.log('Botón presionado:', responsable)

  responsableSeleccionado.value = responsable
  errorEstado.value = ''
  mostrarConfirmacionEstado.value = true

  console.log('Modal activo:', mostrarConfirmacionEstado.value)
}

// =====================================================
// DESACTIVAR / REACTIVAR RESPONSABLE
// =====================================================
async function confirmarCambioEstado() {
  if (!responsableSeleccionado.value) return

  cambiandoEstado.value = true
  errorEstado.value = ''

  try {
    const nuevoEstado = !responsableSeleccionado.value.estado

    await axios.patch(`http://localhost:3000/responsables/${responsableSeleccionado.value.id}`, {
      estado: nuevoEstado,
    })

    mostrarConfirmacionEstado.value = false
    responsableSeleccionado.value = null

    await cargarResponsables()
  } catch (error: any) {
    console.error('Error al cambiar estado:', error)

    const mensaje =
      error?.response?.data?.message || 'No fue posible cambiar el estado del responsable.'

    errorEstado.value = Array.isArray(mensaje) ? mensaje.join(', ') : mensaje
  } finally {
    cambiandoEstado.value = false
  }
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
// FILTRADO
// =====================================================
const responsablesFiltrados = computed(() => {
  const texto = busqueda.value.toLowerCase().trim()

  if (!texto) return responsables.value

  return responsables.value.filter(
    (r) =>
      `${r.nombres} ${r.apellidos}`.toLowerCase().includes(texto) ||
      r.cargo.toLowerCase().includes(texto) ||
      (r.telefono || '').toLowerCase().includes(texto) ||
      (r.email || '').toLowerCase().includes(texto),
  )
})

// =====================================================
// CARGAR RESPONSABLES
// =====================================================
async function cargarResponsables() {
  cargando.value = true
  errorCarga.value = ''

  try {
    const respuesta = await axios.get('http://localhost:3000/responsables')

    responsables.value = respuesta.data
  } catch (error) {
    console.error('Error al cargar responsables:', error)

    errorCarga.value =
      'No fue posible cargar los responsables. Verifique la conexión con el servidor.'
  } finally {
    cargando.value = false
  }
}

// =====================================================
// GENERAR INICIALES
// =====================================================
function iniciales(responsable: Responsable) {
  const nombre = responsable.nombres?.trim().charAt(0) || ''
  const apellido = responsable.apellidos?.trim().charAt(0) || ''

  return (nombre + apellido).toUpperCase()
}

// =====================================================
// ABRIR FORMULARIO
// =====================================================
function abrirFormulario() {
  responsableSeleccionado.value = null
  mostrarFormulario.value = true
}

// =====================================================
// EDITAR RESPONSABLE
// =====================================================
function editarResponsable(responsable: Responsable) {
  responsableSeleccionado.value = responsable
  mostrarFormulario.value = true
}

// =====================================================
// CERRAR FORMULARIO
// =====================================================
function cerrarFormulario() {
  mostrarFormulario.value = false
  responsableSeleccionado.value = null
}
// =====================================================
// INICIALIZACIÓN
// =====================================================
onMounted(() => {
  cargarResponsables()
})
</script>

<style scoped>
/* =====================================================
   CONTENEDOR GENERAL
===================================================== */
.responsables-pagina {
  padding: 28px;
  color: #243447;
  background: #f1f4f7;
  min-height: 100%;
}

/* =====================================================
   ENCABEZADO
===================================================== */
.encabezado-pagina {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 28px;
}

.encabezado-pagina h1 {
  font-size: 27px;
  font-weight: 700;
  margin: 0 0 8px;
  color: #243447;
}

.encabezado-pagina p {
  color: #64748b;
  font-size: 14px;
  margin: 0;
}

/* =====================================================
   BOTÓN NUEVO
===================================================== */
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

/* =====================================================
   ESTADÍSTICAS
===================================================== */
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
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  padding: 22px;
  box-shadow: 0 2px 5px rgba(36, 52, 71, 0.04);
}

.estadistica-icono {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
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
  font-size: 26px;
  color: #243447;
  font-weight: 700;
}

/* =====================================================
   PANEL PRINCIPAL
===================================================== */
.panel-responsables {
  background: white;
  border: 1px solid #e2e8f0;
  border-radius: 12px;
  overflow: hidden;
  box-shadow: 0 2px 5px rgba(36, 52, 71, 0.04);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 22px;
  gap: 15px;
  border-bottom: 1px solid #e2e8f0;
}

.panel-header h2 {
  margin: 0 0 5px;
  font-size: 18px;
  font-weight: 700;
  color: #243447;
}

.panel-header p {
  margin: 0;
  font-size: 13px;
  color: #64748b;
}

/* =====================================================
   ACTUALIZAR
===================================================== */
.btn-actualizar {
  padding: 10px 14px;
  background: white;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  color: #243447;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}

.btn-actualizar:hover {
  background: #f1f4f7;
}

/* =====================================================
   BUSCADOR
===================================================== */
.buscador-contenedor {
  padding: 20px 22px;
}

.buscador {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  max-width: 450px;
  border: 1px solid #cbd5e1;
  border-radius: 9px;
  padding: 0 14px;
  background: white;
  transition: 0.2s;
}

.buscador:focus-within {
  border-color: #e0a458;
  box-shadow: 0 0 0 3px rgba(224, 164, 88, 0.12);
}

.icono-busqueda {
  font-size: 22px;
  color: #64748b;
}

.buscador input {
  border: none;
  outline: none;
  width: 100%;
  padding: 12px 0;
  font-size: 13px;
  color: #243447;
  background: transparent;
}

.buscador input::placeholder {
  color: #94a3b8;
}

/* =====================================================
   TABLA
===================================================== */
.tabla-contenedor {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  min-width: 950px;
}

thead {
  background: #f8fafc;
}

th {
  text-align: left;
  padding: 14px 18px;
  font-size: 12px;
  font-weight: 700;
  color: #64748b;
  text-transform: uppercase;
  letter-spacing: 0.4px;
  white-space: nowrap;
  border-bottom: 1px solid #e2e8f0;
}

td {
  padding: 16px 18px;
  font-size: 13px;
  color: #475569;
  border-bottom: 1px solid #edf1f5;
}

tbody tr:hover {
  background: #fafbfd;
}

tbody tr:last-child td {
  border-bottom: none;
}

/* =====================================================
   DATOS DEL RESPONSABLE
===================================================== */
.celda-responsable {
  display: flex;
  align-items: center;
  gap: 12px;
}

.avatar-responsable {
  min-width: 38px;
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: #e8edf3;
  color: #243447;
  display: flex;
  justify-content: center;
  align-items: center;
  font-weight: 700;
  font-size: 13px;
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
  font-size: 11px;
  color: #94a3b8;
}

/* =====================================================
   ESTADOS
===================================================== */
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

/* =====================================================
   ACCIONES
===================================================== */
.acciones {
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-accion {
  width: 34px;
  height: 34px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  background: white;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 15px;
  transition: 0.2s;
}

.btn-editar {
  color: #475569;
}

.btn-editar:hover {
  background: #e8edf3;
  border-color: #cbd5e1;
}

.btn-eliminar {
  color: #c04444;
}

.btn-eliminar:hover {
  background: #fceaea;
  border-color: #f0c2c2;
}

/* =====================================================
   MENSAJES
===================================================== */
.mensaje-estado {
  padding: 40px;
  text-align: center;
  color: #64748b;
  font-size: 14px;
}

.mensaje-error {
  margin: 20px;
  padding: 16px;
  border-radius: 9px;
  background: #fceaea;
  color: #a83232;
  font-size: 14px;
}

.mensaje-vacio {
  text-align: center;
  padding: 55px 20px;
}

.vacio-icono {
  font-size: 38px;
  margin-bottom: 12px;
  color: #94a3b8;
}

.mensaje-vacio h3 {
  color: #243447;
  font-size: 16px;
  margin: 0 0 8px;
}

.mensaje-vacio p {
  color: #64748b;
  font-size: 13px;
  margin: 0;
}

/* =====================================================
   PIE DEL PANEL
===================================================== */
.panel-footer {
  padding: 15px 22px;
  border-top: 1px solid #e2e8f0;
  color: #64748b;
  font-size: 12px;
}

/* =====================================================
   MODALES
===================================================== */
.modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(19, 31, 45, 0.55);
  display: grid;
  place-items: center;
  padding: 20px;
  z-index: 2000;
  overflow-y: auto;
}

.modal {
  width: 100%;
  max-width: 500px;
  background: white;
  border-radius: 14px;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px;
  border-bottom: 1px solid #e2e8f0;
}

.modal-header h2 {
  margin: 0;
  font-size: 18px;
  color: #243447;
}

.btn-cerrar {
  width: 32px;
  height: 32px;
  background: transparent;
  border: none;
  color: #64748b;
  font-size: 25px;
  cursor: pointer;
}

.modal-body {
  padding: 22px;
  color: #64748b;
  font-size: 14px;
}

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  padding: 18px 20px;
  border-top: 1px solid #e2e8f0;
}

.btn-cancelar {
  padding: 10px 16px;
  background: white;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  color: #475569;
  font-weight: 600;
  font-size: 13px;
  cursor: pointer;
}

.btn-cancelar:hover {
  background: #f1f4f7;
}

/* =====================================================
   CONFIRMACIÓN
===================================================== */
.modal-confirmacion {
  max-width: 420px;
  text-align: center;
  padding-top: 25px;
}

.confirmacion-icono {
  margin: 0 auto 15px;
  width: 48px;
  height: 48px;
  border-radius: 50%;
  background: #fff3df;
  color: #b77924;
  display: flex;
  justify-content: center;
  align-items: center;
  font-size: 24px;
  font-weight: 700;
}

.modal-confirmacion h2 {
  margin: 0 0 12px;
  color: #243447;
  font-size: 20px;
}

.modal-confirmacion > p {
  padding: 0 25px;
  color: #64748b;
  font-size: 14px;
  line-height: 1.6;
}

.texto-advertencia {
  font-size: 12px !important;
  color: #b77924 !important;
}

.btn-confirmar-eliminar {
  padding: 10px 16px;
  background: #c04444;
  border: none;
  border-radius: 8px;
  color: white;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
}

.btn-confirmar-eliminar:hover {
  background: #a83232;
}

.btn-confirmar-eliminar:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* =====================================================
   RESPONSIVE
===================================================== */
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
}

/* =====================================================
   BOTONES DE CAMBIO DE ESTADO
===================================================== */
.btn-desactivar {
  color: #b77924;
}

.btn-desactivar:hover {
  background: #fff3df;
  border-color: #e0a458;
}

.btn-reactivar {
  color: #27804e;
}

.btn-reactivar:hover {
  background: #e4f3ea;
  border-color: #9ad0ae;
}

/* =====================================================
   ICONOS DE CONFIRMACIÓN
===================================================== */
.icono-desactivar {
  background: #fff3df;
  color: #b77924;
}

.icono-reactivar {
  background: #e4f3ea;
  color: #27804e;
}

/* =====================================================
   BOTÓN CONFIRMAR ESTADO
===================================================== */
.btn-cambiar-estado {
  padding: 10px 16px;
  border: none;
  border-radius: 8px;
  color: white;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}

.btn-desactivar-confirmar {
  background: #b77924;
}

.btn-desactivar-confirmar:hover {
  background: #96621c;
}

.btn-reactivar-confirmar {
  background: #27804e;
}

.btn-reactivar-confirmar:hover {
  background: #1e683e;
}

.btn-cambiar-estado:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* =====================================================
   ERROR DEL CAMBIO DE ESTADO
===================================================== */
.mensaje-error-formulario {
  margin: 15px 20px;
  padding: 12px;
  border-radius: 8px;
  background: #fceaea;
  color: #a83232;
  font-size: 13px;
}

/* =====================================================
   CAPA DEL MODAL DE CAMBIO DE ESTADO
===================================================== */
.modal-estado-overlay {
  position: fixed;
  inset: 0;
  z-index: 99999;
  background: rgba(19, 31, 45, 0.6);

  display: grid;
  place-items: center;

  padding: 20px;
  box-sizing: border-box;
}
</style>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'

import {
  obtenerUbicaciones,
  registrarUbicacion,
  actualizarUbicacion,
  eliminarUbicacion,
} from '../api/ubicaciones'

import type { Ubicacion, CrearUbicacionDto } from '../api/ubicaciones'

import UbicacionForm from '../components/UbicacionForm.vue'

// ==========================================
// CONTROL DEL FORMULARIO
// ==========================================

const mostrarFormulario = ref(false)

const ubicacionSeleccionada = ref<Ubicacion | null>(null)

// Abrir formulario para editar.
const editarUbicacion = (ubicacion: Ubicacion) => {
  ubicacionSeleccionada.value = ubicacion
  mostrarFormulario.value = true
}

// Abrir formulario para registrar.
const abrirRegistro = () => {
  ubicacionSeleccionada.value = null
  mostrarFormulario.value = true
}

// Cerrar formulario.
const cerrarFormulario = () => {
  mostrarFormulario.value = false
  ubicacionSeleccionada.value = null
}

// ==========================================
// CONTROL DE ELIMINACIÓN
// ==========================================

const mostrarConfirmacionEliminar = ref(false)

const ubicacionPendienteEliminar = ref<Ubicacion | null>(null)

// Abrir confirmación.
const confirmarEliminacion = (ubicacion: Ubicacion) => {
  ubicacionPendienteEliminar.value = ubicacion
  mostrarConfirmacionEliminar.value = true
}

// Cancelar eliminación.
const cancelarEliminacion = () => {
  if (eliminando.value) return

  mostrarConfirmacionEliminar.value = false
  ubicacionPendienteEliminar.value = null
}

// ==========================================
// ESTADOS Y DATOS
// ==========================================

const ubicaciones = ref<Ubicacion[]>([])

const cargando = ref(false)
const guardando = ref(false)
const eliminando = ref(false)

const error = ref<string | null>(null)

const busqueda = ref('')

// ==========================================
// CARGAR UBICACIONES
// ==========================================

const cargarUbicaciones = async () => {
  cargando.value = true
  error.value = null

  try {
    ubicaciones.value = await obtenerUbicaciones()
  } catch (err: any) {
    console.error('Error al cargar ubicaciones:', err)

    const mensaje = err?.response?.data?.message

    error.value = Array.isArray(mensaje)
      ? mensaje.join(', ')
      : typeof mensaje === 'string'
        ? mensaje
        : 'No se pudo cargar la lista de ubicaciones.'
  } finally {
    cargando.value = false
  }
}

// ==========================================
// FILTRAR UBICACIONES
// ==========================================

const ubicacionesFiltradas = computed(() => {
  const termino = busqueda.value.trim().toLowerCase()

  if (!termino) {
    return ubicaciones.value
  }

  return ubicaciones.value.filter((ubicacion) => {
    return (
      ubicacion.nombre.toLowerCase().includes(termino) ||
      ubicacion.tipo.toLowerCase().includes(termino) ||
      (ubicacion.descripcion ?? '').toLowerCase().includes(termino)
    )
  })
})

// ==========================================
// REGISTRAR O ACTUALIZAR
// ==========================================

const guardarUbicacion = async (datos: CrearUbicacionDto) => {
  if (guardando.value) return

  guardando.value = true
  error.value = null

  try {
    if (ubicacionSeleccionada.value) {
      // Actualizar ubicación existente.
      await actualizarUbicacion(ubicacionSeleccionada.value.id, datos)
    } else {
      // Registrar nueva ubicación.
      await registrarUbicacion(datos)
    }

    // Cerrar formulario.
    mostrarFormulario.value = false
    ubicacionSeleccionada.value = null

    // Recargar listado.
    await cargarUbicaciones()
  } catch (err: any) {
    console.error('Error al guardar ubicación:', err)

    const mensaje = err?.response?.data?.message

    error.value = Array.isArray(mensaje)
      ? mensaje.join(', ')
      : typeof mensaje === 'string'
        ? mensaje
        : 'No se pudo guardar la ubicación.'
  } finally {
    guardando.value = false
  }
}

// ==========================================
// ELIMINAR UBICACIÓN
// ==========================================

const ejecutarEliminacion = async () => {
  if (!ubicacionPendienteEliminar.value || eliminando.value) return

  eliminando.value = true
  error.value = null

  try {
    await eliminarUbicacion(ubicacionPendienteEliminar.value.id)

    mostrarConfirmacionEliminar.value = false
    ubicacionPendienteEliminar.value = null

    await cargarUbicaciones()
  } catch (err: any) {
    console.error('Error al eliminar ubicación:', err)

    const mensaje = err?.response?.data?.message

    error.value = Array.isArray(mensaje)
      ? mensaje.join(', ')
      : typeof mensaje === 'string'
        ? mensaje
        : 'No se pudo eliminar la ubicación.'

    mostrarConfirmacionEliminar.value = false
    ubicacionPendienteEliminar.value = null
  } finally {
    eliminando.value = false
  }
}

// ==========================================
// LIMPIAR BÚSQUEDA
// ==========================================

const limpiarBusqueda = () => {
  busqueda.value = ''
}

// ==========================================
// CARGA INICIAL
// ==========================================

onMounted(() => {
  cargarUbicaciones()
})
</script>

<template>
  <main class="ubicaciones-view">
    <!-- ENCABEZADO -->
    <header class="encabezado">
      <div>
        <h1>Gestión de Ubicaciones</h1>
        <p>Registro, consulta y administración de ambientes físicos de la institución.</p>
      </div>

      <div class="acciones-encabezado">
        <button class="btn-registrar" type="button" @click="abrirRegistro">
          <span>+</span>
          Nueva ubicación
        </button>

        <button class="btn-principal" type="button" @click="cargarUbicaciones" :disabled="cargando">
          <span>↻</span>
          {{ cargando ? 'Actualizando...' : 'Actualizar' }}
        </button>
      </div>
    </header>

    <!-- PANEL DEL LISTADO -->
    <section class="panel-ubicaciones">
      <!-- BÚSQUEDA -->
      <div class="barra-herramientas">
        <div class="busqueda">
          <span class="icono-busqueda">⌕</span>

          <input
            v-model="busqueda"
            type="text"
            placeholder="Buscar por nombre, tipo o descripción..."
          />

          <button
            v-if="busqueda"
            class="btn-limpiar"
            type="button"
            @click="limpiarBusqueda"
            title="Limpiar búsqueda"
          >
            ×
          </button>
        </div>
      </div>

      <!-- CARGANDO -->
      <div v-if="cargando" class="mensaje-carga">
        <div class="loader"></div>
        <p>Consultando ubicaciones...</p>
      </div>

      <!-- ERROR DE CARGA -->
      <div v-else-if="error && ubicaciones.length === 0" class="mensaje-error">
        <p>{{ error }}</p>

        <button class="btn-reintentar" type="button" @click="cargarUbicaciones">Reintentar</button>
      </div>

      <!-- TABLA -->
      <div v-else class="tabla-contenedor">
        <table v-if="ubicacionesFiltradas.length > 0">
          <thead>
            <tr>
              <th>N.º</th>
              <th>Nombre de ubicación</th>
              <th>Tipo</th>
              <th>Descripción</th>
              <th>Activos asociados</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="(ubicacion, index) in ubicacionesFiltradas" :key="ubicacion.id">
              <!-- NÚMERO -->
              <td>
                <span class="numero">
                  {{ index + 1 }}
                </span>
              </td>

              <!-- NOMBRE -->
              <td>
                <div class="nombre-ubicacion">
                  <div class="icono-ubicacion">
                    <span>⌂</span>
                  </div>

                  <strong>{{ ubicacion.nombre }}</strong>
                </div>
              </td>

              <!-- TIPO -->
              <td>
                <span class="tipo-ubicacion">
                  {{ ubicacion.tipo }}
                </span>
              </td>

              <!-- DESCRIPCIÓN -->
              <td>
                <span class="descripcion">
                  {{ ubicacion.descripcion || 'Sin descripción' }}
                </span>
              </td>

              <!-- ACTIVOS ASOCIADOS -->
              <td>
                <span
                  class="cantidad-activos"
                  :class="{
                    'sin-activos': (ubicacion.totalActivos ?? 0) === 0,
                  }"
                >
                  {{ ubicacion.totalActivos ?? 0 }}
                </span>
              </td>

              <!-- ACCIONES -->
              <td class="acciones-tabla">
                <div class="grupo-acciones">
                  <button
                    class="btn-editar"
                    type="button"
                    @click="editarUbicacion(ubicacion)"
                    title="Editar ubicación"
                  >
                    <span>✎</span>
                    Editar
                  </button>

                  <button
                    class="btn-eliminar"
                    type="button"
                    @click="confirmarEliminacion(ubicacion)"
                    title="Eliminar ubicación"
                  >
                    <span>×</span>
                    Eliminar
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- SIN RESULTADOS -->
        <div v-else class="sin-resultados">
          <div class="sin-resultados-icono">⌂</div>

          <h3>No se encontraron ubicaciones</h3>

          <p>
            {{
              busqueda
                ? 'No existen ubicaciones que coincidan con la búsqueda.'
                : 'Todavía no existen ubicaciones registradas.'
            }}
          </p>

          <button v-if="!busqueda" class="btn-registrar-vacio" type="button" @click="abrirRegistro">
            Registrar primera ubicación
          </button>
        </div>
      </div>

      <!-- PIE DE TABLA -->
      <div v-if="!cargando && ubicaciones.length > 0" class="tabla-footer">
        <span>
          Total de registros:
          <strong>{{ ubicacionesFiltradas.length }}</strong>
        </span>
      </div>
    </section>

    <!-- ERROR DE OPERACIÓN -->
    <div v-if="error && ubicaciones.length > 0" class="mensaje-error-operacion">
      <p>{{ error }}</p>

      <button type="button" @click="error = null">×</button>
    </div>
  </main>

  <!-- FORMULARIO DE REGISTRO Y EDICIÓN -->
  <!-- UbicacionForm tendrá su propio Teleport -->
  <UbicacionForm
    v-if="mostrarFormulario"
    :ubicacion="ubicacionSeleccionada"
    :guardando="guardando"
    @cerrar="cerrarFormulario"
    @guardar="guardarUbicacion"
  />

  <!-- CONFIRMACIÓN DE ELIMINACIÓN -->
  <Teleport to="body">
    <div
      v-if="mostrarConfirmacionEliminar && ubicacionPendienteEliminar"
      class="confirmacion-overlay"
      @click.self="cancelarEliminacion"
    >
      <div class="confirmacion-modal">
        <div class="confirmacion-icono">
          <span>!</span>
        </div>

        <h2>¿Eliminar esta ubicación?</h2>

        <p class="confirmacion-descripcion">Está a punto de eliminar la siguiente ubicación:</p>

        <div class="confirmacion-info">
          <span>Nombre de la ubicación</span>
          <strong>{{ ubicacionPendienteEliminar.nombre }}</strong>
          <span>Tipo: {{ ubicacionPendienteEliminar.tipo }}</span>
        </div>

        <div class="confirmacion-aviso">
          <strong>Importante:</strong>
          solamente se podrán eliminar ubicaciones que no tengan activos asociados.
        </div>

        <div class="confirmacion-botones">
          <button
            class="btn-cancelar"
            type="button"
            @click="cancelarEliminacion"
            :disabled="eliminando"
          >
            Cancelar
          </button>

          <button
            class="btn-confirmar-eliminar"
            type="button"
            @click="ejecutarEliminacion"
            :disabled="eliminando"
          >
            {{ eliminando ? 'Eliminando...' : 'Eliminar ubicación' }}
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
/* ==========================================
   PÁGINA
========================================== */

.ubicaciones-view {
  width: 100%;
  min-height: 100%;
  padding: 30px;
  box-sizing: border-box;
  background: #f1f4f7;
  color: #243447;
}

/* ==========================================
   ENCABEZADO
========================================== */

.encabezado {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 25px;
}

.encabezado h1 {
  font-size: 28px;
  margin: 0 0 8px;
  color: #243447;
}

.encabezado p {
  margin: 0;
  font-size: 14px;
  color: #718096;
}

.acciones-encabezado {
  display: flex;
  align-items: center;
  gap: 12px;
}

.btn-registrar,
.btn-principal {
  border: none;
  border-radius: 8px;
  padding: 12px 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  font-weight: 600;
  font-size: 13px;
  transition: 0.2s;
}

.btn-registrar {
  background: #e0a458;
  color: #243447;
}

.btn-registrar:hover {
  background: #d49645;
}

.btn-principal {
  background: #243447;
  color: white;
}

.btn-principal:hover:not(:disabled) {
  background: #344d68;
}

.btn-principal:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-registrar span,
.btn-principal span {
  font-size: 18px;
}

/* ==========================================
   PANEL
========================================== */

.panel-ubicaciones {
  width: 100%;
  background: white;
  border: 1px solid #e5eaf0;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(36, 52, 71, 0.04);
}

/* ==========================================
   BÚSQUEDA
========================================== */

.barra-herramientas {
  display: flex;
  gap: 12px;
  padding: 22px;
  border-bottom: 1px solid #edf1f5;
}

.busqueda {
  display: flex;
  align-items: center;
  gap: 10px;
  width: 100%;
  max-width: 500px;
  height: 42px;
  border: 1px solid #dce3eb;
  border-radius: 8px;
  padding: 0 12px;
}

.busqueda:focus-within {
  border-color: #e0a458;
  box-shadow: 0 0 0 3px rgba(224, 164, 88, 0.12);
}

.icono-busqueda {
  font-size: 20px;
  color: #718096;
}

.busqueda input {
  flex: 1;
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
  color: #243447;
  font-size: 13px;
}

.busqueda input::placeholder {
  color: #94a3b8;
}

.btn-limpiar {
  border: none;
  background: transparent;
  font-size: 20px;
  color: #718096;
  cursor: pointer;
}

/* ==========================================
   TABLA
========================================== */

.tabla-contenedor {
  width: 100%;
  overflow-x: auto;
}

table {
  width: 100%;
  min-width: 1050px;
  border-collapse: collapse;
}

thead {
  background: #f8fafc;
}

th {
  padding: 15px;
  text-align: left;
  color: #718096;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

td {
  padding: 16px 15px;
  border-bottom: 1px solid #edf1f5;
  color: #536477;
  font-size: 13px;
}

tbody tr:hover {
  background: #fafcfe;
}

tbody tr:last-child td {
  border-bottom: none;
}

.numero {
  color: #718096;
  font-size: 12px;
}

/* ==========================================
   NOMBRE DE UBICACIÓN
========================================== */

.nombre-ubicacion {
  display: flex;
  align-items: center;
  gap: 10px;
}

.icono-ubicacion {
  width: 35px;
  height: 35px;
  flex-shrink: 0;
  background: #e8edf3;
  color: #243447;
  border-radius: 8px;
  display: grid;
  place-items: center;
  font-size: 19px;
}

.nombre-ubicacion strong {
  color: #243447;
  font-size: 13px;
}

.tipo-ubicacion {
  display: inline-block;
  padding: 6px 10px;
  border-radius: 20px;
  background: #e8edf3;
  color: #344d68;
  font-size: 12px;
  font-weight: 600;
}

.descripcion {
  color: #718096;
  font-size: 12px;
}

/* ==========================================
   ACTIVOS ASOCIADOS
========================================== */

.cantidad-activos {
  display: inline-block;
  min-width: 28px;
  text-align: center;
  padding: 6px 10px;
  border-radius: 20px;
  background: #e5f4ec;
  color: #218358;
  font-size: 12px;
  font-weight: 700;
}

.cantidad-activos.sin-activos {
  background: #e8edf3;
  color: #64748b;
}

/* ==========================================
   ACCIONES
========================================== */

.acciones-tabla {
  white-space: nowrap;
}

.grupo-acciones {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

.btn-editar,
.btn-eliminar {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  border-radius: 7px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  transition: 0.2s;
}

.btn-editar {
  background: #e8edf3;
  color: #243447;
  border: 1px solid #dce3eb;
}

.btn-editar:hover {
  background: #dce3eb;
}

.btn-eliminar {
  background: #fff1f0;
  color: #b42318;
  border: 1px solid #f2c5c2;
}

.btn-eliminar:hover {
  background: #fce1df;
}

/* ==========================================
   PIE DE TABLA
========================================== */

.tabla-footer {
  border-top: 1px solid #edf1f5;
  padding: 18px 22px;
  font-size: 13px;
  color: #718096;
}

/* ==========================================
   CARGANDO
========================================== */

.mensaje-carga {
  padding: 60px 20px;
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #718096;
}

.loader {
  width: 35px;
  height: 35px;
  border: 4px solid #e5eaf0;
  border-top-color: #243447;
  border-radius: 50%;
  animation: girar 0.8s linear infinite;
}

@keyframes girar {
  to {
    transform: rotate(360deg);
  }
}

/* ==========================================
   ERRORES
========================================== */

.mensaje-error {
  padding: 30px;
  text-align: center;
  color: #c44d4d;
}

.btn-reintentar {
  background: #243447;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 10px 16px;
  cursor: pointer;
}

.mensaje-error-operacion {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  margin-top: 15px;
  padding: 12px 16px;
  background: #fff1f0;
  border: 1px solid #f2c5c2;
  border-radius: 8px;
  color: #b42318;
  font-size: 13px;
}

.mensaje-error-operacion p {
  margin: 0;
}

.mensaje-error-operacion button {
  border: none;
  background: transparent;
  color: #b42318;
  font-size: 20px;
  cursor: pointer;
}

/* ==========================================
   SIN RESULTADOS
========================================== */

.sin-resultados {
  padding: 60px 20px;
  text-align: center;
}

.sin-resultados-icono {
  width: 60px;
  height: 60px;
  background: #e8edf3;
  color: #243447;
  display: grid;
  place-items: center;
  border-radius: 15px;
  font-size: 28px;
  margin: 0 auto 18px;
}

.sin-resultados h3 {
  font-size: 18px;
  margin: 0 0 8px;
  color: #243447;
}

.sin-resultados p {
  font-size: 13px;
  color: #94a3b8;
}

.btn-registrar-vacio {
  margin-top: 10px;
  background: #243447;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 10px 16px;
  cursor: pointer;
}

/* ==========================================
   CONFIRMACIÓN DE ELIMINACIÓN
========================================== */

.confirmacion-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.65);
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  box-sizing: border-box;
  z-index: 100000;
}

.confirmacion-modal {
  width: 100%;
  max-width: 460px;
  background: #ffffff;
  border-radius: 16px;
  padding: 28px;
  box-sizing: border-box;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);
  animation: aparecerConfirmacion 0.2s ease;
}

@keyframes aparecerConfirmacion {
  from {
    opacity: 0;
    transform: translateY(12px) scale(0.97);
  }

  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.confirmacion-icono {
  width: 65px;
  height: 65px;
  margin: 0 auto 18px;
  background: #fff4e5;
  color: #c27a23;
  border-radius: 50%;
  display: flex;
  justify-content: center;
  align-items: center;
}

.confirmacion-icono span {
  font-size: 35px;
  font-weight: bold;
}

.confirmacion-modal h2 {
  text-align: center;
  color: #243447;
  font-size: 22px;
  margin: 0 0 12px;
}

.confirmacion-descripcion {
  text-align: center;
  color: #64748b;
  font-size: 14px;
  line-height: 1.6;
  margin-bottom: 22px;
}

.confirmacion-info {
  background: #f1f4f7;
  border: 1px solid #dce3eb;
  border-radius: 10px;
  padding: 16px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  margin-bottom: 18px;
}

.confirmacion-info span {
  font-size: 12px;
  color: #64748b;
}

.confirmacion-info strong {
  color: #243447;
  font-size: 16px;
}

.confirmacion-aviso {
  background: #fff8ed;
  border: 1px solid #f2d2a5;
  color: #8b5a21;
  border-radius: 10px;
  padding: 14px;
  font-size: 13px;
  line-height: 1.6;
  margin-bottom: 24px;
}

.confirmacion-botones {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.confirmacion-botones button {
  padding: 11px 18px;
  border-radius: 9px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}

.btn-cancelar {
  background: white;
  border: 1px solid #d5dde6;
  color: #374151;
}

.btn-cancelar:hover:not(:disabled) {
  background: #f1f4f7;
}

.btn-confirmar-eliminar {
  background: #b42318;
  color: white;
  border: none;
}

.btn-confirmar-eliminar:hover:not(:disabled) {
  background: #941d14;
}

.confirmacion-botones button:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

/* ==========================================
   RESPONSIVE
========================================== */

@media (max-width: 600px) {
  .ubicaciones-view {
    padding: 18px;
  }

  .encabezado {
    flex-direction: column;
    align-items: flex-start;
  }

  .acciones-encabezado {
    width: 100%;
    flex-wrap: wrap;
  }

  .acciones-encabezado button {
    flex: 1;
  }

  .barra-herramientas {
    flex-direction: column;
  }

  .busqueda {
    max-width: none;
  }

  .confirmacion-modal {
    padding: 22px;
  }

  .confirmacion-botones {
    flex-direction: column-reverse;
  }

  .confirmacion-botones button {
    width: 100%;
  }
}
</style>

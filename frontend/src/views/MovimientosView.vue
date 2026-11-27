<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { obtenerMovimientos, type Movimiento } from '../api/movimientos'
import MovimientoForm from '../components/MovimientoForm.vue'
import MovimientoDetalle from '../components/MovimientoDetalle.vue'

// Controla la visibilidad del detalle.
const mostrarDetalle = ref(false)

// Almacena el movimiento seleccionado.
const movimientoSeleccionado = ref<Movimiento | null>(null)

// Abre el detalle.
const verDetalle = (movimiento: Movimiento) => {
  movimientoSeleccionado.value = movimiento
  mostrarDetalle.value = true
}

// Cierra el detalle.
const cerrarDetalle = () => {
  mostrarDetalle.value = false
  movimientoSeleccionado.value = null
}

// Controla la visibilidad del formulario.
const mostrarFormulario = ref(false)

// Abre el formulario de registro.
const abrirFormulario = () => {
  mostrarFormulario.value = true
}

// Cierra el formulario.
const cerrarFormulario = () => {
  mostrarFormulario.value = false
}

// Almacena los movimientos obtenidos desde el backend.
const movimientos = ref<Movimiento[]>([])

// Controla la carga de información.
const cargando = ref(false)

// Almacena posibles errores.
const error = ref('')

// Texto de búsqueda.
const busqueda = ref('')

// Filtro por tipo de movimiento.
const filtroTipo = ref('')

// Carga los movimientos desde NestJS.
const cargarMovimientos = async () => {
  cargando.value = true
  error.value = ''

  try {
    movimientos.value = await obtenerMovimientos()
  } catch (err: any) {
    console.error('Error al cargar movimientos:', err)

    error.value = err?.response?.data?.message || 'No se pudieron cargar los movimientos.'
  } finally {
    cargando.value = false
  }
}

// Filtra los movimientos según búsqueda y tipo.
const movimientosFiltrados = computed(() => {
  const texto = busqueda.value.trim().toLowerCase()

  return movimientos.value.filter((movimiento) => {
    const coincideTipo = !filtroTipo.value || movimiento.tipo === filtroTipo.value

    const coincideTexto =
      !texto ||
      movimiento.activo?.codigo?.toLowerCase().includes(texto) ||
      movimiento.activo?.nombre?.toLowerCase().includes(texto) ||
      movimiento.ubicacion_origen?.nombre?.toLowerCase().includes(texto) ||
      movimiento.ubicacion_destino?.nombre?.toLowerCase().includes(texto) ||
      movimiento.motivo?.toLowerCase().includes(texto) ||
      movimiento.tipo?.toLowerCase().includes(texto)

    return coincideTipo && coincideTexto
  })
})

// Formatea las fechas para mostrarlas en la tabla.
const formatearFecha = (fecha: string) => {
  if (!fecha) return 'No registrada'

  return new Date(fecha).toLocaleString('es-BO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

// Obtiene el nombre completo de un responsable.
const obtenerNombreResponsable = (responsable: Movimiento['responsable_destino']) => {
  if (!responsable) return 'Sin responsable'

  return `${responsable.nombres} ${responsable.apellidos}`
}

// Limpia los filtros.
const limpiarFiltros = () => {
  busqueda.value = ''
  filtroTipo.value = ''
}

// Carga inicial.
onMounted(() => {
  cargarMovimientos()
})
</script>

<template>
  <div class="movimientos-pagina">
    <!-- Encabezado de página -->
    <header class="encabezado-pagina">
      <div>
        <h1>Movimientos de activos</h1>
        <p>Registro y seguimiento de los movimientos de los bienes institucionales.</p>
      </div>

      <button class="btn-nuevo-movimiento" @click="abrirFormulario">
        <span>+</span>
        Registrar movimiento
      </button>
    </header>

    <!-- Panel principal -->
    <section class="panel-movimientos">
      <!-- Herramientas de búsqueda -->
      <div class="herramientas-movimientos">
        <div class="busqueda-movimientos">
          <span class="icono-busqueda">⌕</span>

          <input
            v-model="busqueda"
            type="text"
            placeholder="Buscar por código, activo, ubicación o motivo..."
          />

          <button
            v-if="busqueda"
            class="btn-limpiar-busqueda"
            @click="busqueda = ''"
            title="Limpiar búsqueda"
          >
            &times;
          </button>
        </div>

        <!-- Filtro por tipo -->
        <div class="filtro-movimientos">
          <select v-model="filtroTipo">
            <option value="">Todos los movimientos</option>
            <option value="Traslado">Traslado</option>
            <option value="Asignación">Asignación</option>
            <option value="Devolución">Devolución</option>
          </select>
        </div>

        <!-- Recargar -->
        <button class="btn-recargar" @click="cargarMovimientos" :disabled="cargando">
          <span>↻</span>
          {{ cargando ? 'Cargando...' : 'Actualizar' }}
        </button>

        <!-- Limpiar filtros -->
        <button class="btn-limpiar" @click="limpiarFiltros">Limpiar filtros</button>
      </div>

      <!-- Resumen -->
      <div class="resumen-movimientos">
        <span>
          <strong>{{ movimientosFiltrados.length }}</strong>
          movimientos encontrados
        </span>
      </div>

      <!-- Error -->
      <div v-if="error" class="mensaje-error">
        <span>!</span>
        {{ error }}

        <button @click="cargarMovimientos">Reintentar</button>
      </div>

      <!-- Tabla -->
      <div class="tabla-contenedor">
        <table class="tabla-movimientos">
          <thead>
            <tr>
              <th>ID</th>
              <th>Activo</th>
              <th>Tipo</th>
              <th>Origen</th>
              <th>Destino</th>
              <th>Responsable destino</th>
              <th>Motivo</th>
              <th>Fecha</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            <!-- Cargando -->
            <tr v-if="cargando">
              <td colspan="9" class="estado-tabla">Cargando movimientos...</td>
            </tr>

            <!-- Sin registros -->
            <tr v-else-if="!error && movimientosFiltrados.length === 0">
              <td colspan="8" class="estado-tabla">No se encontraron movimientos registrados.</td>
            </tr>

            <!-- Registros -->
            <tr v-for="movimiento in movimientosFiltrados" :key="movimiento.id" v-else>
              <td>
                <span class="id-movimiento"> #{{ movimiento.id }} </span>
              </td>

              <td>
                <div class="activo-tabla">
                  <strong>{{ movimiento.activo?.codigo }}</strong>
                  <span>{{ movimiento.activo?.nombre }}</span>
                </div>
              </td>

              <td>
                <span
                  class="tipo-movimiento"
                  :class="{
                    traslado: movimiento.tipo === 'Traslado',
                    asignacion: movimiento.tipo === 'Asignación',
                    devolucion: movimiento.tipo === 'Devolución',
                  }"
                >
                  {{ movimiento.tipo }}
                </span>
              </td>

              <td>
                {{ movimiento.ubicacion_origen?.nombre || 'Sin origen' }}
              </td>

              <td>
                {{ movimiento.ubicacion_destino?.nombre || 'Sin destino' }}
              </td>

              <td>
                {{ obtenerNombreResponsable(movimiento.responsable_destino) }}
              </td>

              <td class="motivo-tabla">
                {{ movimiento.motivo }}
              </td>

              <td class="fecha-tabla">
                {{ formatearFecha(movimiento.fecha_movimiento) }}
              </td>
              <td>
                <button
                  class="btn-ver-movimiento"
                  @click="verDetalle(movimiento)"
                  title="Consultar movimiento"
                >
                  <span>⌕</span>
                  Ver detalle
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </section>
  </div>

  <!-- Modal de detalle -->
  <MovimientoDetalle
    v-if="mostrarDetalle && movimientoSeleccionado"
    :movimiento="movimientoSeleccionado"
    @cerrar="cerrarDetalle"
  />

  <!-- Modal de registro de movimientos -->
  <MovimientoForm
    v-if="mostrarFormulario"
    @cerrar="cerrarFormulario"
    @registrado="cargarMovimientos"
  />
</template>

<style scoped>
/* Botón de consulta */
.btn-ver-movimiento {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: #e8edf3;
  color: #243447;
  border: 1px solid #dce3eb;
  border-radius: 7px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  transition: 0.2s;
  white-space: nowrap;
}

.btn-ver-movimiento:hover {
  background: #dce3eb;
}

.btn-ver-movimiento span {
  font-size: 16px;
}

/* Botón de nuevo movimiento */
.btn-nuevo-movimiento {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 12px 18px;
  background: #e0a458;
  color: #243447;
  border: 1px solid #e0a458;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: 0.2s;
  white-space: nowrap;
}

.btn-nuevo-movimiento:hover {
  background: #d29143;
}

.btn-nuevo-movimiento span {
  font-size: 20px;
  line-height: 1;
}

/* Adaptación para pantallas pequeñas */
@media (max-width: 768px) {
  .encabezado-pagina {
    flex-direction: column;
    align-items: flex-start;
  }

  .btn-nuevo-movimiento {
    width: 100%;
  }
}

/* Página */
/* Contenedor general de la página */
.movimientos-pagina {
  width: 100%;
  padding: 24px;
  box-sizing: border-box;
  color: #243447;
}

/* Encabezado */
/* Encabezado de la página */
.encabezado-pagina {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  gap: 20px;
}

.encabezado-pagina h1 {
  font-size: 25px;
  margin: 0;
  color: #243447;
  font-weight: 700;
  line-height: 1.3;
}

.encabezado-pagina p {
  margin: 8px 0 0;
  color: #718096;
  font-size: 14px;
  line-height: 1.5;
}

/* Panel */
/* Panel principal de movimientos */
.panel-movimientos {
  background: #ffffff;
  border: 1px solid #e2e8ef;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(36, 52, 71, 0.04);
}
/* Herramientas */
.herramientas-movimientos {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

/* Búsqueda */
.busqueda-movimientos {
  flex: 1;
  min-width: 240px;
  display: flex;
  align-items: center;
  border: 1px solid #dce3eb;
  border-radius: 8px;
  background: #ffffff;
  padding: 0 12px;
  height: 42px;
}

.icono-busqueda {
  color: #718096;
  font-size: 20px;
  margin-right: 8px;
}

.busqueda-movimientos input {
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
  color: #243447;
  font-size: 13px;
}

.busqueda-movimientos input::placeholder {
  color: #a0aec0;
}

.btn-limpiar-busqueda {
  border: none;
  background: transparent;
  color: #718096;
  font-size: 22px;
  cursor: pointer;
}

/* Filtro */
.filtro-movimientos select {
  height: 42px;
  padding: 0 12px;
  border: 1px solid #dce3eb;
  border-radius: 8px;
  color: #243447;
  background: #ffffff;
  font-size: 13px;
  outline: none;
  cursor: pointer;
}

/* Botón actualizar */
.btn-recargar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 7px;
  height: 42px;
  padding: 0 15px;
  background: #243447;
  color: #ffffff;
  border: none;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}

.btn-recargar:hover {
  background: #344b63;
}

.btn-recargar:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.btn-recargar span {
  font-size: 18px;
}

/* Limpiar */
.btn-limpiar {
  height: 42px;
  padding: 0 14px;
  background: #ffffff;
  color: #718096;
  border: 1px solid #dce3eb;
  border-radius: 8px;
  font-size: 13px;
  cursor: pointer;
  transition: 0.2s;
}

.btn-limpiar:hover {
  background: #f1f4f7;
  color: #243447;
}

/* Resumen */
.resumen-movimientos {
  display: flex;
  align-items: center;
  margin-bottom: 15px;
  color: #718096;
  font-size: 13px;
}

.resumen-movimientos strong {
  color: #243447;
}

/* Tabla */
.tabla-contenedor {
  width: 100%;
  overflow-x: auto;
}

.tabla-movimientos {
  width: 100%;
  border-collapse: collapse;
  min-width: 1100px;
}

.tabla-movimientos thead {
  background: #f1f4f7;
}

.tabla-movimientos th {
  padding: 13px 12px;
  text-align: left;
  font-size: 12px;
  font-weight: 700;
  color: #526174;
  white-space: nowrap;
  border-bottom: 1px solid #e2e8ef;
}

.tabla-movimientos td {
  padding: 13px 12px;
  font-size: 13px;
  color: #526174;
  border-bottom: 1px solid #edf1f5;
  vertical-align: middle;
}

.tabla-movimientos tbody tr:hover {
  background: #fafbfc;
}

.tabla-movimientos tbody tr:last-child td {
  border-bottom: none;
}

/* Identificador */
.id-movimiento {
  font-weight: 600;
  color: #718096;
}

/* Datos del activo */
.activo-tabla {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.activo-tabla strong {
  color: #243447;
  font-size: 12px;
}

.activo-tabla span {
  color: #718096;
  font-size: 13px;
}

/* Tipos de movimiento */
.tipo-movimiento {
  display: inline-block;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.tipo-movimiento.traslado {
  background: #e8edf3;
  color: #344b63;
}

.tipo-movimiento.asignacion {
  background: #fff1dc;
  color: #9a6700;
}

.tipo-movimiento.devolucion {
  background: #e2f2e8;
  color: #28734b;
}

/* Motivo */
.motivo-tabla {
  max-width: 240px;
  min-width: 150px;
  overflow-wrap: anywhere;
}

/* Fecha */
.fecha-tabla {
  white-space: nowrap;
}

/* Estados de tabla */
.estado-tabla {
  text-align: center !important;
  padding: 35px !important;
  color: #718096 !important;
}

/* Mensaje de error */
.mensaje-error {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 14px;
  margin-bottom: 15px;
  background: #fff1f0;
  border: 1px solid #f3d1ce;
  border-radius: 8px;
  color: #a33a32;
  font-size: 13px;
}

.mensaje-error span {
  font-weight: 700;
}

.mensaje-error button {
  margin-left: auto;
  background: transparent;
  border: none;
  color: #a33a32;
  font-weight: 600;
  cursor: pointer;
}

/* Adaptación */
@media (max-width: 768px) {
  .movimientos-pagina {
    padding: 16px;
  }

  .encabezado-pagina h1 {
    font-size: 21px;
  }

  .panel-movimientos {
    padding: 15px;
  }

  .herramientas-movimientos {
    align-items: stretch;
  }

  .busqueda-movimientos {
    flex-basis: 100%;
  }

  .filtro-movimientos,
  .filtro-movimientos select {
    width: 100%;
  }

  .btn-recargar,
  .btn-limpiar {
    flex: 1;
  }
}
</style>

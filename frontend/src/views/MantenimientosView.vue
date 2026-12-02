<script setup lang="ts">
import { onMounted, ref, computed } from 'vue'
import { obtenerMantenimientos, type Mantenimiento } from '@/api/mantenimiento'
import MantenimientoForm from '@/components/MantenimientoForm.vue'

// Lista de mantenimientos.
const mantenimientos = ref<Mantenimiento[]>([])

// Texto de búsqueda.
const buscar = ref('')

// Indicador de carga.
const cargando = ref(false)

// Mensaje de error.
const error = ref('')

// Control del modal de mantenimiento.
const mostrarFormulario = ref(false)

// Mantenimiento seleccionado para edición.
const mantenimientoSeleccionado = ref<Mantenimiento | null>(null)

// Abrir formulario para registrar.
const abrirNuevoMantenimiento = () => {
  mantenimientoSeleccionado.value = null
  mostrarFormulario.value = true
}

// Abrir formulario para editar.
const abrirEditarMantenimiento = (m: Mantenimiento) => {
  mantenimientoSeleccionado.value = m
  mostrarFormulario.value = true
}

// Cerrar formulario.
const cerrarFormulario = () => {
  mostrarFormulario.value = false
  mantenimientoSeleccionado.value = null
}

// Actualizar listado después de guardar.
const guardarMantenimiento = async () => {
  await cargarMantenimientos()
}

// Carga los mantenimientos desde el backend.
const cargarMantenimientos = async () => {
  cargando.value = true
  error.value = ''

  try {
    mantenimientos.value = await obtenerMantenimientos()
  } catch (err) {
    console.error(err)
    error.value = 'No se pudieron cargar los mantenimientos.'
  } finally {
    cargando.value = false
  }
}

// Filtra los registros según la búsqueda.
const mantenimientosFiltrados = computed(() => {
  const texto = buscar.value.trim().toLowerCase()

  if (!texto) return mantenimientos.value

  return mantenimientos.value.filter((m) => {
    const activo = m.activo?.nombre ?? ''
    const codigo = m.activo?.codigo ?? ''
    const descripcion = m.descripcion ?? ''
    const tipo = m.tipo ?? ''
    const estado = m.estado ?? ''
    const usuario = m.usuario?.usuario ?? ''

    return (
      activo.toLowerCase().includes(texto) ||
      codigo.toLowerCase().includes(texto) ||
      descripcion.toLowerCase().includes(texto) ||
      tipo.toLowerCase().includes(texto) ||
      estado.toLowerCase().includes(texto) ||
      usuario.toLowerCase().includes(texto)
    )
  })
})

// Total de mantenimientos.
const totalMantenimientos = computed(() => mantenimientos.value.length)

// Mantenimientos pendientes.
const totalPendientes = computed(
  () => mantenimientos.value.filter((m) => m.estado === 'Pendiente').length,
)

// Mantenimientos en proceso.
const totalEnProceso = computed(
  () => mantenimientos.value.filter((m) => m.estado === 'En proceso').length,
)

// Mantenimientos finalizados.
const totalFinalizados = computed(
  () => mantenimientos.value.filter((m) => m.estado === 'Finalizado').length,
)

// Formatea la fecha.
const formatearFecha = (fecha: string) => {
  if (!fecha) return '-'

  // Evita desfases de día al interpretar fechas sin hora.
  const partes = fecha.substring(0, 10).split('-')

  if (partes.length !== 3) return fecha

  return `${partes[2]}/${partes[1]}/${partes[0]}`
}

// Formatea los costos en bolivianos.
const formatearCosto = (costo: number | string) => {
  const valor = Number(costo) || 0

  return valor.toLocaleString('es-BO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })
}

// Al iniciar la vista, carga los datos.
onMounted(() => {
  cargarMantenimientos()
})
</script>

<template>
  <div class="mantenimientos-page">
    <!-- Encabezado -->
    <div class="encabezado">
      <div>
        <h1>Mantenimientos</h1>
        <p>Registro y seguimiento del mantenimiento de los activos.</p>
      </div>

      <button class="btn-nuevo" @click="abrirNuevoMantenimiento">
        <i class="bi bi-plus-circle"></i>
        Nuevo mantenimiento
      </button>
    </div>

    <!-- Indicadores -->
    <div class="estadisticas">
      <div class="estadistica">
        <div class="icono icono-total">
          <i class="bi bi-tools"></i>
        </div>
        <div>
          <span>Total registrados</span>
          <h2>{{ totalMantenimientos }}</h2>
        </div>
      </div>

      <div class="estadistica">
        <div class="icono icono-pendiente">
          <i class="bi bi-clock-history"></i>
        </div>
        <div>
          <span>Pendientes</span>
          <h2>{{ totalPendientes }}</h2>
        </div>
      </div>

      <div class="estadistica">
        <div class="icono icono-proceso">
          <i class="bi bi-arrow-repeat"></i>
        </div>
        <div>
          <span>En proceso</span>
          <h2>{{ totalEnProceso }}</h2>
        </div>
      </div>

      <div class="estadistica">
        <div class="icono icono-finalizado">
          <i class="bi bi-check-circle"></i>
        </div>
        <div>
          <span>Finalizados</span>
          <h2>{{ totalFinalizados }}</h2>
        </div>
      </div>
    </div>

    <!-- Contenedor principal -->
    <div class="contenedor-tabla">
      <div class="barra-tabla">
        <div class="titulo-tabla">
          <h2>Listado de mantenimientos</h2>
          <span>{{ mantenimientosFiltrados.length }} registros</span>
        </div>

        <div class="buscador">
          <i class="bi bi-search"></i>
          <input v-model="buscar" type="text" placeholder="Buscar mantenimiento..." />
        </div>
      </div>

      <!-- Error -->
      <div v-if="error" class="mensaje-error">
        <i class="bi bi-exclamation-circle"></i>
        {{ error }}

        <button @click="cargarMantenimientos">Reintentar</button>
      </div>

      <!-- Cargando -->
      <div v-else-if="cargando" class="estado-vacio">
        <i class="bi bi-arrow-repeat"></i>
        <p>Cargando mantenimientos...</p>
      </div>

      <!-- Tabla -->
      <div v-else class="tabla-responsive">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>Activo</th>
              <th>Tipo</th>
              <th>Descripción</th>
              <th>Fecha</th>
              <th>Costo (Bs.)</th>
              <th>Estado</th>
              <th>Registrado por</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="m in mantenimientosFiltrados" :key="m.id">
              <td>#{{ m.id }}</td>

              <td>
                <div class="activo-info">
                  <strong>{{ m.activo?.nombre ?? 'Sin activo' }}</strong>
                  <small>{{ m.activo?.codigo ?? '-' }}</small>
                </div>
              </td>

              <td>
                <span
                  class="badge-tipo"
                  :class="m.tipo === 'Preventivo' ? 'tipo-preventivo' : 'tipo-correctivo'"
                >
                  {{ m.tipo }}
                </span>
              </td>

              <td class="descripcion">
                {{ m.descripcion }}
              </td>

              <td>{{ formatearFecha(m.fecha_mantenimiento) }}</td>

              <td class="costo">
                {{ formatearCosto(m.costo) }}
              </td>

              <td>
                <span
                  class="badge-estado"
                  :class="{
                    'estado-pendiente': m.estado === 'Pendiente',
                    'estado-proceso': m.estado === 'En proceso',
                    'estado-finalizado': m.estado === 'Finalizado',
                  }"
                >
                  {{ m.estado }}
                </span>
              </td>

              <td>
                {{ m.usuario?.usuario ?? 'Sin usuario registrado' }}
              </td>

              <td>
                <button
                  class="btn-accion"
                  title="Editar mantenimiento"
                  @click="abrirEditarMantenimiento(m)"
                >
                  <i class="bi bi-pencil-square"></i>
                </button>
              </td>
            </tr>

            <tr v-if="mantenimientosFiltrados.length === 0">
              <td colspan="9" class="sin-registros">
                <i class="bi bi-inbox"></i>
                <p>No se encontraron mantenimientos.</p>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
    <MantenimientoForm
      :mostrar="mostrarFormulario"
      :mantenimiento="mantenimientoSeleccionado"
      @cerrar="cerrarFormulario"
      @guardar="guardarMantenimiento"
    />
  </div>
</template>

<style scoped>
/* Página */
.mantenimientos-page {
  width: 100%;
  padding: 24px;
  box-sizing: border-box;
  color: #243447;
}

/* Encabezado */
.encabezado {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 24px;
  gap: 20px;
}

.encabezado h1 {
  font-size: 25px;
  margin: 0;
  color: #243447;
  font-weight: 700;
  line-height: 1.3;
}

.encabezado p {
  margin: 8px 0 0;
  color: #718096;
  font-size: 14px;
  line-height: 1.5;
}

/* Botón nuevo mantenimiento */
.btn-nuevo {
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

.btn-nuevo:hover {
  background: #d29143;
}

.btn-nuevo i {
  font-size: 20px;
  line-height: 1;
}

/* Estadísticas */
.estadisticas {
  display: grid;
  grid-template-columns: repeat(4, minmax(180px, 1fr));
  gap: 18px;
  margin-bottom: 24px;
}

.estadistica {
  background: #ffffff;
  border: 1px solid #e2e8ef;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  box-shadow: 0 4px 12px rgba(36, 52, 71, 0.04);
}

.icono {
  width: 48px;
  height: 48px;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 10px;
  font-size: 21px;
  flex-shrink: 0;
}

.icono-total {
  background: #e8edf3;
  color: #243447;
}

.icono-pendiente {
  background: #fff1dc;
  color: #9a6700;
}

.icono-proceso {
  background: #e0f2fe;
  color: #0284c7;
}

.icono-finalizado {
  background: #e2f2e8;
  color: #28734b;
}

.estadistica span {
  color: #718096;
  font-size: 13px;
}

.estadistica h2 {
  margin: 5px 0 0;
  font-size: 25px;
  font-weight: 700;
  color: #243447;
}

/* Panel principal */
.contenedor-tabla {
  background: #ffffff;
  border: 1px solid #e2e8ef;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(36, 52, 71, 0.04);
}

/* Herramientas */
.barra-tabla {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  flex-wrap: wrap;
  margin-bottom: 20px;
}

.titulo-tabla {
  display: flex;
  align-items: center;
  gap: 12px;
  flex-wrap: wrap;
}

.titulo-tabla h2 {
  font-size: 18px;
  margin: 0;
  color: #243447;
  font-weight: 700;
}

.titulo-tabla span {
  color: #718096;
  font-size: 13px;
}

/* Búsqueda */
.buscador {
  display: flex;
  align-items: center;
  border: 1px solid #dce3eb;
  border-radius: 8px;
  background: #ffffff;
  padding: 0 12px;
  height: 42px;
  width: 320px;
  max-width: 100%;
}

.buscador i {
  color: #718096;
  font-size: 20px;
  margin-right: 8px;
}

.buscador input {
  width: 100%;
  border: none;
  outline: none;
  background: transparent;
  color: #243447;
  font-size: 13px;
}

.buscador input::placeholder {
  color: #a0aec0;
}

/* Tabla */
.tabla-responsive {
  width: 100%;
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  min-width: 1100px;
}

thead {
  background: #f1f4f7;
}

th {
  padding: 13px 12px;
  text-align: left;
  font-size: 12px;
  font-weight: 700;
  color: #526174;
  white-space: nowrap;
  border-bottom: 1px solid #e2e8ef;
}

td {
  padding: 13px 12px;
  font-size: 13px;
  color: #526174;
  border-bottom: 1px solid #edf1f5;
  vertical-align: middle;
}

tbody tr:hover {
  background: #fafbfc;
}

tbody tr:last-child td {
  border-bottom: none;
}

/* Información del activo */
.activo-info {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.activo-info strong {
  color: #243447;
  font-size: 12px;
}

.activo-info small {
  color: #718096;
  font-size: 13px;
}

/* Descripción */
.descripcion {
  max-width: 240px;
  min-width: 150px;
  overflow-wrap: anywhere;
}

/* Costo */
.costo {
  white-space: nowrap;
  font-weight: 600;
  color: #243447;
}

/* Tipo de mantenimiento */
.badge-tipo {
  display: inline-block;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.tipo-preventivo {
  background: #e0f2fe;
  color: #0369a1;
}

.tipo-correctivo {
  background: #fce7f3;
  color: #9d174d;
}

/* Estado de mantenimiento */
.badge-estado {
  display: inline-block;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.estado-pendiente {
  background: #fff1dc;
  color: #9a6700;
}

.estado-proceso {
  background: #e8edf3;
  color: #344b63;
}

.estado-finalizado {
  background: #e2f2e8;
  color: #28734b;
}

/* Botón de edición */
.btn-accion {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 36px;
  height: 36px;
  border: 1px solid #dce3eb;
  border-radius: 7px;
  background: #e8edf3;
  color: #243447;
  cursor: pointer;
  transition: 0.2s;
}

.btn-accion:hover {
  background: #dce3eb;
}

.btn-accion i {
  font-size: 16px;
}

/* Cargando */
.estado-vacio {
  padding: 35px;
  text-align: center;
  color: #718096;
}

.estado-vacio i {
  font-size: 28px;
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

.mensaje-error i {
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

/* Sin registros */
.sin-registros {
  text-align: center;
  padding: 35px !important;
  color: #718096 !important;
}

.sin-registros i {
  font-size: 30px;
}

.sin-registros p {
  margin: 10px 0 0;
}

/* Adaptación */
@media (max-width: 1100px) {
  .estadisticas {
    grid-template-columns: repeat(2, minmax(180px, 1fr));
  }
}

@media (max-width: 768px) {
  .mantenimientos-page {
    padding: 16px;
  }

  .encabezado {
    flex-direction: column;
    align-items: flex-start;
  }

  .encabezado h1 {
    font-size: 21px;
  }

  .btn-nuevo {
    width: 100%;
  }

  .contenedor-tabla {
    padding: 15px;
  }

  .barra-tabla {
    align-items: stretch;
  }

  .buscador {
    width: 100%;
  }
}

@media (max-width: 600px) {
  .estadisticas {
    grid-template-columns: 1fr;
  }
}
</style>

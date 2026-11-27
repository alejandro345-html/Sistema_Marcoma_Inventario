<template>
  <div class="bajas-pagina">
    <!-- ENCABEZADO -->
    <header class="encabezado-pagina">
      <div>
        <h1>Gestión de Bajas</h1>
        <p>Registro y seguimiento de activos dados de baja.</p>
      </div>

      <button class="btn-nueva-baja" @click="abrirFormulario"><span>+</span> Registrar baja</button>
    </header>

    <!-- ESTADÍSTICA -->
    <section class="estadistica-bajas">
      <div class="estadistica-card">
        <div class="estadistica-icono">↓</div>
        <div>
          <span class="estadistica-label">Total de bajas registradas</span>
          <h2>{{ bajas.length }}</h2>
        </div>
      </div>
    </section>

    <!-- PANEL DEL HISTORIAL -->
    <section class="panel-bajas">
      <div class="panel-header">
        <div>
          <h2>Historial de bajas</h2>
          <p>Consulta los activos que fueron dados de baja.</p>
        </div>

        <div class="panel-acciones">
          <button
            class="btn-exportar"
            type="button"
            @click="exportarPDF"
            :disabled="bajasFiltradas.length === 0 || rangoFechaInvalido"
          >
            <span>↓</span> Exportar PDF
          </button>

          <button class="btn-actualizar" @click="cargarBajas">↻ Actualizar</button>
        </div>
      </div>

      <!-- ERROR DE CARGA -->
      <div v-if="errorCarga" class="mensaje-error-carga">
        <div>
          <strong>No se pudo cargar el historial</strong>
          <p>{{ errorCarga }}</p>
        </div>

        <button type="button" @click="cargarBajas">Reintentar</button>
      </div>

      <!-- BUSCADOR -->
      <div class="buscador-container">
        <input
          v-model="busqueda"
          type="text"
          placeholder="Buscar por código, activo, motivo o usuario..."
          class="input-busqueda"
        />

        <button v-if="busqueda" class="btn-limpiar" type="button" @click="busqueda = ''">
          Limpiar
        </button>
      </div>

      <!-- FILTROS POR FECHA -->
      <div class="filtros-fecha">
        <div class="filtro-fecha-campo">
          <label for="fechaDesde">Fecha desde:</label>

          <input id="fechaDesde" v-model="fechaDesde" type="date" />
        </div>

        <div class="filtro-fecha-campo">
          <label for="fechaHasta">Fecha hasta:</label>

          <input id="fechaHasta" v-model="fechaHasta" type="date" :min="fechaDesde || undefined" />
        </div>

        <button
          v-if="hayFiltrosActivos"
          type="button"
          class="btn-limpiar-filtros"
          @click="limpiarFiltros"
        >
          Limpiar filtros
        </button>
      </div>

      <!-- MENSAJE DE RANGO INVÁLIDO -->
      <div v-if="rangoFechaInvalido" class="mensaje-rango">
        La fecha final no puede ser anterior a la fecha inicial.
      </div>

      <!-- TABLA -->
      <div class="tabla-container">
        <table class="tabla-bajas">
          <thead>
            <tr>
              <th>N°</th>
              <th>Activo</th>
              <th>Código</th>
              <th>Motivo</th>
              <th>Fecha de baja</th>
              <th>Registrado por</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            <tr v-if="cargando">
              <td colspan="7" class="estado-tabla">Cargando registros...</td>
            </tr>

            <tr v-else-if="rangoFechaInvalido">
              <td colspan="7" class="estado-tabla">Corrige el rango de fechas seleccionado.</td>
            </tr>

            <tr v-else-if="bajasFiltradas.length === 0">
              <td colspan="7" class="estado-tabla">No se encontraron registros de bajas.</td>
            </tr>

            <tr v-for="(baja, index) in bajasFiltradas" :key="baja.id">
              <td>{{ index + 1 }}</td>

              <td class="nombre-activo">
                {{ baja.activo?.nombre || 'Sin nombre' }}
              </td>

              <td>
                <span class="codigo-activo">
                  {{ baja.activo?.codigo || 'Sin código' }}
                </span>
              </td>

              <td>
                <span class="motivo-celda">
                  {{ baja.motivo }}
                </span>
              </td>

              <td>{{ formatearFecha(baja.fecha_baja) }}</td>

              <td>{{ nombreUsuario(baja.usuario) }}</td>

              <td>
                <button
                  class="btn-detalle"
                  type="button"
                  @click="verDetalle(baja)"
                  title="Ver detalle de la baja"
                >
                  Ver detalle
                </button>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- INFORMACIÓN -->
      <div class="pie-tabla">
        <span> {{ bajasFiltradas.length }} registro(s) encontrado(s) </span>
      </div>
    </section>

    <!-- ================================================= -->
    <!-- MODAL: REGISTRAR BAJA -->
    <!-- ================================================= -->

    <div v-if="mostrarFormulario" class="modal-overlay" @click.self="cerrarFormulario">
      <div class="modal modal-formulario">
        <div class="modal-header">
          <div>
            <h2>Registrar baja de activo</h2>
            <p>Completa la información para registrar la baja.</p>
          </div>

          <button class="btn-cerrar" @click="cerrarFormulario" type="button">×</button>
        </div>

        <form @submit.prevent="registrarBaja">
          <div class="formulario-contenido">
            <!-- ACTIVO -->
            <div class="campo">
              <label for="activo">Activo a dar de baja *</label>

              <select id="activo" v-model="form.id_activo" required>
                <option value="">Seleccionar activo</option>

                <option v-for="activo in activosDisponibles" :key="activo.id" :value="activo.id">
                  {{ activo.codigo }} - {{ activo.nombre }}
                </option>
              </select>

              <small> Solo se muestran activos que no han sido dados de baja. </small>
            </div>

            <!-- MOTIVO -->
            <div class="campo">
              <label for="motivo">Motivo de la baja *</label>

              <input
                id="motivo"
                v-model.trim="form.motivo"
                type="text"
                maxlength="100"
                placeholder="Ej. Deterioro permanente del equipo"
                required
              />

              <small>Máximo 100 caracteres.</small>
            </div>

            <!-- FECHA -->
            <div class="campo">
              <label for="fecha">Fecha de baja *</label>

              <input id="fecha" v-model="form.fecha_baja" type="date" required />
            </div>

            <!-- OBSERVACIONES -->
            <div class="campo">
              <label for="observaciones">Observaciones</label>

              <textarea
                id="observaciones"
                v-model.trim="form.observaciones"
                rows="4"
                placeholder="Detalles adicionales sobre el estado del activo..."
              ></textarea>
            </div>

            <!-- USUARIO -->
            <div class="campo">
              <label for="usuario">Usuario que registra *</label>

              <select id="usuario" v-model="form.id_usuario" required>
                <option value="">Seleccionar usuario</option>

                <option
                  v-for="usuario in usuariosDisponibles"
                  :key="usuario.id"
                  :value="usuario.id"
                >
                  {{ etiquetaUsuario(usuario) }}
                </option>
              </select>
            </div>

            <!-- AVISO -->
            <div class="aviso-baja">
              <span class="aviso-icono">!</span>

              <p>
                Al registrar la baja, el activo cambiará a estado
                <strong>Dado de baja</strong> y no podrá utilizarse para registrar nuevos
                movimientos.
              </p>
            </div>

            <!-- ERROR -->
            <div v-if="errorFormulario" class="mensaje-error">
              {{ errorFormulario }}
            </div>
          </div>

          <!-- BOTONES -->
          <div class="modal-footer">
            <button
              type="button"
              class="btn-cancelar"
              @click="cerrarFormulario"
              :disabled="guardando"
            >
              Cancelar
            </button>

            <button type="submit" class="btn-guardar" :disabled="guardando">
              {{ guardando ? 'Registrando...' : 'Registrar baja' }}
            </button>
          </div>
        </form>
      </div>
    </div>

    <!-- ================================================= -->
    <!-- MODAL: DETALLE DE BAJA -->
    <!-- ================================================= -->

    <div v-if="bajaSeleccionada" class="modal-overlay" @click.self="cerrarDetalle">
      <div class="modal modal-detalle">
        <div class="modal-header">
          <div>
            <h2>Detalle de la baja</h2>
            <p>Información del registro seleccionado.</p>
          </div>

          <button class="btn-cerrar" @click="cerrarDetalle" type="button">×</button>
        </div>

        <div class="detalle-contenido">
          <!-- ESTADO -->
          <div class="detalle-estado">
            <span class="estado-baja">Dado de baja</span>
          </div>

          <!-- DATOS DEL ACTIVO -->
          <div class="detalle-seccion">
            <h3>Información del activo</h3>

            <div class="detalle-grid">
              <div class="detalle-item">
                <label>Código</label>
                <span>
                  {{ bajaSeleccionada.activo?.codigo || 'Sin código' }}
                </span>
              </div>

              <div class="detalle-item">
                <label>Nombre del activo</label>
                <span>
                  {{ bajaSeleccionada.activo?.nombre || 'Sin nombre' }}
                </span>
              </div>

              <div class="detalle-item">
                <label>ID del activo</label>
                <span>
                  {{ bajaSeleccionada.activo?.id ?? 'No disponible' }}
                </span>
              </div>

              <div class="detalle-item">
                <label>Estado actual</label>
                <span class="estado-baja">Dado de baja</span>
              </div>
            </div>
          </div>

          <!-- DATOS DE LA BAJA -->
          <div class="detalle-seccion">
            <h3>Información de la baja</h3>

            <div class="detalle-grid">
              <div class="detalle-item">
                <label>Fecha de baja</label>
                <span>
                  {{ formatearFecha(bajaSeleccionada.fecha_baja) }}
                </span>
              </div>

              <div class="detalle-item">
                <label>Fecha de registro</label>
                <span>
                  {{ formatearFechaHora(bajaSeleccionada.fecha_registro) }}
                </span>
              </div>

              <div class="detalle-item detalle-ancho">
                <label>Motivo</label>
                <span>{{ bajaSeleccionada.motivo }}</span>
              </div>

              <div class="detalle-item detalle-ancho">
                <label>Observaciones</label>
                <span>
                  {{ bajaSeleccionada.observaciones || 'No se registraron observaciones.' }}
                </span>
              </div>
            </div>
          </div>

          <!-- USUARIO -->
          <div class="detalle-seccion">
            <h3>Registro del usuario</h3>

            <div class="detalle-grid">
              <div class="detalle-item detalle-ancho">
                <label>Usuario responsable del registro</label>
                <span>
                  {{ nombreUsuario(bajaSeleccionada.usuario) }}
                </span>
              </div>
            </div>
          </div>
        </div>

        <!-- BOTONES -->
        <div class="modal-footer">
          <button class="btn-cancelar" @click="cerrarDetalle" type="button">Cerrar</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import api from '../api/axios'
import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

/* =====================================================
   EXPORTAR HISTORIAL A PDF
===================================================== */

function exportarPDF() {
  if (bajasFiltradas.value.length === 0) {
    return
  }

  const documento = new jsPDF({
    orientation: 'landscape',
    unit: 'mm',
    format: 'a4',
  })

  // Encabezado
  documento.setFont('helvetica', 'bold')
  documento.setFontSize(18)
  documento.setTextColor(36, 52, 71)

  documento.text('GESTIÓN DE BAJAS DE ACTIVOS', 14, 18)

  // Subtítulo
  documento.setFont('helvetica', 'normal')
  documento.setFontSize(10)
  documento.setTextColor(100, 116, 139)

  documento.text('Unidad Educativa - Registro e historial de activos dados de baja', 14, 25)

  // Fecha de generación
  const fechaGeneracion = new Date().toLocaleString('es-BO')

  documento.text(`Fecha de generación: ${fechaGeneracion}`, 14, 32)

  // Información de filtros
  let textoFiltros = 'Filtros aplicados: '

  if (busqueda.value.trim()) {
    textoFiltros += `Búsqueda: ${busqueda.value.trim()} | `
  }

  if (fechaDesde.value) {
    textoFiltros += `Desde: ${formatearFecha(fechaDesde.value)} | `
  }

  if (fechaHasta.value) {
    textoFiltros += `Hasta: ${formatearFecha(fechaHasta.value)} | `
  }

  if (!hayFiltrosActivos.value) {
    textoFiltros += 'Ninguno'
  }

  documento.text(textoFiltros, 14, 39)

  // Tabla
  autoTable(documento, {
    startY: 45,

    head: [['N°', 'Código', 'Activo', 'Motivo', 'Fecha de baja', 'Registrado por']],

    body: bajasFiltradas.value.map((baja, index) => [
      index + 1,
      baja.activo?.codigo || 'Sin código',
      baja.activo?.nombre || 'Sin nombre',
      baja.motivo,
      formatearFecha(baja.fecha_baja),
      nombreUsuario(baja.usuario),
    ]),

    theme: 'grid',

    styles: {
      font: 'helvetica',
      fontSize: 9,
      cellPadding: 4,
      textColor: [71, 85, 105],
    },

    headStyles: {
      fillColor: [36, 52, 71],
      textColor: [255, 255, 255],
      fontStyle: 'bold',
    },

    alternateRowStyles: {
      fillColor: [241, 244, 247],
    },

    columnStyles: {
      0: { cellWidth: 12 },
      1: { cellWidth: 30 },
      2: { cellWidth: 45 },
      3: { cellWidth: 65 },
      4: { cellWidth: 35 },
      5: { cellWidth: 45 },
    },

    margin: {
      left: 14,
      right: 14,
    },
  })

  // Número total de registros
  const total = bajasFiltradas.value.length

  // Guardar archivo
  documento.save('Historial_Bajas_Activos.pdf')

  console.log(`PDF generado con ${total} registros.`)
}

/* =====================================================
   INTERFACES
===================================================== */

interface Activo {
  id: number
  codigo: string
  nombre: string
  estado: string
}

interface Usuario {
  id: number
  nombreUsuario?: string
  nombre_usuario?: string
  usuario?: string
  nombre?: string
  rol?: string
  estado?: boolean
}

interface Baja {
  id: number
  motivo: string
  observaciones?: string | null
  fecha_baja: string
  fecha_registro: string
  activo?: Activo
  usuario?: Usuario
}

/* =====================================================
   ESTADOS
===================================================== */

// Lista de bajas
const bajas = ref<Baja[]>([])

// Activos disponibles
const activos = ref<Activo[]>([])

// Usuarios
const usuarios = ref<Usuario[]>([])

// Búsqueda general
const busqueda = ref('')

// Filtros por fecha
const fechaDesde = ref('')
const fechaHasta = ref('')

// Carga
const cargando = ref(false)
const guardando = ref(false)

// Modales
const mostrarFormulario = ref(false)
const bajaSeleccionada = ref<Baja | null>(null)

// Mensajes
const errorFormulario = ref('')
const errorCarga = ref('')

/* =====================================================
   FORMULARIO
===================================================== */

// Fecha local
const fechaActual = () => {
  const fecha = new Date()
  const offset = fecha.getTimezoneOffset()

  return new Date(fecha.getTime() - offset * 60000).toISOString().slice(0, 10)
}

const form = ref({
  id_activo: '',
  motivo: '',
  observaciones: '',
  fecha_baja: fechaActual(),
  id_usuario: '',
})

/* =====================================================
   COMPUTED
===================================================== */

// Activos disponibles
const activosDisponibles = computed(() => {
  return activos.value.filter((activo) => activo.estado !== 'Dado de baja')
})

// Usuarios activos
const usuariosDisponibles = computed(() => {
  return usuarios.value.filter((usuario) => usuario.estado !== false)
})

// Validar rango de fechas
const rangoFechaInvalido = computed(() => {
  return !!fechaDesde.value && !!fechaHasta.value && fechaHasta.value < fechaDesde.value
})

// Detectar filtros activos
const hayFiltrosActivos = computed(() => {
  return !!busqueda.value.trim() || !!fechaDesde.value || !!fechaHasta.value
})

// Historial filtrado
const bajasFiltradas = computed(() => {
  if (rangoFechaInvalido.value) {
    return []
  }

  const termino = busqueda.value.trim().toLowerCase()

  return bajas.value.filter((baja) => {
    // Datos para la búsqueda
    const codigo = baja.activo?.codigo || ''
    const nombre = baja.activo?.nombre || ''
    const motivo = baja.motivo || ''
    const usuario = nombreUsuario(baja.usuario)

    // Búsqueda general
    const coincideBusqueda =
      !termino ||
      codigo.toLowerCase().includes(termino) ||
      nombre.toLowerCase().includes(termino) ||
      motivo.toLowerCase().includes(termino) ||
      usuario.toLowerCase().includes(termino)

    // Fecha de baja en formato YYYY-MM-DD
    const fechaBaja = String(baja.fecha_baja || '').slice(0, 10)

    // Filtro desde
    const coincideDesde = !fechaDesde.value || fechaBaja >= fechaDesde.value

    // Filtro hasta
    const coincideHasta = !fechaHasta.value || fechaBaja <= fechaHasta.value

    return coincideBusqueda && coincideDesde && coincideHasta
  })
})

/* =====================================================
   LIMPIAR FILTROS
===================================================== */

function limpiarFiltros() {
  busqueda.value = ''
  fechaDesde.value = ''
  fechaHasta.value = ''
}

/* =====================================================
   CARGAR DATOS
===================================================== */

// Historial
async function cargarBajas() {
  cargando.value = true
  errorCarga.value = ''

  try {
    const respuesta = await api.get('/bajas')

    bajas.value = Array.isArray(respuesta.data) ? respuesta.data : respuesta.data?.data || []
  } catch (error: any) {
    console.error('Error al cargar bajas:', error)

    errorCarga.value =
      error?.response?.data?.message || 'No se pudieron cargar los registros de bajas.'
  } finally {
    cargando.value = false
  }
}

// Activos
async function cargarActivos() {
  try {
    const respuesta = await api.get('/activos')

    activos.value = Array.isArray(respuesta.data) ? respuesta.data : respuesta.data?.data || []
  } catch (error: any) {
    console.error('Error al cargar activos:', error)
  }
}

// Usuarios
async function cargarUsuarios() {
  try {
    const respuesta = await api.get('/usuarios')

    usuarios.value = Array.isArray(respuesta.data) ? respuesta.data : respuesta.data?.data || []
  } catch (error: any) {
    console.error('Error al cargar usuarios:', error)
  }
}

// Carga inicial
async function cargarDatos() {
  await Promise.all([cargarBajas(), cargarActivos(), cargarUsuarios()])
}

/* =====================================================
   REGISTRAR BAJA
===================================================== */

// Abrir formulario
function abrirFormulario() {
  errorFormulario.value = ''

  form.value = {
    id_activo: '',
    motivo: '',
    observaciones: '',
    fecha_baja: fechaActual(),
    id_usuario: '',
  }

  mostrarFormulario.value = true
}

// Cerrar formulario
function cerrarFormulario() {
  if (guardando.value) return

  mostrarFormulario.value = false
  errorFormulario.value = ''
}

// Registrar
async function registrarBaja() {
  errorFormulario.value = ''

  // Validación
  if (
    !form.value.id_activo ||
    !form.value.motivo.trim() ||
    !form.value.fecha_baja ||
    !form.value.id_usuario
  ) {
    errorFormulario.value = 'Completa todos los campos obligatorios.'
    return
  }

  if (form.value.motivo.trim().length > 100) {
    errorFormulario.value = 'El motivo no debe superar los 100 caracteres.'
    return
  }

  guardando.value = true

  try {
    // Datos enviados al backend
    const datos = {
      id_activo: Number(form.value.id_activo),
      motivo: form.value.motivo.trim(),
      observaciones: form.value.observaciones.trim() || undefined,
      fecha_baja: form.value.fecha_baja,
      id_usuario: Number(form.value.id_usuario),
    }

    // Solicitud
    await api.post('/bajas', datos)

    // Cerrar
    mostrarFormulario.value = false

    // Actualizar información
    await Promise.all([cargarBajas(), cargarActivos()])
  } catch (error: any) {
    console.error('Error al registrar baja:', error)

    const mensaje = error?.response?.data?.message

    errorFormulario.value = Array.isArray(mensaje)
      ? mensaje.join(', ')
      : mensaje || 'No se pudo registrar la baja.'
  } finally {
    guardando.value = false
  }
}

/* =====================================================
   DETALLE
===================================================== */

// Mostrar detalle
function verDetalle(baja: Baja) {
  bajaSeleccionada.value = baja
}

// Cerrar detalle
function cerrarDetalle() {
  bajaSeleccionada.value = null
}

/* =====================================================
   FORMATO DE DATOS
===================================================== */

// Fecha
function formatearFecha(fecha?: string | Date | null) {
  if (!fecha) return 'No disponible'

  const texto = String(fecha).slice(0, 10)
  const partes = texto.split('-')

  if (partes.length !== 3) {
    return texto
  }

  return `${partes[2]}/${partes[1]}/${partes[0]}`
}

// Fecha y hora
function formatearFechaHora(fecha?: string | Date | null) {
  if (!fecha) return 'No disponible'

  const fechaObj = new Date(fecha)

  if (isNaN(fechaObj.getTime())) {
    return 'No disponible'
  }

  return fechaObj.toLocaleString('es-BO', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
}

// Nombre de usuario
function nombreUsuario(usuario?: Usuario | null) {
  if (!usuario) return 'No disponible'

  return (
    usuario.nombreUsuario ||
    usuario.nombre_usuario ||
    usuario.usuario ||
    usuario.nombre ||
    `Usuario ${usuario.id}`
  )
}

// Etiqueta del selector
function etiquetaUsuario(usuario: Usuario) {
  return `${nombreUsuario(usuario)} (ID ${usuario.id})`
}

/* =====================================================
   INICIALIZACIÓN
===================================================== */

onMounted(() => {
  cargarDatos()
})
</script>

<style scoped>
/* CONTENEDOR */

.bajas-pagina {
  width: 100%;
  padding: 24px;
  box-sizing: border-box;
  color: #243447;
}

/* ENCABEZADO */

.encabezado-pagina {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 24px;
}

.encabezado-pagina h1 {
  font-size: 25px;
  font-weight: 700;
  color: #243447;
  margin: 0;
}

.encabezado-pagina p {
  font-size: 14px;
  color: #718096;
  margin: 8px 0 0;
}

/* BOTÓN NUEVA BAJA */

.btn-nueva-baja {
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

.btn-nueva-baja:hover {
  background: #d29143;
}

.btn-nueva-baja span {
  font-size: 20px;
  line-height: 1;
}

/* ESTADÍSTICA */

.estadistica-bajas {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 300px));
  gap: 16px;
  margin-bottom: 24px;
}

.estadistica-card {
  display: flex;
  align-items: center;
  gap: 16px;
  background: #ffffff;
  border: 1px solid #e2e8ef;
  border-radius: 12px;
  padding: 20px;
  box-shadow: 0 4px 12px rgba(36, 52, 71, 0.04);
}

.estadistica-icono {
  width: 48px;
  height: 48px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #fdf3e6;
  color: #b7792b;
  border-radius: 12px;
  font-size: 25px;
  font-weight: bold;
}

.estadistica-label {
  font-size: 13px;
  color: #718096;
}

.estadistica-card h2 {
  font-size: 25px;
  color: #243447;
  margin: 6px 0 0;
}

/* PANEL */

.panel-bajas {
  background: #ffffff;
  border: 1px solid #e2e8ef;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(36, 52, 71, 0.04);
}

.panel-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  margin-bottom: 22px;
}

.panel-header h2 {
  margin: 0;
  font-size: 18px;
  font-weight: 700;
}

.panel-header p {
  color: #718096;
  font-size: 13px;
  margin: 6px 0 0;
}

.btn-actualizar {
  background: #ffffff;
  border: 1px solid #d9e1ea;
  border-radius: 8px;
  padding: 10px 14px;
  color: #243447;
  font-size: 13px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}

.btn-actualizar:hover {
  background: #f1f4f7;
}

/* ERROR DE CARGA */

.mensaje-error-carga {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  padding: 15px 18px;
  margin-bottom: 18px;
  background: #fef2f2;
  border: 1px solid #fecaca;
  border-radius: 9px;
  color: #991b1b;
}

.mensaje-error-carga strong {
  font-size: 13px;
}

.mensaje-error-carga p {
  margin: 5px 0 0;
  font-size: 12px;
}

.mensaje-error-carga button {
  padding: 9px 14px;
  background: #ffffff;
  border: 1px solid #fca5a5;
  border-radius: 7px;
  color: #991b1b;
  font-weight: 600;
  cursor: pointer;
}

.mensaje-error-carga button:hover {
  background: #fee2e2;
}

/* BUSCADOR */

.buscador-container {
  display: flex;
  gap: 10px;
  margin-bottom: 16px;
}

.input-busqueda {
  flex: 1;
  width: 100%;
  border: 1px solid #d9e1ea;
  border-radius: 8px;
  padding: 12px 14px;
  font-size: 13px;
  color: #243447;
  outline: none;
  box-sizing: border-box;
  transition: 0.2s;
}

.input-busqueda:focus {
  border-color: #e0a458;
  box-shadow: 0 0 0 3px rgba(224, 164, 88, 0.12);
}

.btn-limpiar {
  border: 1px solid #d9e1ea;
  background: #ffffff;
  color: #718096;
  border-radius: 8px;
  padding: 10px 14px;
  font-size: 13px;
  cursor: pointer;
}

.btn-limpiar:hover {
  background: #f1f4f7;
}

/* FILTROS POR FECHA */

.filtros-fecha {
  display: flex;
  align-items: flex-end;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 22px;
  padding: 16px;
  background: #f8fafc;
  border: 1px solid #e2e8ef;
  border-radius: 10px;
}

.filtro-fecha-campo {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 180px;
}

.filtro-fecha-campo label {
  color: #526174;
  font-size: 12px;
  font-weight: 700;
}

.filtro-fecha-campo input {
  padding: 10px 12px;
  border: 1px solid #d9e1ea;
  border-radius: 8px;
  background: #ffffff;
  color: #243447;
  font-family: inherit;
  font-size: 13px;
  outline: none;
}

.filtro-fecha-campo input:focus {
  border-color: #e0a458;
  box-shadow: 0 0 0 3px rgba(224, 164, 88, 0.12);
}

.btn-limpiar-filtros {
  padding: 10px 14px;
  background: #ffffff;
  border: 1px solid #d9e1ea;
  border-radius: 8px;
  color: #526174;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
}

.btn-limpiar-filtros:hover {
  background: #f1f4f7;
}

.mensaje-rango {
  padding: 12px 15px;
  margin-bottom: 15px;
  background: #fff8ed;
  border: 1px solid #f0d8b8;
  border-radius: 8px;
  color: #8b5a21;
  font-size: 13px;
}

/* TABLA */

.tabla-container {
  width: 100%;
  overflow-x: auto;
}

.tabla-bajas {
  width: 100%;
  border-collapse: collapse;
  min-width: 850px;
}

.tabla-bajas thead {
  background: #f1f4f7;
}

.tabla-bajas th {
  padding: 14px 12px;
  color: #526174;
  font-size: 12px;
  font-weight: 700;
  text-align: left;
  white-space: nowrap;
  border-bottom: 1px solid #e2e8ef;
}

.tabla-bajas td {
  padding: 14px 12px;
  font-size: 13px;
  color: #526174;
  border-bottom: 1px solid #edf1f5;
}

.tabla-bajas tbody tr:hover {
  background: #fafbfc;
}

.nombre-activo {
  color: #243447 !important;
  font-weight: 600;
}

.codigo-activo {
  background: #f1f4f7;
  color: #526174;
  padding: 5px 8px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
}

.motivo-celda {
  display: block;
  max-width: 220px;
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}

.estado-tabla {
  text-align: center !important;
  padding: 35px !important;
  color: #718096 !important;
}

.btn-detalle {
  border: 1px solid #d9e1ea;
  background: #ffffff;
  color: #243447;
  padding: 8px 12px;
  border-radius: 7px;
  font-size: 12px;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}

.btn-detalle:hover {
  border-color: #e0a458;
  background: #fdf3e6;
}

/* PIE */

.pie-tabla {
  display: flex;
  justify-content: flex-end;
  padding-top: 16px;
  font-size: 12px;
  color: #718096;
}

/* MODALES */

.modal-overlay {
  position: fixed !important;
  inset: 0 !important;
  width: 100vw !important;
  height: 100vh !important;
  display: flex !important;
  justify-content: center !important;
  align-items: center !important;
  background: rgba(19, 31, 45, 0.55);
  z-index: 9999;
  padding: 20px;
  box-sizing: border-box;
  overflow-y: auto;
}

.modal {
  position: relative !important;
  width: 100%;
  max-width: 700px;
  max-height: 92vh;
  background: #ffffff;
  border-radius: 14px;
  margin: auto !important;
  box-sizing: border-box;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.18);
}

/* CABECERA MODAL */

.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 15px;
  padding: 24px;
  border-bottom: 1px solid #e2e8ef;
}

.modal-header h2 {
  margin: 0;
  font-size: 20px;
  font-weight: 700;
  color: #243447;
}

.modal-header p {
  margin: 7px 0 0;
  font-size: 13px;
  color: #718096;
}

.btn-cerrar {
  width: 35px;
  height: 35px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: none;
  border-radius: 8px;
  background: #f1f4f7;
  color: #526174;
  font-size: 24px;
  line-height: 1;
  cursor: pointer;
  flex-shrink: 0;
}

.btn-cerrar:hover {
  background: #e2e8ef;
}

/* FORMULARIO */

.formulario-contenido {
  padding: 24px;
  overflow-y: auto;
  max-height: calc(92vh - 150px);
}

.campo {
  display: flex;
  flex-direction: column;
  gap: 8px;
  margin-bottom: 20px;
}

.campo label {
  font-size: 13px;
  font-weight: 700;
  color: #243447;
}

.campo input,
.campo select,
.campo textarea {
  width: 100%;
  padding: 12px 14px;
  box-sizing: border-box;
  border: 1px solid #d9e1ea;
  border-radius: 8px;
  background: #ffffff;
  color: #243447;
  font-family: inherit;
  font-size: 13px;
  outline: none;
  transition: 0.2s;
}

.campo input:focus,
.campo select:focus,
.campo textarea:focus {
  border-color: #e0a458;
  box-shadow: 0 0 0 3px rgba(224, 164, 88, 0.12);
}

.campo textarea {
  resize: vertical;
  min-height: 100px;
}

.campo small {
  color: #718096;
  font-size: 11px;
}

.campo select {
  cursor: pointer;
}

/* AVISO */

.aviso-baja {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  background: #fff8ed;
  border: 1px solid #f0d8b8;
  border-radius: 10px;
  padding: 14px;
  margin-top: 10px;
}

.aviso-icono {
  width: 24px;
  height: 24px;
  display: flex;
  align-items: center;
  justify-content: center;
  background: #e0a458;
  color: #243447;
  border-radius: 50%;
  font-weight: 700;
  flex-shrink: 0;
}

.aviso-baja p {
  margin: 0;
  font-size: 12px;
  line-height: 1.6;
  color: #72532e;
}

/* ERROR FORMULARIO */

.mensaje-error {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #b91c1c;
  padding: 12px;
  border-radius: 8px;
  font-size: 13px;
  margin-top: 15px;
}

/* FOOTER */

.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  padding: 20px 24px;
  border-top: 1px solid #e2e8ef;
  background: #fafbfc;
}

.btn-cancelar,
.btn-guardar {
  padding: 11px 18px;
  border-radius: 8px;
  font-size: 13px;
  font-weight: 700;
  cursor: pointer;
  transition: 0.2s;
}

.btn-cancelar {
  background: #ffffff;
  border: 1px solid #d9e1ea;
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

.btn-guardar:disabled,
.btn-cancelar:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* DETALLE */

.modal-detalle {
  max-width: 750px;
}

.detalle-contenido {
  overflow-y: auto;
  padding: 24px;
}

.detalle-estado {
  display: flex;
  margin-bottom: 20px;
}

.estado-baja {
  display: inline-flex;
  background: #fdecec;
  color: #b42318;
  padding: 6px 10px;
  border-radius: 20px;
  font-size: 12px;
  font-weight: 700;
}

.detalle-seccion {
  margin-bottom: 25px;
}

.detalle-seccion h3 {
  margin: 0 0 15px;
  font-size: 15px;
  color: #243447;
  padding-bottom: 10px;
  border-bottom: 1px solid #e2e8ef;
}

.detalle-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px;
}

.detalle-item {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}

.detalle-item label {
  font-size: 12px;
  color: #718096;
  font-weight: 600;
}

.detalle-item span {
  font-size: 13px;
  color: #243447;
  line-height: 1.5;
  word-break: break-word;
}

.detalle-ancho {
  grid-column: 1 / -1;
}

/* RESPONSIVE */

@media (max-width: 768px) {
  .bajas-pagina {
    padding: 16px;
  }

  .encabezado-pagina {
    flex-direction: column;
    align-items: flex-start;
  }

  .btn-nueva-baja {
    width: 100%;
  }

  .panel-bajas {
    padding: 16px;
  }

  .panel-header {
    flex-direction: column;
    align-items: flex-start;
  }

  .btn-actualizar {
    width: 100%;
  }

  .buscador-container {
    flex-direction: column;
  }

  .btn-limpiar {
    width: 100%;
  }

  .filtros-fecha {
    flex-direction: column;
    align-items: stretch;
  }

  .filtro-fecha-campo {
    width: 100%;
  }

  .filtro-fecha-campo input,
  .btn-limpiar-filtros {
    width: 100%;
    box-sizing: border-box;
  }

  .modal-overlay {
    padding: 12px;
  }

  .modal-header {
    padding: 18px;
  }

  .formulario-contenido,
  .detalle-contenido {
    padding: 18px;
  }

  .modal-footer {
    padding: 16px;
  }

  .detalle-grid {
    grid-template-columns: 1fr;
  }

  .detalle-ancho {
    grid-column: auto;
  }
}

/* =====================================================
   BOTONES DEL PANEL
===================================================== */

.panel-acciones {
  display: flex;
  align-items: center;
  gap: 10px;
}

/* BOTÓN EXPORTAR */

.btn-exportar {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;

  padding: 10px 14px;

  background: #243447;
  border: 1px solid #243447;
  border-radius: 8px;

  color: #ffffff;
  font-size: 13px;
  font-weight: 600;

  cursor: pointer;
  transition: 0.2s;
}

.btn-exportar:hover {
  background: #344b63;
}

.btn-exportar span {
  font-size: 18px;
  line-height: 1;
}

.btn-exportar:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (max-width: 768px) {
  .panel-acciones {
    width: 100%;
    flex-direction: column;
    align-items: stretch;
  }

  .panel-acciones button {
    width: 100%;
  }
}
</style>

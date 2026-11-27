<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { obtenerActivos } from '../api/activos'
import type { Activo } from '../api/activos'
import ActivoForm from '../components/ActivoForm.vue'
import ActivoDetalle from '../components/ActivoDetalle.vue'
import BajaForm from '../components/BajaForm.vue'

const mostrarConfirmacionBaja = ref(false)
const activoPendienteBaja = ref<Activo | null>(null)

// Controla la visibilidad de la ventana de detalle.
const mostrarDetalle = ref(false)

// Almacena el activo seleccionado para consultar sus datos.
const activoDetalleSeleccionado = ref<Activo | null>(null)

// Abre el detalle del activo seleccionado.
const verDetalle = (activo: Activo) => {
  activoDetalleSeleccionado.value = activo
  mostrarDetalle.value = true
}

// Cierra el detalle y limpia el activo seleccionado.
const cerrarDetalle = () => {
  mostrarDetalle.value = false
  activoDetalleSeleccionado.value = null
}

// Controla la apertura del formulario de registro.
const mostrarFormulario = ref(false)

// Almacena el activo que se desea editar.
const activoSeleccionado = ref<Activo | null>(null)

// Abre el formulario en modo edición.
const editarActivo = (activo: Activo) => {
  activoSeleccionado.value = activo
  mostrarFormulario.value = true
}

// Abre el formulario en modo registro.
const abrirRegistro = () => {
  activoSeleccionado.value = null
  mostrarFormulario.value = true
}

// Cierra el modal y limpia la selección.
const cerrarFormulario = () => {
  mostrarFormulario.value = false
  activoSeleccionado.value = null
}

// Almacena los activos obtenidos del backend.
const activos = ref<Activo[]>([])

// Controla el estado de carga.
const cargando = ref(false)

// Almacena los errores.
const error = ref<string | null>(null)

// Texto utilizado para buscar activos.
const busqueda = ref('')

// Recupera los activos desde el backend.
const cargarActivos = async () => {
  cargando.value = true
  error.value = null

  try {
    activos.value = (await obtenerActivos(busqueda.value.trim())).filter(
      (activo) => activo.estado !== 'Dado de baja',
    )
  } catch (err) {
    console.error('Error al cargar activos:', err)
    error.value = 'No se pudo cargar la lista de activos.'
  } finally {
    cargando.value = false
  }
}

// Convierte los valores monetarios a formato boliviano.
const formatearValor = (valor: number | string | null) => {
  if (valor === null || valor === undefined || valor === '') {
    return 'Sin valor'
  }

  return (
    Number(valor).toLocaleString('es-BO', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }) + ' Bs'
  )
}

// Obtiene la clase CSS según el estado.
const claseEstado = (estado: string) => {
  switch (estado) {
    case 'Bueno':
      return 'estado-bueno'

    case 'Regular':
      return 'estado-regular'

    case 'Malo':
      return 'estado-malo'

    case 'En reparación':
      return 'estado-reparacion'

    case 'Dado de baja':
      return 'estado-baja'

    default:
      return ''
  }
}

// Carga inicial.
onMounted(() => {
  cargarActivos()
})

// Controla la apertura del formulario de baja.
const mostrarFormularioBaja = ref(false)
const activoParaBaja = ref<Activo | null>(null)

// Solicita confirmación y abre el formulario de baja.
function darDeBaja(activo: Activo) {
  if (activo.estado === 'Dado de baja') {
    alert('Este activo ya se encuentra dado de baja.')
    return
  }

  activoPendienteBaja.value = activo
  mostrarConfirmacionBaja.value = true
}

function cancelarConfirmacionBaja() {
  mostrarConfirmacionBaja.value = false
  activoPendienteBaja.value = null
}

function confirmarInicioBaja() {
  if (!activoPendienteBaja.value) return

  activoParaBaja.value = activoPendienteBaja.value
  mostrarFormularioBaja.value = true

  mostrarConfirmacionBaja.value = false
  activoPendienteBaja.value = null
}
// Cierra el formulario de baja y limpia la selección.
const cerrarFormularioBaja = () => {
  mostrarFormularioBaja.value = false
  activoParaBaja.value = null
}

// Se ejecuta cuando la baja se registra correctamente.
const bajaRegistrada = async () => {
  cerrarFormularioBaja()
  await cargarActivos()
}

// Limpia la búsqueda y vuelve a cargar todos los activos.
const limpiarBusqueda = () => {
  busqueda.value = ''
  cargarActivos()
}
</script>

<template>
  <main class="activos-view">
    <!-- Encabezado -->
    <header class="encabezado">
      <div>
        <h1>Activos fijos</h1>
        <p>Registro, consulta y administración de bienes institucionales.</p>
      </div>

      <div class="acciones-encabezado">
        <button class="btn-registrar" @click="abrirRegistro">
          <span>+</span>
          Nuevo activo
        </button>

        <button class="btn-principal" @click="cargarActivos">
          <span>↻</span>
          Actualizar
        </button>
      </div>
    </header>

    <!-- Panel del listado -->
    <section class="panel-activos">
      <!-- Barra de búsqueda -->
      <div class="barra-herramientas">
        <div class="busqueda">
          <span class="icono-busqueda">⌕</span>

          <input
            v-model="busqueda"
            type="text"
            placeholder="Buscar por código, nombre o marca..."
            @keyup.enter="cargarActivos"
          />

          <button v-if="busqueda" class="btn-limpiar" @click="limpiarBusqueda">×</button>
        </div>

        <button class="btn-buscar" @click="cargarActivos">Buscar</button>
      </div>

      <!-- Cargando -->
      <div v-if="cargando" class="mensaje-carga">
        <div class="loader"></div>
        <p>Consultando activos...</p>
      </div>

      <!-- Error -->
      <div v-else-if="error" class="mensaje-error">
        <p>{{ error }}</p>

        <button class="btn-reintentar" @click="cargarActivos">Reintentar</button>
      </div>

      <!-- Tabla -->
      <div v-else class="tabla-contenedor">
        <table v-if="activos.length > 0">
          <thead>
            <tr>
              <th>Código</th>
              <th>Activo</th>
              <th>Categoría</th>
              <th>Ubicación</th>
              <th>Responsable</th>
              <th>Estado</th>
              <th>Valor</th>
              <th>Acciones</th>
            </tr>
          </thead>

          <tbody>
            <tr v-for="activo in activos" :key="activo.id">
              <td>
                <span class="codigo">{{ activo.codigo }}</span>
              </td>

              <td>
                <div class="nombre-activo">
                  <strong>{{ activo.nombre }}</strong>

                  <small>
                    {{ activo.marca || 'Sin marca' }}
                    <span v-if="activo.modelo"> · {{ activo.modelo }} </span>
                  </small>
                </div>
              </td>

              <td>
                {{ activo.categoria?.nombre || 'Sin categoría' }}
              </td>

              <td>
                {{ activo.ubicacion?.nombre || 'Sin ubicación' }}
              </td>

              <td>
                <span v-if="activo.responsable">
                  {{ activo.responsable.nombres }}
                  {{ activo.responsable.apellidos }}
                </span>

                <span v-else class="sin-responsable"> Sin responsable </span>
              </td>

              <td>
                <span class="etiqueta-estado" :class="claseEstado(activo.estado)">
                  {{ activo.estado }}
                </span>
              </td>

              <td class="valor">
                {{ formatearValor(activo.valor) }}
              </td>

              <td class="acciones-tabla">
                <div class="grupo-acciones">
                  <button
                    class="btn-editar"
                    @click="editarActivo(activo)"
                    title="Editar activo"
                    :disabled="activo.estado === 'Dado de baja'"
                  >
                    <span>✎</span>
                    Editar
                  </button>

                  <button
                    class="btn-detalle"
                    @click="verDetalle(activo)"
                    title="Consultar información del activo"
                  >
                    <span>⌕</span> Ver detalle
                  </button>

                  <button
                    v-if="activo.estado !== 'Dado de baja'"
                    class="btn-baja"
                    @click="darDeBaja(activo)"
                    title="Dar de baja este activo"
                  >
                    <span>↓</span> Dar de baja
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>

        <!-- Sin resultados -->
        <div v-else class="sin-resultados">
          <div class="sin-resultados-icono">▦</div>

          <h3>No se encontraron activos</h3>

          <p>No existen registros que coincidan con la búsqueda.</p>
        </div>
      </div>

      <!-- Pie -->
      <div v-if="!cargando && !error" class="tabla-footer">
        <span>
          Total de registros:
          <strong>{{ activos.length }}</strong>
        </span>
      </div>
    </section>
  </main>

  <!-- Ventana de consulta de detalle -->
  <ActivoDetalle
    v-if="mostrarDetalle && activoDetalleSeleccionado"
    :activo="activoDetalleSeleccionado"
    @cerrar="cerrarDetalle"
  />

  <!-- Formulario de registro de activos -->

  <!-- Formulario para registrar la baja de un activo -->
  <Teleport to="body">
    <BajaForm
      v-if="mostrarFormularioBaja && activoParaBaja"
      :activo="activoParaBaja"
      @cerrar="cerrarFormularioBaja"
      @registrado="bajaRegistrada"
    />
  </Teleport>
  <!-- Formulario de registro o edición -->
  <ActivoForm
    v-if="mostrarFormulario"
    :activo="activoSeleccionado"
    @cerrar="cerrarFormulario"
    @registrado="cargarActivos"
  />

  <Teleport to="body">
    <div
      v-if="mostrarConfirmacionBaja && activoPendienteBaja"
      class="confirmacion-baja-overlay"
      @click.self="cancelarConfirmacionBaja"
    >
      <div class="confirmacion-baja-modal">
        <div class="confirmacion-baja-icono">
          <span>!</span>
        </div>

        <h2>¿Dar de baja este activo?</h2>

        <p class="confirmacion-baja-descripcion">
          Está a punto de iniciar el proceso de baja de este activo.
        </p>

        <div class="confirmacion-baja-info">
          <span class="confirmacion-baja-label">Activo seleccionado</span>

          <strong>{{ activoPendienteBaja.nombre }}</strong>

          <span class="confirmacion-baja-codigo"> Código: {{ activoPendienteBaja.codigo }} </span>
        </div>

        <div class="confirmacion-baja-aviso">
          <strong>Importante:</strong>
          al continuar, deberá completar el formulario de baja. Una vez registrada, el activo
          cambiará a estado
          <strong>Dado de baja</strong>.
        </div>

        <div class="confirmacion-baja-botones">
          <button type="button" class="btn-cancelar-confirmacion" @click="cancelarConfirmacionBaja">
            Cancelar
          </button>

          <button type="button" class="btn-continuar-baja" @click="confirmarInicioBaja">
            Continuar
          </button>
        </div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
/* Fondo de la confirmación */
.confirmacion-baja-overlay {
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

/* Ventana de confirmación */
.confirmacion-baja-modal {
  width: 100%;
  max-width: 460px;

  background: #ffffff;
  border-radius: 16px;

  padding: 28px;

  box-sizing: border-box;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.25);

  animation: aparecerConfirmacion 0.2s ease;
}

/* Animación */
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

/* Icono */
.confirmacion-baja-icono {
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

.confirmacion-baja-icono span {
  font-size: 35px;
  font-weight: bold;
}

/* Título */
.confirmacion-baja-modal h2 {
  text-align: center;
  color: #243447;

  font-size: 22px;
  margin: 0 0 12px;
}

/* Descripción */
.confirmacion-baja-descripcion {
  text-align: center;

  color: #64748b;
  font-size: 14px;

  line-height: 1.6;
  margin-bottom: 22px;
}

/* Información del activo */
.confirmacion-baja-info {
  background: #f1f4f7;
  border: 1px solid #dce3eb;

  border-radius: 10px;
  padding: 16px;

  display: flex;
  flex-direction: column;
  gap: 6px;

  margin-bottom: 18px;
}

.confirmacion-baja-label {
  font-size: 12px;
  color: #64748b;
}

.confirmacion-baja-info strong {
  color: #243447;
  font-size: 16px;
}

.confirmacion-baja-codigo {
  font-size: 13px;
  color: #64748b;
}

/* Aviso */
.confirmacion-baja-aviso {
  background: #fff8ed;
  border: 1px solid #f2d2a5;

  color: #8b5a21;

  border-radius: 10px;
  padding: 14px;

  font-size: 13px;
  line-height: 1.6;

  margin-bottom: 24px;
}

/* Botones */
.confirmacion-baja-botones {
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.confirmacion-baja-botones button {
  padding: 11px 18px;

  border-radius: 9px;
  font-size: 14px;
  font-weight: 600;

  cursor: pointer;
  transition: 0.2s;
}

/* Cancelar */
.btn-cancelar-confirmacion {
  background: white;
  border: 1px solid #d5dde6;
  color: #374151;
}

.btn-cancelar-confirmacion:hover {
  background: #f1f4f7;
}

/* Continuar */
.btn-continuar-baja {
  background: #243447;
  color: white;
  border: none;
}

.btn-continuar-baja:hover {
  background: #344b63;
}

/* Adaptación móvil */
@media (max-width: 480px) {
  .confirmacion-baja-modal {
    padding: 22px;
  }

  .confirmacion-baja-botones {
    flex-direction: column-reverse;
  }

  .confirmacion-baja-botones button {
    width: 100%;
  }
}

/* Agrupa las acciones de cada fila */
.grupo-acciones {
  display: flex;
  align-items: center;
  gap: 8px;
  flex-wrap: wrap;
}

/* Botón de baja */
.btn-baja {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: #fff1f0;
  color: #b42318;
  border: 1px solid #f2c5c2;
  border-radius: 7px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  transition: 0.2s;
}

.btn-baja:hover {
  background: #fce1df;
}

.btn-baja:disabled,
.btn-editar:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}
/* Contenedor de acciones de la tabla */
.acciones-tabla {
  white-space: nowrap;
}

/* Botón para consultar el detalle */
.btn-detalle {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 12px;
  background: #243447;
  color: #ffffff;
  border: 1px solid #243447;
  border-radius: 7px;
  cursor: pointer;
  font-size: 12px;
  font-weight: 600;
  transition: 0.2s;
}

.btn-detalle:hover {
  background: #344b63;
}

.btn-detalle span {
  font-size: 16px;
}

/* Acciones de la tabla */
.acciones-tabla {
  white-space: nowrap;
}

.btn-editar {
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
}

.btn-editar:hover {
  background: #dce3eb;
}

.btn-editar span {
  font-size: 15px;
}

.activos-view {
  padding: 30px;
  min-height: 100%;
  background: #f1f4f7;
  color: #243447;
}

/* Acciones del encabezado */
.acciones-encabezado {
  display: flex;
  align-items: center;
  gap: 12px;
}

.btn-registrar {
  background: #e0a458;
  color: #243447;
  border: none;
  border-radius: 8px;
  padding: 12px 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
}

.btn-registrar:hover {
  background: #d49645;
}

.btn-registrar span {
  font-size: 18px;
}

/* Encabezado */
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
}

.encabezado p {
  margin: 0;
  font-size: 14px;
  color: #718096;
}

.btn-principal {
  background: #243447;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 12px 18px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 8px;
  font-weight: 600;
}

.btn-principal:hover {
  background: #344d68;
}

/* Panel */
.panel-activos {
  background: white;
  border: 1px solid #e5eaf0;
  border-radius: 12px;
  box-shadow: 0 2px 8px rgba(36, 52, 71, 0.04);
}

/* Búsqueda */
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
  flex: 1;
  max-width: 500px;
  border: 1px solid #dce3eb;
  border-radius: 8px;
  padding: 0 12px;
  height: 42px;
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

.btn-buscar {
  background: #e0a458;
  color: #243447;
  border: none;
  border-radius: 8px;
  padding: 0 20px;
  cursor: pointer;
  font-weight: 600;
}

.btn-buscar:hover {
  background: #d49645;
}

/* Tabla */
.tabla-contenedor {
  overflow-x: auto;
}

table {
  width: 100%;
  min-width: 1000px;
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

/* Datos del activo */
.codigo {
  background: #e8edf3;
  color: #243447;
  padding: 6px 9px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 700;
  white-space: nowrap;
}

.nombre-activo {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.nombre-activo strong {
  color: #243447;
  font-size: 13px;
}

.nombre-activo small {
  color: #94a3b8;
  font-size: 11px;
}

.sin-responsable {
  color: #94a3b8;
  font-style: italic;
}

/* Estado */
.etiqueta-estado {
  display: inline-block;
  padding: 6px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.estado-bueno {
  background: #e5f4ec;
  color: #218358;
}

.estado-regular {
  background: #fff4df;
  color: #a87520;
}

.estado-malo {
  background: #fce9e9;
  color: #c44d4d;
}

.estado-reparacion {
  background: #e8effb;
  color: #5478b5;
}

.estado-baja {
  background: #e8edf3;
  color: #64748b;
}

/* Valor */
.valor {
  white-space: nowrap;
  font-weight: 600;
  color: #243447;
}

/* Pie */
.tabla-footer {
  border-top: 1px solid #edf1f5;
  padding: 18px 22px;
  font-size: 13px;
  color: #718096;
}

/* Carga */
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

/* Error */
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

/* Sin resultados */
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
}

.sin-resultados p {
  font-size: 13px;
  color: #94a3b8;
}

/* Responsive */
@media (max-width: 600px) {
  .activos-view {
    padding: 18px;
  }

  .encabezado {
    flex-direction: column;
    align-items: flex-start;
  }

  .barra-herramientas {
    flex-direction: column;
  }

  .busqueda {
    max-width: none;
  }

  .btn-buscar {
    height: 42px;
  }

  .acciones-encabezado {
    width: 100%;
    flex-wrap: wrap;
  }

  .acciones-encabezado button {
    flex: 1;
    justify-content: center;
  }
}
</style>

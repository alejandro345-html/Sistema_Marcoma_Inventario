<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { obtenerResumenDashboard } from '../api/dashboard'
import type { ResumenDashboard } from '../api/dashboard'

const resumen = ref<ResumenDashboard | null>(null)
const cargando = ref(true)
const error = ref<string | null>(null)

// Consulta la información del backend.
const cargarResumen = async () => {
  cargando.value = true
  error.value = null

  try {
    resumen.value = await obtenerResumenDashboard()
  } catch (err) {
    console.error('Error al cargar el Dashboard:', err)
    error.value = 'No se pudo cargar la información del Dashboard.'
  } finally {
    cargando.value = false
  }
}

// Convierte la fecha recibida en un formato legible.
const formatearFecha = (fecha: string) => {
  return new Date(fecha).toLocaleString('es-BO', {
    dateStyle: 'short',
    timeStyle: 'short',
  })
}

// Calcula el porcentaje de una categoría respecto al total.
const porcentajeCategoria = (cantidad: number | string) => {
  if (!resumen.value || resumen.value.estadisticas.total === 0) {
    return 0
  }

  return (Number(cantidad) / resumen.value.estadisticas.total) * 100
}

onMounted(() => {
  cargarResumen()
})
</script>

<template>
  <main class="dashboard">
    <!-- Encabezado -->
    <header class="dashboard-header">
      <div>
        <h1>Estadistica</h1>
        <p>Resumen general de la gestión de activos fijos.</p>
      </div>

      <button class="btn-actualizar" @click="cargarResumen">
        <span class="icono-actualizar">↻</span>
        Actualizar
      </button>
    </header>

    <!-- Cargando -->
    <div v-if="cargando" class="estado-carga">
      <div class="loader"></div>
      <p>Cargando información del sistema...</p>
    </div>

    <!-- Error -->
    <div v-else-if="error" class="mensaje-error">
      <p>{{ error }}</p>
      <button @click="cargarResumen">Reintentar</button>
    </div>

    <!-- Contenido -->
    <template v-else-if="resumen">
      <!-- Tarjetas estadísticas -->
      <section class="estadisticas">
        <article class="tarjeta-stat tarjeta-total">
          <div class="stat-info">
            <span class="stat-titulo">Total de activos</span>
            <h2>{{ resumen.estadisticas.total }}</h2>
            <p>Bienes registrados</p>
          </div>
          <div class="stat-icono">▦</div>
        </article>

        <article class="tarjeta-stat tarjeta-bueno">
          <div class="stat-info">
            <span class="stat-titulo">Estado bueno</span>
            <h2>{{ resumen.estadisticas.bueno }}</h2>
            <p>Activos en buen estado</p>
          </div>
          <div class="stat-icono">✓</div>
        </article>

        <article class="tarjeta-stat tarjeta-regular">
          <div class="stat-info">
            <span class="stat-titulo">Estado regular</span>
            <h2>{{ resumen.estadisticas.regular }}</h2>
            <p>Activos en estado regular</p>
          </div>
          <div class="stat-icono">◷</div>
        </article>

        <article class="tarjeta-stat tarjeta-baja">
          <div class="stat-info">
            <span class="stat-titulo">Dados de baja</span>
            <h2>{{ resumen.estadisticas.dado_de_baja }}</h2>
            <p>Activos fuera de servicio</p>
          </div>
          <div class="stat-icono">⊗</div>
        </article>
      </section>

      <!-- Gráficos y categorías -->
      <section class="paneles-superiores">
        <!-- Estado de los activos -->
        <article class="panel">
          <div class="panel-header">
            <div>
              <h3>Estado de los activos</h3>
              <p>Distribución por estado de conservación</p>
            </div>
          </div>

          <div class="estados-lista">
            <div class="estado-item">
              <div class="estado-detalle">
                <span class="estado-punto punto-bueno"></span>
                <span>Bueno</span>
                <strong>{{ resumen.estadisticas.bueno }}</strong>
              </div>
              <div class="barra-fondo">
                <div
                  class="barra barra-bueno"
                  :style="{ width: porcentajeCategoria(resumen.estadisticas.bueno) + '%' }"
                ></div>
              </div>
            </div>

            <div class="estado-item">
              <div class="estado-detalle">
                <span class="estado-punto punto-regular"></span>
                <span>Regular</span>
                <strong>{{ resumen.estadisticas.regular }}</strong>
              </div>
              <div class="barra-fondo">
                <div
                  class="barra barra-regular"
                  :style="{ width: porcentajeCategoria(resumen.estadisticas.regular) + '%' }"
                ></div>
              </div>
            </div>

            <div class="estado-item">
              <div class="estado-detalle">
                <span class="estado-punto punto-malo"></span>
                <span>Malo</span>
                <strong>{{ resumen.estadisticas.malo }}</strong>
              </div>
              <div class="barra-fondo">
                <div
                  class="barra barra-malo"
                  :style="{ width: porcentajeCategoria(resumen.estadisticas.malo) + '%' }"
                ></div>
              </div>
            </div>

            <div class="estado-item">
              <div class="estado-detalle">
                <span class="estado-punto punto-reparacion"></span>
                <span>En reparación</span>
                <strong>{{ resumen.estadisticas.en_reparacion }}</strong>
              </div>
              <div class="barra-fondo">
                <div
                  class="barra barra-reparacion"
                  :style="{ width: porcentajeCategoria(resumen.estadisticas.en_reparacion) + '%' }"
                ></div>
              </div>
            </div>

            <div class="estado-item">
              <div class="estado-detalle">
                <span class="estado-punto punto-baja"></span>
                <span>Dado de baja</span>
                <strong>{{ resumen.estadisticas.dado_de_baja }}</strong>
              </div>
              <div class="barra-fondo">
                <div
                  class="barra barra-baja"
                  :style="{ width: porcentajeCategoria(resumen.estadisticas.dado_de_baja) + '%' }"
                ></div>
              </div>
            </div>
          </div>
        </article>

        <!-- Categorías -->
        <article class="panel">
          <div class="panel-header">
            <div>
              <h3>Activos por categoría</h3>
              <p>Distribución de bienes registrados</p>
            </div>
          </div>

          <div v-if="resumen.categorias.length === 0" class="sin-datos">
            No hay categorías registradas.
          </div>

          <div v-else class="categorias-lista">
            <div
              v-for="categoria in resumen.categorias"
              :key="categoria.nombre"
              class="categoria-item"
            >
              <div class="categoria-info">
                <span>{{ categoria.nombre }}</span>
                <strong>{{ categoria.cantidad }}</strong>
              </div>

              <div class="barra-fondo">
                <div
                  class="barra barra-categoria"
                  :style="{ width: porcentajeCategoria(categoria.cantidad) + '%' }"
                ></div>
              </div>
            </div>
          </div>
        </article>
      </section>

      <!-- Movimientos recientes -->
      <section class="panel panel-movimientos">
        <div class="panel-header">
          <div>
            <h3>Movimientos recientes</h3>
            <p>Últimos registros de movimientos de activos</p>
          </div>
        </div>

        <div v-if="resumen.movimientos_recientes.length === 0" class="sin-datos">
          No hay movimientos registrados.
        </div>

        <div v-else class="tabla-contenedor">
          <table>
            <thead>
              <tr>
                <th>Activo</th>
                <th>Tipo</th>
                <th>Origen</th>
                <th>Destino</th>
                <th>Usuario</th>
                <th>Fecha</th>
              </tr>
            </thead>

            <tbody>
              <tr v-for="movimiento in resumen.movimientos_recientes" :key="movimiento.id">
                <td>
                  <div class="activo-tabla">
                    <strong>{{ movimiento.activo }}</strong>
                    <small>{{ movimiento.codigo_activo }}</small>
                  </div>
                </td>

                <td>
                  <span
                    class="etiqueta-movimiento"
                    :class="{
                      'etiqueta-traslado': movimiento.tipo === 'Traslado',
                      'etiqueta-asignacion': movimiento.tipo === 'Asignación',
                      'etiqueta-devolucion': movimiento.tipo === 'Devolución',
                    }"
                  >
                    {{ movimiento.tipo }}
                  </span>
                </td>

                <td>{{ movimiento.origen || '—' }}</td>
                <td>{{ movimiento.destino || '—' }}</td>
                <td>{{ movimiento.usuario }}</td>
                <td>{{ formatearFecha(movimiento.fecha) }}</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <!-- Alertas -->
      <section class="panel panel-alertas">
        <div class="panel-header">
          <div>
            <h3>Alertas del sistema</h3>
            <p>Información que requiere seguimiento</p>
          </div>
        </div>

        <div class="alertas-grid">
          <div class="alerta alerta-mantenimiento">
            <div class="alerta-icono">⚙</div>
            <div>
              <span>Mantenimientos pendientes</span>
              <h2>{{ resumen.alertas.mantenimientos_pendientes }}</h2>
              <p>Registros pendientes de atención</p>
            </div>
          </div>

          <div class="alerta alerta-malo">
            <div class="alerta-icono">!</div>
            <div>
              <span>Activos en mal estado</span>
              <h2>{{ resumen.alertas.activos_malos }}</h2>
              <p>Bienes que requieren evaluación</p>
            </div>
          </div>

          <div class="alerta alerta-reparacion">
            <div class="alerta-icono">↻</div>
            <div>
              <span>En reparación</span>
              <h2>{{ resumen.alertas.activos_en_reparacion }}</h2>
              <p>Bienes en proceso de reparación</p>
            </div>
          </div>
        </div>
      </section>
    </template>
  </main>
</template>

<style scoped>
/* Contenedor principal */
.dashboard {
  padding: 30px;
  background: #f1f4f7;
  min-height: 100%;
  color: #243447;
}

/* Encabezado */
.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 28px;
}

.dashboard-header h1 {
  font-size: 28px;
  margin: 0 0 8px;
  font-weight: 700;
}

.dashboard-header p {
  color: #718096;
  margin: 0;
  font-size: 14px;
}

.btn-actualizar {
  background: #243447;
  color: white;
  border: none;
  padding: 11px 18px;
  border-radius: 8px;
  cursor: pointer;
  font-weight: 600;
  display: flex;
  align-items: center;
  gap: 8px;
  transition: 0.2s;
}

.btn-actualizar:hover {
  background: #344d68;
}

.icono-actualizar {
  font-size: 18px;
}

/* Estadísticas */
.estadisticas {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 20px;
  margin-bottom: 24px;
}

.tarjeta-stat {
  background: white;
  border-radius: 12px;
  padding: 22px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 1px solid #e5eaf0;
  box-shadow: 0 2px 8px rgba(36, 52, 71, 0.04);
}

.stat-titulo {
  font-size: 14px;
  color: #718096;
  font-weight: 500;
}

.stat-info h2 {
  font-size: 32px;
  margin: 12px 0 5px;
  color: #243447;
}

.stat-info p {
  font-size: 12px;
  color: #94a3b8;
  margin: 0;
}

.stat-icono {
  width: 48px;
  height: 48px;
  border-radius: 12px;
  display: grid;
  place-items: center;
  font-size: 24px;
  font-weight: 700;
}

.tarjeta-total .stat-icono {
  background: #e8edf3;
  color: #243447;
}

.tarjeta-bueno .stat-icono {
  background: #e5f4ec;
  color: #218358;
}

.tarjeta-regular .stat-icono {
  background: #fff4df;
  color: #c78a28;
}

.tarjeta-baja .stat-icono {
  background: #fce9e9;
  color: #c44d4d;
}

/* Paneles */
.paneles-superiores {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-bottom: 24px;
}

.panel {
  background: white;
  border: 1px solid #e5eaf0;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 2px 8px rgba(36, 52, 71, 0.04);
}

.panel-header {
  margin-bottom: 25px;
}

.panel-header h3 {
  margin: 0 0 6px;
  font-size: 18px;
  font-weight: 700;
}

.panel-header p {
  margin: 0;
  color: #94a3b8;
  font-size: 13px;
}

/* Estados */
.estados-lista {
  display: flex;
  flex-direction: column;
  gap: 22px;
}

.estado-detalle {
  display: flex;
  align-items: center;
  gap: 9px;
  font-size: 14px;
  margin-bottom: 10px;
}

.estado-detalle strong {
  margin-left: auto;
  color: #243447;
}

.estado-punto {
  width: 10px;
  height: 10px;
  border-radius: 50%;
}

.punto-bueno {
  background: #2e9d68;
}

.punto-regular {
  background: #e0a458;
}

.punto-malo {
  background: #d95d5d;
}

.punto-reparacion {
  background: #6888c7;
}

.punto-baja {
  background: #64748b;
}

/* Barras */
.barra-fondo {
  height: 8px;
  background: #edf1f5;
  border-radius: 20px;
  overflow: hidden;
}

.barra {
  height: 100%;
  border-radius: 20px;
  transition: width 0.4s ease;
}

.barra-bueno {
  background: #2e9d68;
}

.barra-regular {
  background: #e0a458;
}

.barra-malo {
  background: #d95d5d;
}

.barra-reparacion {
  background: #6888c7;
}

.barra-baja {
  background: #64748b;
}

.barra-categoria {
  background: #243447;
}

/* Categorías */
.categorias-lista {
  display: flex;
  flex-direction: column;
  gap: 23px;
}

.categoria-info {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  margin-bottom: 10px;
  font-size: 14px;
}

.categoria-info span {
  color: #536477;
}

.categoria-info strong {
  color: #243447;
}

/* Tabla */
.panel-movimientos {
  margin-bottom: 24px;
}

.tabla-contenedor {
  overflow-x: auto;
}

table {
  width: 100%;
  border-collapse: collapse;
  min-width: 800px;
}

thead {
  background: #f8fafc;
}

th {
  padding: 14px 12px;
  text-align: left;
  color: #718096;
  font-size: 12px;
  font-weight: 600;
  white-space: nowrap;
}

td {
  padding: 15px 12px;
  border-bottom: 1px solid #edf1f5;
  color: #536477;
  font-size: 13px;
}

tbody tr:hover {
  background: #fafcfe;
}

.activo-tabla {
  display: flex;
  flex-direction: column;
  gap: 5px;
}

.activo-tabla strong {
  color: #243447;
  font-size: 13px;
}

.activo-tabla small {
  color: #94a3b8;
  font-size: 11px;
}

.etiqueta-movimiento {
  display: inline-block;
  padding: 5px 9px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.etiqueta-traslado {
  background: #e8edf3;
  color: #243447;
}

.etiqueta-asignacion {
  background: #e5f4ec;
  color: #218358;
}

.etiqueta-devolucion {
  background: #fff4df;
  color: #a87520;
}

/* Alertas */
.panel-alertas {
  margin-bottom: 10px;
}

.alertas-grid {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 18px;
}

.alerta {
  display: flex;
  gap: 15px;
  align-items: center;
  padding: 18px;
  border-radius: 10px;
  border: 1px solid;
}

.alerta-icono {
  width: 42px;
  height: 42px;
  flex-shrink: 0;
  display: grid;
  place-items: center;
  border-radius: 10px;
  font-size: 22px;
  font-weight: 700;
}

.alerta span {
  font-size: 13px;
  font-weight: 600;
}

.alerta h2 {
  font-size: 25px;
  margin: 8px 0;
}

.alerta p {
  font-size: 11px;
  margin: 0;
  color: #718096;
}

.alerta-mantenimiento {
  background: #fff9ee;
  border-color: #f4e5c8;
}

.alerta-mantenimiento .alerta-icono {
  background: #fbe9c9;
  color: #a87520;
}

.alerta-malo {
  background: #fff2f2;
  border-color: #f2dada;
}

.alerta-malo .alerta-icono {
  background: #f8dede;
  color: #c44d4d;
}

.alerta-reparacion {
  background: #f1f5fc;
  border-color: #dfe7f5;
}

.alerta-reparacion .alerta-icono {
  background: #e0e9f7;
  color: #5478b5;
}

/* Mensajes */
.sin-datos {
  padding: 25px;
  text-align: center;
  color: #94a3b8;
  font-size: 14px;
}

.estado-carga {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 60px 20px;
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

.mensaje-error {
  background: white;
  padding: 25px;
  border-radius: 12px;
  border: 1px solid #f2dada;
  color: #c44d4d;
}

.mensaje-error button {
  padding: 10px 16px;
  border: none;
  background: #243447;
  color: white;
  border-radius: 8px;
  cursor: pointer;
}

/* Adaptación a pantallas medianas */
@media (max-width: 1100px) {
  .estadisticas {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .paneles-superiores {
    grid-template-columns: 1fr;
  }

  .alertas-grid {
    grid-template-columns: 1fr;
  }
}

/* Adaptación a móviles */
@media (max-width: 600px) {
  .dashboard {
    padding: 18px;
  }

  .dashboard-header {
    align-items: flex-start;
    flex-direction: column;
  }

  .estadisticas {
    grid-template-columns: 1fr;
  }

  .panel {
    padding: 18px;
  }
}
</style>

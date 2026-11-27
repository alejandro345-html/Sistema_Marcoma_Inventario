<script setup lang="ts">
import type { Movimiento } from '../api/movimientos'

defineProps<{
  movimiento: Movimiento
}>()

const emit = defineEmits<{
  cerrar: []
}>()

// Formatea fechas del backend.
const formatearFecha = (fecha: string | undefined) => {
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
const obtenerResponsable = (responsable: Movimiento['responsable_destino']) => {
  if (!responsable) return 'Sin responsable asignado'

  return `${responsable.nombres} ${responsable.apellidos}`.trim()
}

// Obtiene un nombre legible del usuario.
const obtenerUsuario = (usuario: Movimiento['usuario']) => {
  return usuario.nombreUsuario ?? usuario.nombre_usuario ?? `Usuario ${usuario.id}`
}
</script>

<template>
  <!-- Fondo -->
  <div class="detalle-mov-overlay" @click.self="emit('cerrar')">
    <!-- Ventana -->
    <div class="detalle-mov-modal">
      <!-- Encabezado -->
      <header class="detalle-mov-header">
        <div>
          <h2>Detalle del movimiento</h2>
          <p>Información completa del registro</p>
        </div>

        <button class="detalle-mov-cerrar" @click="emit('cerrar')" title="Cerrar">&times;</button>
      </header>

      <!-- Contenido -->
      <div class="detalle-mov-contenido">
        <!-- Identificación -->
        <section class="detalle-mov-seccion">
          <h3>Información general</h3>

          <div class="detalle-mov-grid">
            <div class="detalle-mov-item">
              <label>Número de movimiento</label>
              <strong>#{{ movimiento.id }}</strong>
            </div>

            <div class="detalle-mov-item">
              <label>Tipo de movimiento</label>
              <span
                class="detalle-mov-tipo"
                :class="{
                  traslado: movimiento.tipo === 'Traslado',
                  asignacion: movimiento.tipo === 'Asignación',
                  devolucion: movimiento.tipo === 'Devolución',
                }"
              >
                {{ movimiento.tipo }}
              </span>
            </div>

            <div class="detalle-mov-item">
              <label>Fecha</label>
              <strong>
                {{ formatearFecha(movimiento.fecha_movimiento) }}
              </strong>
            </div>

            <div class="detalle-mov-item">
              <label>Usuario que registró</label>
              <strong>
                {{ obtenerUsuario(movimiento.usuario) }}
              </strong>
            </div>
          </div>
        </section>

        <!-- Activo -->
        <section class="detalle-mov-seccion">
          <h3>Activo involucrado</h3>

          <div class="detalle-mov-grid">
            <div class="detalle-mov-item">
              <label>Código</label>
              <strong>{{ movimiento.activo.codigo }}</strong>
            </div>

            <div class="detalle-mov-item">
              <label>Nombre del activo</label>
              <strong>{{ movimiento.activo.nombre }}</strong>
            </div>
          </div>
        </section>

        <!-- Ubicaciones -->
        <section class="detalle-mov-seccion">
          <h3>Ubicaciones</h3>

          <div class="detalle-mov-grid">
            <div class="detalle-mov-item">
              <label>Origen</label>
              <strong>
                {{ movimiento.ubicacion_origen?.nombre || 'Sin origen' }}
              </strong>
            </div>

            <div class="detalle-mov-item">
              <label>Destino</label>
              <strong>
                {{ movimiento.ubicacion_destino?.nombre || 'Sin destino' }}
              </strong>
            </div>
          </div>
        </section>

        <!-- Responsables -->
        <section class="detalle-mov-seccion">
          <h3>Responsables</h3>

          <div class="detalle-mov-grid">
            <div class="detalle-mov-item">
              <label>Responsable de origen</label>
              <strong>
                {{ obtenerResponsable(movimiento.responsable_origen) }}
              </strong>
            </div>

            <div class="detalle-mov-item">
              <label>Responsable de destino</label>
              <strong>
                {{ obtenerResponsable(movimiento.responsable_destino) }}
              </strong>
            </div>
          </div>
        </section>

        <!-- Motivo -->
        <section class="detalle-mov-seccion">
          <h3>Motivo</h3>

          <div class="detalle-mov-motivo">
            {{ movimiento.motivo }}
          </div>
        </section>
      </div>

      <!-- Pie -->
      <footer class="detalle-mov-footer">
        <button class="detalle-mov-btn" @click="emit('cerrar')">Cerrar</button>
      </footer>
    </div>
  </div>
</template>

<style scoped>
/* Fondo */
.detalle-mov-overlay {
  position: fixed !important;
  inset: 0 !important;
  width: 100vw;
  height: 100vh;
  background: rgba(19, 31, 45, 0.55);
  z-index: 10000;
  overflow-y: auto;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  box-sizing: border-box;
}

/* Modal */
.detalle-mov-modal {
  width: 100%;
  max-width: 800px;
  max-height: 92vh;
  background: #ffffff;
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

/* Encabezado */
.detalle-mov-header {
  padding: 24px 28px;
  background: #243447;
  color: white;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
}

.detalle-mov-header h2 {
  margin: 0;
  font-size: 21px;
}

.detalle-mov-header p {
  margin: 6px 0 0;
  font-size: 13px;
  color: #dce3eb;
}

.detalle-mov-cerrar {
  width: 38px;
  height: 38px;
  border: none;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.12);
  color: white;
  font-size: 26px;
  cursor: pointer;
}

/* Contenido */
.detalle-mov-contenido {
  padding: 24px 28px;
  overflow-y: auto;
}

/* Secciones */
.detalle-mov-seccion {
  margin-bottom: 25px;
}

.detalle-mov-seccion:last-child {
  margin-bottom: 0;
}

.detalle-mov-seccion h3 {
  font-size: 15px;
  color: #243447;
  margin: 0 0 16px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e2e8ef;
}

/* Grid */
.detalle-mov-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px 24px;
}

.detalle-mov-item {
  display: flex;
  flex-direction: column;
  gap: 7px;
  min-width: 0;
}

.detalle-mov-item label {
  font-size: 12px;
  color: #718096;
  font-weight: 600;
}

.detalle-mov-item strong {
  font-size: 14px;
  color: #243447;
  overflow-wrap: anywhere;
}

/* Tipo */
.detalle-mov-tipo {
  display: inline-flex;
  align-self: flex-start;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 12px;
  font-weight: 600;
}

.detalle-mov-tipo.traslado {
  background: #e8edf3;
  color: #344b63;
}

.detalle-mov-tipo.asignacion {
  background: #fff1dc;
  color: #9a6700;
}

.detalle-mov-tipo.devolucion {
  background: #e2f2e8;
  color: #28734b;
}

/* Motivo */
.detalle-mov-motivo {
  background: #f1f4f7;
  border: 1px solid #e2e8ef;
  border-radius: 8px;
  padding: 15px;
  color: #243447;
  font-size: 14px;
  line-height: 1.6;
  overflow-wrap: anywhere;
}

/* Pie */
.detalle-mov-footer {
  padding: 16px 28px;
  border-top: 1px solid #e2e8ef;
  display: flex;
  justify-content: flex-end;
}

.detalle-mov-btn {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  background: #243447;
  color: white;
  font-weight: 600;
  cursor: pointer;
}

.detalle-mov-btn:hover {
  background: #344b63;
}

/* Adaptación */
@media (max-width: 600px) {
  .detalle-mov-overlay {
    padding: 10px;
  }

  .detalle-mov-modal {
    max-height: 96vh;
  }

  .detalle-mov-header {
    padding: 18px;
  }

  .detalle-mov-contenido {
    padding: 18px;
  }

  .detalle-mov-grid {
    grid-template-columns: 1fr;
  }

  .detalle-mov-footer {
    padding: 14px 18px;
  }
}
</style>

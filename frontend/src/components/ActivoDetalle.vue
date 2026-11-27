<script setup lang="ts">
import type { Activo } from '../api/activos'

defineProps<{
  activo: Activo
}>()

const emit = defineEmits<{
  cerrar: []
}>()

// Formatea valores monetarios en Bolivianos.
const formatearValor = (valor: number | string | null | undefined) => {
  if (valor === null || valor === undefined || valor === '') {
    return 'No registrado'
  }

  return `Bs ${Number(valor).toLocaleString('es-BO', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`
}

// Formatea las fechas para mostrarlas en pantalla.
const formatearFecha = (fecha: string | null | undefined) => {
  if (!fecha) return 'No registrada'

  // Evita posibles diferencias de día por zona horaria.
  const fechaCorta = String(fecha).substring(0, 10)
  const partes = fechaCorta.split('-')

  if (partes.length !== 3) return fechaCorta

  return `${partes[2]}/${partes[1]}/${partes[0]}`
}
</script>

<template>
  <!-- Fondo oscuro del modal -->
  <div class="detalle-overlay" @click.self="emit('cerrar')">
    <!-- Ventana de detalle -->
    <div class="detalle-modal">
      <!-- Encabezado -->
      <header class="detalle-header">
        <div>
          <h2>Detalle del activo</h2>
          <p>Información completa del bien registrado</p>
        </div>

        <button class="btn-cerrar" @click="emit('cerrar')" title="Cerrar ventana">&times;</button>
      </header>

      <!-- Contenido -->
      <div class="detalle-contenido">
        <!-- Identificación -->
        <section class="detalle-seccion">
          <h3>Identificación del activo</h3>

          <div class="detalle-grid">
            <div class="detalle-item">
              <label>Código</label>
              <span class="codigo-activo">{{ activo.codigo }}</span>
            </div>

            <div class="detalle-item">
              <label>Nombre</label>
              <span>{{ activo.nombre }}</span>
            </div>

            <div class="detalle-item">
              <label>Estado</label>
              <span class="estado-activo">{{ activo.estado }}</span>
            </div>

            <div class="detalle-item">
              <label>Categoría</label>
              <span>{{ activo.categoria?.nombre || 'No registrada' }}</span>
            </div>
          </div>

          <div class="detalle-item detalle-ancho">
            <label>Descripción</label>
            <span>
              {{ activo.descripcion || 'Sin descripción registrada' }}
            </span>
          </div>
        </section>

        <!-- Características -->
        <section class="detalle-seccion">
          <h3>Características</h3>

          <div class="detalle-grid">
            <div class="detalle-item">
              <label>Marca</label>
              <span>{{ activo.marca || 'No registrada' }}</span>
            </div>

            <div class="detalle-item">
              <label>Modelo</label>
              <span>{{ activo.modelo || 'No registrado' }}</span>
            </div>

            <div class="detalle-item">
              <label>Número de serie</label>
              <span>{{ activo.numero_serie || 'No registrado' }}</span>
            </div>
          </div>
        </section>

        <!-- Ubicación y asignación -->
        <section class="detalle-seccion">
          <h3>Ubicación y asignación</h3>

          <div class="detalle-grid">
            <div class="detalle-item">
              <label>Ubicación actual</label>
              <span>
                {{ activo.ubicacion?.nombre || 'No registrada' }}
              </span>
            </div>

            <div class="detalle-item">
              <label>Responsable</label>
              <span>
                {{
                  activo.responsable
                    ? activo.responsable.nombres + ' ' + activo.responsable.apellidos
                    : 'Sin responsable asignado'
                }}
              </span>
            </div>
          </div>
        </section>

        <!-- Adquisición -->
        <section class="detalle-seccion">
          <h3>Datos de adquisición</h3>

          <div class="detalle-grid">
            <div class="detalle-item">
              <label>Fecha de adquisición</label>
              <span>
                {{ formatearFecha(activo.fecha_adquisicion) }}
              </span>
            </div>

            <div class="detalle-item">
              <label>Valor de adquisición</label>
              <span class="valor-activo">
                {{ formatearValor(activo.valor) }}
              </span>
            </div>
          </div>
        </section>
      </div>

      <!-- Pie -->
      <footer class="detalle-footer">
        <button class="btn-volver" @click="emit('cerrar')">Cerrar</button>
      </footer>
    </div>
  </div>
</template>

<style scoped>
/* Fondo oscuro que cubre la pantalla */
.detalle-overlay {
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

/* Ventana principal */
.detalle-modal {
  width: 100%;
  max-width: 850px;
  max-height: 92vh;
  background: #ffffff;
  border-radius: 14px;
  display: flex;
  flex-direction: column;
  overflow: hidden;
  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.2);
}

/* Encabezado */
.detalle-header {
  padding: 24px 28px;
  background: #243447;
  color: white;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
}

.detalle-header h2 {
  margin: 0;
  font-size: 21px;
}

.detalle-header p {
  margin: 6px 0 0;
  font-size: 13px;
  color: #dce3eb;
}

.btn-cerrar {
  width: 38px;
  height: 38px;
  border: none;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.12);
  color: white;
  font-size: 26px;
  cursor: pointer;
  transition: 0.2s;
}

.btn-cerrar:hover {
  background: rgba(255, 255, 255, 0.22);
}

/* Contenido desplazable */
.detalle-contenido {
  padding: 24px 28px;
  overflow-y: auto;
}

/* Secciones */
.detalle-seccion {
  margin-bottom: 25px;
}

.detalle-seccion:last-child {
  margin-bottom: 0;
}

.detalle-seccion h3 {
  font-size: 15px;
  color: #243447;
  margin: 0 0 16px;
  padding-bottom: 10px;
  border-bottom: 1px solid #e2e8ef;
}

/* Distribución de los campos */
.detalle-grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 18px 24px;
}

.detalle-item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  min-width: 0;
}

.detalle-item label {
  font-size: 12px;
  color: #718096;
  font-weight: 600;
}

.detalle-item span {
  font-size: 14px;
  color: #243447;
  overflow-wrap: anywhere;
}

.detalle-ancho {
  margin-top: 18px;
}

.codigo-activo {
  font-weight: 700;
  color: #243447 !important;
}

.estado-activo {
  display: inline-flex;
  align-self: flex-start;
  background: #e8edf3;
  padding: 5px 10px;
  border-radius: 6px;
  font-weight: 600;
}

.valor-activo {
  font-weight: 700;
  color: #243447 !important;
}

/* Pie de la ventana */
.detalle-footer {
  padding: 16px 28px;
  border-top: 1px solid #e2e8ef;
  display: flex;
  justify-content: flex-end;
}

.btn-volver {
  padding: 10px 20px;
  border: none;
  border-radius: 8px;
  background: #243447;
  color: white;
  font-weight: 600;
  cursor: pointer;
  transition: 0.2s;
}

.btn-volver:hover {
  background: #344b63;
}

/* Adaptación a dispositivos pequeños */
@media (max-width: 600px) {
  .detalle-overlay {
    padding: 10px;
  }

  .detalle-modal {
    max-height: 96vh;
  }

  .detalle-header {
    padding: 18px;
  }

  .detalle-contenido {
    padding: 18px;
  }

  .detalle-grid {
    grid-template-columns: 1fr;
    gap: 15px;
  }

  .detalle-footer {
    padding: 14px 18px;
  }
}
</style>

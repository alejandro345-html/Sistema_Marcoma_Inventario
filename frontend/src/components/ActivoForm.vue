<script setup lang="ts">
import { ref, onMounted } from 'vue'
import { obtenerCategorias } from '../api/categorias'
import { obtenerUbicaciones } from '../api/ubicaciones'
import { obtenerResponsables } from '../api/responsables'

import { registrarActivo, actualizarActivo } from '../api/activos'

import type { Activo } from '../api/activos'

import type { Categoria } from '../api/categorias'
import type { Ubicacion } from '../api/ubicaciones'
import type { Responsable } from '../api/responsables'

import type { EstadoActivo } from '../api/activos'

// Eventos que comunica el formulario al componente padre.
const emit = defineEmits<{
  cerrar: []
  registrado: []
}>()

// Permite reutilizar el formulario para registrar y editar.
const props = defineProps<{
  activo?: Activo | null
}>()

// Listas cargadas desde el backend.
const categorias = ref<Categoria[]>([])
const ubicaciones = ref<Ubicacion[]>([])
const responsables = ref<Responsable[]>([])

// Estado de carga de las listas.
const cargandoListas = ref(false)
const errorListas = ref<string | null>(null)

// Estado de envío del formulario.
const guardando = ref(false)
const errorFormulario = ref<string | null>(null)

// Datos del formulario.
const formulario = ref({
  codigo: '',
  nombre: '',
  descripcion: '',
  marca: '',
  modelo: '',
  numero_serie: '',
  fecha_adquisicion: '',
  valor: '',
  estado: 'Bueno' as EstadoActivo,
  id_categoria: '',
  id_ubicacion: '',
  id_responsable: '',
})

// Carga las listas requeridas para el formulario.
const cargarListas = async () => {
  cargandoListas.value = true
  errorListas.value = null

  try {
    const [datosCategorias, datosUbicaciones, datosResponsables] = await Promise.all([
      obtenerCategorias(),
      obtenerUbicaciones(),
      obtenerResponsables(),
    ])
    // Si se recibió un activo, se cargan sus datos.
    cargarDatosActivo()

    categorias.value = datosCategorias
    ubicaciones.value = datosUbicaciones
    responsables.value = datosResponsables
  } catch (error) {
    console.error('Error al cargar datos del formulario:', error)
    errorListas.value = 'No se pudieron cargar las categorías, ubicaciones o responsables.'
  } finally {
    cargandoListas.value = false
  }
}

// Registra el activo.
const guardarActivo = async () => {
  errorFormulario.value = null

  // Validación básica del formulario.
  if (
    !formulario.value.codigo.trim() ||
    !formulario.value.nombre.trim() ||
    !formulario.value.id_categoria ||
    !formulario.value.id_ubicacion
  ) {
    errorFormulario.value = 'Completa el código, nombre, categoría y ubicación.'
    return
  }

  guardando.value = true

  try {
    // Construye el objeto que se enviará al backend.
    const datos = {
      codigo: formulario.value.codigo.trim(),
      nombre: formulario.value.nombre.trim(),
      descripcion: formulario.value.descripcion.trim() || undefined,
      marca: formulario.value.marca.trim() || undefined,
      modelo: formulario.value.modelo.trim() || undefined,
      numero_serie: formulario.value.numero_serie.trim() || undefined,
      fecha_adquisicion: formulario.value.fecha_adquisicion || undefined,
      valor: formulario.value.valor !== '' ? Number(formulario.value.valor) : undefined,
      estado: formulario.value.estado,
      id_categoria: Number(formulario.value.id_categoria),
      id_ubicacion: Number(formulario.value.id_ubicacion),
      id_responsable: formulario.value.id_responsable
        ? Number(formulario.value.id_responsable)
        : undefined,
    }

    // Si existe un activo seleccionado, se actualiza.
    // De lo contrario, se registra uno nuevo.
    if (props.activo) {
      await actualizarActivo(props.activo.id, datos)
    } else {
      await registrarActivo(datos)
    }

    emit('registrado')
    emit('cerrar')
  } catch (error: any) {
    console.error('Error al registrar activo:', error)

    const respuesta = error?.response?.data

    if (Array.isArray(respuesta?.message)) {
      errorFormulario.value = respuesta.message.join(', ')
    } else if (typeof respuesta?.message === 'string') {
      errorFormulario.value = respuesta.message
    } else {
      errorFormulario.value = 'No se pudo registrar el activo.'
    }
  } finally {
    guardando.value = false
  }
}

// Carga los datos del activo seleccionado para editar.
const cargarDatosActivo = () => {
  if (!props.activo) return

  formulario.value = {
    codigo: props.activo.codigo,
    nombre: props.activo.nombre,
    descripcion: props.activo.descripcion ?? '',
    marca: props.activo.marca ?? '',
    modelo: props.activo.modelo ?? '',
    numero_serie: props.activo.numero_serie ?? '',
    fecha_adquisicion: props.activo.fecha_adquisicion
      ? String(props.activo.fecha_adquisicion).substring(0, 10)
      : '',
    valor: props.activo.valor !== null ? String(props.activo.valor) : '',
    estado: props.activo.estado,
    id_categoria: String(props.activo.categoria.id),
    id_ubicacion: String(props.activo.ubicacion.id),
    id_responsable: props.activo.responsable ? String(props.activo.responsable.id) : '',
  }
}

// Carga inicial de listas.
onMounted(() => {
  cargarListas()
})
</script>

<template>
  <div class="modal-overlay" @click.self="emit('cerrar')">
    <section class="modal">
      <!-- Encabezado -->
      <header class="modal-header">
        <div>
          <h2>{{ props.activo ? 'Editar activo' : 'Registrar activo' }}</h2>

          <p>
            {{
              props.activo
                ? 'Modifica la información del bien institucional.'
                : 'Introduce la información del bien institucional.'
            }}
          </p>
        </div>

        <button class="btn-cerrar" @click="emit('cerrar')" aria-label="Cerrar formulario">×</button>
      </header>

      <!-- Cargando listas -->
      <div v-if="cargandoListas" class="estado-carga">
        <div class="loader"></div>
        <p>Cargando datos del formulario...</p>
      </div>

      <!-- Error de listas -->
      <div v-else-if="errorListas" class="error-listas">
        <p>{{ errorListas }}</p>

        <button class="btn-reintentar" @click="cargarListas">Reintentar</button>
      </div>

      <!-- Formulario -->
      <form v-else @submit.prevent="guardarActivo">
        <div class="form-contenido">
          <!-- Información general -->
          <div class="seccion-formulario">
            <h3>Información general</h3>

            <div class="form-grid">
              <div class="campo">
                <label for="codigo">Código *</label>

                <input
                  id="codigo"
                  v-model="formulario.codigo"
                  type="text"
                  maxlength="30"
                  placeholder="Ej. AF-006"
                  required
                />
              </div>

              <div class="campo">
                <label for="nombre">Nombre del activo *</label>

                <input
                  id="nombre"
                  v-model="formulario.nombre"
                  type="text"
                  maxlength="150"
                  placeholder="Nombre del bien"
                  required
                />
              </div>

              <div class="campo campo-completo">
                <label for="descripcion">Descripción</label>

                <textarea
                  id="descripcion"
                  v-model="formulario.descripcion"
                  rows="3"
                  placeholder="Características u observaciones del activo..."
                ></textarea>
              </div>

              <div class="campo">
                <label for="marca">Marca</label>

                <input
                  id="marca"
                  v-model="formulario.marca"
                  type="text"
                  maxlength="100"
                  placeholder="Marca"
                />
              </div>

              <div class="campo">
                <label for="modelo">Modelo</label>

                <input
                  id="modelo"
                  v-model="formulario.modelo"
                  type="text"
                  maxlength="100"
                  placeholder="Modelo"
                />
              </div>

              <div class="campo campo-completo">
                <label for="serie">Número de serie</label>

                <input
                  id="serie"
                  v-model="formulario.numero_serie"
                  type="text"
                  maxlength="100"
                  placeholder="Número de serie"
                />
              </div>
            </div>
          </div>

          <!-- Clasificación y ubicación -->
          <div class="seccion-formulario">
            <h3>Clasificación y asignación</h3>

            <div class="form-grid">
              <div class="campo">
                <label for="categoria">Categoría *</label>

                <select id="categoria" v-model="formulario.id_categoria" required>
                  <option value="" disabled>Selecciona una categoría</option>

                  <option
                    v-for="categoria in categorias"
                    :key="categoria.id"
                    :value="String(categoria.id)"
                  >
                    {{ categoria.nombre }}
                  </option>
                </select>
              </div>

              <div class="campo">
                <label for="ubicacion">Ubicación *</label>

                <select id="ubicacion" v-model="formulario.id_ubicacion" required>
                  <option value="" disabled>Selecciona una ubicación</option>

                  <option
                    v-for="ubicacion in ubicaciones"
                    :key="ubicacion.id"
                    :value="String(ubicacion.id)"
                  >
                    {{ ubicacion.nombre }}
                  </option>
                </select>
              </div>

              <div class="campo campo-completo">
                <label for="responsable">Responsable</label>

                <select id="responsable" v-model="formulario.id_responsable">
                  <option value="">Sin responsable asignado</option>

                  <option
                    v-for="responsable in responsables"
                    :key="responsable.id"
                    :value="String(responsable.id)"
                  >
                    {{ responsable.nombres }}
                    {{ responsable.apellidos }}
                    — {{ responsable.cargo }}
                  </option>
                </select>
              </div>
            </div>
          </div>

          <!-- Estado y adquisición -->
          <div class="seccion-formulario">
            <h3>Estado y adquisición</h3>

            <div class="form-grid">
              <div class="campo">
                <label for="estado">Estado de conservación *</label>

                <select id="estado" v-model="formulario.estado" required>
                  <option value="Bueno">Bueno</option>
                  <option value="Regular">Regular</option>
                  <option value="Malo">Malo</option>
                  <option value="En reparación">En reparación</option>
                  <option value="Dado de baja">Dado de baja</option>
                </select>
              </div>

              <div class="campo">
                <label for="fecha">Fecha de adquisición</label>

                <input id="fecha" v-model="formulario.fecha_adquisicion" type="date" />
              </div>

              <div class="campo campo-completo">
                <label for="valor">Valor del activo (Bs)</label>

                <input
                  id="valor"
                  v-model="formulario.valor"
                  type="number"
                  min="0"
                  step="0.01"
                  placeholder="0.00"
                />
              </div>
            </div>
          </div>
        </div>

        <!-- Mensaje de error -->
        <div v-if="errorFormulario" class="error-formulario">
          {{ errorFormulario }}
        </div>

        <!-- Botones -->
        <footer class="modal-footer">
          <button
            type="button"
            class="btn-secundario"
            @click="emit('cerrar')"
            :disabled="guardando"
          >
            Cancelar
          </button>

          <button type="submit" class="btn-guardar" :disabled="guardando">
            {{
              guardando
                ? props.activo
                  ? 'Actualizando...'
                  : 'Registrando...'
                : props.activo
                  ? 'Guardar cambios'
                  : 'Registrar activo'
            }}
          </button>
        </footer>
      </form>
    </section>
  </div>
</template>

<style scoped>
/* Fondo y centrado del modal */
.modal-overlay {
  position: fixed !important;
  top: 0 !important;
  left: 0 !important;
  width: 100vw !important;
  height: 100vh !important;

  display: block !important;

  background: rgba(19, 31, 45, 0.55);
  z-index: 9999;

  overflow: auto;
  padding: 0;
  box-sizing: border-box;
}
/* Ventana modal */
.modal {
  position: fixed !important;

  top: 50% !important;
  left: 50% !important;
  transform: translate(-50%, -50%) !important;

  width: calc(100% - 40px);
  max-width: 850px;
  max-height: 92vh;

  background: white;
  border-radius: 14px;
  overflow: hidden;

  display: flex;
  flex-direction: column;

  box-shadow: 0 20px 60px rgba(0, 0, 0, 0.18);
  margin: 0 !important;
}
/* El formulario ocupa el espacio disponible del modal */
.modal > form {
  display: flex;
  flex-direction: column;
  min-height: 0;
  flex: 1;
}

/* Área desplazable */
.form-contenido {
  padding: 24px;
  overflow-y: auto;
  min-height: 0;
  flex: 1;

  scrollbar-width: thin;
  scrollbar-color: #cbd5e1 transparent;
}

/* Barra de desplazamiento en Chromium */
.form-contenido::-webkit-scrollbar {
  width: 6px;
}

.form-contenido::-webkit-scrollbar-track {
  background: transparent;
}

.form-contenido::-webkit-scrollbar-thumb {
  background: #cbd5e1;
  border-radius: 10px;
}

.form-contenido::-webkit-scrollbar-thumb:hover {
  background: #94a3b8;
}

/* Encabezado */
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
  border-bottom: 1px solid #edf1f5;
}

.modal-header h2 {
  margin: 0 0 6px;
  font-size: 22px;
  color: #243447;
}

.modal-header p {
  margin: 0;
  font-size: 13px;
  color: #718096;
}

.btn-cerrar {
  width: 36px;
  height: 36px;
  border: none;
  background: #f1f4f7;
  border-radius: 8px;
  color: #243447;
  font-size: 24px;
  cursor: pointer;
}

.seccion-formulario {
  margin-bottom: 25px;
}

.seccion-formulario:last-child {
  margin-bottom: 0;
}

.seccion-formulario h3 {
  font-size: 14px;
  color: #243447;
  margin: 0 0 16px;
  padding-bottom: 10px;
  border-bottom: 1px solid #edf1f5;
}

.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}

.campo {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.campo-completo {
  grid-column: 1 / -1;
}

.campo label {
  font-size: 12px;
  font-weight: 600;
  color: #536477;
}

.campo input,
.campo select,
.campo textarea {
  width: 100%;
  box-sizing: border-box;
  padding: 11px 12px;
  border: 1px solid #dce3eb;
  border-radius: 8px;
  outline: none;
  background: white;
  color: #243447;
  font-family: inherit;
  font-size: 13px;
  transition: 0.2s;
}

.campo textarea {
  resize: vertical;
}

.campo input:focus,
.campo select:focus,
.campo textarea:focus {
  border-color: #e0a458;
  box-shadow: 0 0 0 3px rgba(224, 164, 88, 0.12);
}

/* Botones inferiores */
.modal-footer {
  padding: 18px 24px;
  border-top: 1px solid #edf1f5;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  background: white;
  flex-shrink: 0;
}

.btn-secundario,
.btn-guardar {
  padding: 11px 18px;
  border-radius: 8px;
  cursor: pointer;
  font-size: 13px;
  font-weight: 600;
}

.btn-secundario {
  background: white;
  color: #536477;
  border: 1px solid #dce3eb;
}

.btn-guardar {
  background: #e0a458;
  color: #243447;
  border: none;
}

.btn-guardar:hover {
  background: #d49645;
}

.btn-guardar:disabled,
.btn-secundario:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* Carga */
.estado-carga {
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

/* Errores */
.error-listas,
.error-formulario {
  margin: 20px 24px;
  padding: 14px;
  border-radius: 8px;
  background: #fce9e9;
  color: #c44d4d;
  font-size: 13px;
}

.error-listas {
  text-align: center;
}

.error-formulario {
  margin: 0 24px 20px;
}

.btn-reintentar {
  background: #243447;
  color: white;
  border: none;
  border-radius: 8px;
  padding: 10px 16px;
  cursor: pointer;
}

/* Responsive */
@media (max-width: 650px) {
  .modal-overlay {
    padding: 10px;
  }

  .modal {
    width: calc(100% - 20px);
    max-height: 96vh;
  }

  .modal-header {
    padding: 18px;
  }

  .form-contenido {
    padding: 18px;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .campo-completo {
    grid-column: auto;
  }

  .modal-footer {
    padding: 16px;
  }
}
</style>

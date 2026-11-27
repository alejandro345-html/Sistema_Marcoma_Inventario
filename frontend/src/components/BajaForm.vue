<template>
  <Teleport to="body">
    <div class="baja-modal-overlay" @click.self="cerrar">
      <div class="baja-modal-window">
        <!-- Encabezado -->
        <div class="modal-header">
          <div>
            <h2>Registrar baja de activo</h2>
            <p>Complete los datos para registrar la baja.</p>
          </div>

          <button class="btn-cerrar" @click="cerrar" type="button">&times;</button>
        </div>

        <!-- Información del activo seleccionado -->
        <div class="activo-seleccionado">
          <div class="icono-activo">
            <span>!</span>
          </div>

          <div class="info-activo">
            <span class="etiqueta">Activo seleccionado</span>
            <h3>{{ activo.nombre }}</h3>
            <p>Código: {{ activo.codigo }}</p>
          </div>
        </div>

        <!-- Formulario -->
        <form @submit.prevent="registrarBaja">
          <div class="form-grid">
            <!-- Motivo -->
            <div class="campo">
              <label for="motivo">Motivo de la baja *</label>

              <select id="motivo" v-model="form.motivo" required>
                <option value="" disabled>Seleccione el motivo</option>
                <option value="Deterioro">Deterioro</option>
                <option value="Obsolescencia">Obsolescencia</option>
                <option value="Pérdida">Pérdida</option>
                <option value="Robo">Robo</option>
                <option value="Donación">Donación</option>
                <option value="Otro">Otro</option>
              </select>
            </div>

            <!-- Fecha -->
            <div class="campo">
              <label for="fechaBaja">Fecha de baja *</label>

              <input id="fechaBaja" type="date" v-model="form.fecha_baja" required />
            </div>

            <!-- Usuario -->
            <div class="campo campo-completo">
              <label for="usuario">Usuario que registra *</label>

              <select id="usuario" v-model.number="form.id_usuario" required>
                <option :value="0" disabled>Seleccione un usuario</option>

                <option v-for="usuario in usuarios" :key="usuario.id" :value="usuario.id">
                  {{ usuario.usuario }} - {{ usuario.rol }}
                </option>
              </select>

              <span v-if="cargandoUsuarios" class="texto-ayuda"> Cargando usuarios... </span>

              <span v-if="errorUsuarios" class="texto-error">
                {{ errorUsuarios }}
              </span>
            </div>

            <!-- Observaciones -->
            <div class="campo campo-completo">
              <label for="observaciones">Observaciones</label>

              <textarea
                id="observaciones"
                v-model="form.observaciones"
                rows="4"
                placeholder="Ingrese detalles adicionales sobre la baja..."
              ></textarea>
            </div>
          </div>

          <!-- Advertencia -->
          <div class="advertencia">
            <strong>Importante:</strong>
            Al registrar la baja, el activo cambiará a estado
            <strong>Dado de baja</strong> y dejará de estar disponible para los movimientos
            habituales.
          </div>

          <!-- Error de registro -->
          <div v-if="errorRegistro" class="mensaje-error">
            {{ errorRegistro }}
          </div>

          <!-- Botones -->
          <div class="modal-footer">
            <button type="button" class="btn-cancelar" @click="cerrar" :disabled="guardando">
              Cancelar
            </button>

            <button
              type="submit"
              class="btn-registrar"
              :disabled="guardando || cargandoUsuarios || usuarios.length === 0"
            >
              {{ guardando ? 'Registrando...' : 'Confirmar baja' }}
            </button>
          </div>
        </form>
      </div>
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue'
import api from '../api/axios'

// Datos del activo que se dará de baja.
interface Activo {
  id: number
  nombre: string
  codigo: string
}

// Datos del usuario.
interface Usuario {
  id: number
  usuario: string
  email: string
  rol: string
  estado: boolean
}

const props = defineProps<{
  activo: Activo
}>()

const emit = defineEmits<{
  cerrar: []
  registrado: []
}>()

// Estado del formulario.
const form = ref({
  motivo: '',
  fecha_baja: obtenerFechaLocal(),
  observaciones: '',
  id_usuario: 0,
})

// Lista de usuarios.
const usuarios = ref<Usuario[]>([])

const cargandoUsuarios = ref(false)
const guardando = ref(false)
const errorUsuarios = ref('')
const errorRegistro = ref('')

// Obtiene la fecha actual en formato YYYY-MM-DD
// evitando posibles desfases de zona horaria.
function obtenerFechaLocal(): string {
  const fecha = new Date()

  const anio = fecha.getFullYear()
  const mes = String(fecha.getMonth() + 1).padStart(2, '0')
  const dia = String(fecha.getDate()).padStart(2, '0')

  return `${anio}-${mes}-${dia}`
}

// Carga los usuarios desde el backend.
async function cargarUsuarios() {
  cargandoUsuarios.value = true
  errorUsuarios.value = ''

  try {
    const respuesta = await api.get('/usuarios')

    console.log('Respuesta completa de usuarios:', respuesta.data)

    // Permite trabajar con respuestas en formato array
    // o con respuestas que contienen la propiedad data.
    const datos = Array.isArray(respuesta.data) ? respuesta.data : respuesta.data?.data

    if (!Array.isArray(datos)) {
      throw new Error('La respuesta de usuarios no tiene el formato esperado.')
    }

    usuarios.value = datos.filter(
      (usuario: any) =>
        usuario.estado === undefined ||
        usuario.estado === true ||
        usuario.estado === 1 ||
        usuario.estado === 'Activo',
    )
  } catch (error: any) {
    console.error('Error al cargar usuarios:', error)

    errorUsuarios.value =
      error?.response?.data?.message || error?.message || 'No se pudieron cargar los usuarios.'
  } finally {
    cargandoUsuarios.value = false
  }
}

// Cierra el formulario.
function cerrar() {
  if (guardando.value) return
  emit('cerrar')
}

// Registra la baja en el backend.
async function registrarBaja() {
  errorRegistro.value = ''

  if (!form.value.motivo) {
    errorRegistro.value = 'Debe seleccionar un motivo de baja.'
    return
  }

  if (!form.value.fecha_baja) {
    errorRegistro.value = 'Debe indicar la fecha de baja.'
    return
  }

  if (!form.value.id_usuario) {
    errorRegistro.value = 'Debe seleccionar el usuario responsable del registro.'
    return
  }

  guardando.value = true

  try {
    await api.post('/bajas', {
      id_activo: props.activo.id,
      motivo: form.value.motivo,
      observaciones: form.value.observaciones.trim() || undefined,
      fecha_baja: form.value.fecha_baja,
      id_usuario: form.value.id_usuario,
    })

    // Notifica a la vista padre que la baja se registró.
    emit('registrado')
  } catch (error: any) {
    console.error('Error al registrar la baja:', error)

    const mensaje = error?.response?.data?.message

    errorRegistro.value = Array.isArray(mensaje)
      ? mensaje.join(', ')
      : mensaje || 'No se pudo registrar la baja.'
  } finally {
    guardando.value = false
  }
}

// Carga los usuarios al abrir el formulario.
onMounted(() => {
  cargarUsuarios()
})
</script>

<style scoped>
/* Fondo del modal */
.baja-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(19, 31, 45, 0.58);

  display: flex;
  justify-content: center;
  align-items: center;

  padding: 20px;
  box-sizing: border-box;

  z-index: 99999;
  overflow-y: auto;
}

/* Ventana */
.baja-modal-window {
  width: 100%;
  max-width: 620px;

  background: #ffffff;
  border-radius: 14px;
  padding: 28px;

  box-sizing: border-box;

  box-shadow: 0 15px 45px rgba(0, 0, 0, 0.2);
  margin: auto;
  max-height: calc(100vh - 40px);
  overflow-y: auto;
}

/* Encabezado */
.modal-header {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;

  margin-bottom: 22px;
}

.modal-header h2 {
  color: #243447;
  font-size: 22px;
  margin: 0 0 6px;
}

.modal-header p {
  color: #778494;
  font-size: 13px;
  margin: 0;
}

.btn-cerrar {
  border: none;
  background: transparent;

  font-size: 28px;
  color: #8a94a2;

  cursor: pointer;
  line-height: 1;
}

.btn-cerrar:hover {
  color: #243447;
}

/* Activo seleccionado */
.activo-seleccionado {
  display: flex;
  align-items: center;
  gap: 14px;

  padding: 16px;
  margin-bottom: 24px;

  background: #f1f4f7;
  border: 1px solid #e1e6ec;
  border-radius: 10px;
}

.icono-activo {
  width: 45px;
  height: 45px;

  background: #fff1f0;
  color: #b42318;

  border-radius: 10px;

  display: flex;
  justify-content: center;
  align-items: center;

  font-size: 22px;
  font-weight: bold;
}

.info-activo .etiqueta {
  color: #778494;
  font-size: 11px;
}

.info-activo h3 {
  margin: 4px 0;
  color: #243447;
  font-size: 16px;
}

.info-activo p {
  margin: 0;
  font-size: 12px;
  color: #64748b;
}

/* Grid */
.form-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 18px;
}

.campo {
  display: flex;
  flex-direction: column;
  gap: 7px;
}

.campo-completo {
  grid-column: 1 / -1;
}

.campo label {
  font-size: 13px;
  font-weight: 600;
  color: #243447;
}

.campo input,
.campo select,
.campo textarea {
  width: 100%;
  box-sizing: border-box;

  padding: 11px 12px;

  border: 1px solid #d6dde5;
  border-radius: 8px;

  font-size: 13px;
  font-family: inherit;

  outline: none;
  background: #ffffff;
  color: #243447;

  transition:
    border-color 0.2s,
    box-shadow 0.2s;
}

.campo input:focus,
.campo select:focus,
.campo textarea:focus {
  border-color: #243447;
  box-shadow: 0 0 0 3px rgba(36, 52, 71, 0.1);
}

.campo textarea {
  resize: vertical;
  min-height: 90px;
}

.campo input::placeholder,
.campo textarea::placeholder {
  color: #a0aab6;
}

.texto-ayuda {
  font-size: 12px;
  color: #64748b;
}

.texto-error {
  font-size: 12px;
  color: #b42318;
}

/* Advertencia */
.advertencia {
  margin-top: 22px;
  padding: 14px;

  background: #fff8ed;
  border: 1px solid #f1d5ad;
  border-radius: 8px;

  color: #875b20;
  font-size: 12px;
  line-height: 1.6;
}

/* Error */
.mensaje-error {
  margin-top: 16px;
  padding: 12px;

  background: #fff1f0;
  color: #b42318;

  border: 1px solid #f2c5c2;
  border-radius: 8px;

  font-size: 13px;
}

/* Botones */
.modal-footer {
  display: flex;
  justify-content: flex-end;
  gap: 10px;

  margin-top: 26px;
}

.btn-cancelar,
.btn-registrar {
  padding: 11px 18px;
  border-radius: 8px;

  font-size: 13px;
  font-weight: 600;

  cursor: pointer;
  transition: 0.2s;
}

.btn-cancelar {
  background: #ffffff;
  color: #243447;

  border: 1px solid #d6dde5;
}

.btn-cancelar:hover {
  background: #f1f4f7;
}

.btn-registrar {
  background: #243447;
  color: #ffffff;

  border: 1px solid #243447;
}

.btn-registrar:hover {
  background: #31465e;
}

.btn-cancelar:disabled,
.btn-registrar:disabled {
  opacity: 0.55;
  cursor: not-allowed;
}

/* Adaptación a pantallas pequeñas */
@media (max-width: 600px) {
  .baja-modal-window {
    padding: 20px;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .campo-completo {
    grid-column: auto;
  }

  .modal-footer {
    flex-direction: column-reverse;
  }

  .modal-footer button {
    width: 100%;
  }
}
</style>

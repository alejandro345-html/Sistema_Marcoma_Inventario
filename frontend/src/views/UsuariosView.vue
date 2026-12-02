<script setup lang="ts">
import { computed, onMounted, ref } from 'vue'

import UsuarioForm from '@/components/UsuarioForm.vue'

import {
  obtenerUsuarios,
  registrarUsuario,
  actualizarUsuario,
  desactivarUsuario,
} from '@/api/usuarios'

import type { Usuario, CrearUsuarioDto, ActualizarUsuarioDto } from '@/api/usuarios'

// Datos emitidos por UsuarioForm
interface DatosFormulario {
  usuario: string
  email: string
  clave?: string
  rol: Usuario['rol']
}

// Estados principales
const usuarios = ref<Usuario[]>([])
const cargando = ref(false)
const guardando = ref(false)

const error = ref('')
const busqueda = ref('')

// Estado del formulario
const mostrarFormulario = ref(false)
const usuarioSeleccionado = ref<Usuario | null>(null)

// Estadísticas
const totalUsuarios = computed(() => usuarios.value.length)

const usuariosActivos = computed(() => usuarios.value.filter((usuario) => usuario.estado).length)

const usuariosInactivos = computed(() => usuarios.value.filter((usuario) => !usuario.estado).length)

// Filtrar usuarios
const usuariosFiltrados = computed(() => {
  const termino = busqueda.value.trim().toLowerCase()

  if (!termino) return usuarios.value

  return usuarios.value.filter((usuario) => {
    return (
      usuario.usuario.toLowerCase().includes(termino) ||
      usuario.email.toLowerCase().includes(termino) ||
      usuario.rol.toLowerCase().includes(termino) ||
      String(usuario.id).includes(termino)
    )
  })
})

// Obtener usuarios del backend
const cargarUsuarios = async () => {
  cargando.value = true
  error.value = ''

  try {
    usuarios.value = await obtenerUsuarios()
  } catch (err: any) {
    console.error('Error al obtener usuarios:', err)

    error.value = err.response?.data?.message || 'No fue posible cargar los usuarios.'
  } finally {
    cargando.value = false
  }
}

// Abrir formulario para registrar
const abrirNuevo = () => {
  usuarioSeleccionado.value = null
  mostrarFormulario.value = true
}

// Abrir formulario para editar
const abrirEditar = (usuario: Usuario) => {
  usuarioSeleccionado.value = { ...usuario }
  mostrarFormulario.value = true
}

// Cerrar formulario
const cerrarFormulario = (forzar = false) => {
  if (guardando.value && !forzar) return

  mostrarFormulario.value = false
  usuarioSeleccionado.value = null
}

// Obtener mensaje de error del backend
const obtenerMensajeError = (err: any): string => {
  const mensaje = err.response?.data?.message

  if (Array.isArray(mensaje)) {
    return mensaje.join(', ')
  }

  if (typeof mensaje === 'string') {
    return mensaje
  }

  return 'Ocurrió un error al procesar la solicitud.'
}

// Registrar o actualizar

const guardarUsuario = async (datos: DatosFormulario) => {
  guardando.value = true
  error.value = ''

  try {
    if (usuarioSeleccionado.value) {
      // Actualizar usuario existente
      const datosActualizar: ActualizarUsuarioDto = {
        usuario: datos.usuario,
        email: datos.email,
        rol: datos.rol,
      }

      // Enviar contraseña solamente si se escribió
      if (datos.clave) {
        datosActualizar.clave = datos.clave
      }

      await actualizarUsuario(usuarioSeleccionado.value.id, datosActualizar)
    } else {
      // Registrar usuario nuevo
      if (!datos.clave) {
        error.value = 'La contraseña es obligatoria para registrar un usuario.'
        return
      }

      const datosCrear: CrearUsuarioDto = {
        usuario: datos.usuario,
        email: datos.email,
        clave: datos.clave,
        rol: datos.rol,
      }

      await registrarUsuario(datosCrear)
    }

    // Cerrar formulario después de guardar correctamente
    cerrarFormulario(true)

    // Actualizar la lista de usuarios
    await cargarUsuarios()
  } catch (err: any) {
    console.error('Error al guardar usuario:', err)
    error.value = obtenerMensajeError(err)
  } finally {
    guardando.value = false
  }
}

// Desactivar usuario
const desactivar = async (usuario: Usuario) => {
  if (!usuario.estado) return

  const confirmar = window.confirm(`¿Estás seguro de desactivar al usuario "${usuario.usuario}"?`)

  if (!confirmar) return

  error.value = ''

  try {
    await desactivarUsuario(usuario.id)
    await cargarUsuarios()
  } catch (err: any) {
    console.error('Error al desactivar usuario:', err)
    error.value = obtenerMensajeError(err)
  }
}

// Formatear fecha de registro
const formatearFecha = (fecha: string) => {
  if (!fecha) return '—'

  const fechaLocal = new Date(fecha)

  if (Number.isNaN(fechaLocal.getTime())) return '—'

  return new Intl.DateTimeFormat('es-BO', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  }).format(fechaLocal)
}

// Cargar usuarios al ingresar a la vista
onMounted(() => {
  cargarUsuarios()
})
</script>

<template>
  <div class="usuarios-page">
    <!-- Encabezado -->
    <div class="encabezado">
      <div>
        <h1>Gestión de Usuarios</h1>
        <p>Administración de las cuentas de acceso al sistema.</p>
      </div>

      <button class="btn-nuevo" type="button" @click="abrirNuevo">
        <i class="bi bi-person-plus"></i>
        Nuevo usuario
      </button>
    </div>

    <!-- Mensaje de error -->
    <div v-if="error" class="mensaje-error">
      <i class="bi bi-exclamation-circle"></i>
      <span>{{ error }}</span>
    </div>

    <!-- Estadísticas -->
    <div class="estadisticas">
      <div class="card-estadistica">
        <div class="icono-estadistica total">
          <i class="bi bi-people"></i>
        </div>

        <div>
          <span>Total usuarios</span>
          <h3>{{ totalUsuarios }}</h3>
        </div>
      </div>

      <div class="card-estadistica">
        <div class="icono-estadistica activo">
          <i class="bi bi-person-check"></i>
        </div>

        <div>
          <span>Usuarios activos</span>
          <h3>{{ usuariosActivos }}</h3>
        </div>
      </div>

      <div class="card-estadistica">
        <div class="icono-estadistica inactivo">
          <i class="bi bi-person-x"></i>
        </div>

        <div>
          <span>Usuarios inactivos</span>
          <h3>{{ usuariosInactivos }}</h3>
        </div>
      </div>
    </div>

    <!-- Tabla -->
    <div class="contenedor-tabla">
      <div class="barra-tabla">
        <div class="titulo-tabla">
          <h3>Usuarios registrados</h3>
          <span>{{ usuariosFiltrados.length }} registros</span>
        </div>

        <div class="buscador">
          <i class="bi bi-search"></i>

          <input v-model="busqueda" type="text" placeholder="Buscar usuario, correo o rol..." />
        </div>
      </div>

      <div class="tabla-responsive">
        <table>
          <thead>
            <tr>
              <th>ID</th>
              <th>USUARIO</th>
              <th>CORREO ELECTRÓNICO</th>
              <th>ROL</th>
              <th>FECHA DE REGISTRO</th>
              <th>ESTADO</th>
              <th>ACCIONES</th>
            </tr>
          </thead>

          <tbody>
            <!-- Cargando -->
            <tr v-if="cargando">
              <td colspan="7" class="estado-tabla">
                <i class="bi bi-arrow-repeat"></i>
                Cargando usuarios...
              </td>
            </tr>

            <!-- Sin resultados -->
            <tr v-else-if="usuariosFiltrados.length === 0">
              <td colspan="7" class="estado-tabla">
                <i class="bi bi-inbox"></i>
                No se encontraron usuarios registrados.
              </td>
            </tr>

            <!-- Usuarios -->
            <tr v-for="usuario in usuariosFiltrados" :key="usuario.id">
              <td>{{ usuario.id }}</td>

              <td>
                <div class="usuario-info">
                  <div class="avatar-usuario">
                    <i class="bi bi-person"></i>
                  </div>

                  <strong>{{ usuario.usuario }}</strong>
                </div>
              </td>

              <td>{{ usuario.email }}</td>

              <td>
                <span
                  class="rol-etiqueta"
                  :class="{
                    administrador: usuario.rol === 'Administrador',
                    director: usuario.rol === 'Director',
                    encargado: usuario.rol === 'Encargado',
                  }"
                >
                  <i class="bi bi-shield-check"></i>
                  {{ usuario.rol }}
                </span>
              </td>

              <td>{{ formatearFecha(usuario.fecha_creacion) }}</td>

              <td>
                <span
                  class="estado-etiqueta"
                  :class="usuario.estado ? 'estado-activo' : 'estado-inactivo'"
                >
                  <i class="bi" :class="usuario.estado ? 'bi-circle-fill' : 'bi-circle'"></i>

                  {{ usuario.estado ? 'Activo' : 'Inactivo' }}
                </span>
              </td>

              <td>
                <div class="acciones">
                  <button
                    class="btn-accion"
                    type="button"
                    title="Editar usuario"
                    @click="abrirEditar(usuario)"
                  >
                    <i class="bi bi-pencil-square"></i>
                  </button>

                  <button
                    class="btn-accion desactivar"
                    type="button"
                    title="Desactivar usuario"
                    :disabled="!usuario.estado"
                    @click="desactivar(usuario)"
                  >
                    <i class="bi bi-person-x"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>

    <!-- Formulario de usuario -->
    <UsuarioForm
      :mostrar="mostrarFormulario"
      :usuario="usuarioSeleccionado"
      :guardando="guardando"
      @guardar="guardarUsuario"
      @cerrar="cerrarFormulario"
    />
  </div>
</template>

<style scoped>
/* Página */
.usuarios-page {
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
  grid-template-columns: repeat(3, minmax(180px, 1fr));
  gap: 18px;
  margin-bottom: 24px;
}

.card-estadistica {
  background: white;
  border: 1px solid #e2e8ef;
  border-radius: 12px;
  padding: 20px;
  display: flex;
  align-items: center;
  gap: 15px;
  box-shadow: 0 4px 12px rgba(36, 52, 71, 0.04);
}

.icono-estadistica {
  width: 48px;
  height: 48px;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 10px;
  font-size: 21px;
  flex-shrink: 0;
}

.icono-estadistica.total {
  background: #e8edf3;
  color: #243447;
}

.icono-estadistica.activo {
  background: #e2f2e8;
  color: #28734b;
}

.icono-estadistica.inactivo {
  background: #fff1dc;
  color: #9a6700;
}

.card-estadistica span {
  color: #718096;
  font-size: 13px;
}

.card-estadistica h3 {
  margin: 5px 0 0;
  font-size: 25px;
  font-weight: 700;
  color: #243447;
}

/* Panel de tabla */
.contenedor-tabla {
  background: white;
  border: 1px solid #e2e8ef;
  border-radius: 12px;
  padding: 24px;
  box-shadow: 0 4px 12px rgba(36, 52, 71, 0.04);
}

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

.titulo-tabla h3 {
  font-size: 18px;
  margin: 0;
  color: #243447;
  font-weight: 700;
}

.titulo-tabla span {
  color: #718096;
  font-size: 13px;
}

/* Buscador */
.buscador {
  display: flex;
  align-items: center;
  border: 1px solid #dce3eb;
  border-radius: 8px;
  background: white;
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
  padding: 0;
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

/* Información del usuario */
.usuario-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.usuario-info strong {
  color: #243447;
  font-size: 13px;
}

.avatar-usuario {
  width: 36px;
  height: 36px;
  display: flex;
  justify-content: center;
  align-items: center;
  border-radius: 8px;
  background: #e8edf3;
  color: #243447;
  flex-shrink: 0;
}

/* Roles */
.rol-etiqueta {
  display: inline-block;
  padding: 6px 10px;
  border-radius: 6px;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.rol-etiqueta i {
  margin-right: 4px;
}

.rol-etiqueta.administrador {
  background: #e8edf3;
  color: #344b63;
}

.rol-etiqueta.director {
  background: #f5edda;
  color: #80602d;
}

.rol-etiqueta.encargado {
  background: #e2f2e8;
  color: #28734b;
}

/* Estado */
.estado-etiqueta {
  display: inline-block;
  padding: 6px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: 600;
  white-space: nowrap;
}

.estado-etiqueta i {
  font-size: 7px;
  margin-right: 4px;
}

.estado-activo {
  background: #e2f2e8;
  color: #28734b;
}

.estado-inactivo {
  background: #fff1dc;
  color: #9a6700;
}

/* Acciones */
.acciones {
  display: flex;
  gap: 8px;
}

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

.btn-accion.desactivar {
  color: #a33a32;
  background: #f9eaea;
  border-color: #f4e0df;
}

.btn-accion.desactivar:hover:not(:disabled) {
  background: #fce7e5;
}

.btn-accion:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}

/* Cargando y sin resultados */
.estado-tabla {
  padding: 35px;
  text-align: center;
  color: #718096;
}

.estado-tabla i {
  font-size: 20px;
  margin-right: 8px;
}

/* Error */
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

/* Responsive */
@media (max-width: 1100px) {
  .estadisticas {
    grid-template-columns: repeat(2, minmax(180px, 1fr));
  }
}

@media (max-width: 768px) {
  .usuarios-page {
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
    box-sizing: border-box;
  }
}

@media (max-width: 600px) {
  .estadisticas {
    grid-template-columns: 1fr;
  }
}
</style>

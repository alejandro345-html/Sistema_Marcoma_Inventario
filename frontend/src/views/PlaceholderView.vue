<script setup lang="ts">
import { computed } from 'vue'
import { useRoute } from 'vue-router'

const route = useRoute()

// Recupera el título configurado en la ruta.
const titulo = computed(() => (route.meta.titulo as string) || 'Módulo')
</script>

<template>
  <main class="placeholder">
    <div class="placeholder-icon">▦</div>

    <h1>{{ titulo }}</h1>

    <p>Este módulo se encuentra en proceso de desarrollo.</p>

    <span class="estado">Próximamente</span>
  </main>
</template>

<style scoped>
.placeholder {
  min-height: 70vh;
  display: flex;
  flex-direction: column;
  justify-content: center;
  align-items: center;
  text-align: center;
  padding: 30px;
  color: #243447;
}

.placeholder-icon {
  width: 70px;
  height: 70px;
  display: grid;
  place-items: center;
  border-radius: 18px;
  background: #e8edf3;
  font-size: 30px;
  margin-bottom: 20px;
}

.placeholder h1 {
  font-size: 28px;
  margin: 0 0 12px;
}

.placeholder p {
  color: #718096;
  font-size: 14px;
}

.estado {
  margin-top: 15px;
  padding: 8px 14px;
  border-radius: 20px;
  background: #fff4df;
  color: #a87520;
  font-size: 12px;
  font-weight: 600;
}
</style>

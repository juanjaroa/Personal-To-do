<script setup lang="ts">
/** Fondo animado del modo oscuro. Decorativo: no recibe foco ni clics. */
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue'
import { startFluidBackground } from './fluidBackground'

const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
let stop = () => {}

onMounted(() => {
  stop = startFluidBackground(canvas.value!)
})
onBeforeUnmount(() => stop())
</script>

<template>
  <canvas ref="canvas" class="fluid-background" aria-hidden="true" />
</template>

<style scoped>
.fluid-background {
  position: fixed;
  inset: 0;
  z-index: -1;
  inline-size: 100%;
  block-size: 100%;
  pointer-events: none;
}

@media (forced-colors: active) {
  .fluid-background {
    display: none;
  }
}
</style>

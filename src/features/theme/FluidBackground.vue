<script setup lang="ts">
/**
 * Fondo animado de la app. Decorativo: no recibe foco ni clics. El tema se lee al
 * montar; para cambiarlo, volver a montar con otra `key`.
 */
import { onBeforeUnmount, onMounted, useTemplateRef } from 'vue'
import { type FluidScheme, startFluidBackground } from './fluidBackground'

const props = defineProps<{ scheme: FluidScheme }>()

const canvas = useTemplateRef<HTMLCanvasElement>('canvas')
let stop = () => {}

onMounted(() => {
  stop = startFluidBackground(canvas.value!, props.scheme)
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

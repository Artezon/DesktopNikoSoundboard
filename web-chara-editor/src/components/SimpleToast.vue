<template>
  <div
    class="toast"
    :class="{ show: state.visible, error: state.error }"
    v-text="state.message"
  ></div>
</template>

<script setup lang="ts">
import { useToast } from "../composables/useToast";
const { state } = useToast();
</script>

<style scoped>
.toast {
  position: fixed;
  bottom: 24px;
  left: 50%;
  transform: translateX(-50%) translateY(20px);
  background: var(--panel-raised);
  border: 1px solid var(--signal);
  color: var(--paper);
  padding: 12px 20px;
  border-radius: var(--radius);
  font-size: 13px;
  opacity: 0;
  transition:
    opacity 0.2s ease,
    transform 0.2s ease;
  pointer-events: none;
  z-index: 50;
}
.toast.show {
  opacity: 1;
  transform: translateX(-50%) translateY(0);
}
.toast.error {
  border-color: var(--danger);
}
</style>
